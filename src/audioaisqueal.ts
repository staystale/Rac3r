// audioaisqueal.ts - OTHER CARS' TYRE SQUEAL (?aisqueal=1; owner 12-07: "I can't hear opponent
// racers' ... tyre squeals very clearly ... proximity controlled, only nearby cars heard"). The
// nearest AI_SQUEAL_VOICES cars within AI_SQUEAL_REACH_M that are actually squealing play the same
// four squeal recordings as your car (audioroad.ts), by their own slip and the same kind logic
// (lateral, brake, slide, spin), into the WORLD group, each through the one distance law (gainAt
// at AI_SQUEAL_DB: the loudness of a light scrape, heard to about 40 m) and its dulling low-pass.
// A car keeps its voice while it stays among the best (no swapping back and forth), a car that
// stops squealing or leaves fades out, a new one fades in. Nothing here reads or changes the sim.
import { gainAt, loudnessFor } from './audiodistance.ts';
import { onAudioReset } from './audioreset.ts';
import type { Heard } from './audiodistance.ts';
import { slideWeights, squealBuffers, squealLevelOf, soundSurfaceId, surfaceSound }
  from './audioroad.ts';
import type { RoadCar } from './audioroad.ts';
import type { EngineFrame } from './audioaiengines.ts';

// ---- the numbers (the owner tunes by ear) ----
/** m: how far another car's squeal is heard. */
export const AI_SQUEAL_REACH_M = 40;
/** dB: the loudness that reaches AI_SQUEAL_REACH_M under the distance law. */
export const AI_SQUEAL_DB = loudnessFor(AI_SQUEAL_REACH_M);
/** The most cars squealing at once (4 loops each). */
export const AI_SQUEAL_VOICES = 3;
/** Another car's squeal against your own at the same slip, beside you (1 = as loud). */
export const AI_SQUEAL_SHARE = 0.7;
// the squeal files' level at the cap (audioroad.ts SQUEAL_GAIN: 1 = the baked RMS)
const SQUEAL_GAIN = 1.1;
// a car under this (share of the cap, after distance) is not worth a voice
const MIN_HEARD = 0.01;
// a voice that holds counts this much more than a newcomer
const HOLD_SHARE = 1.15;
// s: the loops' glide, a voice's fade in and out, and when a faded-out voice is let go
const GLIDE_S = 0.03, FADE_IN_S = 0.06, FADE_OUT_S = 0.15, FREE_AFTER_S = 0.4;
const TONE_GLIDE_S = 0.05;

/** One voice: four loops (one per kind of slide) into a low-pass and a fade. */
interface SquealSlot {
  car: RoadCar | null; loops: GainNode[]; sources: AudioBufferSourceNode[]; tone: BiquadFilterNode;
  fade: GainNode; leavingS: number; score: number; distM: number; level: number;
}
/** What the tools read. */
export interface AiSquealDebug {
  voices: { distM: number; gain: number; level: number; leaving: boolean }[]; cap: number;
}

const HEARD: Heard = { gain: 0, cutoffHz: 0 };
let slots: SquealSlot[] | null = null;
let slotsCtx: AudioContext | null = null;
let seed = 4421;

/**
 * Whether the link asks for it.
 * @returns true for ?aisqueal=1
 */
export function isAiSquealWanted(): boolean {
  const where = (globalThis as { location?: { search?: string } }).location;
  return new URLSearchParams((where && where.search) || '').get('aisqueal') === '1';
}

/**
 * Builds the voices (silent loops at random offsets) once the squeal files are in.
 * @param ctx the context
 * @param out the node to play into (the WORLD group)
 * @param buffers the four squeal loops
 * @returns the slots
 */
function buildSlots(ctx: AudioContext, out: AudioNode, buffers: AudioBuffer[]): SquealSlot[] {
  const built: SquealSlot[] = [];
  for (let i = 0; i < AI_SQUEAL_VOICES; i++) {
    const fade = ctx.createGain();
    fade.gain.value = 0;
    const tone = ctx.createBiquadFilter();
    tone.type = 'lowpass';
    tone.frequency.value = 4000;
    tone.connect(fade);
    fade.connect(out);
    const loops: GainNode[] = [], sources: AudioBufferSourceNode[] = [];
    for (const buffer of buffers) {
      const source = ctx.createBufferSource();
      const gain = ctx.createGain();
      gain.gain.value = 0;
      source.buffer = buffer;
      source.loop = true;
      source.connect(gain);
      gain.connect(tone);
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      source.start(0, (seed / 0x7fffffff) * buffer.duration);
      loops.push(gain);
      sources.push(source);
    }
    built.push({ car: null, loops, sources, tone, fade, leavingS: 0, score: 0, distM: 0,
      level: 0 });
  }
  return built;
}

/**
 * How much a car's squeal is worth hearing: its level times the distance law (0 when it does
 * not squeal, is off the hard ground or is out of reach).
 * @param car the car
 * @param distM m from you
 * @returns the score, and the level in `level` of the same call (read it from the car's slot)
 */
