// audiosfx.ts - THE "MORE SOUNDS": the owner's picked controls, pit stop, garage,
// animal and thunder sounds, baked by tools/lib/sfxbake.mjs into assets/sound/sfx/. ONE table
// (SFX_DEFS) says for each event which files play, how loud, and in which GROUP (CAR: your car's
// controls and in-race sounds; WORLD: animals and thunder; MENU: the garage and the menus), and
// ONE entry point, sfx(id), that any game code calls: it does nothing until the audio is running,
// so a call is safe anywhere. Positional world sounds (the
// animals) take their distance from the one distance law (audiodistance.ts gainAt). Impacts and
// clicks start hard; the one loop (the fuel flow) fades in and out.
//
// HOOKS FOR SOUNDS NOT PICKED YET: an id with no SFX_DEFS row is ignored by sfx(), so adding a
// sound is one table row and, where nothing calls it yet, one call. Waiting: a win fanfare, and
// 'money' / 'buy' / the story trophy where the results screen, the shop and the trophies get code.
// The MENU family (tap, back, toggle, confirm, reset) plays from menu/widgets.ts addButton by the
// button's label (menuSoundOf), as the press flashes; sliders have no sound.
import { onAudioReset } from './audioreset.ts';
import { audioRandom } from './audiorandom.ts';
import { fetchManifest, grabSound } from './audiosamples.ts';
import { loadWithRetry } from './audioretry.ts';
import { DECODE_PRIORITY } from './audiodecode.ts';
import { fadeAndStop } from './audiofade.ts';
import { createWaterBeds } from './audiowaterbed.ts';
import type { SoundManifest } from './audiosamples.ts';
import { SOUND_BASE } from './audionew.ts';
import { gainAt, loudnessFor } from './audiodistance.ts';

/** The three sound groups (audiogroups.ts). */
export type SfxGroup = 'car' | 'world' | 'menu';

/** One event's sound. */
export interface SfxDef {
  /** the baked files (ids in the manifest's sfx list) */
  files: string[];
  /** how the files go: 'one' of them (random, or the variant given), 'all' at once, 'seq'
   * one after another (each starts as the last ends) */
  mode: 'one' | 'all' | 'seq';
  /** dB, applied to the files (the baked files all peak at -6 dBFS) */
  gainDb: number;
  /** dB trimmed from each file (same order as files) so the recordings of one event are equally
   * loud (measured by tools/soundlevels.mjs); none: all 0 */
  trimDb?: number[];
  group: SfxGroup;
  /** m the sound carries (a positional sound: the one distance law), else heard everywhere */
  reachM?: number;
  /** a random playbackRate between these, so a repeat is not the same twice */
  rate?: [number, number];
  /** s a 'seq' file's start is pulled back into the one before (a little overlap) */
  overlapS?: number;
  /** plays the sound this many times (a random count between), the starts a random gap apart
   * (s, between) and each at its own random rate: a flag waved */
  repeat?: { count: [number, number]; gapS: [number, number] };
}

// THE TABLE. gainDb is set from tools/soundlevels.mjs: the dB that puts each sound at its target
// next to the i4 engine at cruise (the target is in the comment: dB against that engine).
// dB added to the five menu-family sounds, so they stay clear of the race behind the menu
// (owner 12-07: the menu race was a bit too loud beside them)
export const MENU_UI_BOOST_DB = 2;

