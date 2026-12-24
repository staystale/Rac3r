// ai/trafficQuirk.ts - THE TWO ODD DRIVERS of the highway traffic (owner 12-22 TRAFFIC MODS, 12-23
// TRAFFIC STYLES): a DRUNK DRIVER, on a scale of three levels, and a WOBBLER, who is hesitant -
// uneven speed, now and then a short slow-down, lane decisions made late. Both are made as a car
// joins the road (ai/trafficKinds.ts) by the style's driftShare and wobbleShare, on your way only.
// The three drunk levels, picked at random by the style's drunkMix (the hour shifts it):
//   SLIGHT  weaves slowly in its lane, at most WEAVE_M each side, a swing WEAVE_PERIOD_S or more,
//           DRIFT_SLOW_KMH slower than the rest (today's drifter, unchanged);
//   VERY    weaves wide (to VERY_WIDTH_M, over the lane line), twice as fast, its speed swinging
//           15 %, now and then one swing back at twice the rate, VERY_SLOW_KMH slower;
//   ASLEEP  holds its line, then every 15-40 s drifts steadily to one side at ASLEEP_RATE_MPS for
//           3-5 s, then jerks back in ASLEEP_JERK_S with a brake dab.
// Slight and very are FAIR: kept EDGE_KEEP_M in from the carriageway's edge (or, with ?drunk2 and
// a hard shoulder, about a metre over its line) and ALONGSIDE_M from a car alongside, so they never
// crash on their own. A car asleep is NOT: its drift goes on until it
// wakes, so a barrier or a car within reach is really hit (the existing physics does the rest). A
// car in the middle of a lane change does not weave.
import { hash2d } from '../core/random.ts';
import { FIX } from '../core/fixes.ts';
import type { TrafficCar, TrafficEnt } from './types.ts';
import type { DriveEnv } from './trafficLane.ts';

/** How drunk: slightly, very, or falling asleep at the wheel. */
export type DrunkLevel = 'slight' | 'very' | 'asleep';

/** An asleep driver's drift: waiting, drifting to one side, or jerked back. */
interface Sleep {
  phase: 'quiet' | 'drift' | 'jerk';
  since: number;   // clock s the phase began
  until: number;   // clock s it ends
  dir: number;   // the side it drifts toward, +1 / -1
  dev: number;   // m it is off its line now
  from: number;   // m it was off when the jerk began
  dabUntil: number;   // clock s its brake dab (after the jerk) lasts to
  rolls: number;   // dice thrown (a deterministic roll each)
}

/** A car's odd way of driving. */
export interface Quirk {
  kind: 'drift' | 'wobble';
  level: DrunkLevel;   // a drifter's level of drunk
  angle: number;   // rad into its swing (a very drunk one's runs faster in an over-correction)
  overAt: number;   // clock s of its next over-correction (very)
  sleep: Sleep;   // the asleep one's drift state
  clock: number;   // s it has had the quirk
  phase: number;   // where in its swing it began, rad
  period: number;   // s a swing takes
  width: number;   // m a swing reaches each side (a drifter)
  dipAt: number;   // clock s of its next slow-down (a wobbler)
}

// a drifter's widest swing each side, m, and its slowest swing, s; slower than a drifter's cruise
export const WEAVE_M = 1, WEAVE_PERIOD_S = 8, DRIFT_SLOW_KMH = 8;
// the very drunk: swing width (m) and period (s) ranges, km/h slower, the speed swing (share), the
// s between over-corrections and how much faster that swing runs
export const VERY_WIDTH_M = [1.2, 1.8], VERY_PERIOD_S = [4, 6], VERY_SLOW_KMH = 15;
const VERY_SWING = 0.15, OVER_EVERY_S = [20, 40], OVER_RATE = 2;
// the asleep: the drift's rate (m/s), its length and the wait before it (s), the jerk back (s), the
// brake dab (its pace and length, s) and how far past the carriageway's lane limits it may go (m)
export const ASLEEP_RATE_MPS = 0.35, ASLEEP_DRIFT_S = [3, 5], ASLEEP_WAIT_S = [15, 40];
const ASLEEP_JERK_S = 0.6, DAB_PACE = 0.8, DAB_S = 1, ASLEEP_REACH_M = 4;
// ?drunk2: a slight weave's width (m) and period (s) ranges, and the very drunk's width
const SLIGHT2_WIDTH_M = [0.8, 1.1], SLIGHT2_PERIOD_S = [7, 10], VERY2_WIDTH_M = [1.5, 2.0];
const WIDEST_M = FIX.drunk2 ? VERY2_WIDTH_M[1] : VERY_WIDTH_M[1];
/** The levels' shares: slight, very, asleep (ai/trafficLife.ts shifts it by hour). */
export const DRUNK_MIX: [number, number, number] = FIX.drunk2 ? [0.5, 0.45, 0.05]
  : [0.6, 0.3, 0.1];
