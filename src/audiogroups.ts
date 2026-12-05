// audiogroups.ts - THE SOUND GROUPS (?soundmix, owner 12-05: "we could have a sound setting in the
// menu"): three group gains under the master gain - CAR (engine, tyre, surface, bump), WORLD
// (sirens now; other cars, weather and crashes later) and MENU (nothing yet). Each has its own
// volume 0..1 and MUTE, remembered on the device (localStorage 'rac3r.vol.car' / '.world' /
// '.menu' and the '.mute' twins). The master's own 'rac3r.vol' / 'rac3r.mute' stay as they were
// (audio.ts), so no player's setting resets.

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
 * Builds the three group gains, each into the master.
 * @param ctx the audio context
 * @param master the master gain
 * @param sets the settings
 * @returns the nodes
 */
export function buildGroups(ctx: BaseAudioContext, master: AudioNode,
  sets: GroupSettings): GroupNodes {
  const nodes = {} as GroupNodes;
  for (const group of GROUP_IDS) {
    const node = ctx.createGain();
    node.gain.setValueAtTime(sets[group].muted ? 0 : sets[group].volume, ctx.currentTime);
    node.connect(master);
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

/** What the SOUND screen (menu/settingssound.ts) needs of the audio: the master and the groups. */
export interface SoundApi {
  volume: number; muted: boolean;
  setVolume(level: number): unknown; toggleMute(): unknown;
  groupVolume(group: GroupId): number; groupMuted(group: GroupId): boolean;
  setGroupVolume(group: GroupId, level: number): unknown; toggleGroupMute(group: GroupId): unknown;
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
