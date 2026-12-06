// audioroad.ts - THE ROAD SOUNDS, REAL RECORDINGS (?roadsfx, owner 12-06): the tyre squeal, the
// gravel and grass rolling and the kerb / bump thumps of the player's car, in place of audio.ts's
// filtered white noise. The files are tools/lib/roadfx.mjs's bake (assets/sound/roadfx/, listed in
// the manifest's "roadfx"), loaded once on first use; until they are there audio.ts plays the old
// voices. They play into the CAR group as the old ones did.
//  - SQUEAL: four looping recordings crossfaded (equal power) by the KIND of slide, each loop
//    started at a random offset; the level is the old voice's own (slipDemand, its threshold and
//    speed ramp), so it fires exactly when the old one did - on HARD surfaces only.
//  - SURFACE LOOPS: gravel and grass, their level rising with speed (the old voice's ramps and
//    caps as the shape) and with sliding. Plain tarmac keeps audio.ts's old subtle road hiss for
//    now (no recording yet).
//  - BUMPS: a thump per hit (front / rear) where a wheel's vertical speed spikes; on a striped
//    kerb one per stripe passed, alternating front and rear.
import { bufferOfWav } from './audiosamples.ts';
import { SOUND_BASE } from './audionew.ts';
import { KERB_TOOTH_M as KERB_STRIPE_M } from './world/bounds.ts';

/** What the road voices read of the car. */
export interface RoadCar {
  vx: number; vy: number; yawRate?: number;
  groundVF?: number; groundVR?: number;
  surface?: { id: string; under?: string };
  t?: { satF?: number; satR?: number; slipSpeedF?: number; slipSpeedR?: number;
    lockedF?: boolean; lockedR?: boolean; vLong?: number; vLat?: number;
    ax?: number };
}

/** How a surface sounds: squealing tarmac, a loop, or nothing (ice). */
export type SurfaceSound = 'hard' | 'gravel' | 'grass' | 'none';

// THE SURFACE CLASSES, as data (rule 12: tools/roadsurfaces.mjs walks every SURFACES id and prints
// its class). HARD: the tyres squeal, the old road hiss stays. The loops: how rolling on it sounds.
// ICE: nothing - no squeal, no loop (owner: never on soft surfaces, none on ice and snow).
// 'rally' is the old voices' name for gravel (no surface of that id exists today); 'trap' is the
// gravel trap (world/surfaces.ts SURFACE_TRAP); an oil patch or a puddle (world/wet.ts) sounds as
// the ground under it (its `under`).
const HARD_SURFACES = ['lab', 'racetarmac', 'tarmac', 'wet', 'broken', 'concrete', 'kerb'];
const GRAVEL_SURFACES = ['gravel', 'rally', 'dirt', 'sand', 'snow', 'packedSnow', 'trap'];
const GRASS_SURFACES = ['grass', 'grassShort', 'grassLong', 'bush', 'mud', 'thickMud'];

/**
 * The surface id a car's sounds go by: an oil patch or a puddle is the ground under it.
 * @param car the car
 * @returns the id (tarmac with no surface)
 */
export function soundSurfaceId(car: Pick<RoadCar, 'surface'>): string {
  return car.surface ? car.surface.under ?? car.surface.id : 'tarmac';
}

/**
 * How a surface sounds.
 * @param surfId the surface id under the car
 * @returns its class
 */
export function surfaceSound(surfId: string): SurfaceSound {
  if (HARD_SURFACES.includes(surfId)) return 'hard';
  if (GRAVEL_SURFACES.includes(surfId)) return 'gravel';
  if (GRASS_SURFACES.includes(surfId)) return 'grass';
  return 'none';
}