function scoreOf(car: RoadCar, distM: number): number {
  if (distM >= AI_SQUEAL_REACH_M) return 0;
  const speed = Math.hypot(car.vx, car.vy);
  const level = squealLevelOf(car, surfaceSound(soundSurfaceId(car)) === 'hard', speed);
  if (level <= 0) return 0;
  return level * gainAt(distM, AI_SQUEAL_DB, undefined, HEARD).gain;
}

/**
 * Drives one slot's loops and fade from its car.
 * @param slot the slot
 * @param now audio clock time
 */
function driveSlot(slot: SquealSlot, now: number): void {
  const car = slot.car!;
  const heard = gainAt(slot.distM, AI_SQUEAL_DB, undefined, HEARD);
  const level = squealLevelOf(car, true, Math.hypot(car.vx, car.vy));
  const weights = slideWeights(car);
  const total = weights.reduce((sum, val) => sum + val, 0) || 1;
  slot.level = level * SQUEAL_GAIN * heard.gain * AI_SQUEAL_SHARE;
  slot.loops.forEach((loop, i) => {
    loop.gain.setTargetAtTime(level * SQUEAL_GAIN * Math.sqrt(weights[i] / total), now, GLIDE_S);
  });
  slot.fade.gain.setTargetAtTime(heard.gain * AI_SQUEAL_SHARE, now, FADE_IN_S / 3);
  slot.tone.frequency.setTargetAtTime(heard.cutoffHz, now, TONE_GLIDE_S);
}

/**
 * Re-scores the held voices (a car that left reach scores 0).
 * @param voices the slots
 * @param frame you and the cars within hearing
 */
function scoreHeld(voices: SquealSlot[], frame: EngineFrame): void {
  for (const slot of voices) {
    slot.score = 0;
    if (!slot.car) continue;
    slot.distM = Infinity;
    for (let i = 0; i < frame.count; i++) {
      if (frame.cars[i].car as unknown === slot.car) slot.distM = frame.cars[i].distM;
    }
    slot.score = scoreOf(slot.car, slot.distM) * HOLD_SHARE;
  }
}

/**
 * Gives the squealing newcomers the weakest voices they beat.
 * @param voices the slots
 * @param frame you and the cars within hearing
 */
function takeNewcomers(voices: SquealSlot[], frame: EngineFrame): void {
  for (let i = 0; i < frame.count; i++) {
    const entry = frame.cars[i];
    const car = entry.car as unknown as RoadCar;
    if (entry.parked || !entry.isReal || voices.some((slot) => slot.car === car)) continue;
    const score = scoreOf(car, entry.distM);
    if (score < MIN_HEARD) continue;
    const weakest = voices.reduce((low, slot) => (slot.score < low.score ? slot : low), voices[0]);
    if (score > weakest.score) {
      Object.assign(weakest, { car, score, distM: entry.distM, leavingS: 0 });
    }
  }
}

/**
 * One frame: picks the squealing cars nearest you and drives their voices.
 * @param ctx the context
 * @param out the WORLD group's node
 * @param frame you and the cars within hearing (game/aiengines.ts)
 * @param now audio clock time
 */
export function updateAiSqueals(ctx: AudioContext, out: AudioNode, frame: EngineFrame,
  now: number): void {
  const buffers = squealBuffers();
  if (!buffers) return;
  if (!slots || slotsCtx !== ctx) {
    slots = buildSlots(ctx, out, buffers);
    slotsCtx = ctx;
  }
  scoreHeld(slots, frame);
  takeNewcomers(slots, frame);
  for (const slot of slots) {
    if (!slot.car) continue;
    if (slot.score >= MIN_HEARD) {
      slot.leavingS = 0;
      driveSlot(slot, now);
      continue;
    }
    slot.fade.gain.setTargetAtTime(0, now, FADE_OUT_S / 3);
    slot.leavingS += 1 / 60;
    slot.level = 0;
    if (slot.leavingS > FREE_AFTER_S) slot.car = null;
  }
}

/**
 * Silences every voice (the group muted, a pause, the menu).
 * @param now audio clock time
 */
export function silenceAiSqueals(now: number): void {
  if (!slots) return;
  for (const slot of slots) {
    slot.fade.gain.setTargetAtTime(0, now, FADE_OUT_S / 3);
    slot.car = null;
    slot.level = 0;
  }
}

/**
 * What the voices are doing (the tools read it).
 * @returns each voice with a car
 */
export function aiSquealDebug(): AiSquealDebug {
  const voices = (slots ?? []).filter((slot) => slot.car).map((slot) => ({
    distM: slot.distM, gain: slot.fade.gain.value, level: slot.level,
    leaving: slot.leavingS > 0 }));
  return { voices, cap: AI_SQUEAL_VOICES };
}

onAudioReset(() => { slots = null; slotsCtx = null; });