export const SFX_DEFS: Record<string, SfxDef> = {
  // YOUR CAR'S CONTROLS (CAR). The handbrake's pull and release: one of three recordings per car.
  'handbrake-pull': { files: ['hb1-pull', 'hb3-pull', 'hb4-pull'], mode: 'one', gainDb: -1.6,
    trimDb: [5, -2.6, -2.3],
    group: 'car' },
  // (the third, sporty, release uses the first release: hb4's own release sounded like a pull)
  'handbrake-release': { files: ['hb1-release', 'hb3-release', 'hb1-release'], mode: 'one',
    gainDb: -2.9, trimDb: [2.8, 1, 2.8], group: 'car' },
  'lights-on': { files: ['lights-on'], mode: 'one', gainDb: -7.4, group: 'car' },
  'lights-off': { files: ['lights-off'], mode: 'one', gainDb: -2.8, group: 'car' },
  'abs-toggle': { files: ['abs-toggle'], mode: 'one', gainDb: -1.8, group: 'car' },
  'tcs-toggle': { files: ['tcs-toggle'], mode: 'one', gainDb: -2.7, group: 'car' },
  'lowrange': { files: ['lowrange-4', 'lowrange-5'], mode: 'one', gainDb: 2.8, trimDb: [0, 0],
    group: 'car' },
  'indicator': { files: ['indicator'], mode: 'one', gainDb: -3.3, group: 'car' },
  'checkpoint': { files: ['checkpoint'], mode: 'one', gainDb: -11.5, group: 'car' },
  // THE PIT STOP (CAR): the jack is two recordings together, the wheel gun one of three
  'jack': { files: ['jack-a', 'jack-b'], mode: 'all', gainDb: -2.1, group: 'car' },
  'wheelgun': { files: ['wheelgun-1', 'wheelgun-4', 'wheelgun-5'], mode: 'one', gainDb: -3,
    trimDb: [-2.4, -0.5, 2.8],
    group: 'car' },
  'repair': { files: ['repair'], mode: 'one', gainDb: -6, group: 'car' },
  // THE SPEEDO TAP and THE GARAGE (MENU)
  'speedo-tap': { files: ['speedo-tap'], mode: 'one', gainDb: -8.3, group: 'menu' },
  'buy': { files: ['buy'], mode: 'one', gainDb: -2.8, group: 'menu' },
  'accolade': { files: ['accolade'], mode: 'one', gainDb: -5.7, group: 'menu' },
  'paint': { files: ['paint-a', 'paint-b'], mode: 'seq', gainDb: -4.7, group: 'menu',
    overlapS: 0.05 },
  'upgrade': { files: ['upgrade'], mode: 'one', gainDb: -6.1, group: 'menu' },
  // THE WORLD (WORLD): thunder, the animals (a fixed recording per animal: the variant), the hits
  // THE RACE: the countdown (a beep on each red light, the held GO on the green), the flag as you
  // cross the line (2 or 3 whooshes, varied timing and pitch), the crowd at the finish, the money
  'countdown-beep': { files: ['countdown-beep'], mode: 'one', gainDb: 0.9, group: 'car' },
  'countdown-go': { files: ['countdown-go'], mode: 'one', gainDb: -10.6, group: 'car' },
  'flag': { files: ['flag'], mode: 'one', gainDb: 5, group: 'car', rate: [0.9, 1.15],
    repeat: { count: [2, 3], gapS: [0.12, 0.3] } },
  'cheer': { files: ['cheer-1', 'cheer-2', 'cheer-4', 'cheer-5'], mode: 'one', gainDb: -3.3,
    trimDb: [-1.1, 0.4, 1, -0.3],
    group: 'world' },
  'money': { files: ['money'], mode: 'one', gainDb: -6.4, group: 'menu' },
  // THE MENU FAMILY (menu/widgets.ts addButton): one sound per kind of button
  // (the gritty family, owner 12-07: five new files matched to the old loudness - the gain is the
  // old file's effective level minus the new file's RMS; confirm is 2 dB over the tap)
  'menu-tap': { files: ['menu-tap'], mode: 'one', gainDb: -7.2 + MENU_UI_BOOST_DB, group: 'menu' },
  'menu-back': { files: ['menu-back'], mode: 'one', gainDb: -7.6 + MENU_UI_BOOST_DB,
    group: 'menu' },
  // a greyed-out button pressed: the back press's level
  'menu-denied': { files: ['menu-denied'], mode: 'one', gainDb: -7.6 + MENU_UI_BOOST_DB,
    group: 'menu' },
  'menu-toggle': { files: ['menu-toggle'], mode: 'one', gainDb: -8.1 + MENU_UI_BOOST_DB,
    group: 'menu' },
  'menu-confirm': { files: ['menu-confirm'], mode: 'one', gainDb: -7.2 + MENU_UI_BOOST_DB,
    group: 'menu' },
  'menu-reset': { files: ['menu-reset'], mode: 'one', gainDb: -8.7 + MENU_UI_BOOST_DB,
    group: 'menu' },
  // THE FINISH JINGLES (owner picks 12-07), one by the player's place, played once as the results
  // show: all baked to -18 dB RMS, -4 dB here (about the menu confirm's level), in the MENU group
  'finish-1st': { files: ['finish-1st'], mode: 'one', gainDb: -4, group: 'menu' },
  'finish-2nd': { files: ['finish-2nd'], mode: 'one', gainDb: -4, group: 'menu' },
  'finish-3rd': { files: ['finish-3rd'], mode: 'one', gainDb: -4, group: 'menu' },
  'finish-mid': { files: ['finish-mid'], mode: 'one', gainDb: -4, group: 'menu' },
  'finish-low': { files: ['finish-low'], mode: 'one', gainDb: -4, group: 'menu' },
  'finish-last': { files: ['finish-last'], mode: 'one', gainDb: -4, group: 'menu' },
  // THE WATER SPLASHES (owner picks 12-08: A puddle-1 and -2 at random): one per
  // wheel entering standing liquid, louder the faster (render/watersound.ts), by distance for
  // another car's. The crawl and ford beds are loops: audiowaterbed.ts.
  // (the two recordings were 11.3 dB apart K-weighted, puddle-1 -0.8 and puddle-2 -12.1 against the
  // i4: each is moved half way, so every splash is the same loudness and their mean is as it was)
  'puddle': { files: ['splash-puddle-1', 'splash-puddle-2'], mode: 'one', gainDb: -6,
    trimDb: [-5.65, 5.65], group: 'world', reachM: 45 },
  // THE FORD (owner 12-08: "sounds probably B4"): the lower splashes of the run through it (the
  // same recordings played 6-10 % lower) and the exit splash as the last wheel leaves
  'fordrun': { files: ['splash-puddle-1', 'splash-puddle-2'], mode: 'one', gainDb: -6,
    trimDb: [-5.65, 5.65], rate: [0.9, 0.94], group: 'world', reachM: 45 },
  'fordexit': { files: ['splash-puddle-1', 'splash-puddle-2'], mode: 'one', gainDb: -6,
    trimDb: [-5.65, 5.65], group: 'world', reachM: 45 },
  'train': { files: ['train-1', 'train-3', 'train-5'], mode: 'one', gainDb: -1.1, trimDb: [-0.2,
    0.4, -0.2], group: 'world',
    reachM: 150 },
  'thunder': { files: ['thunder'], mode: 'one', gainDb: -0.1, group: 'world' },
  'sheep': { files: ['sheep-1', 'sheep-2', 'sheep-4', 'sheep-5'], mode: 'one',
    gainDb: -7.2, trimDb: [-0.6, -1.4, -2.7, -0.1], group: 'world', reachM: 45 },
  'cow': { files: ['cow-1', 'cow-5'], mode: 'one', gainDb: -7.8, trimDb: [-2.2, 2.2],
    group: 'world', reachM: 60 },
  'animal-hit': { files: ['thud'], mode: 'one', gainDb: -4.7, group: 'world', reachM: 60 },
  'sheep-poof': { files: ['poof-5'], mode: 'one', gainDb: -8.9, group: 'world',
    reachM: 60 },
  'bale-hit': { files: ['poof-5'], mode: 'one', gainDb: -8.9, group: 'world', reachM: 60 },
  // an engine killed by damage (game/moresounds.ts): a pop, then the engine winds
  // down and cuts out in 0.7 s; at the level it was made (peak -3 dBFS), heard as far as another
  // car's engine and a little more
  'engine-death': { files: ['engine-death'], mode: 'one', gainDb: 0, group: 'world', reachM: 80 },
  // an engine starting (game/startsounds.ts, ?startsound; the owner's picks): the small petrol
  // start (every petrol engine) and the diesel van's (every diesel), at the level they were made
  // (an engine's, -15.7 dBFS RMS), heard as far as another car's engine
  'start-petrol': { files: ['start-petrol'], mode: 'one', gainDb: 0, group: 'world', reachM: 80 },
  'start-diesel': { files: ['start-diesel'], mode: 'one', gainDb: 0, group: 'world', reachM: 80 },
  // a lorry or bus coming to a stop (game/lorrysounds.ts): the broadband hiss once,
  // at the level it was made
  'airbrake': { files: ['airbrake'], mode: 'one', gainDb: 0, group: 'world', reachM: 60 },
  // a lorry or bus reversing: the 2 s file of two beeps and their gaps, asked again
  // as it ends while it backs up; the 1 kHz square beep carries a little less far than an engine
  'reverse-beep': { files: ['reverse-beep'], mode: 'one', gainDb: 0, group: 'world',
    reachM: 50 },
};