// the old squeal trigger (audio.ts's own numbers): the demand where it starts, hard surfaces; its
// gain per unit of demand over it, the speed that ramps it in (m/s), and its cap
const SQUEAL_THRESH = 0.62, SQUEAL_SLOPE = 0.48, SQUEAL_RAMP_MS = 5.5, SQUEAL_CAP = 0.42;
// m/s: below this speed nothing squeals
const SQUEAL_MIN_MS = 1.8;
// the squeal files at their cap: 1 = the baked RMS (-18 dBFS)
const SQUEAL_GAIN = 1.4;
// the time constant of every level, s
const GLIDE_S = 0.05;
// the slide's kinds (see slideWeights): beta rad and yaw rad/s
const SLIDE_BETA_FROM = 0.2, SLIDE_BETA_TO = 0.5, SPIN_BETA_FROM = 0.6, SPIN_BETA_TO = 1.0;
const SPIN_YAW_FROM = 0.8, SPIN_YAW_TO = 1.5;
// m/s^2 (0.3 g) of deceleration that makes the squeal a braking one
const BRAKING_MS2 = 3;
// the surface loops: per surface the speed ramp and cap of the old voice, the loop's share of it.
// GRAVEL: the old cap was 0.28 (owner: "might be slightly loud"): 0.70 of that, 0.20
const LOOP_GAIN = 2.2;
const GRAVEL_RAMP = { k: 0.010, cap: 0.20 }, DIRT_RAMP = { k: 0.0085, cap: 0.17 };
const GRASS_RAMP = { k: 0.009, cap: 0.18 };
// more level while sliding on it: + this share of the level per unit of slip demand over 0.5
const LOOP_SLIDE_BOOST = 0.8;
// the bump thump: the old voice's 0.35 m/s vertical speed starts it; level 0.2 there, rising
// 0.35 a m/s to 1; the same axle again no sooner than this, s (rough ground rattles on)
const BUMP_FROM_MS = 0.35, BUMP_BASE = 0.2, BUMP_SLOPE = 0.35, BUMP_REFRACT_S = 0.2;
const BUMP_MIN_SPEED_MS = 2.0, BUMP_GAIN = 0.9;

/** The loaded files. */
interface RoadBank {
  squeal: AudioBuffer[]; gravel: AudioBuffer; grass: AudioBuffer; bumpFront: AudioBuffer;
  bumpRear: AudioBuffer;
}
/** The squeal kinds, in the order of the files: lateral, brake, slide, spin. */
const KINDS = ['lateral', 'brake', 'slide', 'spin'] as const;
/** One looping voice. */
interface LoopVoice { source: AudioBufferSourceNode; gain: GainNode }
/** What the tools read: the levels last set, and the counts. */
export interface RoadDebug {
  squeal: number[]; level: number; gravel: number; grass: number; thumps: number;
  kerbThumps: number; weights: number[];
}
/** The session: the voices, once loaded. */
interface Road {
  bank: RoadBank; squeal: LoopVoice[]; gravel: LoopVoice; grass: LoopVoice; out: AudioNode;
  ctx: AudioContext; lastNow: number; wasF: boolean; wasR: boolean; lastF: number; lastR: number;
  kerbMetres: number; kerbFront: boolean; debug: RoadDebug;
}

let road: Road | null = null;
let state: 'idle' | 'loading' | 'ready' | 'failed' = 'idle';
let bankLoaded: RoadBank | null = null;
// a small generator (Math.random is the sim's stream)
let seed = 20240607;

/**
 * A random number 0..1 (a small generator, not the sim's Math.random).
 * @returns 0..1
 */
function randomUnit(): number {
  seed = (seed * 1103515245 + 12345) & 0x7fffffff;
  return seed / 0x7fffffff;
}

/**
 * Loads the files once (the manifest's roadfx).
 * @param ctx the context
 */
function loadRoad(ctx: AudioContext): void {
  state = 'loading';
  const grab = async (rel: string) =>
    bufferOfWav(ctx, await (await fetch(SOUND_BASE + rel)).arrayBuffer());
  fetch(SOUND_BASE + 'manifest.json').then((res) => res.json()).then(async (man) => {
    const files = man.roadfx as { squeal: Record<string, string>; gravel: string; grass: string;
      bump: { front: string; rear: string } };
    const [squeal, gravel, grass, bumpFront, bumpRear] = await Promise.all([
      Promise.all(KINDS.map((kind) => grab(files.squeal[kind]))), grab(files.gravel),
      grab(files.grass),
      grab(files.bump.front), grab(files.bump.rear)]);
    bankLoaded = { squeal, gravel, grass, bumpFront, bumpRear };
    state = 'ready';
  }).catch(() => { state = 'failed'; });
}

/**
 * A looping voice at a random point of its file, silent.
 * @param ctx the context
 * @param out where it plays
 * @param buffer the loop
 * @returns the voice
 */
function startLoop(ctx: AudioContext, out: AudioNode, buffer: AudioBuffer): LoopVoice {
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const gain = ctx.createGain();
  gain.gain.value = 0;
  source.connect(gain);
  gain.connect(out);
  source.start(0, randomUnit() * buffer.duration);
  return { source, gain };
}

/**
 * The old squeal voice's demand: 1 = the friction limit (audio.ts used this inline).
 * @param telem the car's telemetry
 * @returns the slip demand
 */
