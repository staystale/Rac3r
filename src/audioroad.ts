// audioroad.ts - THE ROAD SOUNDS, REAL RECORDINGS (owner 12-06): the tyre squeal, the
// gravel and grass rolling and the kerb / bump thumps of the player's car, in place of audio.ts's
// filtered white noise. The files are tools/lib/roadfx.mjs's bake (assets/sound/roadfx/, listed in
// the manifest's "roadfx"), loaded once on first use; until they are there audio.ts plays the old
// voices. They play into the CAR group as the old ones did.
//  - SQUEAL: four looping recordings crossfaded (equal power) by the KIND of slide, each loop
//    started at a random offset; the level is the old voice's own (slipDemand, its threshold and
//    speed ramp), so it fires exactly when the old one did - on HARD surfaces only.
//  - SURFACE LOOPS: gravel and grass, their level rising with speed (the old voice's ramps and
//    caps as the shape) and with sliding. TARMAC: the road's roll (roll-1), not the old hiss.
//  - RAIN: two loops (light, heavy) crossfaded by WEATHER.rain into the WORLD group.
//  - BUMPS: a thump per hit (front / rear) where a wheel's vertical speed spikes; on a striped
//    kerb one per stripe passed, alternating front and rear.
import { audioRandom } from './audiorandom.ts';
import { FIX } from './core/fixes.ts';
import { fetchManifest, grabSound } from './audiosamples.ts';
import { onAudioReset } from './audioreset.ts';
import { DECODE_PRIORITY } from './audiodecode.ts';
import { SOUND_BASE } from './audionew.ts';
import { stepVaried, variedVoiceCount } from './audiosurfacevar.ts';
import type { VariedLoop } from './audiosurfacevar.ts';
import { makeSurfaceSets, stepSurfaceSets, surfaceKeyOf } from './audiosurfaceset.ts';
import type { SurfaceSets } from './audiosurfaceset.ts';
import { KERB_TOOTH_M as KERB_STRIPE_M } from './world/bounds.ts';

/** What the road voices read of the car. */
export interface RoadCar {
  vx: number; vy: number; yawRate?: number;
  groundVF?: number; groundVR?: number;
  surface?: { id: string; under?: string };
  t?: { satF?: number; satR?: number; slipSpeedF?: number; slipSpeedR?: number;
    lockedF?: boolean; lockedR?: boolean; vLong?: number; vLat?: number;
    ax?: number; absWorking?: boolean };
  /** the ABS valve's release count, rising with each pulse (vehicle.ts absPulses) */
  absPulses?: number;
}

/** How a surface sounds: squealing tarmac, a rolling loop, snow's crunch, ice's hiss. */
export type SurfaceSound = 'hard' | 'gravel' | 'grass' | 'snow' | 'ice' | 'none';

// THE SURFACE CLASSES, as data (rule 12: tools/roadsurfaces.mjs walks every SURFACES id and prints
// its class). HARD: the tyres squeal and the road rolls. The loops: how rolling on it sounds. SNOW:
// three crunch loops by speed. ICE: its slide hiss only. Never a squeal off the hard ground.
// 'rally' is the old voices' name for gravel (no surface of that id exists today); 'trap' is the
// gravel trap (world/surfaces.ts SURFACE_TRAP); an oil patch or a puddle (world/wet.ts) sounds as
// the ground under it (its `under`).
const HARD_SURFACES = ['lab', 'racetarmac', 'tarmac', 'wet', 'broken', 'concrete', 'kerb'];
const GRAVEL_SURFACES = ['gravel', 'rally', 'dirt', 'salt', 'saltlake', 'sand', 'trap'];
const SNOW_SURFACES = ['snow', 'packedSnow'];
const ICE_SURFACES = ['ice'];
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
  if (SNOW_SURFACES.includes(surfId)) return 'snow';
  if (ICE_SURFACES.includes(surfId)) return 'ice';
  return 'none';
}

