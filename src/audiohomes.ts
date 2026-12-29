// audiohomes.ts - THE HOME SOUNDS (?homesounds; docs/specs/home-sounds.md): the quiet ambient sound
// of the Story home on screen, into the WORLD group (the environment's slider and MUTE hold).
// BEDS: pools of real recordings, each pool 2 to 4 clips looping on their own length, cross-fading
// in turn (audiohomeplan.ts), so the sum never repeats; day and night blend with the home's clock.
// ONE-SHOTS (dogs, birds, doors, the owl ...): a random take, level, pitch and place at random
// gaps. Cars and the police pass as the REAL cars on the road (their engine and siren voices, with
// their own distance and Doppler), never as played clips. Only the home on screen and the hour's
// files load, once the home is shown; they are let go of on leaving. Buffers and gain nodes only:
// no html audio element, no silent track. At most MAX_SOURCES sources; nothing per frame but gain
// targets; no timer (the frame clock is the only one).
import { onAudioReset } from './audioreset.ts';
import { loadWithRetry } from './audioretry.ts';
import { SOUND_BASE } from './audionew.ts';
import { grabSound } from './audiosamples.ts';
import { clipGain, drawPlay, filesOfSet, freshBed, freshKind, nightShare, periodsWanted, pickTake,
  scheduleNext, stepBed } from './audiohomeplan.ts';
import type { BedState, HomeKind, HomesData, HomeSet, KindState } from './audiohomeplan.ts';

/** What the game says each frame (game/homesounds.ts). */
export interface HomeSoundFrame {
  /** the home's id on screen (null: not at a home) */
  home: string | null;
  /** it may sound (the home can be seen, no loading, no pause, no fly) */
  isOn: boolean;
  /** the clock's hour, 0..24 */
  hour: number;
  /** the rain, 0..1 */
  rain: number;
  /** a garage or tyre-rack screen is open */
  isDucked: boolean;
}

// s: the fade in once the home can be seen, and the fade out on leaving
const FADE_IN_S = 2, FADE_OUT_S = 1;
// dB under while the garage or tyre rack is open
const DUCK_DB = -6;
// at most this many sources at once (clips and one-shots)
const MAX_SOURCES = 11;
// s after a home is left that its buffers are let go of
const DROP_AFTER_S = 4;
// the files fetched at once
const FETCH_AT_ONCE = 2;
// the kinds and the pools that stop in the rain (outdoors)
const OUTDOOR = new Set(['chirp', 'song', 'dog', 'crow', 'mower', 'owlA', 'owlB']);
const RAIN_POOLS = new Set(['crickets']);
// s the gain targets follow their goal
const GLIDE_S = 0.4, CLIP_GLIDE_S = 0.05;

interface ClipRun { source: AudioBufferSourceNode; gain: GainNode; filter: BiquadFilterNode | null }
interface PoolRun { bed: BedState; gain: GainNode; clips: (ClipRun | null)[]; lastGain: number }
interface Live {
  ctx: AudioContext; decoder: BaseAudioContext; home: string; master: GainNode; lastTarget: number;
  buffers: Map<string, AudioBuffer>; pending: Set<string>;
  pools: Map<string, PoolRun>; kinds: Map<string, KindState>; shots: Set<AudioBufferSourceNode>;
  offSinceS: number;
  // the quarter hour the wanted files were worked out for, and those files
  quarter: number; wanted: string[];
}

let data: HomesData | null = null;
let dataState: 'idle' | 'loading' | 'failed' = 'idle';
let live: Live | null = null;
let active = 0;

onAudioReset(() => { live = null; active = 0; });

// a level meter on the home bus, for the tools (tapHomeSounds(true) before a home starts)
let isTapped = false, tapSum = 0, tapCount = 0;

/**
 * TOOLS ONLY: puts a level meter on the home sounds' own bus (read with homeTapLevel).
 * @param isOn true to meter the next home that starts
 */
export function tapHomeSounds(isOn: boolean): void {
  isTapped = isOn;
  tapSum = 0;
  tapCount = 0;
}

/**
 * TOOLS ONLY: the metered level since the last call.
 * @returns the unweighted RMS, dBFS (-Infinity: nothing)
 */
export function homeTapLevel(): number {
  const level = tapCount ? 10 * Math.log10(tapSum / tapCount) : -Infinity;
  tapSum = 0;
  tapCount = 0;
  return level;
}

/** Fetches the table (once). */
function loadData(): void {
  dataState = 'loading';
  loadWithRetry(() => fetch(SOUND_BASE + 'home/homes.json').then((reply) => {
    if (!reply.ok) throw new Error('homes.json ' + reply.status);
    return reply.json() as Promise<HomesData>;
  })).then((loaded) => { data = loaded; }).catch(() => { dataState = 'failed'; });
}