// the loop: the fuel flowing while a car refuels (the file has its own fades; it is started again
// before it ends, so each start crossfades into the last)
// the fuel flow's level: -11.4 dB puts it at -12 dB against the i4 at cruise (it measured -0.6)
export const FUEL_GAIN_DB = -11.4;
const FUEL_FILE = 'fuel', FUEL_OVERLAP_S = 0.4, LOOP_OUT_S = 0.06;

/** What a call may add. */
export interface SfxOpts {
  /** which file of a 'one' sound (the animal's own recording, the car's handbrake); else random */
  variant?: number;
  /** m from you, for a positional sound (needs the def's reachM) */
  distM?: number;
  /** dB added to the table's */
  gainDb?: number;
  /** Where it sounds (read each frame: a live object, or a fixed point); its level
   *  follows the distance from you, needs the def's reachM */
  place?: { x: number; y: number };
}

/** What the audio gives game code. */
export interface SfxPlayer {
  play(event: string, opts?: SfxOpts): void;
  /** sets a water bed's level 0..1 (audiowaterbed.ts) */
  bed(kind: string, level: number): void;
  /** starts the fuel flow; the returned function stops it (a quick fade) */
  startFuel(): () => void;
  /** fades and stops the started one-shots whose event matches (see stopSfx) */
  stop(isMatch: (event: string) => boolean, fadeSeconds: number): void;
  /** sets the level of the started one-shots that follow a place */
  follow(youX: number, youY: number): void;
  /** loads more files into the bank (a stage's clips), each by its id; resolves when all are in */
  load(base: string, files: Record<string, string>): Promise<void>;
}

