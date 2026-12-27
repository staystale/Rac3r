// audiogroups.ts - THE SOUND GROUPS (?soundmix, owner 12-05: "we could have a sound setting in the
// menu"): three group gains under the master gain - CAR (engine, tyre, surface, bump), WORLD
// (sirens now; other cars, weather and crashes later) and MENU (nothing yet). Each has its own
// volume 0..1 and MUTE, remembered on the device (localStorage 'rac3r.vol.car' / '.world' /
// '.menu' and the '.mute' twins). The master's own 'rac3r.vol' / 'rac3r.mute' stay as they were
// (audio.ts), so no player's setting resets.
//
// THE MENU RACE (owner 12-06: "the whole sound in the menu race should play quieter"): the CAR and
// WORLD groups play into one RACE BUS gain under the master; behind the menu the bus is
// MENU_RACE_LEVEL, in a race it is 1 (audio.ts setMenuRace glides it). The MENU group (the menu's
// own sounds) does not go through it. The master, MUTE and the group sliders still apply on top.

/** The menu race's whole mix, a gain above the groups (0.32 = -9.9 dB; the owner tunes it). */
export const MENU_RACE_LEVEL = 0.32;

export type GroupId = 'car' | 'world' | 'menu';
export const GROUP_IDS: GroupId[] = ['car', 'world', 'menu'];

/** One group's setting. */
export interface GroupSetting { volume: number; muted: boolean }
/** The three groups' settings. */
export type GroupSettings = Record<GroupId, GroupSetting>;
/** The three group gain nodes. */
export type GroupNodes = Record<GroupId, GainNode>;

// the smoothing time of a volume change, s (as the master's)
const GLIDE_S = 0.02;

/**
 * Reads the groups' stored settings (all full volume, not muted, when nothing is stored).
 * @returns the settings
 */
export function loadGroupSettings(): GroupSettings {
  const out = {} as GroupSettings;
  for (const group of GROUP_IDS) {
    let volume = 1, muted = false;
    try {
      const vol = localStorage.getItem('rac3r.vol.' + group);
      if (vol !== null && Number.isFinite(Number(vol))) volume = Math.max(0, Math.min(1, +vol));
      muted = localStorage.getItem('rac3r.vol.' + group + '.mute') === '1';
    } catch { /* storage blocked */ }
    out[group] = { volume, muted };
  }
  return out;
}

/**
 * Stores one group's setting.
 * @param group the group
 * @param set its setting
 */
function saveGroup(group: GroupId, set: GroupSetting): void {
  try {
    localStorage.setItem('rac3r.vol.' + group, String(set.volume));
    localStorage.setItem('rac3r.vol.' + group + '.mute', set.muted ? '1' : '0');
  } catch { /* private mode */ }
}

/**
 * Builds the three group gains: CAR and WORLD into the race bus, MENU into the master.
 * @param ctx the audio context
 * @param master the master gain
 * @param sets the settings
 * @param raceBus the race bus gain (CAR and WORLD play into it; else straight into the master)
 * @returns the nodes
 */
export function buildGroups(ctx: BaseAudioContext, master: AudioNode,
  sets: GroupSettings, raceBus: AudioNode = master): GroupNodes {
  const nodes = {} as GroupNodes;
  for (const group of GROUP_IDS) {
    const node = ctx.createGain();
    node.gain.setValueAtTime(sets[group].muted ? 0 : sets[group].volume, ctx.currentTime);
    node.connect(group === 'menu' ? master : raceBus);
    nodes[group] = node;
  }
  return nodes;
}

/**
 * Sets and stores one group's volume.
 * @param sets the settings
 * @param nodes the gain nodes (null before the context exists)
 * @param ctx the audio context (null before it exists)
 * @param group the group
 * @param level 0..1
 * @returns the clamped volume
 */
export function setGroupVolume(sets: GroupSettings, nodes: GroupNodes | null,
  ctx: BaseAudioContext | null, group: GroupId, level: number): number {
  const set = sets[group];
  set.volume = Math.max(0, Math.min(1, Number.isFinite(level) ? level : 0));
  saveGroup(group, set);
  if (nodes && ctx) nodes[group].gain.setTargetAtTime(set.muted ? 0 : set.volume, ctx.currentTime,
    GLIDE_S);
  return set.volume;
}

