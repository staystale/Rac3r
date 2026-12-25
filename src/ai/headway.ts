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
const BESIDE_M = 0.3;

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
  if (!traits.followGap || halted || fwd <= 0 || fwd >= env.gapF) return Infinity;
  const mine = lateralOf(env.car, env.path, env.nearIdx);
  const apart = env.car.spec.wid / 2 + reachOf(other, pathH).across + BESIDE_M;
  if (Math.abs(otherLat - mine) > apart) return Infinity;
  const drop = Math.min(DROP_BACK_MAX, (env.gapF - fwd) * KEEP_GAP_GAIN);
  return Math.max(HEADWAY_MIN_V, vAlong - drop);
}