let player: SfxPlayer | null = null;

/**
 * The audio registers its player here, once its context exists.
 * @param next the player
 */
export function registerSfx(next: SfxPlayer | null): void { player = next; }

/**
 * Plays a sound by event id. Safe anywhere: nothing happens before the
 * audio runs, or for an id with no table row (the sounds not picked yet).
 * @param event the event
 * @param opts the variant, distance and extra gain
 */
export function sfx(event: string, opts?: SfxOpts): void {
  // (the phone report's sound line: every ask, heard or not - ui/report.ts)
  REPORT_SFX.push({ event, at: Math.round(performance.now()), heard: !!player });
  if (REPORT_SFX.length > REPORT_SFX_MAX) REPORT_SFX.shift();
  if (!player) return;
  SFX_LOG.push({ event, at: performance.now() });
  if (SFX_LOG.length > 64) SFX_LOG.shift();
  player.play(event, opts);
}

/**
 * Fades and stops the sounds started so far whose event matches, each over the fade and without a
 * click. Safe anywhere: nothing happens before the audio runs.
 * @param isMatch true for an event to stop
 * @param fadeSeconds the fade's length, s
 */
export function stopSfx(isMatch: (event: string) => boolean, fadeSeconds: number): void {
  if (player) player.stop(isMatch, fadeSeconds);
}

/**
 * Sets the level of the started one-shots that follow a place to its distance from you
 *. Safe anywhere: nothing happens before the audio runs.
 * @param youX your x, m
 * @param youY your y, m
 */
export function followSfx(youX: number, youY: number): void {
  if (player) player.follow(youX, youY);
}

/** The events asked of the player and when (performance.now, ms): the tools read it. */
export const SFX_LOG: { event: string; at: number }[] = [];
// events kept for the next phone report post (a post every few seconds takes them)
const REPORT_SFX_MAX = 40;
const REPORT_SFX: { event: string; at: number; heard: boolean }[] = [];
/**
 * The sounds asked for since the last call (?report=1): each event, when (ms) and whether the
 * player was running to play it.
 * @returns the events, oldest first
 */
