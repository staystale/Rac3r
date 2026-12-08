// audiosurfacevar.ts - THE VARIATION ENGINE for the road surface loops (?surfacevar=1; owner
// 12-07: "gravel sounds very repetitive ... you hear that it's the same sound ... some variation
// and randomness"). A surface's loop is no longer one source playing round and round: it is a
// VariedLoop of up to SURFACE_VOICES voices, each a looping source of one of the surface's
// recordings (one today, three or four when they are sourced: the list is just longer) at its own
// random offset, with a slight random pitch drift (+-PITCH_DRIFT) and level drift
// (+-LEVEL_DRIFT_DB).
// Every XFADE_MIN_S..XFADE_MAX_S a NEW voice (another recording or offset, new drifts) fades in
// while the oldest fades out (equal power, the mix level kept by 1 / sqrt(voices)). Only the
// surface under the wheels plays: a loop with no level for IDLE_FREE_S lets its voices go and
// starts none until the level is back. Nothing here reads or changes the sim. No reversed copies
// (owner: too obvious).
/** The most voices of one surface at once (the cap: each is a looping source). */
export const SURFACE_VOICES = 3;
/** The pitch drift of a voice: its playback rate x (1 +- this). */
export const PITCH_DRIFT = 0.03;
/** dB: the level drift of a voice, +-. */
export const LEVEL_DRIFT_DB = 1.5;
/** s: a new voice comes in every XFADE_MIN_S .. XFADE_MAX_S (random). */
export const XFADE_MIN_S = 2, XFADE_MAX_S = 6;
// s: the crossfade (a time constant is a third of it), and how long a leaving voice lives on
const FADE_S = 1.5, FREE_AFTER_S = 2;
// s of no level after which the voices are let go; the level that counts as none
const IDLE_FREE_S = 1.0, IDLE_LEVEL = 0.001;

/**
 * One recording a varied loop can play. A `lowSpeed` source is the one for slow driving: it is
 * picked less often (down to LOW_SPEED_SHARE) and played quieter (down to LOW_SPEED_LEVEL) above
 * HIGH_SPEED_MS, but still comes in now and then.
 */
export interface VariedSource { buffer: AudioBuffer; trimDb?: number; lowSpeed?: boolean }
// m/s: the speed where a lowSpeed source starts to give way, and where it is as far as it goes
const SLOW_UNTIL_MS = 12, HIGH_SPEED_MS = 22;
const LOW_SPEED_SHARE = 0.25, LOW_SPEED_LEVEL = 0.6;

/** One voice of a varied loop. */
interface VariedVoice {
  source: AudioBufferSourceNode; gain: GainNode; drift: number; level: number; isLeaving: boolean;
  diesAt: number;
}
/** One surface's loop: a bus gain (the surface's level) over its live voices. */
export interface VariedLoop {
  ctx: BaseAudioContext; bus: GainNode; sources: VariedSource[]; voices: VariedVoice[];
  nextAt: number; idleS: number; maxVoices: number; lastNow: number; started: number;
}

/**
 * Makes a varied loop (silent, no voices yet).
 * @param ctx the context
 * @param out the node it plays into
 * @param sources the surface's recordings (a list of buffers, or sources with a trim)
 * @param maxVoices the cap of voices at once
 * @returns the loop
 */
export function makeVaried(ctx: BaseAudioContext, out: AudioNode,
  sources: (AudioBuffer | VariedSource)[], maxVoices: number = SURFACE_VOICES): VariedLoop {
  const bus = ctx.createGain();
  bus.gain.value = 0;
  bus.connect(out);
  const list = sources.map((one) => ('buffer' in one ? one : { buffer: one }));
  return { ctx, bus, sources: list, voices: [], nextAt: 0, idleS: 0, maxVoices, lastNow: 0,
    started: 0 };
}

/**
 * Starts a voice: a recording at a random offset with its own drifts, fading in.
 * @param loop the loop
 * @param now audio clock time
 * @param rnd a random number 0..1 each call
 */
function spawnVoice(loop: VariedLoop, speed: number, rnd: () => number): void {
  const fast = Math.min(1, Math.max(0, (speed - SLOW_UNTIL_MS) / (HIGH_SPEED_MS - SLOW_UNTIL_MS)));
  const slow = 1 - fast;
  const weights = loop.sources.map((one) =>
    (one.lowSpeed ? LOW_SPEED_SHARE + (1 - LOW_SPEED_SHARE) * slow : 1));
  let pick = rnd() * weights.reduce((sum, val) => sum + val, 0), index = 0;
  while (index < weights.length - 1 && pick >= weights[index]) pick -= weights[index++];
  const chosen = loop.sources[index], buffer = chosen.buffer;
  const fit = (chosen.lowSpeed ? LOW_SPEED_LEVEL + (1 - LOW_SPEED_LEVEL) * slow : 1)
    * 10 ** ((chosen.trimDb ?? 0) / 20);
  const source = loop.ctx.createBufferSource(), gain = loop.ctx.createGain();
  source.buffer = buffer;
  source.loop = true;
  gain.gain.value = 0;
  source.connect(gain);
  gain.connect(loop.bus);
  source.start(0, rnd() * buffer.duration);
  loop.voices.push({ source, gain, drift: 1 + (rnd() * 2 - 1) * PITCH_DRIFT,
    level: fit * 10 ** ((rnd() * 2 - 1) * LEVEL_DRIFT_DB / 20), isLeaving: false, diesAt: 0 });
}