// the old squeal trigger (audio.ts's own numbers): the demand where it starts, hard surfaces; its
// gain per unit of demand over it, the speed that ramps it in (m/s), and its cap
const SQUEAL_THRESH = 0.62, SQUEAL_SLOPE = 0.48, SQUEAL_RAMP_MS = 5.5, SQUEAL_CAP = 0.42;
// m/s: below this speed nothing squeals
const SQUEAL_MIN_MS = 1.8;
// the squeal files at their cap: 1 = the baked RMS (-18 dBFS); 1.1 is 2 dB under the first 1.4
const SQUEAL_GAIN = 1.1;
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
// (BUMP_GAIN 0.9 x 0.56 = -5 dB, sound polish pass: the kerb's thumps measured +4.4 dB against
// the i4 at cruise, the loudest road sound by 9 dB; now -0.3)
const BUMP_MIN_SPEED_MS = 2.0, BUMP_GAIN = 0.5;

/**
 * The loaded files, in GROUPS that arrive in this order and each play as soon as it is in (the
 * menu race's tarmac sounds do not wait for snow and ice): the squeals and the roll, then the
 * bumps, gravel and grass, then snow and ice. Until a group is in its surface is silent (no
 * placeholder): its fields are null or empty.
 */
interface RoadBank {
  squeal: AudioBuffer[]; roll: AudioBuffer | null;
  bumpFront: AudioBuffer | null; bumpRear: AudioBuffer | null;
  gravel: AudioBuffer | null; grass: AudioBuffer | null;
  snow: AudioBuffer[]; ice: AudioBuffer[];
  // the owner's picked variations and the stones, loaded last
  more: { gravel: AudioBuffer[]; dirt: AudioBuffer[]; grass: AudioBuffer[]; snow: AudioBuffer[];
    sand: AudioBuffer[]; mud: AudioBuffer[]; ping: AudioBuffer | null; thud: AudioBuffer | null;
    // (?soundvariants: the extra recordings, VariantFiles)
    extra: ExtraBuffers;
  } | null;
}
/** The squeal kinds, in the order of the files: lateral, brake, slide, spin. */
const KINDS = ['lateral', 'brake', 'slide', 'spin'] as const;
/** The extra recordings, loaded (the same keys as VariantFiles). */
interface ExtraBuffers { ice: AudioBuffer[]; mudBed: AudioBuffer[]; roll: AudioBuffer[] }
/** One looping voice. */
interface LoopVoice { source: AudioBufferSourceNode; gain: GainNode }
/**
 * Sets a surface loop's level (and pitch, when it follows speed).
 * @param loop the loop
 * @param level its level
 * @param rate the playback rate (1 for a loop that does not follow speed)
 * @param now audio clock time
 */
function driveLoop(loop: VariedLoop, level: number, rate: number, now: number,
  speed = 0): void {
  stepVaried(loop, level, rate, now, GLIDE_S, randomUnit, speed);
}

/**
 * How many surface voices play now (the cost: tools read it).
 * @returns the count over the varied loops, 0 until they are made
 */
export function surfaceVoiceCount(): number {
  if (!road || !road.sets) return 0;
  const loops = [...road.snow, ...road.ice, ...Object.values(road.sets.loops)];
  return loops.reduce((sum, loop) => sum + variedVoiceCount(loop), 0);
}
/** What the tools read: the levels last set, and the counts. */
export interface RoadDebug {
  squeal: number[]; level: number; gravel: number; grass: number; thumps: number;
  kerbThumps: number; weights: number[]; roll: number; rate: number; rainLight: number;
  rainHeavy: number; snow: number; snowWeights: number[]; ice: number;
}
/** The session: the voices, once loaded. */
interface Road {
  bank: RoadBank; squeal: LoopVoice[]; roll: LoopVoice; snow: VariedLoop[]; ice: VariedLoop[];
  // each ground's own varied loop (gravel, dirt, sand, grass, mud), the stones
  sets: SurfaceSets | null;
  out: AudioNode;
  ctx: AudioContext; lastNow: number; wasF: boolean; wasR: boolean; lastF: number; lastR: number;
  kerbMetres: number; kerbFront: boolean; debug: RoadDebug;
  // the last ABS pulse count seen and when it rose (the squeal's bursts)
  absSeen: number; absAt: number;
}