export function takeReportSfx(): { event: string; at: number; heard: boolean }[] {
  return REPORT_SFX.splice(0, REPORT_SFX.length);
}

/**
 * Adds clips to the sounds (a stage's co-driver calls, game/codriver.ts): each gets its own event
 * row, in the CAR group (your car's in-race sounds), and its file is loaded into the bank.
 * @param base where the files are (a url prefix)
 * @param files the files by event id (each id is the event to sfx())
 * @param gainDb the clips' gain, dB
 * @returns when they are loaded, or null before the audio runs (ask again later)
 */
export function loadSfxClips(base: string, files: Record<string, string>, gainDb: number):
  Promise<void> | null {
  if (!player) return null;
  for (const name of Object.keys(files)) {
    SFX_DEFS[name] = { files: [name], mode: 'one', gainDb, group: 'car' };
  }
  return player.load(base, files);
}

/**
 * Sets a water bed's level (the crawl or ford loop under a wading car).
 * @param kind the bed
 * @param level 0..1
 */
export function setWaterBed(kind: string, level: number): void {
  if (player) player.bed(kind, level);
}

/**
 * Starts the fuel flow (the pit stop's refuelling).
 * @returns a function that stops it, a no-op before the audio runs
 */
export function startFuelSfx(): () => void {
  return player ? player.startFuel() : () => {};
}

/** A random 0..1 for the sound's own choices (audiorandom.ts, never the sim's Math.random). */
export const sfxRandom = audioRandom;

// ms a sound waits for a sleeping context to run (it plays if it wakes within this)
const ASLEEP_PLAY_MS = 400;

/** The decoded files by id. */
export type SfxBank = Map<string, AudioBuffer>;

/** The sfx files by event file name, from the manifest. */
export async function sfxFilesOf(): Promise<Record<string, string>> {
  const manifest = await fetchManifest(SOUND_BASE) as SoundManifest & {
    sfx?: Record<string, string> };
  return manifest.sfx ?? {};
}

/**
 * Loads every sfx file (a few seconds of sound, decoded once). The menu family's files go first
 * and each file joins the bank as it is decoded (the first taps are heard), and one file that
 * fails does not take the others with it: it joins on a later try.
 * @param ctx the context
 * @param bank the bank to fill (a new one by default)
 * @returns the bank (empty when the manifest has no sfx list)
 */
export async function loadSfxBank(ctx: BaseAudioContext, bank: SfxBank = new Map()):
  Promise<SfxBank> {
  const files = Object.entries(await loadWithRetry(sfxFilesOf))
    .sort(([one], [two]) => Number(two.startsWith('menu-')) - Number(one.startsWith('menu-')));
  await Promise.all(files.map(async ([name, rel]) => {
    try {
      const priority = name.startsWith('menu-') ? DECODE_PRIORITY.menu : DECODE_PRIORITY.rest;
      bank.set(name, await loadWithRetry(() => grabSound(ctx, SOUND_BASE, rel, priority)));
    } catch { /* this one stays silent */ }
  }));
  return bank;
}

/** The started one-shots still playing, oldest first (the list is capped at STARTED_MAX). */
const STARTED: StartedVoice[] = [];
const STARTED_MAX = 32;
// (a replaced context's never end: let go of them)
onAudioReset(() => {
  STARTED.length = 0;
});
// s a followed level takes to settle (no zipper noise)
const FOLLOW_TC_S = 0.05;

/** The place a one-shot follows: its point, reach and level without distance. */
interface SfxFollow { place: { x: number; y: number }; reachM: number; base: number; last: number }
interface StartedVoice { event: string; source: AudioBufferSourceNode; gain: GainNode;
  follow: SfxFollow | null }

/**
 * Sets each followed one-shot's level by its distance from you.
 * @param youX your x, m
 * @param youY your y, m
 */
function followStarted(youX: number, youY: number): void {
  for (const voice of STARTED) {
    const follow = voice.follow;
    if (!follow) continue;
    const near = gainAt(Math.hypot(follow.place.x - youX, follow.place.y - youY),
      loudnessFor(follow.reachM)).gain;
    const target = near > 0.01 ? near * follow.base : 0;
    if (Math.abs(target - follow.last) < 0.0005) continue;
    follow.last = target;
    voice.gain.gain.setTargetAtTime(target, voice.source.context.currentTime, FOLLOW_TC_S);
  }
}

