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

/** One voice of a varied loop. */
interface VariedVoice {
  source: AudioBufferSourceNode; gain: GainNode; drift: number; level: number; isLeaving: boolean;
  diesAt: number;
}
/** One surface's loop: a bus gain (the surface's level) over its live voices. */
export interface VariedLoop {
  ctx: BaseAudioContext; bus: GainNode; sources: AudioBuffer[]; voices: VariedVoice[];
  nextAt: number; idleS: number; maxVoices: number; lastNow: number; started: number;
}

/**
 * Makes a varied loop (silent, no voices yet).
 * @param ctx the context
 * @param out the node it plays into
 * @param sources the surface's recordings
 * @param maxVoices the cap of voices at once
 * @returns the loop
 */
export function makeVaried(ctx: BaseAudioContext, out: AudioNode, sources: AudioBuffer[],
  maxVoices: number = SURFACE_VOICES): VariedLoop {
  const bus = ctx.createGain();
  bus.gain.value = 0;
  bus.connect(out);
  return { ctx, bus, sources, voices: [], nextAt: 0, idleS: 0, maxVoices, lastNow: 0, started: 0 };
}

/**
 * Starts a voice: a recording at a random offset with its own drifts, fading in.
 * @param loop the loop
 * @param now audio clock time
 * @param rnd a random number 0..1 each call
 */
function spawnVoice(loop: VariedLoop, now: number, rnd: () => number): void {
  const buffer = loop.sources[Math.floor(rnd() * loop.sources.length) % loop.sources.length];
  const source = loop.ctx.createBufferSource(), gain = loop.ctx.createGain();
  source.buffer = buffer;
  source.loop = true;
  gain.gain.value = 0;
  source.connect(gain);
  gain.connect(loop.bus);
  source.start(0, rnd() * buffer.duration);
  loop.voices.push({ source, gain, drift: 1 + (rnd() * 2 - 1) * PITCH_DRIFT,
    level: 10 ** ((rnd() * 2 - 1) * LEVEL_DRIFT_DB / 20), isLeaving: false, diesAt: 0 });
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
 */
export function stepVaried(loop: VariedLoop, level: number, rate: number, now: number,
  glideS: number, rnd: () => number): void {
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
    for (let i = 0; i < Math.min(2, loop.maxVoices); i++) spawnVoice(loop, now, rnd);
    loop.nextAt = now + XFADE_MIN_S + rnd() * (XFADE_MAX_S - XFADE_MIN_S);
  } else if (now >= loop.nextAt) {
    if (loop.voices.filter((voice) => !voice.isLeaving).length >= loop.maxVoices - 1) {
      retireOldest(loop, now);
    }
    if (loop.voices.length < loop.maxVoices + 1) spawnVoice(loop, now, rnd);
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