/**
 * Lets the oldest live voice go (it fades out, then stops).
 * @param loop the loop
 * @param now audio clock time
 */
function retireOldest(loop: VariedLoop, now: number): void {
  const old = loop.voices.find((voice) => !voice.isLeaving);
  if (!old) return;
  old.isLeaving = true;
  old.diesAt = now + FREE_AFTER_S;
}

/**
 * Stops and frees the voices whose time is up (or all of them).
 * @param loop the loop
 * @param now audio clock time
 * @param isAll true to free every voice
 */
function freeVoices(loop: VariedLoop, now: number, isAll: boolean): void {
  loop.voices = loop.voices.filter((voice) => {
    if (!isAll && !(voice.isLeaving && now >= voice.diesAt)) return true;
    voice.source.stop();
    voice.source.disconnect();
    voice.gain.disconnect();
    return false;
  });
}

/**
 * One frame: the surface's level and pitch, the crossfades.
 * @param loop the loop
 * @param level the surface's level now (0 when it is not under the wheels)
 * @param rate the playback rate the speed asks for
 * @param now audio clock time
 * @param glideS s: how fast the level follows
 * @param rnd a random number 0..1 each call
 * @param speed m/s: which sources are wanted (a lowSpeed one is for slow driving)
 */
export function stepVaried(loop: VariedLoop, level: number, rate: number, now: number,
  glideS: number, rnd: () => number, speed = 0): void {
  const frameS = Math.max(0, Math.min(0.1, now - loop.lastNow));
  loop.lastNow = now;
  loop.bus.gain.setTargetAtTime(level, now, glideS);
  if (level <= IDLE_LEVEL) {
    loop.idleS += frameS;
    if (loop.idleS > IDLE_FREE_S && loop.voices.length) freeVoices(loop, now, true);
    return;
  }
  loop.idleS = 0;
  freeVoices(loop, now, false);
  if (!loop.voices.length) {
    // (a start: two voices at once, the next change in a few seconds)
    for (let i = 0; i < Math.min(2, loop.maxVoices); i++) spawnVoice(loop, speed, rnd);
    loop.nextAt = now + XFADE_MIN_S + rnd() * (XFADE_MAX_S - XFADE_MIN_S);
  } else if (now >= loop.nextAt) {
    if (loop.voices.filter((voice) => !voice.isLeaving).length >= loop.maxVoices - 1) {
      retireOldest(loop, now);
    }
    if (loop.voices.length < loop.maxVoices + 1) spawnVoice(loop, speed, rnd);
    loop.nextAt = now + XFADE_MIN_S + rnd() * (XFADE_MAX_S - XFADE_MIN_S);
  }
  const live = loop.voices.filter((voice) => !voice.isLeaving).length || 1;
  const share = 1 / Math.sqrt(live);
  for (const voice of loop.voices) {
    voice.gain.gain.setTargetAtTime(voice.isLeaving ? 0 : voice.level * share, now, FADE_S / 3);
    voice.source.playbackRate.setTargetAtTime(rate * voice.drift, now, glideS);
  }
}

/**
 * How many voices are playing (the cost tools read it).
 * @param loop the loop
 * @returns the count
 */
export function variedVoiceCount(loop: VariedLoop): number {
  return loop.voices.length;
}

// ---- THE STONES (owner 12-07: "some stone sounds every now and again, but rarely"): on gravel
// and dirt, at speed, a small stone ping (the light rock, pitched up) or a bassy thud, quiet, at
// random spaces of STONE_MIN_S .. STONE_MAX_S, never a pattern.
/** s: the least and the most between two stones. */
export const STONE_MIN_S = 3, STONE_MAX_S = 10;
// m/s: below this no stone flies
const STONE_MIN_MS = 6;
// the share of ping (the rest thud), the ping's pitch range and gain, the thud's pitch and gain
const PING_SHARE = 0.7, PING_RATE = [1.5, 2.2], PING_GAIN = [0.10, 0.18];
const THUD_RATE = [0.9, 1.1], THUD_GAIN = 0.14;

/** When the next stone is due (0: none yet). */
export interface StoneClock { nextAt: number }
/** One stone to play. */
export interface StonePlay { isPing: boolean; rate: number; gain: number }

/**
 * One frame of the stones: a stone to play now, or none.
 * @param clock the clock (kept between frames)
 * @param now audio clock time
 * @param speed m/s
 * @param isOn true on gravel or dirt
 * @param rnd a random number 0..1 each call
 * @returns the stone, or null
 */
export function stepStones(clock: StoneClock, now: number, speed: number, isOn: boolean,
  rnd: () => number): StonePlay | null {
  if (!isOn || speed < STONE_MIN_MS) {
    clock.nextAt = 0;
    return null;
  }
  if (clock.nextAt === 0) clock.nextAt = now + STONE_MIN_S + rnd() * (STONE_MAX_S - STONE_MIN_S);
  if (now < clock.nextAt) return null;
  clock.nextAt = now + STONE_MIN_S + rnd() * (STONE_MAX_S - STONE_MIN_S);
  if (rnd() < PING_SHARE) {
    return { isPing: true, rate: PING_RATE[0] + rnd() * (PING_RATE[1] - PING_RATE[0]),
      gain: PING_GAIN[0] + rnd() * (PING_GAIN[1] - PING_GAIN[0]) };
  }
  return { isPing: false, rate: THUD_RATE[0] + rnd() * (THUD_RATE[1] - THUD_RATE[0]),
    gain: THUD_GAIN };
}