/**
 * Lets go of a home's sources and buffers.
 * @param which the live home
 */
function dropLive(which: Live): void {
  for (const pool of which.pools.values()) {
    for (const clip of pool.clips) clip?.source.stop();
    pool.gain.disconnect();
  }
  for (const source of which.shots) { try { source.stop(); } catch { /* (ended) */ } }
  which.master.disconnect();
  if (live === which) live = null;
  active = 0;
}

/**
 * Starts the fetch of the files a home wants, a couple at a time, the first listed first.
 * @param which the live home
 * @param files the files
 */
function fetchFiles(which: Live, files: string[]): void {
  for (const file of files) {
    if (which.pending.size >= FETCH_AT_ONCE) return;
    if (which.buffers.has(file) || which.pending.has(file)) continue;
    which.pending.add(file);
    loadWithRetry(() => grabSound(which.decoder, SOUND_BASE, file)).then((buffer) => {
      which.buffers.set(file, buffer);
      which.pending.delete(file);
    }, () => {
      // (a file that never came: a blank, so its pool is skipped and the rest goes on)
      which.pending.delete(file);
      which.buffers.set(file, which.ctx.createBuffer(1, 1, 22050));
    });
  }
}

/**
 * The linear gain of a dB figure with the master added.
 * @param levelDb the row's level
 * @returns the gain
 */
const lin = (levelDb: number): number => Math.pow(10, (levelDb + data!.masterDb) / 20);

/**
 * Whether every clip of a pool has come in.
 * @param which the live home
 * @param name the pool
 * @returns true when loaded
 */
function isLoaded(which: Live, name: string): boolean {
  return data!.pools[name].every((clip) => which.buffers.has(clip.file));
}

/**
 * Makes a pool's gain node and state.
 * @param which the live home
 * @param name the pool
 * @param nowS the clock
 * @returns the pool run
 */
function makePool(which: Live, name: string, nowS: number): PoolRun {
  const gain = which.ctx.createGain();
  gain.gain.value = 0;
  gain.connect(which.master);
  const size = data!.pools[name].length;
  return { bed: freshBed(size, nowS, Math.random), gain, clips: new Array(size).fill(null),
    lastGain: 0 };
}

/**
 * Starts a clip's looping source at a random place in it.
 * @param which the live home
 * @param pool the pool run
 * @param name the pool's name
 * @param index the clip
 */
function startClip(which: Live, pool: PoolRun, name: string, index: number): void {
  const clip = data!.pools[name][index], ctx = which.ctx;
  const source = ctx.createBufferSource(), gain = ctx.createGain();
  source.buffer = which.buffers.get(clip.file)!;
  source.loop = true;
  source.playbackRate.value = clip.rate ?? 1;
  gain.gain.value = 0;
  let filter: BiquadFilterNode | null = null;
  if (clip.lowpass) {
    filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = clip.lowpass;
    source.connect(filter);
    filter.connect(gain);
  } else source.connect(gain);
  gain.connect(pool.gain);
  source.start(0, Math.random() * source.buffer.duration);
  pool.clips[index] = { source, gain, filter };
  active++;
}

/**
 * Stops a clip's source.
 * @param pool the pool run
 * @param index the clip
 */
function stopClip(pool: PoolRun, index: number): void {
  const clip = pool.clips[index];
  if (!clip) return;
  clip.source.stop();
  clip.gain.disconnect();
  pool.clips[index] = null;
  active--;
}

/**
 * One frame of one pool: its fade, its clips' gains, its level.
 * @param which the live home
 * @param name the pool
 * @param goal the pool's linear level now (day and night blended, rain applied)
 * @param nowS the clock
 */
function stepPool(which: Live, name: string, goal: number, nowS: number): void {
  let pool = which.pools.get(name);
  if (goal <= 0 && !pool) return;
  if (!pool) {
    if (!isLoaded(which, name)) return;
    pool = makePool(which, name, nowS);
    which.pools.set(name, pool);
  }
  const clips = data!.pools[name].length;
  stepBed(pool.bed, clips, nowS, Math.random);
  for (let index = 0; index < clips; index++) {
    const level = goal > 0.0005 ? clipGain(pool.bed, index, nowS) : 0;
    if (level > 0.002) {
      if (!pool.clips[index] && active < MAX_SOURCES) startClip(which, pool, name, index);
      pool.clips[index]?.gain.gain.setTargetAtTime(level, nowS, CLIP_GLIDE_S);
    } else if (pool.clips[index]) stopClip(pool, index);
  }
  if (Math.abs(pool.lastGain - goal) > 0.01 * Math.max(goal, 0.001)) {
    pool.gain.gain.setTargetAtTime(goal, nowS, GLIDE_S);
    pool.lastGain = goal;
  }
}