/**
 * Toggles and stores one group's mute.
 * @param sets the settings
 * @param nodes the gain nodes (null before the context exists)
 * @param ctx the audio context (null before it exists)
 * @param group the group
 * @returns the new muted flag
 */
export function toggleGroupMute(sets: GroupSettings, nodes: GroupNodes | null,
  ctx: BaseAudioContext | null, group: GroupId): boolean {
  const set = sets[group];
  set.muted = !set.muted;
  saveGroup(group, set);
  if (nodes && ctx) nodes[group].gain.setTargetAtTime(set.muted ? 0 : set.volume, ctx.currentTime,
    GLIDE_S);
  return set.muted;
}

// THE DUCK: a crash briefly pulls the BED down so the impact cuts through - everything the CAR and
// WORLD groups play but the impacts themselves (the engine, the road, the loops, the weather, the
// other cars). Each group has a duck gain between the beds and the group gain; impacts connect to
// the group gain directly, so they are never ducked. Depth by the impact size (m/s closing speed):
// nothing under DUCK_FROM_MS, the full DUCK_MAX_DB at DUCK_FULL_MS, the square root between so a
// medium hit already dips; 10 ms down, a short hold, a release that is longer for a bigger hit.
/** The depth of the deepest duck, dB (the owner chose 6 of the A/B demos 4, 6 and 9). */
export const DUCK_MAX_DB = 6;
/** m/s of closing speed: no duck at and below this, the full duck at DUCK_FULL_MS. */
export const DUCK_FROM_MS = 3, DUCK_FULL_MS = 13;
/** s: the way down, the hold at the bottom, the release of a small and of the biggest duck. */
const DUCK_ATTACK_S = 0.01, DUCK_HOLD_S = 0.03;
const DUCK_RELEASE_MIN_S = 0.25, DUCK_RELEASE_MAX_S = 0.4;

/** The two duck gains: the CAR group's beds and the WORLD group's beds. */
export type DuckNodes = Record<'car' | 'world', GainNode>;

/**
 * Builds the duck gains: each plays into its group gain; the beds connect to them.
 * @param ctx the audio context
 * @param groups the group gains
 * @returns the duck gains
 */
export function buildDuck(ctx: BaseAudioContext, groups: GroupNodes): DuckNodes {
  const nodes = {} as DuckNodes;
  for (const group of ['car', 'world'] as const) {
    nodes[group] = ctx.createGain();
    nodes[group].connect(groups[group]);
  }
  return nodes;
}

/**
 * Ducks the beds for an impact. A duck already deeper than this one is left to finish.
 * @param duck the duck gains
 * @param ctx the audio context
 * @param sizeMs the impact's closing speed, m/s
 * @param nearness 1 for your own car, less with distance (crashNearness)
 * @param maxDb the deepest duck, dB (the demos try others)
 */
export function duckBeds(duck: DuckNodes, ctx: BaseAudioContext, sizeMs: number, nearness: number,
  maxDb: number = DUCK_MAX_DB): void {
  const unit = Math.max(0, Math.min(1, (sizeMs - DUCK_FROM_MS) / (DUCK_FULL_MS - DUCK_FROM_MS)));
  const depth = Math.sqrt(unit) * Math.max(0, Math.min(1, nearness));
  if (depth <= 0.02) return;
  const floor = 10 ** (-maxDb * depth / 20), now = ctx.currentTime;
  const release = DUCK_RELEASE_MIN_S + (DUCK_RELEASE_MAX_S - DUCK_RELEASE_MIN_S) * unit;
  for (const group of ['car', 'world'] as const) {
    const param = duck[group].gain;
    if (param.value <= floor) continue;
    param.cancelScheduledValues(now);
    param.setValueAtTime(param.value, now);
    param.linearRampToValueAtTime(floor, now + DUCK_ATTACK_S);
    param.setValueAtTime(floor, now + DUCK_ATTACK_S + DUCK_HOLD_S);
    param.setTargetAtTime(1, now + DUCK_ATTACK_S + DUCK_HOLD_S, release / 3);
  }
}