let road: Road | null = null;
let state: 'idle' | 'loading' | 'ready' | 'failed' = 'idle';
let bankLoaded: RoadBank | null = null;
// the rain's two loops, loaded FIRST and on their own (about 0.9 MB of the road bank's 4 MB):
// the rain plays as soon as they are in, not when every road file is (owner 12-06: it came in late)
let rainBank: { light: AudioBuffer; heavy: AudioBuffer } | null = null;
// (random numbers: audiorandom.ts, not the sim's Math.random)
const randomUnit = audioRandom;

/** The extra recordings by use (the manifest's roadfx variantsMore). */
interface VariantFiles { ice: string[]; mudBed: string[]; roll: string[] }

/** The road files by the manifest's roadfx. */
interface RoadFiles {
  squeal: Record<string, string>; gravel: string; grass: string; roll: string;
  variants?: { gravel: string[]; dirt: string[]; grass: string[]; snow: string[]; sand: string[];
    mud: string[]; stone: { ping: string; thud: string } };
  rain: { light: string; heavy: string }; snow: string[]; ice: string[];
  // (?soundvariants) the extra recordings
  variantsMore?: VariantFiles;
  bump: { front: string; rear: string };
}

/**
 * The extra recordings of ?soundvariants (tools/lib/variantbake.mjs): a second recording for each
 * ice speed band (in band order), more beds for mud, more rolls for tarmac.
 * @param files the manifest's roadfx
 * @returns the paths by use, none without the switch
 */
function extraFilesOf(files: RoadFiles): VariantFiles {
  return FIX.soundvariants && files.variantsMore ? files.variantsMore
    : { ice: [], mudBed: [], roll: [] };
}

/**
 * The variation files (the owner's picks) and the stones.
 * @param files the manifest's roadfx
 * @returns the paths, none when the manifest has no variants
 */
function variantFiles(files: RoadFiles): string[] {
  const more = files.variants;
  return more ? [...more.gravel, ...more.dirt, ...more.snow, ...more.sand, ...more.mud,
    more.stone.ping, more.stone.thud, ...Object.values(extraFilesOf(files)).flat()] : [];
}

/**
 * The road files in the order they are wanted before the first tap (audioprefetch.ts): the rain
 * first (it plays alone, as soon as it is in), then the tarmac the menu race drives on, then the
 * rest.
 * @param man the manifest
 * @returns the files under assets/sound/
 */
export function roadFilesInOrder(man: { roadfx?: unknown }): string[] {
  const files = man.roadfx as RoadFiles;
  return [files.rain.light, files.rain.heavy, files.roll,
    ...KINDS.map((kind) => files.squeal[kind]),
    files.bump.front, files.bump.rear, files.gravel, files.grass, ...files.snow, ...files.ice,
    ...variantFiles(files)];
}

// after a file fails: how many times the load is tried in all, and the wait between, s (what is
// in already is kept and plays on)
const LOAD_TRIES = 4, LOAD_RETRY_S = 5;
// counts the audio's resets: a retry waiting from before one is dropped
let loadEra = 0;

/**
 * Loads the files (the manifest's roadfx); again a little later when one fails.
 * @param ctx the context
 * @param pass which try this is, from 1
 */