/**
 * Plays one one-shot: a random take, level, pitch, how far and place.
 * @param which the live home
 * @param kindName the kind
 * @param kind its rules
 * @param state its state
 * @param rowDb the home's level for it
 * @param rain the rain, 0..1
 * @param nowS the clock
 */
function playShot(which: Live, kindName: string, kind: HomeKind, state: KindState,
  rowDb: number, rain: number, nowS: number): void {
  const file = data!.takes[pickTake(kind, state, Math.random)], buffer = which.buffers.get(file);
  if (!buffer || buffer.length < 2) return;
  const ctx = which.ctx, draw = drawPlay(kind, data!, Math.random);
  const source = ctx.createBufferSource(), gain = ctx.createGain();
  source.buffer = buffer;
  source.playbackRate.value = draw.rate;
  const level = rowDb + data!.masterDb + draw.jitterDb - draw.far * 6;
  gain.gain.value = Math.pow(10, level / 20) * (OUTDOOR.has(kindName) ? 1 - rain : 1);
  let tail: AudioNode = source;
  if (!kind.dry && draw.far > 0.02) {
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 14000 * (1 - 0.5 * draw.far);
    tail.connect(filter);
    tail = filter;
  }
  tail.connect(gain);
  tail = gain;
  if (typeof ctx.createStereoPanner === 'function') {
    const pan = ctx.createStereoPanner();
    pan.pan.value = draw.pan;
    tail.connect(pan);
    tail = pan;
  }
  tail.connect(which.master);
  which.shots.add(source);
  active++;
  source.onended = () => { which.shots.delete(source); tail.disconnect(); active--; };
  source.start(nowS);
}

/**
 * One frame of the one-shots of a set.
 * @param which the live home
 * @param set the home's set for the period it is mostly in
 * @param rain the rain, 0..1
 * @param nowS the clock
 */
function stepShots(which: Live, set: HomeSet, rain: number, nowS: number): void {
  for (const [name, row] of Object.entries(set.shots)) {
    const kind = data!.kinds[name];
    let state = which.kinds.get(name);
    if (!state) {
      state = freshKind(row, nowS, Math.random);
      which.kinds.set(name, state);
    }
    if (nowS < state.nextAtS) continue;
    const blocked = active >= MAX_SOURCES || (OUTDOOR.has(name) && rain > 0.8)
      || kind.groups.some((group) => group.some((take) => !which.buffers.has(data!.takes[take])));
    if (blocked) { state.nextAtS = nowS + 5; continue; }
    playShot(which, name, kind, state, row.db, rain, nowS);
    scheduleNext(row, kind, data!, state, nowS, Math.random);
  }
}

/**
 * Starts a home's sound: the master gain (silent) and the state.
 * @param ctx the context
 * @param out where it plays (the WORLD group)
 * @param home the home
 * @returns the live home
 */
function startLive(ctx: AudioContext, out: AudioNode, home: string): Live {
  const master = ctx.createGain();
  master.gain.value = 0;
  master.connect(out);
  if (isTapped) {
    const meter = ctx.createScriptProcessor(4096, 1, 1), mute = ctx.createGain();
    mute.gain.value = 0;
    master.connect(meter);
    meter.connect(mute);
    mute.connect(ctx.destination);
    meter.onaudioprocess = (event) => {
      const input = event.inputBuffer.getChannelData(0);
      for (let i = 0; i < input.length; i++) tapSum += input[i] * input[i];
      tapCount += input.length;
    };
  }
  // (decoded at 22.05 kHz, the files' own rate: half the memory of the context's 44.1 or 48 kHz)
  let decoder: BaseAudioContext = ctx;
  try { decoder = new OfflineAudioContext(1, 1, 22050); } catch { /* (the context's own rate) */ }
  return { ctx, decoder, home, master, lastTarget: 0, buffers: new Map(), pending: new Set(),
    pools: new Map(), kinds: new Map(), shots: new Set(), offSinceS: 0, quarter: -1, wanted: [] };
}

/**
 * One frame of every pool of a home: its level, day and night blended by the hour, the rain taken
 * off the outdoor ones.
 * @param which the live home
 * @param home the home's day and night sets
 * @param frame the game's word
 * @param share the night's share, 0..1
 * @param nowS the clock
 */
function stepBeds(which: Live, home: { day: HomeSet; night: HomeSet }, frame: HomeSoundFrame,
  share: number, nowS: number): void {
  const names = new Set<string>();
  for (const period of ['day', 'night'] as const) {
    for (const bed of home[period].beds) names.add(bed.pool);
  }
  for (const name of names) {
    const day = home.day.beds.find((bed) => bed.pool === name);
    const night = home.night.beds.find((bed) => bed.pool === name);
    const rainKeep = RAIN_POOLS.has(name) ? 1 - frame.rain : 1;
    const dayPart = day ? lin(day.db) * (1 - share) : 0;
    const nightPart = night ? lin(night.db) * share : 0;
    stepPool(which, name, frame.isOn ? (dayPart + nightPart) * rainKeep : 0, nowS);
  }
}