/**
 * Fades and stops the started one-shots whose event matches (the live player's stop).
 * @param isMatch true for an event to stop
 * @param fadeSeconds the fade's length, s
 */
function stopStarted(isMatch: (event: string) => boolean, fadeSeconds: number): void {
  for (let slot = STARTED.length - 1; slot >= 0; slot--) {
    const voice = STARTED[slot];
    if (!isMatch(voice.event)) continue;
    STARTED.splice(slot, 1);
    fadeAndStop(voice.source, voice.gain, voice.source.context.currentTime, fadeSeconds);
  }
}

/**
 * Plays one buffer, hard start, into a node.
 * @param ctx the context
 * @param out the node
 * @param event the event it plays for (kept so it can be stopped)
 * @param buffer the sound
 * @param when audio clock time to start, s
 * @param gain linear gain
 * @param rate playbackRate
 * @param follow the place it follows, or null
 */
function playBuffer(ctx: BaseAudioContext, out: AudioNode, event: string, buffer: AudioBuffer,
  when: number, gain: number, rate: number, follow: SfxFollow | null): void {
  const source = ctx.createBufferSource(), level = ctx.createGain();
  source.buffer = buffer;
  source.playbackRate.value = rate;
  level.gain.value = gain;
  source.connect(level);
  level.connect(out);
  const voice = { event, source, gain: level, follow };
  STARTED.push(voice);
  if (STARTED.length > STARTED_MAX) STARTED.shift();
  source.addEventListener('ended', () => {
    const slot = STARTED.indexOf(voice);
    if (slot >= 0) STARTED.splice(slot, 1);
    source.disconnect();
    level.disconnect();
  });
  source.start(when);
}

/**
 * Plays an event on a context into a group node (the one place a sound is played; the offline
 * demos call it too).
 * @param ctx the context
 * @param out the group's node
 * @param bank the decoded files
 * @param id the event
 * @param opts the variant, distance and extra gain
 * @param when audio clock time to start, s
 */
export function playSfxOn(ctx: BaseAudioContext, out: AudioNode, bank: SfxBank, event: string,
  opts: SfxOpts = {}, when: number = ctx.currentTime): void {
  const def = SFX_DEFS[event];
  if (!def) return;
  const gain = heardGain(def, opts);
  if (gain <= 0.001) return;
  const names = filesOf(def, opts);
  const times = def.repeat ? between(def.repeat.count, true) : 1;
  let startS = when;
  for (let turn = 0; turn < times; turn++) {
    const rate = def.rate ? between(def.rate, false) : 1;
    let endS = startS;
    for (const name of names) {
      const buffer = bank.get(name);
      if (!buffer) continue;
      const trim = 10 ** ((def.trimDb?.[def.files.indexOf(name)] ?? 0) / 20);
      playBuffer(ctx, out, event, buffer, endS, gain * trim, rate,
        followOf(def, opts, gain * trim));
      if (def.mode === 'seq') endS += buffer.duration / rate - (def.overlapS ?? 0);
    }
    if (def.repeat) startS += between(def.repeat.gapS, false);
  }
}

/**
 * The place a started one-shot follows.
 * @param def the event's row
 * @param opts the call's options
 * @param heard the gain it starts at
 * @returns the follow, or null with no place or no reach
 */
function followOf(def: SfxDef, opts: SfxOpts, heard: number): SfxFollow | null {
  if (!opts.place || def.reachM === undefined) return null;
  return { place: opts.place, reachM: def.reachM, base: heard / nearOf(def, opts), last: heard };
}

/**
 * How near an event is heard from: its distance by its reach, 1 without either.
 * @param def the event's row
 * @param opts the call's options
 * @returns 0..1
 */
function nearOf(def: SfxDef, opts: SfxOpts): number {
  return def.reachM !== undefined && opts.distM !== undefined
    ? gainAt(opts.distM, loudnessFor(def.reachM)).gain : 1;
}

