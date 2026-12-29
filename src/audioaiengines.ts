// audioaiengines.ts - THE OTHER CARS' ENGINES (owner 12-06: "other cars' engines ...
// relevant to distance and everything else, like how hard they're accelerating"). The nearest few
// AI racers and traffic cars (police, the tractor and so on) within hearing play the baked engine
// of their family (the same loops as your car: audiosamples.ts, audionew.ts bankOf), into the WORLD
// group, each through its own dulling low-pass and fade:
//  - what drives a voice: the car's own rpm, throttle and gear, as they come from the sim (your own
//    car's mapping, unchanged: the throttle crossfades the on / off loops, the revs the pitch, the
//    drop at a shift is the sim's rpm); a CARRIED traffic car (a kinematic one: ai/trafficPhys.ts
//    carryKinematic, its rpm and gear are set only when it wakes) gets revs and gear from its speed
//    and a throttle from its speed change; a PARKED car idles (idle rpm, throttle 0, a quieter
//    ceiling); a wrecked one, a car whose engine is gone, and a parked electric car are silent
//  - how loud and dull: audiodistance.ts gainAt at AI_ENGINE_DB (the reach is AI_ENGINE_REACH_M)
//  - DOPPLER: the pitch of (c + v_you toward it) / (c - v_it toward you), smoothed and clamped
//  - the voices: at most AI_ENGINE_VOICES; a car keeps its voice while it stays among the best (a
//    newcomer must beat it by HOLD_SHARE), a car that leaves fades out, a new one fades in
// No gear shots, turbo whistle or pops for these cars. Nothing here reads or changes the sim.
import { createSampleVoice, toneOfCar } from './audiosamples.ts';
import type { SampleBank, SampleVoice, VoiceInput } from './audiosamples.ts';
import { bankOf, engineLevelOf } from './audionew.ts';
import { familyOfCar, litresOfCar, variantFor } from './enginefamily.ts';
import { gainAt, loudnessFor } from './audiodistance.ts';
import { onAudioReset } from './audioreset.ts';
import type { Heard } from './audiodistance.ts';

// ---- the numbers (the owner tunes by ear) ----
/** m: how far another car's engine is heard (owner 12-06: 65). */
export const AI_ENGINE_REACH_M = 65;
/** dB: the loudness that reaches AI_ENGINE_REACH_M under the distance law. */
export const AI_ENGINE_DB = loudnessFor(AI_ENGINE_REACH_M);
/**
 * The most voices at once: 6 unless the link says `?aivoices=N` (the owner tries 4 to 10 on the
 * phone; measured in tools/aiengcheck.mjs).
 */
export let AI_ENGINE_VOICES = voicesAtLoad(6);
/** The ceiling of another car's engine against your own (0.8 voice level): beside you ~ -6 dB. */
const CEILING = 0.5;
/** A parked, idling car's share of a running car's ceiling. */
const PARKED_SHARE = 0.6;
/** A car holding a voice counts this much more than a newcomer (no swapping back and forth). */
const HOLD_SHARE = 1.15;
// s: a voice's fade in and out (a time constant is a third of it: 95 % there by then)
const FADE_IN_S = 0.1, FADE_OUT_S = 0.15;
// s after which a faded-out voice is stopped and freed (its level is 6 time constants down)
const FREE_AFTER_S = 0.3;
// the fade of a voice that is stolen or swapped, s; its nodes go after STEAL_FREE_MS (the voice's
// own retire is 80 ms and its mix goes at 300 ms)
const STEAL_FADE_S = 0.03;
const STEAL_FREE_MS = 400;
/** m/s: the speed of sound; the Doppler factor's limits, the smoothing and the change allowed. */
const SOUND_MS = 343, DOPPLER_MIN = 0.8, DOPPLER_MAX = 1.25;
const DOPPLER_TC_S = 0.08, DOPPLER_SLEW_PER_S = 0.5;
// m: closer than this the line between the cars has no direction worth reading: keep the last
const DOPPLER_MIN_M = 1.5;
// carried traffic: the speed change is smoothed over this (s) and sets the throttle: this at a
// steady cruise plus this per m/s^2, 0..1 (+3.75 m/s^2 is full throttle, -1.25 a lift or braking)
const ACCEL_TC_S = 0.3, CRUISE_THROTTLE = 0.25, THROTTLE_PER_MS2 = 0.2;
// the engine of a wreck: below this share of its power (damage.ts wreck.power) it is dead
const DEAD_POWER = 0.05;
// the dulling low-pass's glide (s)
const GLIDE_S = 0.05;