function loadRoad(ctx: AudioContext, pass = 1): void {
  if (state !== 'ready') state = 'loading';
  const era = loadEra;
  // (the one loader, audiosamples.ts: the bytes may be in already, fetched before the first tap)
  const grab = (rel: string, priority: number = DECODE_PRIORITY.rest) =>
    grabSound(ctx, SOUND_BASE, rel, priority);
  const grabNow = (rel: string) => grab(rel, DECODE_PRIORITY.road);
  fetchManifest(SOUND_BASE).then(async (man) => {
    const files = man.roadfx as RoadFiles;
    const [rainLoopLight, rainLoopHeavy] =
      await Promise.all([grabNow(files.rain.light), grabNow(files.rain.heavy)]);
    rainBank = { light: rainLoopLight, heavy: rainLoopHeavy };
    // (the rain is in; every other fetch starts now, in the order wanted; each group is decoded and
    // played as soon as ITS files are in)
    const core = Promise.all([Promise.all(KINDS.map((kind) => grabNow(files.squeal[kind]))),
      grabNow(files.roll)]);
    const ground = Promise.all([grab(files.bump.front), grab(files.bump.rear), grab(files.gravel),
      grab(files.grass)]);
    const cold = Promise.all([Promise.all(files.snow.map(grab)), Promise.all(files.ice.map(grab))]);
    const more = files.variants;
    const extra = more ? Promise.all([Promise.all(more.gravel.map(grab)),
      Promise.all(more.dirt.map(grab)), Promise.all(more.grass.map(grab)),
      Promise.all(more.snow.map(grab)), Promise.all(more.sand.map(grab)),
      Promise.all(more.mud.map(grab)), grab(more.stone.ping), grab(more.stone.thud),
      Promise.all(Object.values(extraFilesOf(files)).map((list) => Promise.all(list.map(grab))))])
      : null;
    // (a group that fails while an earlier one is waited for is caught below, in its turn)
    for (const group of [core, ground, cold, extra]) group?.catch(() => {});
    const bank: RoadBank = bankLoaded ?? { squeal: [], roll: null, bumpFront: null,
      bumpRear: null, gravel: null,
      grass: null, snow: [], ice: [], more: null };
    bankLoaded = bank;
    [bank.squeal, bank.roll] = await core;
    state = 'ready';
    [bank.bumpFront, bank.bumpRear, bank.gravel, bank.grass] = await ground;
    [bank.snow, bank.ice] = await cold;
    if (extra) {
      const [gravel, dirt, grass, snow, sand, mud, ping, thud, [ice, mudBed, roll]] = await extra;
      bank.more = { gravel, dirt, grass, snow, sand, mud, ping, thud,
        extra: { ice, mudBed, roll } };
    }
  }).catch(() => {
    if (era !== loadEra) return;
    if (pass < LOAD_TRIES) {
      setTimeout(() => { if (era === loadEra) loadRoad(ctx, pass + 1); }, LOAD_RETRY_S * 1000);
    } else if (state !== 'ready') state = 'failed';
  });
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
 * The squeal level of a car (the old trigger): 0 off the hard ground, under SQUEAL_MIN_MS or
 * under the slip threshold, else up to SQUEAL_CAP. Your car and the AI cars' squeals use it.
 * @param car the car
 * @param hard whether the surface is hard
 * @param speed m/s
 * @returns the level, 0..SQUEAL_CAP
 */
export function squealLevelOf(car: RoadCar, hard: boolean, speed: number): number {
  const demand = slipDemandOf(car.t || {});
  if (!hard || speed <= SQUEAL_MIN_MS || demand <= SQUEAL_THRESH) return 0;
  return Math.min(SQUEAL_CAP, (demand - SQUEAL_THRESH) * SQUEAL_SLOPE
    * Math.min(1, speed / SQUEAL_RAMP_MS));
}

/**
 * The four squeal loops once the road files are in (the AI cars' squeal plays the same ones).
 * @returns the loops (lateral, brake, slide, spin), or null while they load
 */
export function squealBuffers(): AudioBuffer[] | null {
  return state === 'ready' && bankLoaded ? bankLoaded.squeal : null;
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
  let level = squealLevelOf(car, hard, speed);
  const weights = slideWeights(car);
  // ABS CYCLING: no sound of its own - the brake squeal comes in short bursts with
  // the ABS rhythm (a burst at each valve release, dying away before the next), not a screech
  const absGate = hard && speed > SQUEAL_MIN_MS ? absBurstGate(voices, car, now) : -1;
  if (absGate >= 0) {
    level = ABS_SQUEAL_LEVEL * absGate;
    weights.fill(0);
    weights[1] = 1;
  }
  const total = weights.reduce((sum, val) => sum + val, 0) || 1;
  voices.debug.level = level;
  voices.debug.weights = weights;
  voices.squeal.forEach((voice, i) => {
    const target = level * SQUEAL_GAIN * Math.sqrt(weights[i] / total);
    voices.debug.squeal[i] = target;
    voice.gain.gain.setTargetAtTime(target, now, absGate >= 0 ? ABS_GLIDE_S : GLIDE_S);
  });
}

// the ABS squeal's bursts: the level at a burst's start (the brake squeal's loop at this share of
// its cap), how fast a burst dies (time constant, s) and the quicker glide that lets a 30 ms burst
// through (the usual GLIDE_S would blur 10-18 pulses a second into a hum)
// (+4 dB, owner 12-07: the brake squeal and the ABS bursts)
const ABS_SQUEAL_BOOST_DB = 4;
const ABS_SQUEAL_LEVEL = 0.3 * 10 ** (ABS_SQUEAL_BOOST_DB / 20);
const ABS_BURST_TC_S = 0.03, ABS_GLIDE_S = 0.008;

/**
 * The gate of the ABS squeal: 1 as a pulse of the valve is seen, falling away after it; -1 when
 * the ABS is not cycling.
 * @param voices the road voices (they keep the last pulse count)
 * @param car the car
 * @param now audio clock time, s
 * @returns 0..1, or -1 for no ABS squeal
 */
function absBurstGate(voices: Road, car: RoadCar, now: number): number {
  if (!car.t || !car.t.absWorking) return -1;
  const pulses = car.absPulses ?? 0;
  if (pulses !== voices.absSeen) {
    voices.absSeen = pulses;
    voices.absAt = now;
  }
  return Math.exp(-(now - voices.absAt) / ABS_BURST_TC_S);
}

/**
 * Which ground loop a surface plays on (the varied loops).
 * @param kind the surface's class
 * @param surfId the surface id
 * @returns the key, or null for no ground loop
 */
function groundKeyOf(kind: SurfaceSound, surfId: string) {
  return kind === 'gravel' || kind === 'grass' ? surfaceKeyOf(surfId, kind === 'gravel') : null;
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
  const rate = 0.85 + Math.min(0.35, speed * 0.012);
  // (the ground under the wheels has its own varied loop, the others none; the files are in a
  // little after the squeals and the roll: silent until then)
  if (!voices.sets) return;
  stepSurfaceSets(voices.sets, groundKeyOf(kind, surfId), gravel + grass, rate, speed, now,
    GLIDE_S, randomUnit, Math.min(1, slide));
}

// SNOW: three crunch loops (slow, medium, fast footsteps) crossfaded by speed - each at its own
// speed (m/s: 11 km/h, 40 km/h, 80 km/h), linear between neighbours, equal-power - at the gravel's
// level shape (speed ramp, a rise when sliding); the files are quiet, so SNOW_GAIN
const SNOW_AT_MS = [3, 11, 22], SNOW_RAMP = { k: 0.010, cap: 0.20 }, SNOW_GAIN = 4.0;
// ICE: its slide hiss (generated from the old slide recipe), slow then medium by speed (m/s); the
// level is the SQUEAL's trigger (it is the ice's slide sound), and a faint hiss while rolling
const ICE_AT_MS = [5, 15], ICE_GAIN = 0.7, ICE_ROLL_K = 0.004, ICE_ROLL_CAP = 0.05;

/**
 * Equal-power weights of loops that sit at speeds, linear between neighbours.
 * @param speed m/s
 * @param points the speeds each loop is at, rising
 * @returns the gain share of each (the squares sum to 1)
 */
export function crossfadeBySpeed(speed: number, points: number[]): number[] {
  const share = points.map(() => 0);
  if (speed <= points[0]) share[0] = 1;
  else if (speed >= points[points.length - 1]) share[points.length - 1] = 1;
  else {
    const next = points.findIndex((point) => point >= speed);
    const unit = (speed - points[next - 1]) / (points[next] - points[next - 1]);
    share[next - 1] = 1 - unit;
    share[next] = unit;
  }
  return share.map((value) => Math.sqrt(value));
}

/**
 * The snow crunch and the ice hiss for a frame.
 * @param voices the voices
 * @param car the car
 * @param kind the surface's class
 * @param speed m/s
 * @param now audio clock time
 */
function stepSnowIce(voices: Road, car: RoadCar, kind: SurfaceSound, speed: number,
  now: number): void {
  const demand = slipDemandOf(car.t || {});
  let snow = 0, ice = 0;
  if (kind === 'snow' && speed > 1) {
    const slide = Math.max(0, demand - 0.5);
    const boost = 1 + LOOP_SLIDE_BOOST * Math.min(1, slide);
    snow = Math.min(SNOW_RAMP.cap, speed * SNOW_RAMP.k) * boost * SNOW_GAIN;
  }
  if (kind === 'ice' && speed > 1) {
    const slides = speed > SQUEAL_MIN_MS && demand > SQUEAL_THRESH
      ? Math.min(SQUEAL_CAP, (demand - SQUEAL_THRESH) * SQUEAL_SLOPE
        * Math.min(1, speed / SQUEAL_RAMP_MS)) : 0;
    ice = (Math.min(ICE_ROLL_CAP, speed * ICE_ROLL_K) + slides) * ICE_GAIN;
  }
  const snowShare = crossfadeBySpeed(speed, SNOW_AT_MS);
  const iceShare = crossfadeBySpeed(speed, ICE_AT_MS);
  voices.debug.snow = snow;
  voices.debug.snowWeights = snowShare;
  voices.debug.ice = ice;
  voices.snow.forEach((voice, i) => driveLoop(voice, snow * snowShare[i], 1, now, speed));
  voices.ice.forEach((voice, i) => driveLoop(voice, ice * iceShare[i], 1, now, speed));
}

// THE ROAD'S ROLL on hard ground: the old hiss's speed ramp (0.003 a m/s) a little steeper and
// with a higher cap, so a motorway speed is present (0.18 at 40 m/s = 144 km/h; the old cap was
// 0.08); the file is quiet (-27 dBFS RMS), so LOOP gain; its pitch rises 0.9 -> 1.1 over 42 m/s
const ROLL_K = 0.0045, ROLL_CAP = 0.18, ROLL_GAIN = 3.5;
const ROLL_RATE_LOW = 0.9, ROLL_RATE_SPAN = 0.2, ROLL_RATE_MS = 42;

/**
 * The tarmac roll for a frame (hard surfaces only).
 * @param voices the voices
 * @param hard whether the surface is hard
 * @param speed m/s
 * @param now audio clock time
 */
function stepRoll(voices: Road, hard: boolean, speed: number, now: number): void {
  const level = hard && speed > 1 ? Math.min(ROLL_CAP, speed * ROLL_K) * ROLL_GAIN : 0;
  const rate = ROLL_RATE_LOW + ROLL_RATE_SPAN * Math.min(1, speed / ROLL_RATE_MS);
  voices.debug.roll = level;
  voices.debug.rate = rate;
  // (?soundvariants: once the extra rolls are in, the roll is a varied loop over all of them and
  // the single voice goes quiet)
  const varied = voices.sets?.roll;
  if (varied) {
    stepVaried(varied, level, rate, now, GLIDE_S, randomUnit, speed);
    voices.roll.gain.gain.setTargetAtTime(0, now, GLIDE_S);
    return;
  }
  voices.roll.gain.gain.setTargetAtTime(level, now, GLIDE_S);
  voices.roll.source.playbackRate.setTargetAtTime(rate, now, GLIDE_S);
}

/**
 * One thump.
 * @param voices the voices
 * @param front the front's file, else the rear's
 * @param level 0..1
 * @param now audio clock time
 */
function thump(voices: Road, front: boolean, level: number, now: number): void {
  const buffer = front ? voices.bank.bumpFront : voices.bank.bumpRear;
  if (!buffer) return;
  const source = voices.ctx.createBufferSource();
  source.buffer = buffer;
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
 * Starts loading the road recordings (the rain loops with them) as soon as the audio context
 * exists, so they are ready by the time a level appears - not on the first frame of a race (owner
 * 12-06: the rain came in late). Harmless to call again.
 * @param ctx the context
 */
export function preloadRoad(ctx: AudioContext): void {
  if (state === 'idle') loadRoad(ctx);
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
      lastR: -9, kerbMetres: 0, kerbFront: true, absSeen: 0, absAt: -9,
      squeal: bankLoaded.squeal.map((buffer) => startLoop(ctx, out, buffer)),
      roll: startLoop(ctx, out, bankLoaded.roll!), snow: [], ice: [], sets: null,
      debug: { squeal: [0, 0, 0, 0], level: 0, gravel: 0, grass: 0, thumps: 0, kerbThumps: 0,
        weights: [0, 0, 0, 0], roll: 0, rate: 1, rainLight: 0, rainHeavy: 0, snow: 0,
        snowWeights: [0, 0, 0], ice: 0 } };
  }
  growVoices(road);
  const surfId = soundSurfaceId(car);
  const speed = Math.hypot(car.vx, car.vy);
  stepSqueal(road, car, surfaceSound(surfId) === 'hard', speed, now);
  stepLoops(road, car, surfId, speed, now);
  stepSnowIce(road, car, surfaceSound(surfId), speed, now);
  stepRoll(road, surfaceSound(surfId) === 'hard', speed, now);
  stepBumps(road, car, surfId, speed, now);
  road.lastNow = now;
  return true;
}