/**
 * The live home for this frame: loads the table once, drops a home that was left or a context that
 * was replaced, starts the home on screen once it may sound.
 * @param ctx the audio context
 * @param out the node it plays into (the WORLD group)
 * @param frame the game's word
 * @param nowS the audio clock, s
 * @returns the live home, or null
 */
function liveFor(ctx: AudioContext, out: AudioNode, frame: HomeSoundFrame, nowS: number):
  Live | null {
  if (!data) {
    if (dataState === 'idle' && frame.home) loadData();
    return null;
  }
  if (live && (live.ctx !== ctx || live.home !== frame.home)) {
    if (live.ctx === ctx && !frame.home) { fadeAway(live, nowS); return null; }
    dropLive(live);
  }
  if (!frame.home || !data.homes[frame.home]) return null;
  if (!live && frame.isOn) live = startLive(ctx, out, frame.home);
  return live;
}

/**
 * The home's master level: up over 2 s when it may sound, ducked under a garage screen, down over
 * 1 s when not; the home is let go of a few seconds after it fell silent.
 * @param which the live home
 * @param frame the game's word
 * @param nowS the clock
 * @returns false when the home was let go of
 */
function fadeFor(which: Live, frame: HomeSoundFrame, nowS: number): boolean {
  which.offSinceS = frame.isOn ? 0 : which.offSinceS || nowS;
  const target = frame.isOn ? (frame.isDucked ? Math.pow(10, DUCK_DB / 20) : 1) : 0;
  if (target !== which.lastTarget) {
    const seconds = target > which.lastTarget ? FADE_IN_S : FADE_OUT_S;
    which.master.gain.setTargetAtTime(target, nowS, seconds / 3);
    which.lastTarget = target;
  }
  if (!frame.isOn && nowS - which.offSinceS > DROP_AFTER_S) { dropLive(which); return false; }
  return true;
}

/**
 * The files the hour wants (worked out again each quarter hour, not each frame).
 * @param which the live home
 * @param home the home's sets
 * @param hour the clock's hour
 * @returns the files
 */
function wantedFiles(which: Live, home: { day: HomeSet; night: HomeSet }, hour: number): string[] {
  const quarter = Math.floor(hour * 4);
  if (quarter !== which.quarter) {
    which.quarter = quarter;
    which.wanted = [];
    for (const period of periodsWanted(hour)) which.wanted.push(...filesOfSet(data!, home[period]));
  }
  return which.wanted;
}

/**
 * The home sounds' frame: loads, fades and plays what the game's word of the frame says.
 * @param ctx the audio context
 * @param out the node it plays into (the WORLD group)
 * @param frame the game's word
 * @param nowS the audio clock, s
 */
export function updateHomeSounds(ctx: AudioContext, out: AudioNode, frame: HomeSoundFrame,
  nowS: number): void {
  const which = liveFor(ctx, out, frame, nowS);
  if (!which || !fadeFor(which, frame, nowS)) return;
  const home = data!.homes[frame.home!], share = nightShare(frame.hour);
  fetchFiles(which, wantedFiles(which, home, frame.hour));
  stepBeds(which, home, frame, share, nowS);
  if (frame.isOn) stepShots(which, home[share < 0.5 ? 'day' : 'night'], frame.rain, nowS);
}

/**
 * The home was left: its gain goes to nothing (the buffers go a few seconds later).
 * @param which the live home
 * @param nowS the clock
 */
function fadeAway(which: Live, nowS: number): void {
  if (which.lastTarget !== 0) {
    which.master.gain.setTargetAtTime(0, nowS, FADE_OUT_S / 3);
    which.lastTarget = 0;
    which.offSinceS = nowS;
  }
  if (nowS - which.offSinceS > DROP_AFTER_S) dropLive(which);
}

/**
 * What the home sounds are doing (the tools read it).
 * @returns the home, the sources, the buffers' size, or null with none
 */
export function homeSoundDebug(): { home: string; sources: number; decodedMb: number;
  files: number; pools: string[]; gain: number } | null {
  if (!live) return null;
  let bytes = 0;
  for (const buffer of live.buffers.values()) bytes += buffer.length * buffer.numberOfChannels * 4;
  return { home: live.home, sources: active, decodedMb: +(bytes / 1048576).toFixed(2),
    files: live.buffers.size, pools: [...live.pools.keys()], gain: live.master.gain.value };
}