/**
 * The voice cap from the page's `?aivoices=N`, 0..16 (a test dial), else the default.
 * @param fallback the default
 * @returns the cap
 */
function voicesAtLoad(fallback: number): number {
  const where = (globalThis as { location?: { search?: string } }).location;
  const raw = new URLSearchParams((where && where.search) || '').get('aivoices');
  const count = Number(raw);
  return raw !== null && Number.isFinite(count) ? Math.max(0, Math.min(16, Math.floor(count)))
    : fallback;
}

/** What the voices read of a car (the sim's own fields; read only). */
export interface EngineCar {
  x: number; y: number; vx: number; vy: number; rpm: number; gear: number;
  throttleUsed?: number; partLost?: string; wreck?: { power: number } | null;
  levels?: { engine?: number } | null;
  spec: { id: string; cyl?: number; gears: number[]; finalDrive: number; wheelR: number;
    downshiftRpm: number; idleRpm: number; redline: number };
}
/** One car that may be heard this frame. */
export interface EngineCandidate {
  car: EngineCar; parked: boolean;
  /** true: its rpm, gear and throttle are the sim's; false: carried, read from its speed */
  isReal: boolean;
  /** m from you */
  distM: number;
  /** its share of the level (a street's cars at a home: world/learners.ts soundScale; unset: 1) */
  scale?: number;
}
/** What the game says each frame: you, and the cars within hearing. */
export interface EngineFrame {
  listener: { x: number; y: number; vx: number; vy: number };
  cars: EngineCandidate[]; count: number;
}

/** One voice. */
interface Voice {
  car: EngineCar; voice: SampleVoice; tone: BiquadFilterNode; fade: GainNode; family: string;
  variant: string; leavingS: number; gain: number; doppler: number; unitX: number; unitY: number;
  prevSpeed: number; accel: number; throttle: number; rpm: number; parked: boolean;
  isReal: boolean; distM: number; score: number;
}
/** What the tools read. */
export interface AiEngineDebug {
  voices: { id: string; family: string; distM: number; gain: number; doppler: number;
    throttle: number; rpm: number; parked: boolean; isReal: boolean; leaving: boolean }[];
  sources: number; nodes: number; cap: number;
}

const VOICES = new Map<EngineCar, Voice>();
const HEARD: Heard = { gain: 0, cutoffHz: 0 };
let lastNow = 0;
const INPUT: VoiceInput = { rpm: 0, throttle: 0, boost: 0, gear: 1, pitch: 1 };

/**
 * TOOLS ONLY (tools/aiengcheck.mjs): the voice cap to measure; the game never calls it.
 * @param count the most voices
 */
export function setAiEngineVoices(count: number): void {
  AI_ENGINE_VOICES = Math.max(0, Math.floor(count));
}

/**
 * A car's revs and gear from its road speed (ai/trafficSpawn.ts gearFor's rule, read only): the
 * highest gear whose revs are above its downshift rpm x 1.15.
 * @param spec the car's spec
 * @param speed m/s
 * @returns the rpm and the gear
 */
export function rpmFromSpeed(spec: EngineCar['spec'],
  speed: number): { rpm: number; gear: number } {
  const rpmAt = (gear: number) => (speed / spec.wheelR) * spec.gears[gear - 1]
    * spec.finalDrive * 60 / (2 * Math.PI);
  let best = 1;
  for (let gear = 1; gear <= spec.gears.length; gear++) {
    if (rpmAt(gear) > spec.downshiftRpm * 1.15) best = gear;
  }
  return { rpm: Math.max(spec.idleRpm, Math.min(spec.redline, rpmAt(best))), gear: best };
}

/**
 * Whether a car's engine makes no sound: a wreck, its engine thrown or its power gone.
 * @param car the car
 * @returns true when dead
 */