const LEVELS: DrunkLevel[] = ['slight', 'very', 'asleep'];
const rollOf = hash2d(0xd7a2);
// a wobbler's speed swing (a share of its speed) and its swing, s; a slow-down: how much of the
// speed it keeps, how long it lasts, s, and the s between them
const WOBBLE_SWING = 0.1, WOBBLE_PERIOD_S = 9, DIP_KEEPS = 0.85, DIP_S = 4, DIP_RAMP_S = 2;
// m a car close behind in its lane that a slow-down would meet; a drifter keeps this far in from
// the edge, and this far from a car alongside (within ALONGSIDE_S_M along the road)
const QUEUE_BEHIND_M = 40, EDGE_KEEP_M = 0.8, ALONGSIDE_M = 2.6, ALONGSIDE_S_M = 14;
const DIP_EVERY_S = [18, 40];
// ?drunk2: m of hard shoulder a road needs before a weave may cross its line, and m past the lane
// limit (a metre inside the line) a car's middle may then go: its side about a metre over the line,
// two or more from the barrier. Without it a left lane's weave only ever swung right (half of it
// was cut: tools/scratch/_weaveroom.mjs)
const OVERRUN_SHOULDER_M = 2.5, OVERRUN_M = 1.1;
// s of closing on a slower or stopped car ahead within which a weave already keeps clear of it
const CLOSING_S = 3;
// how many times later a wobbler decides on a lane
export const WOBBLE_LATE = 3;

/**
 * A new quirk.
 * @param rnd the random source
 * @param kind drift or wobble
 * @returns the quirk
 */
export function newQuirk(rnd: () => number, kind: Quirk['kind'],
  mix: [number, number, number] = DRUNK_MIX): Quirk {
  const level = kind === 'drift' ? levelOf(rnd(), mix) : 'slight';
  const very = level === 'very', phase = rnd() * 2 * Math.PI;
  const [lowW, highW] = very ? (FIX.drunk2 ? VERY2_WIDTH_M : VERY_WIDTH_M)
    : (FIX.drunk2 ? SLIGHT2_WIDTH_M : [0.6, WEAVE_M]);
  const [lowP, highP] = very ? VERY_PERIOD_S
    : (FIX.drunk2 ? SLIGHT2_PERIOD_S : [WEAVE_PERIOD_S, WEAVE_PERIOD_S + 4]);
  const quirk: Quirk = { kind, level, clock: 0, phase, angle: phase,
    period: lowP + rnd() * (highP - lowP), width: lowW + rnd() * (highW - lowW),
    dipAt: DIP_EVERY_S[0] + rnd() * (DIP_EVERY_S[1] - DIP_EVERY_S[0]),
    overAt: OVER_EVERY_S[0] + rnd() * (OVER_EVERY_S[1] - OVER_EVERY_S[0]),
    sleep: { phase: 'quiet', since: 0, until: 0, dir: 1, dev: 0, from: 0, dabUntil: 0, rolls: 0 } };
  quirk.sleep.until = ASLEEP_WAIT_S[0] + rnd() * (ASLEEP_WAIT_S[1] - ASLEEP_WAIT_S[0]);
  return quirk;
}

/**
 * The level a share draw lands on.
 * @param draw 0..1
 * @param mix the shares of slight, very, asleep (they add to 1)
 * @returns the level
 */
function levelOf(draw: number, mix: [number, number, number]): DrunkLevel {
  const total = mix[0] + mix[1] + mix[2];
  let left = draw * total;
  for (let i = 0; i < 3; i++) {
    left -= mix[i];
    if (left < 0) return LEVELS[i];
  }
  return 'slight';
}

/**
 * A repeatable roll in [low, high] for a quirk (no random source runs in the steps).
 * @param quirk the quirk (its phase and dice thrown seed it)
 * @param range [low, high]
 * @returns the number
 */
function rollIn(quirk: Quirk, range: number[]): number {
  return range[0] + rollOf(Math.round(quirk.phase * 1000), quirk.sleep.rolls++)
    * (range[1] - range[0]);
}

/**
 * The quirk's clock runs on.
 * @param slot the car
 * @param dt the step, s
 */
export function stepQuirk(slot: TrafficCar, dt: number): void {
  const quirk = slot.quirk;
  if (!quirk) return;
  quirk.clock += dt;
  if (quirk.level === 'very') stepVery(quirk, dt);
  else if (quirk.level === 'asleep') stepSleep(slot, quirk, dt);
}

