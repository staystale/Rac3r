// audiosiren.ts - THE POLICE SIREN: voices of the sound engine (audio.ts), one for each
// of the nearest chasing police cars (game/sirens.ts picks them), each playing the baked
// recording's loop (assets/sound/rec-siren.wav, tools/lib/sirenloop.mjs); per frame only each
// voice's level, pan and brightness follow its car. Its visual twin is the flashing light bar
// (render/lightbar.ts), which shows the same state: a police car chasing.

import { BRIGHT_FAR_HZ, gainAt, SIREN_DB } from './audiodistance.ts';
import type { Heard } from './audiodistance.ts';

// (reused: no allocation per frame)
const HEARD: Heard = { gain: 0, cutoffHz: 0 };

/** Sirens heard at once at most: the nearest chasers (more would be a wall of noise). */
export const SIREN_VOICES = 2;
// a voice's level right beside you, the one number to tune by ear: the loop is baked at -13 dB
// RMS; at 1.75 a siren 8 m off played at about -10 dB RMS, some 8-10 dB over a running engine
// voice (about -18 to -21 dB RMS) and over a medium crash (-17 dB), and was heard as far
// louder than both. At 0.6 (-9.3 dB on 1.75) it sits level with them
const SIREN_GAIN = 0.6;
// m at which a siren is at half its level beside you (a gentle fall: a siren carries)
const NEAR_M = 30;
// m beyond which a siren is not heard, and the m before that over which it fades to nothing
const HEAR_M = 260, FADE_M = 80;
// m across (east-west: the view is north-up) at which a siren is panned fully to its side, and
// how far that side goes (never all in one ear)
const PAN_M = 40, PAN_MAX = 0.8;
// s, the time constant of the level, pan and brightness following the car: a chase's start or
// end is heard within ~0.2 s, a car's move glides
const FOLLOW_TC_S = 0.06;

/** One siren voice: the loop -> tone -> level -> pan -> out. */
export interface SirenVoice {
  carrier: AudioBufferSourceNode;
  tone: BiquadFilterNode;
  level: GainNode;
  pan: StereoPannerNode | null;
  // its level target is above zero (a silent voice is not re-set every frame)
  isSounding: boolean;
}

/** A voice's car this frame: whether it sounds, where, m from the listener (world axes), and its
 * share of the level (1: a chasing car; a police car passing a home: less). */
export interface SirenSpot { isOn: boolean; dx: number; dy: number; level?: number }

/**
 * Builds one siren voice, silent: the loop, started partway in.
 * @param ctx the audio context
 * @param out the node it plays into
 * @param loop the siren loop (assets/sound/rec-siren.wav)
 * @param offsetS where in the loop it starts, s
 * @returns the voice
 */
export function buildSirenVoice(ctx: BaseAudioContext, out: AudioNode, loop: AudioBuffer,
  offsetS: number): SirenVoice {
  const carrier = ctx.createBufferSource();
  carrier.buffer = loop;
  carrier.loop = true;
  const voiceTone = ctx.createBiquadFilter();
  voiceTone.type = 'lowpass';
  voiceTone.frequency.value = BRIGHT_FAR_HZ;
  const level = ctx.createGain();
  level.gain.value = 0;
  carrier.connect(voiceTone);
  voiceTone.connect(level);
  const pan = typeof ctx.createStereoPanner === 'function' ? ctx.createStereoPanner() : null;
  if (pan) {
    level.connect(pan);
    pan.connect(out);
  } else level.connect(out);
  carrier.start(ctx.currentTime, offsetS % loop.duration);
  return { carrier, tone: voiceTone, level, pan, isSounding: false };
}

// the live voices and their context (one page listener, whichever context plays)
let liveSirens: { ctx: BaseAudioContext; voices: SirenVoice[] } | null = null;
let isListening = false;

/**
 * Keeps these voices as the ones that go quiet when the page is hidden.
 * @param ctx their audio context
 * @param voices the voices
 */
function quietWhenHidden(ctx: BaseAudioContext, voices: SirenVoice[]): void {
  liveSirens = { ctx, voices };
  if (isListening || typeof document === 'undefined') return;
  isListening = true;
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden || !liveSirens) return;
    for (const voice of liveSirens.voices) silenceSiren(voice, liveSirens.ctx.currentTime);
  });
}

/**
 * Builds the siren voices (SIREN_VOICES), silent, each starting a third of the loop on from the
 * last so two are never in step; in a page, they fall silent while it is hidden (no frame runs
 * then to end a chase's siren).
 * @param ctx the audio context
 * @param out the node they play into (the master gain)
 * @param loop the baked recording's loop
 * @returns the voices
 */
export function buildSirens(ctx: BaseAudioContext, out: AudioNode,
  loop: AudioBuffer): SirenVoice[] {
  const voices: SirenVoice[] = [];
  for (let i = 0; i < SIREN_VOICES; i++) {
    voices.push(buildSirenVoice(ctx, out, loop, i * loop.duration / 3));
  }
  quietWhenHidden(ctx, voices);
  return voices;
}

/**
 * How near a siren sounds: 1 beside you, 0.5 at NEAR_M, fading to 0 by HEAR_M.
 * @param distM its distance from the listener, m
 * @returns 0..1
 */
export function sirenNearness(distM: number): number {
  const fall = NEAR_M / (NEAR_M + distM);
  const edge = Math.min(1, Math.max(0, (HEAR_M - distM) / FADE_M));
  return fall * edge;
}

/**
 * A voice's level to nothing (once: a silent voice is left alone).
 * @param voice the voice
 * @param now audio clock time, s
 */
function silenceSiren(voice: SirenVoice, now: number) {
  if (!voice.isSounding) return;
  voice.level.gain.setTargetAtTime(0, now, FOLLOW_TC_S);
  voice.isSounding = false;
}

/**
 * Silences every siren voice at once (a RESTART); each lights again when a car calls it.
 * @param voices the voices
 * @param now audio clock time, s
 */
export function silenceSirens(voices: SirenVoice[], now: number): void {
  for (const voice of voices) silenceSiren(voice, now);
}

/**
 * How many siren voices are sounding (tools read it: the hidden number behind the sound).
 * @param voices the voices
 * @returns the count
 */
export function countSounding(voices: SirenVoice[]): number {
  let count = 0;
  for (const voice of voices) if (voice.isSounding) count++;
  return count;
}

/**
 * One frame of the sirens: each voice's level, pan and brightness follow its car, a voice with no
 * car falls silent. No allocation.
 * @param voices the voices
 * @param spots each voice's car this frame (as many as the voices)
 * @param now audio clock time, s
 */
export function updateSirenVoices(voices: SirenVoice[], spots: SirenSpot[], now: number) {
  for (let i = 0; i < voices.length; i++) {
    const voice = voices[i], spot = spots[i];
    if (!spot || !spot.isOn) {
      silenceSiren(voice, now);
      continue;
    }
    // (the shared law, the siren at SIREN_DB)
    const heard = gainAt(Math.hypot(spot.dx, spot.dy), SIREN_DB, undefined, HEARD);
    const nearness = heard.gain;
    voice.level.gain.setTargetAtTime(SIREN_GAIN * (spot.level ?? 1) * nearness, now, FOLLOW_TC_S);
    voice.isSounding = nearness > 0;
    voice.tone.frequency.setTargetAtTime(heard.cutoffHz, now, FOLLOW_TC_S);
    if (voice.pan) {
      const across = Math.min(1, Math.max(-1, spot.dx / PAN_M));
      voice.pan.pan.setTargetAtTime(across * PAN_MAX, now, FOLLOW_TC_S);
    }
  }
}