export function isEngineDead(car: EngineCar): boolean {
  return !!car.partLost?.includes('engine') || !!car.wreck && car.wreck.power < DEAD_POWER;
}

/**
 * The Doppler factor of a car for you, from both velocities along the line between you.
 * @param voice the voice (its last line is kept when too close to read)
 * @param car the car (the source)
 * @param listener you
 * @param distM m between
 * @returns the pitch factor, clamped
 */
function dopplerOf(voice: Voice, car: EngineCar, listener: EngineFrame['listener'],
  distM: number): number {
  if (distM >= DOPPLER_MIN_M) {
    voice.unitX = (listener.x - car.x) / distM;
    voice.unitY = (listener.y - car.y) / distM;
  }
  // m/s: the source's speed toward you, your speed toward it
  const towardYou = car.vx * voice.unitX + car.vy * voice.unitY;
  const youToward = -(listener.vx * voice.unitX + listener.vy * voice.unitY);
  return dopplerFactor(towardYou, youToward);
}

/**
 * The pitch factor of a moving source for a moving listener, clamped.
 * @param sourceTowardMs the source's speed toward the listener, m/s (negative: away)
 * @param listenerTowardMs the listener's speed toward the source, m/s
 * @returns (c + listener) / (c - source), DOPPLER_MIN..DOPPLER_MAX
 */
export function dopplerFactor(sourceTowardMs: number, listenerTowardMs: number): number {
  const factor = (SOUND_MS + listenerTowardMs) / (SOUND_MS - sourceTowardMs);
  return Math.max(DOPPLER_MIN, Math.min(DOPPLER_MAX, Number.isFinite(factor) ? factor : 1));
}

/**
 * What drives a car's voice: its own numbers, or (carried / parked) read from its speed.
 * @param voice the voice (holds the speed memory)
 * @param candidate the car
 * @param frameS s since the last frame
 * @returns the voice input without the pitch
 */
function driveOf(voice: Voice, candidate: EngineCandidate, frameS: number) {
  const car = candidate.car;
  const speed = Math.hypot(car.vx, car.vy);
  const accelNow = frameS > 0 ? (speed - voice.prevSpeed) / frameS : 0;
  voice.prevSpeed = speed;
  voice.accel += (accelNow - voice.accel) * Math.min(1, frameS / ACCEL_TC_S);
  if (candidate.parked) return { rpm: car.spec.idleRpm, throttle: 0, gear: 1, boost: 0 };
  if (candidate.isReal) {
    const throttle = car.gear < 0 ? 0.2 : car.throttleUsed ?? 0;
    return { rpm: car.rpm, throttle, gear: car.gear, boost: 0 };
  }
  const { rpm, gear } = rpmFromSpeed(car.spec, speed);
  const throttle = Math.max(0, Math.min(1, CRUISE_THROTTLE + THROTTLE_PER_MS2 * voice.accel));
  return { rpm, throttle, gear, boost: 0 };
}

/**
 * Starts a car's voice (its family's bank must be loaded).
 * @param ctx the context
 * @param out where it plays (the WORLD group)
 * @param car the car
 * @param bank its family's bank
 * @param family its family
 * @param variant its variant
 * @returns the voice, silent
 */
function startVoice(ctx: AudioContext, out: AudioNode, car: EngineCar, bank: SampleBank,
  family: string, variant: string): Voice {
  const fade = ctx.createGain(), tone = ctx.createBiquadFilter();
  fade.gain.value = 0;
  tone.type = 'lowpass';
  tone.connect(fade);
  fade.connect(out);
  const tonal = toneOfCar(car.spec.id, litresOfCar(car.spec.id),
    [car.spec.idleRpm, car.spec.redline]);
  const voice = createSampleVoice(ctx, tone, bank, tonal);
  return { car, voice, tone, fade, family, variant, leavingS: 0, gain: 0, doppler: 1, unitX: 1,
    unitY: 0, prevSpeed: Math.hypot(car.vx, car.vy), accel: 0, throttle: 0, rpm: 0, parked: false,
    isReal: true, distM: 0, score: 0 };
}

