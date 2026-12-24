// audiorim.ts - THE RIM AND STUB-AXLE SOUNDS (owner 12-06: "sounds for rims, metal on
// concrete, rolling, dragging, and frames or stub axles, dragging and grinding on hard surfaces"):
// YOUR car only (other cars make only their crash sounds). Three loops derived from our approved
// scrape (tools/lib/rimbake.mjs): a rim ROLLING (a tremolo at the wheel's turning rate), a rim
// LOCKED or SLIDING (harsher), and a torn-off wheel's STUB AXLE or FRAME dragging (lower, heavier).
// It only reads what the sim already computes (world/metalscrape.ts: car.onRim, car.wheelOff; the
// tyres' lock and slip: car.t). The ground sets the sound as audioroad.ts classes it: HARD plays
// in full, gravel, grass, mud and snow play dull (low-passed, about 0.45 of the level), ice
// nothing. A voice's level follows speed with a quick fade in and out, so a loop never clicks.
import { fetchManifest, grabSound } from './audiosamples.ts';
import { onAudioReset } from './audioreset.ts';
import { loadWithRetry } from './audioretry.ts';
import { SOUND_BASE } from './audionew.ts';
import { slipDemandOf, soundSurfaceId, surfaceSound } from './audioroad.ts';
import type { RoadCar } from './audioroad.ts';

/** What the rim voices read of a car (the game car has all of it). */
export interface RimCar extends RoadCar {
  onRim?: boolean[];
  wheelOff?: boolean[];
  spec?: { wheelR?: number };
}

/** The three loops, decoded. */
export interface RimBank { roll: AudioBuffer; slide: AudioBuffer; axle: AudioBuffer }

/** A voice's tuning: its gain and pitch over 0..90 km/h, its tremolo depth, the soft ground's
 * low-pass (Hz) and level share. */
interface VoiceTune {
  gain: [number, number]; rate: [number, number]; depth: number; softHz: number; softShare: number;
}
const TUNE: Record<keyof RimBank, VoiceTune> = {
  // (owner 12-07: the rim voices +3 dB, the stub axle / frame +6 dB: both were hard to hear)
  roll: { gain: [0.5, 1.13], rate: [0.7, 1.4], depth: 0.5, softHz: 900, softShare: 0.45 },
  slide: { gain: [0.85, 1.41], rate: [0.9, 1.3], depth: 0, softHz: 900, softShare: 0.45 },
  axle: { gain: [1.0, 2.0], rate: [0.8, 1.2], depth: 0, softHz: 600, softShare: 0.45 },
};
// the whole sound's level next to the engine (the loops are -18 dB RMS)
const MASTER = 0.6;
// m/s: below this speed nothing drags (metalscrape.ts SCRAPE_FROM)
const MIN_MS = 2;
// km/h at which a voice is at its full gain and pitch
const FULL_KMH = 90;
// s: the time constant of a voice's level (a 95 % fade in 60 ms) and of its filter and pitch
const LEVEL_TC_S = 0.02, FOLLOW_TC_S = 0.05;
// the wheel's radius when the spec has none, m
const WHEEL_R_M = 0.33;
// the open filter, Hz
const OPEN_HZ = 12000;
// slip demand (audioroad.ts slipDemandOf) from which a rim is SLIDING, not rolling; a lock counts
const SLIDE_DEMAND = 1.2;

/** One voice's nodes. */
interface Voice {
  source: AudioBufferSourceNode; filter: BiquadFilterNode; level: GainNode;
  wobble: OscillatorNode | null;
}
/** The rim voices of one context. */
export interface RimVoices {
  update(car: RimCar, now: number): void;
  /** the three voices' target levels now (tools) */
  levels(): Record<string, number>;
}

/**
 * Loads the three loops.
 * @param ctx the context
 * @returns the bank
 */
export async function loadRimBank(ctx: BaseAudioContext): Promise<RimBank> {
  const files = (await fetchManifest(SOUND_BASE)).rim;
  const [roll, slide, axle] = await Promise.all([files.roll, files.slide, files.axle]
    .map((rel) => grabSound(ctx, SOUND_BASE, rel)));
  return { roll, slide, axle };
}

/**
 * Starts one voice, silent.
 * @param ctx the context
 * @param out where it plays
 * @param buffer its loop
 * @param tune its tuning
 * @returns the nodes
 */