export function slipDemandOf(telem: NonNullable<RoadCar['t']>): number {
  const latSlip = Math.max(Math.abs(telem.satF || 0), Math.abs(telem.satR || 0));
  const longSlip = Math.max(Math.abs(telem.slipSpeedF || 0), Math.abs(telem.slipSpeedR || 0));
  const isLocked = Boolean(telem.lockedF || telem.lockedR);
  return Math.max(latSlip, Math.min(2.5, longSlip / 3.5), isLocked ? 1.6 : 0);
}

const smooth = (value: number, start: number, end: number) => {
  const unit = Math.max(0, Math.min(1, (value - start) / (end - start)));
  return unit * unit * (3 - 2 * unit);
};

/**
 * How much of each kind of slide there is (lateral, brake, slide, spin; they sum to 1 when any):
 * a SPIN is a high yaw rate with the car past ~35-60 deg of body slip; a big SLIDE is body slip
 * past ~11-29 deg (a drift, control going); LOCKED / longitudinal slip is the brake scrub; the
 * rest is the cornering squeal.
 * @param car the car
 * @returns the weights
 */
export function slideWeights(car: RoadCar): number[] {
  const telem = car.t || {};
  const beta = Math.abs(Math.atan2(telem.vLat || 0, Math.abs(telem.vLong || 0) + 0.5));
  const yaw = Math.abs(car.yawRate || 0);
  const spin = smooth(yaw, SPIN_YAW_FROM, SPIN_YAW_TO) * smooth(beta, SPIN_BETA_FROM, SPIN_BETA_TO);
  const slide = (1 - spin) * smooth(beta, SLIDE_BETA_FROM, SLIDE_BETA_TO);
  const longSlip = Math.max(Math.abs(telem.slipSpeedF || 0), Math.abs(telem.slipSpeedR || 0));
  // (decelerating past BRAKING_MS2: wheelspin under power and a locked handbrake wheel are not
  // the brake scrub)
  const braking = (telem.ax ?? 0) < -BRAKING_MS2;
  const lockedUp = Boolean(telem.lockedF || telem.lockedR);
  const brakeShare = !braking ? 0 : lockedUp ? 1 : smooth(longSlip, 1.0, 3.5);
  const brake = (1 - spin - slide) * brakeShare;
  const lateral = Math.max(0, 1 - spin - slide - brake);
  return [lateral, brake, slide, spin];
}

/**
 * The squeal voices for a frame: the level (the old trigger, hard surfaces only) split over the
 * kinds equal-power.
 * @param voices the voices
 * @param car the car
 * @param hard whether the surface is hard
 * @param speed m/s
 * @param now audio clock time
 */
function stepSqueal(voices: Road, car: RoadCar, hard: boolean, speed: number, now: number): void {
  const demand = slipDemandOf(car.t || {});
  let level = 0;
  if (hard && speed > SQUEAL_MIN_MS && demand > SQUEAL_THRESH) {
    level = Math.min(SQUEAL_CAP, (demand - SQUEAL_THRESH) * SQUEAL_SLOPE
      * Math.min(1, speed / SQUEAL_RAMP_MS));
  }
  const weights = slideWeights(car);
  const total = weights.reduce((sum, val) => sum + val, 0) || 1;
  voices.debug.level = level;
  voices.debug.weights = weights;
  voices.squeal.forEach((voice, i) => {
    const target = level * SQUEAL_GAIN * Math.sqrt(weights[i] / total);
    voices.debug.squeal[i] = target;
    voice.gain.gain.setTargetAtTime(target, now, GLIDE_S);
  });
}

/**
 * The gravel and grass loops for a frame: the old ramp by speed, more when sliding.
 * @param voices the voices
 * @param car the car
 * @param surfId the surface id
 * @param speed m/s
 * @param now audio clock time
 */
function stepLoops(voices: Road, car: RoadCar, surfId: string, speed: number, now: number): void {
  const kind = surfaceSound(surfId);
  const ramp = surfId === 'dirt' || surfId === 'mud' || surfId === 'thickMud' ? DIRT_RAMP
    : kind === 'gravel' ? GRAVEL_RAMP : GRASS_RAMP;
  let level = speed > 1 && (kind === 'gravel' || kind === 'grass')
    ? Math.min(ramp.cap, speed * ramp.k) : 0;
  const slide = Math.max(0, slipDemandOf(car.t || {}) - 0.5);
  level *= 1 + LOOP_SLIDE_BOOST * Math.min(1, slide);
  const gravel = kind === 'gravel' ? level * LOOP_GAIN : 0;
  const grass = kind === 'grass' ? level * LOOP_GAIN : 0;
  voices.debug.gravel = gravel;
  voices.debug.grass = grass;
  voices.gravel.gain.gain.setTargetAtTime(gravel, now, GLIDE_S);
  voices.grass.gain.gain.setTargetAtTime(grass, now, GLIDE_S);
  const rate = 0.85 + Math.min(0.35, speed * 0.012);
  voices.gravel.source.playbackRate.setTargetAtTime(rate, now, GLIDE_S);
  voices.grass.source.playbackRate.setTargetAtTime(rate, now, GLIDE_S);
}