/**
 * Starts the voices of the groups that have arrived since the last frame (gravel and grass, snow,
 * ice): each plays from the frame its files are in.
 * @param voices the road voices
 */
function growVoices(voices: Road): void {
  const { bank, ctx, out } = voices;
  // (every ground has its own varied loop over its own recordings (audiosurfaceset.ts), made
  // once all the files are in)
  if (voices.sets || !bank.gravel || !bank.grass || !bank.more || !bank.snow.length
    || !bank.ice.length) return;
  voices.sets = makeSurfaceSets(ctx, out, { gravel: bank.gravel, grass: bank.grass,
    roll: bank.roll, snow: bank.snow, ice: bank.ice, more: bank.more });
  voices.snow = voices.sets.snow;
  voices.ice = voices.sets.ice;
}

/**
 * What the road voices are doing (the tools read it).
 * @returns the levels and counts, or null before they play
 */
export function roadDebug(): RoadDebug | null {
  return road ? road.debug : null;
}

// RAIN (owner 12-06): WEATHER.rain 0..1 (0.45 a rain, 1 a heavy rain; world/weather.ts) crossfades
// the light and the heavy loop equal-power; the level rises over the light rain's range
// (RAIN_GAIN 0.7 x 0.63 = -4 dB, sound polish pass: light rain measured -4.6 dB and heavy -2.5 dB
// against the i4 at cruise, over the gravel loop; now -8.7 and -6.6)
const RAIN_LIGHT_AT = 0.45, RAIN_GAIN = 0.44;
// the glide of the rain's level: s (90% in 2.3 x this); quicker for the first RAIN_FIRST_S after
// the loops start, so a level that begins wet has its rain at once (owner 12-06)
const RAIN_GLIDE_S = 0.3, RAIN_FIRST_GLIDE_S = 0.12, RAIN_FIRST_S = 1.5;
/** The rain voices. */
interface Rain { ctx: AudioContext; light: LoopVoice; heavy: LoopVoice; born: number }
let rain: Rain | null = null;