/**
 * Frees a voice: it fades out first (a stolen or swapped voice never cuts), its nodes are
 * disconnected when the fade is done.
 * @param now audio clock time, s
 * @param voice the voice
 */
function freeVoice(now: number, voice: Voice): void {
  voice.fade.gain.setTargetAtTime(0, now, STEAL_FADE_S / 3);
  voice.voice.stop();
  setTimeout(() => { voice.tone.disconnect(); voice.fade.disconnect(); }, STEAL_FREE_MS);
}

// this frame's best cars and their scores (reused: no allocation per frame)
const BEST: EngineCandidate[] = [];
const SCORES: number[] = [];

/**
 * Picks this frame's best cars into BEST: audibility (the distance law times its ceiling), a car
 * holding a voice counted HOLD_SHARE more, parked ones their share; the top AI_ENGINE_VOICES.
 * @param frame the frame
 * @returns how many picked
 */
function pickBest(frame: EngineFrame): number {
  let picked = 0;
  for (let i = 0; i < frame.count; i++) {
    const candidate = frame.cars[i];
    if (isEngineDead(candidate.car)) continue;
    const heardGain = gainAt(candidate.distM, AI_ENGINE_DB, undefined, HEARD).gain;
    const gain = heardGain * (candidate.scale ?? 1);
    if (gain <= 0.005) continue;
    const held = VOICES.get(candidate.car);
    const score = gain * (candidate.parked ? PARKED_SHARE : 1)
      * (held && held.leavingS === 0 ? HOLD_SHARE : 1);
    let place = picked;
    while (place > 0 && SCORES[place - 1] < score) place--;
    if (place >= AI_ENGINE_VOICES) continue;
    const last = Math.min(picked, AI_ENGINE_VOICES - 1);
    for (let slot = last; slot > place; slot--) {
      BEST[slot] = BEST[slot - 1];
      SCORES[slot] = SCORES[slot - 1];
    }
    BEST[place] = candidate;
    SCORES[place] = score;
    picked = Math.min(AI_ENGINE_VOICES, picked + 1);
  }
  BEST.length = picked;
  return picked;
}

/**
 * One frame of the other cars' engines.
 * @param ctx the audio context
 * @param out the node to play into (the WORLD group)
 * @param frame the listener and the cars within hearing
 * @param now audio clock time, s
 */
export function updateAiEngines(ctx: AudioContext, out: AudioNode, frame: EngineFrame,
  now: number): void {
  const frameS = Math.max(0, Math.min(0.1, now - lastNow));
  lastNow = now;
  const picked = pickBest(frame);
  // the cars that lost their place start to fade out
  for (const [car, voice] of VOICES) {
    if (isPicked(car, picked)) { voice.leavingS = 0; continue; }
    if (voice.leavingS === 0) voice.fade.gain.setTargetAtTime(0, now, FADE_OUT_S / 3);
    voice.leavingS += frameS || 0.016;
    if (voice.leavingS > FREE_AFTER_S) { freeVoice(now, voice); VOICES.delete(car); }
  }
  trimLeavers(ctx);
  for (let i = 0; i < picked; i++) stepVoice(ctx, out, BEST[i], frame, now, frameS);
}

// the fading voices kept beyond the cap at most (a churning crowd of equals would pile them up)
const LEAVERS_MAX = 2;

/**
 * Frees the longest-fading voices once more than AI_ENGINE_VOICES + LEAVERS_MAX are alive.
 */
function trimLeavers(ctx: BaseAudioContext): void {
  while (VOICES.size > AI_ENGINE_VOICES + LEAVERS_MAX) {
    let oldest: Voice | null = null;
    for (const voice of VOICES.values()) {
      if (voice.leavingS > 0 && (!oldest || voice.leavingS > oldest.leavingS)) oldest = voice;
    }
    if (!oldest) return;
    freeVoice(ctx.currentTime, oldest);
    VOICES.delete(oldest.car);
  }
}

/**
 * Whether a car is among this frame's picks.
 * @param car the car
 * @param picked how many are picked
 * @returns true when it is
 */