/**
 * One thump.
 * @param voices the voices
 * @param front the front's file, else the rear's
 * @param level 0..1
 * @param now audio clock time
 */
function thump(voices: Road, front: boolean, level: number, now: number): void {
  const source = voices.ctx.createBufferSource();
  source.buffer = front ? voices.bank.bumpFront : voices.bank.bumpRear;
  const gain = voices.ctx.createGain();
  gain.gain.value = Math.min(1, level) * BUMP_GAIN;
  source.connect(gain);
  gain.connect(voices.out);
  source.start(now);
  voices.debug.thumps++;
}

/**
 * The thumps for a frame: a wheel's vertical speed crossing the old 0.35 m/s is a hit; on a
 * kerb one per stripe passed instead, alternating front and rear.
 * @param voices the voices
 * @param car the car
 * @param surfId the surface id
 * @param speed m/s
 * @param now audio clock time
 */
function stepBumps(voices: Road, car: RoadCar, surfId: string, speed: number, now: number): void {
  const frameS = Math.max(0, Math.min(0.1, now - voices.lastNow));
  if (surfId === 'kerb' && speed > BUMP_MIN_SPEED_MS) {
    voices.kerbMetres += speed * frameS;
    while (voices.kerbMetres >= KERB_STRIPE_M) {
      voices.kerbMetres -= KERB_STRIPE_M;
      thump(voices, voices.kerbFront, Math.min(0.8, 0.35 + 0.03 * speed), now);
      voices.kerbFront = !voices.kerbFront;
      voices.debug.kerbThumps++;
    }
    voices.wasF = voices.wasR = true;   // (no second thump from the kerb's own vertical spikes)
    return;
  }
  voices.kerbMetres = 0;
  const vertF = Math.abs(car.groundVF || 0), vertR = Math.abs(car.groundVR || 0);
  const hitF = vertF > BUMP_FROM_MS, hitR = vertR > BUMP_FROM_MS;
  const fast = speed > BUMP_MIN_SPEED_MS;
  if (fast && hitF && !voices.wasF && now - voices.lastF > BUMP_REFRACT_S) {
    thump(voices, true, BUMP_BASE + BUMP_SLOPE * (vertF - BUMP_FROM_MS), now);
    voices.lastF = now;
  }
  if (fast && hitR && !voices.wasR && now - voices.lastR > BUMP_REFRACT_S) {
    thump(voices, false, BUMP_BASE + BUMP_SLOPE * (vertR - BUMP_FROM_MS), now);
    voices.lastR = now;
  }
  voices.wasF = hitF;
  voices.wasR = hitR;
}

/**
 * One frame of the road voices for the player's car.
 * @param ctx the audio context
 * @param out the node to play into (the CAR group)
 * @param car the car
 * @param now audio clock time, s
 * @returns true when the recordings play (the old voices stay quiet); false while they load
 */
export function updateRoadSounds(ctx: AudioContext, out: AudioNode, car: RoadCar,
  now: number): boolean {
  if (state === 'idle') loadRoad(ctx);
  if (state !== 'ready' || !bankLoaded) return false;
  if (!road || road.ctx !== ctx) {
    road = { bank: bankLoaded, ctx, out, lastNow: now, wasF: false, wasR: false, lastF: -9,
      lastR: -9, kerbMetres: 0, kerbFront: true,
      squeal: bankLoaded.squeal.map((buffer) => startLoop(ctx, out, buffer)),
      gravel: startLoop(ctx, out, bankLoaded.gravel), grass: startLoop(ctx, out, bankLoaded.grass),
      debug: { squeal: [0, 0, 0, 0], level: 0, gravel: 0, grass: 0, thumps: 0, kerbThumps: 0,
        weights: [0, 0, 0, 0] } };
  }
  const surfId = soundSurfaceId(car);
  const speed = Math.hypot(car.vx, car.vy);
  stepSqueal(road, car, surfaceSound(surfId) === 'hard', speed, now);
  stepLoops(road, car, surfId, speed, now);
  stepBumps(road, car, surfId, speed, now);
  road.lastNow = now;
  return true;
}

/**
 * What the road voices are doing (the tools read it).
 * @returns the levels and counts, or null before they play
 */
export function roadDebug(): RoadDebug | null {
  return road ? road.debug : null;
}
