// ai/trafficQuirk.ts - THE TWO ODD DRIVERS of the highway traffic (owner 12-22 TRAFFIC MODS): a
// DRIFTER weaves slowly across its lane and over the lines, as a drunk or tired driver does; a
// WOBBLER is hesitant - uneven speed, now and then a short slow-down, lane decisions made late.
// Both are made as a car joins the road (ai/trafficKinds.ts) by the style's driftShare and
// wobbleShare, on your way only, and kept fair: a swing is at most WEAVE_M wide and slower than
// any lane change (WEAVE_PERIOD_S or more a swing), a drifter is DRIFT_SLOW_KMH slower so you
// come up on it with time to see it, and a car in the middle of a lane change does not weave.
import type { TrafficCar } from './types.ts';

/** A car's odd way of driving. */
export interface Quirk {
  kind: 'drift' | 'wobble';
  clock: number;   // s it has had the quirk
  phase: number;   // where in its swing it began, rad
  period: number;   // s a swing takes
  width: number;   // m a swing reaches each side (a drifter)
  dipAt: number;   // clock s of its next slow-down (a wobbler)
}

// a drifter's widest swing each side, m, and its slowest swing, s; slower than a drifter's cruise
export const WEAVE_M = 1, WEAVE_PERIOD_S = 8, DRIFT_SLOW_KMH = 8;
// a wobbler's speed swing (a share of its speed) and its swing, s; a slow-down: how much of the
// speed it keeps, how long it lasts, s, and the s between them
const WOBBLE_SWING = 0.1, WOBBLE_PERIOD_S = 9, DIP_KEEPS = 0.75, DIP_S = 1.8;
const DIP_EVERY_S = [18, 40];
// how many times later a wobbler decides on a lane
export const WOBBLE_LATE = 3;

/**
 * A new quirk.
 * @param rnd the random source
 * @param kind drift or wobble
 * @returns the quirk
 */
export function newQuirk(rnd: () => number, kind: Quirk['kind']): Quirk {
  return { kind, clock: 0, phase: rnd() * 2 * Math.PI,
    period: WEAVE_PERIOD_S + rnd() * 4, width: 0.6 + rnd() * (WEAVE_M - 0.6),
    dipAt: DIP_EVERY_S[0] + rnd() * (DIP_EVERY_S[1] - DIP_EVERY_S[0]) };
}

/**
 * The quirk's clock runs on.
 * @param slot the car
 * @param dt the step, s
 */
export function stepQuirk(slot: TrafficCar, dt: number): void {
  if (slot.quirk) slot.quirk.clock += dt;
}

/**
 * How far a drifter is across its lane now, m (0 for any other car, and while it changes lane).
 * @param slot the car
 * @returns m from its lane's line
 */
export function weaveOff(slot: TrafficCar): number {
  const quirk = slot.quirk;
  if (!quirk || quirk.kind !== 'drift' || slot.laneT !== slot.lane) return 0;
  return quirk.width * Math.sin(2 * Math.PI * quirk.clock / quirk.period + quirk.phase);
}

/**
 * The share of its speed a car keeps now: a wobbler's swing and slow-downs, else 1.
 * @param slot the car
 * @returns 0..1.1
 */
export function paceOf(slot: TrafficCar): number {
  const quirk = slot.quirk;
  if (!quirk || quirk.kind !== 'wobble') return 1;
  if (quirk.clock > quirk.dipAt + DIP_S) {
    quirk.dipAt = quirk.clock + DIP_EVERY_S[0] + (quirk.phase / (2 * Math.PI))
      * (DIP_EVERY_S[1] - DIP_EVERY_S[0]);
  }
  const dipping = quirk.clock >= quirk.dipAt && quirk.clock < quirk.dipAt + DIP_S;
  return (1 + WOBBLE_SWING * Math.sin(2 * Math.PI * quirk.clock / WOBBLE_PERIOD_S + quirk.phase))
    * (dipping ? DIP_KEEPS : 1);
}