/**
 * How loud an event is heard: its table gain, the call's extra, and its distance.
 * @param def the event's row
 * @param opts the call's options
 * @returns the linear gain (0 beyond its reach)
 */
function heardGain(def: SfxDef, opts: SfxOpts): number {
  const near = nearOf(def, opts);
  return near > 0.01 ? near * 10 ** ((def.gainDb + (opts.gainDb ?? 0)) / 20) : 0;
}

/**
 * The files of one play: the one picked (the variant given, else random), or all of them.
 * @param def the event's row
 * @param opts the call's options
 * @returns the file names
 */
function filesOf(def: SfxDef, opts: SfxOpts): string[] {
  if (def.mode !== 'one') return def.files;
  const pick = opts.variant ?? Math.floor(sfxRandom() * def.files.length);
  return [def.files[pick % def.files.length]];
}

/**
 * A random number between two limits.
 * @param range the limits
 * @param isWhole true for a whole number, the limits included
 * @returns the number
 */
function between(range: [number, number], isWhole: boolean): number {
  const value = range[0] + (range[1] - range[0] + (isWhole ? 1 : 0)) * sfxRandom();
  return isWhole ? Math.floor(value) : value;
}

/**
 * Starts the fuel flow into a node: the file again and again, each start crossfading into the last.
 * @param ctx the context
 * @param out the node
 * @param bank the decoded files
 * @returns the function that stops it with a quick fade
 */
export function startFuelOn(ctx: BaseAudioContext, out: AudioNode, bank: SfxBank): () => void {
  const buffer = bank.get(FUEL_FILE);
  const master = ctx.createGain();
  master.gain.value = 10 ** (FUEL_GAIN_DB / 20);
  master.connect(out);
  let timer: ReturnType<typeof setTimeout> | null = null;
  let isStopped = false;
  const again = (): void => {
    if (isStopped || !buffer) return;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(master);
    source.addEventListener('ended', () => source.disconnect());
    source.start();
    timer = setTimeout(again, Math.max(100, (buffer.duration - FUEL_OVERLAP_S) * 1000));
  };
  again();
  return () => {
    isStopped = true;
    if (timer !== null) clearTimeout(timer);
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(0, now + LOOP_OUT_S);
    setTimeout(() => master.disconnect(), (LOOP_OUT_S + 0.1) * 1000);
  };
}

/**
 * Builds the live player: the files load in the background; a call before they are in is
 * dropped (a click that late is better missed than heard late).
 * @param ctx the audio context
 * @param groupOut the node of a group (an impact's: not ducked by a crash)
 * @returns the player
 */
export function createSfxPlayer(ctx: AudioContext, groupOut: (group: SfxGroup) => AudioNode):
SfxPlayer {
  const bank: SfxBank = new Map();
  loadSfxBank(ctx, bank).catch(() => {});
  const beds = createWaterBeds(ctx, groupOut('car'), (name) => bank.get(name));
  const live: SfxPlayer = {
    bed(kind, level) {
      if (ctx.state === 'running') beds.set(kind, level);
    },
    play(soundId, opts) {
      // (a tap that wakes a sleeping context: it plays the moment the context runs, if that is
      // at once; a click later than that is better missed than heard late)
      if (ctx.state !== 'running') {
        const askedAt = performance.now();
        if (ctx.state !== 'closed' && !(typeof document !== 'undefined' && document.hidden)) {
          ctx.resume().then(() => {
            if (performance.now() - askedAt < ASLEEP_PLAY_MS) live.play(soundId, opts);
          }).catch(() => {});
        }
        return;
      }
      const def = SFX_DEFS[soundId];
      if (def) playSfxOn(ctx, groupOut(def.group), bank, soundId, opts);
    },
    startFuel() {
      if (ctx.state !== 'running') return () => {};
      return startFuelOn(ctx, groupOut('car'), bank);
    },
    stop: stopStarted,
    follow: followStarted,
    async load(base, files) {
      await Promise.all(Object.entries(files).map(async ([name, rel]) => {
        try {
          bank.set(name, await loadWithRetry(() =>
            grabSound(ctx, base, rel, DECODE_PRIORITY.rest)));
        } catch { /* this one stays silent */ }
      }));
    },
  };
  return live;
}