/** A very drunk one's swing runs on, twice as fast for a swing's quarter in an over-correction. */
function stepVery(quirk: Quirk, dt: number): void {
  const over = quirk.clock >= quirk.overAt && quirk.clock < quirk.overAt + quirk.period / 4;
  quirk.angle += 2 * Math.PI * dt / quirk.period * (over ? OVER_RATE : 1);
  if (quirk.clock >= quirk.overAt + quirk.period / 4) quirk.overAt = quirk.clock
    + rollIn(quirk, OVER_EVERY_S);
}

/**
 * An asleep driver's drift: quiet, then a steady drift to one side, then the jerk back.
 * @param slot the car (a lane change ends it: the car is awake)
 * @param quirk its quirk
 * @param dt the step, s
 */
function stepSleep(slot: TrafficCar, quirk: Quirk, dt: number): void {
  const sleep = quirk.sleep, clock = quirk.clock;
  if (slot.laneT !== slot.lane) {
    Object.assign(sleep, { phase: 'quiet', dev: 0, since: clock, until: clock
      + rollIn(quirk, ASLEEP_WAIT_S) });
    return;
  }
  if (sleep.phase === 'quiet' && clock >= sleep.until) {
    Object.assign(sleep, { phase: 'drift', since: clock, until: clock
      + rollIn(quirk, ASLEEP_DRIFT_S), dir: rollIn(quirk, [0, 1]) < 0.5 ? -1 : 1 });
  } else if (sleep.phase === 'drift') {
    sleep.dev += sleep.dir * ASLEEP_RATE_MPS * dt;
    if (clock >= sleep.until) Object.assign(sleep, { phase: 'jerk', since: clock,
      from: sleep.dev, dabUntil: clock + DAB_S });
  } else if (sleep.phase === 'jerk') {
    sleep.dev = sleep.from * Math.max(0, 1 - (clock - sleep.since) / ASLEEP_JERK_S);
    if (clock - sleep.since >= ASLEEP_JERK_S) Object.assign(sleep, { phase: 'quiet', dev: 0,
      since: clock, until: clock + rollIn(quirk, ASLEEP_WAIT_S) });
  }
}

/**
 * Whether a car is drifting asleep now (its line may carry it past the carriageway's limits).
 * @param slot the car
 * @returns true during the drift and the jerk back
 */
const isSleeping = (slot: TrafficCar): boolean =>
  slot.quirk?.level === 'asleep' && slot.quirk.sleep.phase !== 'quiet';

/**
 * How far past the lane limit a weave may swing on this road.
 * @param shoulder the road's hard shoulder, m wide
 * @returns m, 0 with none to swing onto
 */
export const shoulderOverrun = (shoulder: number): number =>
  FIX.drunk2 && shoulder >= OVERRUN_SHOULDER_M ? OVERRUN_M : 0;

/**
 * How far onto the hard shoulder this car may swing now: a slight or very drunk one keeping its
 * lane, not one already moved over for you.
 * @param slot the car
 * @param env the step's road
 * @returns m past the lane limit
 */
const overrunOf = (slot: TrafficCar, env: DriveEnv): number => slot.quirk?.kind === 'drift'
  && slot.quirk.level !== 'asleep' && slot.laneT === slot.lane && !slot.edge ? env.overrun ?? 0 : 0;

/** That shoulder is at our way's low offsets, and at the other way's high ones. */
const overLow = (slot: TrafficCar, env: DriveEnv): number =>
  (slot.dir ?? 1) > 0 ? overrunOf(slot, env) : 0;
const overHigh = (slot: TrafficCar, env: DriveEnv): number =>
  (slot.dir ?? 1) > 0 ? 0 : overrunOf(slot, env);

/**
 * An offset held to the carriageway, and to the shoulder a weaving car may be on.
 * @param slot the car
 * @param env the step's road
 * @param off the offset, m
 * @returns the offset, m
 */
export const clampWeave = (slot: TrafficCar, env: DriveEnv, off: number): number =>
  Math.max(env.minOff - overLow(slot, env), Math.min(env.maxOff + overHigh(slot, env), off));

/**
 * A line offset held to the carriageway: its lane limits, and a car drifting asleep may go past
 * them (it hits what is there).
 * @param slot the car
 * @param env the step's road
 * @param off the offset asked for, m
 * @returns the offset, m
 */
export function clampOff(slot: TrafficCar, env: DriveEnv, off: number): number {
  const reach = isSleeping(slot) ? ASLEEP_REACH_M : 0;
  return Math.max(env.minOff - Math.max(reach, overLow(slot, env)),
    Math.min(env.maxOff + Math.max(reach, overHigh(slot, env)), off));
}

/**
 * Whether someone on the road is near enough along it for a weave to keep clear of: alongside, or
 * (where a weave may use the hard shoulder, where cars stand) ahead and being closed on.
 * @param slot the weaving car
 * @param ent the other
 * @param env the step's road
 * @returns near
 */