/**
 * The rain loops for a frame, into the WORLD group.
 * @param ctx the audio context
 * @param out the node to play into (the WORLD group)
 * @param intensity WEATHER.rain, 0..1
 * @param now audio clock time, s
 */
export function updateRainSound(ctx: AudioContext, out: AudioNode, intensity: number,
  now: number): void {
  if (!rainBank) return;
  if (!rain || rain.ctx !== ctx) {
    rain = { ctx, light: startLoop(ctx, out, rainBank.light),
      heavy: startLoop(ctx, out, rainBank.heavy), born: now };
  }
  const level = Math.min(1, intensity / RAIN_LIGHT_AT) * RAIN_GAIN;
  const heavy = smooth(intensity, RAIN_LIGHT_AT, 1);
  const light = level * Math.sqrt(1 - heavy), full = level * Math.sqrt(heavy);
  const glide = now - rain.born < RAIN_FIRST_S ? RAIN_FIRST_GLIDE_S : RAIN_GLIDE_S;
  rain.light.gain.gain.setTargetAtTime(light, now, glide);
  rain.heavy.gain.gain.setTargetAtTime(full, now, glide);
  if (road) { road.debug.rainLight = light; road.debug.rainHeavy = full; }
}

onAudioReset(() => {
  loadEra++;
  road = null;
  state = 'idle';
  bankLoaded = null;
  rainBank = null;
  rain = null;
});
