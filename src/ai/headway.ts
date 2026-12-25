// ai/headway.ts: the gap a track day's driver (traits.followGap) keeps behind a car it is really
// behind. A driver's plan moves over before its car does: read from the plan, a car still nose to
// tail with the one ahead counted as past it and kept no gap.
import { reachOf } from './dodge.ts';
import { lateralOf } from './rejoin.ts';
import type { AiCar, CarsEnv, Traits } from './types.ts';

// m/s slower than the car ahead per m short of the headway, and the most it drops back by (a
// lift, not a stop in front of the cars behind)
const KEEP_GAP_GAIN = 0.8, DROP_BACK_MAX = 3;
// m/s never asked for less by the headway (a car crawling ahead is gone round, not queued behind)
const HEADWAY_MIN_V = 3;
// m between the two cars' sides from which it is beside, not behind
const BESIDE_M = 0.5;
// m more room a track day's driver leaves a car it goes round
const PASS_ROOM_M = 0.8;
// m/s across a car pulling out really makes, and the m kept to its bumper until it is across
const PULL_OUT_RATE = 1.6, BUMPER_M = 3;
// m/s/s a driver slows at to let a car out of the pits in, and m ahead from which it does (nearer,
// it is beside it and goes on)
const LET_IN_DECEL = 4, LET_IN_FROM_M = 4;

/**
 * The speed that lets a car coming out of the pits in ahead of me: its own once I am down to the
 * headway behind it, wherever it is across the road.
 * @param env the cars' environment (gapF: the gap it keeps, m)
 * @param fwd m it is ahead
 * @param vAlong its m/s along my way
 * @returns m/s
 */
function letInCap(env: CarsEnv, fwd: number, vAlong: number): number {
  const pace = Math.max(HEADWAY_MIN_V, vAlong);
  return Math.sqrt(pace * pace + 2 * LET_IN_DECEL * Math.max(0, fwd - env.gapF));
}

/**
 * The room more than usual a driver leaves a car it goes round.
 * @param traits the driver's traits
 * @param traits.followGap s of headway (track day drivers only)
 * @returns m
 */
export const passRoomOf = (traits: { followGap?: number }): number =>
  (traits.followGap ? PASS_ROOM_M : 0);

/**
 * The speed that opens the headway again behind a car that is ahead of where I really am.
 * @param traits the driver's traits (followGap: s of headway, none: 0)
 * @param env the cars' environment (gapF: the gap it keeps, m)
 * @param other the car ahead
 * @param seenAs where it is
 * @param seenAs.fwd m ahead
 * @param seenAs.otherLat m off my path
 * @param seenAs.vAlong its m/s along my way
 * @param seenAs.pathH my path's heading beside it, rad
 * @param seenAs.halted stopped or stranded: gone round, not kept behind
 * @returns m/s, Infinity when there is nothing to keep behind
 */
export function headwayCap(traits: Traits, env: CarsEnv, other: AiCar, seenAs: { fwd: number;
  otherLat: number; vAlong: number; pathH: number; halted: boolean }): number {
  const { fwd, otherLat, vAlong, pathH, halted } = seenAs;
  if (!traits.followGap || halted) return Infinity;
  if (other.joining && !env.car.joining && fwd > LET_IN_FROM_M) {
    return letInCap(env, fwd, vAlong);
  }
  if (fwd <= 0 || fwd >= env.gapF) return Infinity;
  const mine = lateralOf(env.car, env.path, env.nearIdx);
  const reach = reachOf(other, pathH);
  const apart = env.car.spec.wid / 2 + reach.across + BESIDE_M;
  const need = apart - Math.abs(otherLat - mine);
  if (need < 0) return Infinity;
  // pulling out to go round it: no faster than gets me across before its bumper
  const room = fwd - reach.along - env.car.spec.len / 2 - BUMPER_M;
  if (room > 0 && Math.abs(otherLat - env.myLat) >= apart) {
    return vAlong + PULL_OUT_RATE * room / Math.max(0.2, need);
  }
  const drop = Math.min(DROP_BACK_MAX, (env.gapF - fwd) * KEEP_GAP_GAIN);
  return Math.max(HEADWAY_MIN_V, vAlong - drop);
}