function isPicked(car: EngineCar, picked: number): boolean {
  for (let i = 0; i < picked; i++) if (BEST[i].car === car) return true;
  return false;
}

/**
 * One car's voice this frame: made if it is new (its bank loaded), then fed.
 * @param ctx the context
 * @param out the group node
 * @param candidate the car
 * @param frame the frame
 * @param now audio clock time
 * @param frameS s since the last frame
 */
function stepVoice(ctx: AudioContext, out: AudioNode, candidate: EngineCandidate,
  frame: EngineFrame, now: number, frameS: number): void {
  const car = candidate.car;
  const family = familyOfCar(car.spec.id, car.spec.cyl);
  if (candidate.parked && family === 'ev') return;
  const variant = variantFor(family, engineLevelOf(car));
  let voice = VOICES.get(car);
  if (voice && (voice.family !== family || voice.variant !== variant)) {
    freeVoice(ctx.currentTime, voice);
    VOICES.delete(car);
    voice = undefined;
  }
  if (!voice) {
    const bank = bankOf(ctx, family, variant);
    if (!bank) return;
    voice = startVoice(ctx, out, car, bank, family, variant);
    VOICES.set(car, voice);
  }
  const heard = gainAt(candidate.distM, AI_ENGINE_DB, undefined, HEARD);
  const share = (candidate.scale ?? 1) * (candidate.parked ? PARKED_SHARE : 1);
  const target = heard.gain * CEILING * share;
  const input = driveOf(voice, candidate, frameS);
  // the Doppler factor, smoothed and slew-limited
  const raw = dopplerOf(voice, car, frame.listener, candidate.distM);
  const smooth = voice.doppler + (raw - voice.doppler) * Math.min(1, frameS / DOPPLER_TC_S);
  const slew = DOPPLER_SLEW_PER_S * frameS;
  voice.doppler += Math.max(-slew, Math.min(slew, smooth - voice.doppler));
  INPUT.rpm = input.rpm; INPUT.throttle = input.throttle; INPUT.gear = input.gear;
  INPUT.pitch = voice.doppler;
  voice.voice.update(INPUT, now);
  voice.fade.gain.setTargetAtTime(target, now, FADE_IN_S / 3);
  voice.tone.frequency.setTargetAtTime(heard.cutoffHz, now, GLIDE_S);
  Object.assign(voice, { gain: target, throttle: input.throttle, rpm: input.rpm,
    parked: candidate.parked, isReal: candidate.isReal, distM: candidate.distM });
}

/**
 * Silences every voice (the group muted, a pause, the menu).
 * @param now audio clock time
 */
export function silenceAiEngines(now: number): void {
  const frameS = Math.max(0, Math.min(0.1, now - lastNow));
  lastNow = now;
  for (const [car, voice] of VOICES) {
    voice.fade.gain.setTargetAtTime(0, now, FADE_OUT_S / 3);
    voice.leavingS += frameS || 0.016;
    if (voice.leavingS > FREE_AFTER_S) { freeVoice(now, voice); VOICES.delete(car); }
  }
}

/**
 * Frees every voice at once (a RESTART: the old race's cars are gone).
 * @param now audio clock time
 */
export function flushAiEngines(now: number): void {
  for (const voice of VOICES.values()) freeVoice(now, voice);
  VOICES.clear();
}

/**
 * What the voices are doing (the tools read it).
 * @returns each voice, the sources and nodes alive, the cap
 */
export function aiEngineDebug(): AiEngineDebug {
  let sources = 0;
  const voices: AiEngineDebug['voices'] = [];
  for (const voice of VOICES.values()) {
    sources += voice.voice.sources();
    voices.push({ id: voice.car.spec.id, family: voice.family, distM: voice.distM,
      gain: voice.gain, doppler: voice.doppler, throttle: voice.throttle, rpm: voice.rpm,
      parked: voice.parked, isReal: voice.isReal, leaving: voice.leavingS > 0 });
  }
  // (per voice: its sources and their gains, the mix, the shelf, the low-pass and the fade)
  return { voices, sources, nodes: sources * 2 + VOICES.size * 4, cap: AI_ENGINE_VOICES };
}

onAudioReset(() => { VOICES.clear(); });