function startVoice(ctx: BaseAudioContext, out: AudioNode, buffer: AudioBuffer,
  tune: VoiceTune): Voice {
  const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter();
  const level = ctx.createGain();
  source.buffer = buffer;
  source.loop = true;
  filter.type = 'lowpass';
  filter.frequency.value = OPEN_HZ;
  level.gain.value = 0;
  source.connect(filter);
  let wobble: OscillatorNode | null = null;
  if (tune.depth > 0) {
    // (a tremolo at the wheel's turning rate: 1 - depth/2 plus an oscillator of depth/2)
    const tremolo = ctx.createGain(), depth = ctx.createGain();
    wobble = ctx.createOscillator();
    tremolo.gain.value = 1 - tune.depth / 2;
    depth.gain.value = tune.depth / 2;
    wobble.frequency.value = 3;
    wobble.connect(depth);
    depth.connect(tremolo.gain);
    filter.connect(tremolo);
    tremolo.connect(level);
    wobble.start();
  } else filter.connect(level);
  level.connect(out);
  source.start(0);
  return { source, filter, level, wobble };
}

/**
 * Which voice a car's metal sounds on, if any: a torn-off wheel's axle first, else a rim, rolling
 * or (locked or sliding) dragging.
 * @param car the car
 * @returns the voice's key, or null when no metal touches
 */
export function rimVoiceOf(car: RimCar): keyof RimBank | null {
  if (car.wheelOff && car.wheelOff.some(Boolean)) return 'axle';
  if (!car.onRim || !car.onRim.some(Boolean)) return null;
  const isSliding = car.t ? slipDemandOf(car.t) >= SLIDE_DEMAND : false;
  return isSliding ? 'slide' : 'roll';
}

/**
 * The rim voices of a context.
 * @param ctx the context
 * @param out where they play (the CAR group)
 * @param bank the loops
 * @returns the voices
 */
export function createRimVoices(ctx: BaseAudioContext, out: AudioNode, bank: RimBank): RimVoices {
  const voices = {} as Record<keyof RimBank, Voice>;
  for (const key of ['roll', 'slide', 'axle'] as const) {
    voices[key] = startVoice(ctx, out, bank[key], TUNE[key]);
  }
  const targets: Record<string, number> = { roll: 0, slide: 0, axle: 0 };
  return {
    levels: () => ({ ...targets }),
    update(car, now) {
      const speed = Math.hypot(car.vx, car.vy), kind = surfaceSound(soundSurfaceId(car));
      const voiceKey = speed >= MIN_MS && kind !== 'ice' ? rimVoiceOf(car) : null;
      const isSoft = kind !== 'hard';
      const share = Math.min(1, speed * 3.6 / FULL_KMH);
      const wheel = Math.max(0.5, speed / (2 * Math.PI * (car.spec?.wheelR ?? WHEEL_R_M)));
      for (const key of ['roll', 'slide', 'axle'] as const) {
        const tune = TUNE[key], voice = voices[key];
        const heard = key === voiceKey ? (tune.gain[0] + (tune.gain[1] - tune.gain[0]) * share)
          * (isSoft ? tune.softShare : 1) * MASTER : 0;
        targets[key] = heard;
        voice.level.gain.setTargetAtTime(heard, now, LEVEL_TC_S);
        voice.source.playbackRate.setTargetAtTime(
          tune.rate[0] + (tune.rate[1] - tune.rate[0]) * share, now, FOLLOW_TC_S);
        voice.filter.frequency.setTargetAtTime(isSoft ? tune.softHz : OPEN_HZ, now, FOLLOW_TC_S);
        if (voice.wobble) voice.wobble.frequency.setTargetAtTime(wheel, now, FOLLOW_TC_S);
      }
    },
  };
}

// the game's voices, once the loops are loaded
let bank: RimBank | 'loading' | 'failed' | null = null;
let voices: RimVoices | null = null;
let voicesCtx: BaseAudioContext | null = null;

/**
 * One frame of the rim sounds for your car (audio.ts).
 * @param ctx the audio context
 * @param out the CAR group
 * @param car your car
 * @param now audio clock time, s
 */
export function updateRimSounds(ctx: AudioContext, out: AudioNode, car: RimCar,
  now: number): void {
  if (bank === null) {
    bank = 'loading';
    loadWithRetry(() => loadRimBank(ctx)).then((loaded) => { bank = loaded; })
      .catch(() => { bank = 'failed'; });
  }
  if (bank === 'loading' || bank === 'failed') return;
  if (!voices || voicesCtx !== ctx) {
    voices = createRimVoices(ctx, out, bank);
    voicesCtx = ctx;
  }
  voices.update(car, now);
}

/**
 * The rim voices' target levels (tools).
 * @returns the levels by voice, or null before they exist
 */
export function rimDebug(): Record<string, number> | null {
  return voices ? voices.levels() : null;
}

onAudioReset(() => { bank = null; voices = null; voicesCtx = null; });