/** What the SOUND screen (menu/settingssound.ts) needs of the audio: the master and the groups. */
export interface SoundApi {
  volume: number; muted: boolean;
  setVolume(level: number): unknown; toggleMute(): unknown;
  groupVolume(group: GroupId): number; groupMuted(group: GroupId): boolean;
  setGroupVolume(group: GroupId, level: number): unknown; toggleGroupMute(group: GroupId): unknown;
  readonly phoneFacts: AudioFacts;
}

/** The audio's own state for the phone report (ui/report.ts): a clock (s) that stands still from
 * one post to the next while `atS` (the page's time, s) moves on is a dead output. */
export interface AudioFacts {
  state: string; clockS: number; atS: number; rebuilds: number;
  sessionType: string | null;   // navigator.audioSession.type, null where there is none
}

// the audio the game made (createAudio registers it; null with ?noaudio=1: no SOUND screen)
let soundApi: SoundApi | null = null;

/**
 * The audio registers itself here, so a menu screen reaches it without the game's state.
 * @param api the audio
 */
export function registerSoundApi(api: SoundApi): void { soundApi = api; }

/**
 * The audio for the SOUND screen.
 * @returns the audio, or null when there is none (?noaudio=1)
 */
export function getSoundApi(): SoundApi | null { return soundApi; }

// THE MASTER LIMITER (final sound pass; passed 12-07): a DynamicsCompressor between the master gain
// and the speakers, so the worst moments (a heavy crash on a full-throttle engine in heavy rain)
// cannot clip. Chrome's compressor adds an automatic make-up gain (its output at 0 dBFS in is
// brought back toward 0 dBFS), which would lift everything: TRIM_DB takes it off again, so the
// everyday loudness is as without it (measured: tools/soundmaster.mjs).
/** The limiter's numbers: dB, dB, ratio, s, s; and the trim after it, dB. */
export const LIMITER = { thresholdDb: -6, kneeDb: 6, ratio: 12, attackS: 0.003, releaseS: 0.12,
  trimDb: -2.1 };

/** The nodes of the mix: master gain, race bus, the groups and the duck gains. */
export interface MixPath {
  master: GainNode; raceBus: GainNode; groups: GroupNodes; duck: DuckNodes;
}

/**
 * Builds the whole mix path to the speakers (the game's, and the offline renders': one wiring):
 * the groups into the race bus into the master gain into the limiter (when wanted) into the
 * destination; the beds through the duck gains.
 * @param ctx the audio context
 * @param sets the groups' settings
 * @param masterLevel the master gain, 0..1
 * @param raceLevel the race bus gain, 0..1 (the menu race plays quieter)
 * @param wantLimiter true to put the limiter in (the game's mix has it; the tools compare without)
 * @returns the nodes
 */
export function buildMixPath(ctx: BaseAudioContext, sets: GroupSettings, masterLevel: number,
  raceLevel: number, wantLimiter = true): MixPath {
  const master = ctx.createGain();
  master.gain.setValueAtTime(masterLevel, ctx.currentTime);
  let out: AudioNode = ctx.destination;
  if (wantLimiter) {
    const trim = ctx.createGain(), comp = ctx.createDynamicsCompressor();
    comp.threshold.value = LIMITER.thresholdDb;
    comp.knee.value = LIMITER.kneeDb;
    comp.ratio.value = LIMITER.ratio;
    comp.attack.value = LIMITER.attackS;
    comp.release.value = LIMITER.releaseS;
    trim.gain.value = 10 ** (LIMITER.trimDb / 20);
    comp.connect(trim);
    trim.connect(ctx.destination);
    out = comp;
  }
  master.connect(out);
  const raceBus = ctx.createGain();
  raceBus.gain.setValueAtTime(raceLevel, ctx.currentTime);
  raceBus.connect(master);
  const groups = buildGroups(ctx, master, sets, raceBus);
  return { master, raceBus, groups, duck: buildDuck(ctx, groups) };
}