function isNearAlong(slot: TrafficCar, ent: TrafficEnt, env: DriveEnv): boolean {
  const dir = slot.dir ?? 1, ahead = dir * (ent.s - slot.s);
  if (Math.abs(ahead) <= ALONGSIDE_S_M) return true;
  return !!env.overrun && ahead > 0
    && ahead < ALONGSIDE_S_M + Math.max(0, slot.vAl - dir * ent.v) * CLOSING_S;
}

/**
 * How far a drifter is across its lane now, m (0 for any other car, and while it changes lane),
 * kept fair: never closer than EDGE_KEEP_M to the carriageway's edge (its line is already a metre
 * in from the shoulder or barrier) and never nearer than ALONGSIDE_M to a car alongside.
 * @param slot the car
 * @param env the step's road (the lane limits and everyone on it)
 * @returns m from its lane's line
 */
export function weaveOff(slot: TrafficCar, env: DriveEnv): number {
  const quirk = slot.quirk;
  if (!quirk || quirk.kind !== 'drift' || slot.laneT !== slot.lane) return 0;
  if (quirk.level === 'asleep') return quirk.sleep.dev;
  let wide = quirk.level === 'very' ? quirk.width * Math.sin(quirk.angle)
    : quirk.width * Math.sin(2 * Math.PI * quirk.clock / quirk.period + quirk.phase);
  const lowOver = overLow(slot, env), highOver = overHigh(slot, env),
    low = Math.min(0, env.minOff - (lowOver || -EDGE_KEEP_M) - slot.laneOff),
    high = Math.max(0, env.maxOff + (highOver || -EDGE_KEEP_M) - slot.laneOff);
  wide = Math.max(low, Math.min(high, wide));
  for (const ent of env.ents) {
    const gap = ent.off - slot.laneOff;
    if (ent.car === slot.car || !isNearAlong(slot, ent, env) || Math.abs(gap) < 1.5
      || Math.abs(gap) > ALONGSIDE_M + WIDEST_M) continue;
    wide = gap > 0 ? Math.min(wide, Math.max(0, gap - ALONGSIDE_M))
      : Math.max(wide, Math.min(0, gap + ALONGSIDE_M));
  }
  return wide;
}

/**
 * Whether a car close behind in its lane would meet a slow-down.
 * @param slot the car
 * @param ents everyone on the road
 * @returns a queue is close behind
 */
function queueBehind(slot: TrafficCar, ents: TrafficEnt[]): boolean {
  return ents.some((ent) => ent.car !== slot.car && (slot.s - ent.s) * (slot.dir ?? 1) > 0
    && (slot.s - ent.s) * (slot.dir ?? 1) < QUEUE_BEHIND_M && Math.abs(ent.off - slot.off) < 2.3);
}

/** A pace, but never below the speed while a car is close behind in its lane. */
function slowedFor(slot: TrafficCar, ents: TrafficEnt[], pace: number): number {
  return queueBehind(slot, ents) ? Math.max(1, pace) : pace;
}

/**
 * The share of its speed a car keeps now: a wobbler's swing and slow-downs (the slow-down eased
 * in and out over DIP_RAMP_S, and neither slows it below its speed while a car is close behind),
 * else 1.
 * @param slot the car
 * @param ents everyone on the road
 * @returns 0..1.1
 */
export function paceOf(slot: TrafficCar, ents: TrafficEnt[]): number {
  const quirk = slot.quirk;
  if (quirk?.level === 'very') return slowedFor(slot, ents, 1 + VERY_SWING * Math.sin(
    2 * Math.PI * quirk.clock / WOBBLE_PERIOD_S + quirk.phase));
  if (quirk?.level === 'asleep') {
    return quirk.clock < quirk.sleep.dabUntil ? slowedFor(slot, ents, DAB_PACE) : 1;
  }
  if (!quirk || quirk.kind !== 'wobble') return 1;
  if (quirk.clock > quirk.dipAt + DIP_S) {
    quirk.dipAt = quirk.clock + DIP_EVERY_S[0] + (quirk.phase / (2 * Math.PI))
      * (DIP_EVERY_S[1] - DIP_EVERY_S[0]);
  }
  const into = quirk.clock - quirk.dipAt,
    depth = Math.max(0, Math.min(1, into / DIP_RAMP_S, (DIP_S - into) / DIP_RAMP_S)),
    swing = 1 + WOBBLE_SWING * Math.sin(2 * Math.PI * quirk.clock / WOBBLE_PERIOD_S + quirk.phase),
    pace = swing * (1 - (1 - DIP_KEEPS) * depth);
  return queueBehind(slot, ents) ? Math.max(1, pace) : pace;
}
