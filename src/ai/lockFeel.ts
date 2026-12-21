// ai/lockFeel.ts - THE DRIVER FEELS A LOCKED WHEEL (?wideline, round 5). A car with no ABS (the
// single-seaters; carstats aids null) locked its wheels in the braking zone: the AI's pedal is the
// plan's fall plus a trim on the speed over the plan, and the plan falls in steps, so the pedal
// went to 0.95-1.0 for a step and 0.6 held into the turn-in. MEASURED (tools/scratch/
// ft-kinkdiag.mjs, Sillystone's kink, the Formula Won, 2 seeds of the field of 20): every car that
// left the road there had its wheels locked while braking (16 of 16), 0 of 5 that did not lock
// did; the locked front's force was a fifth of its peak, nothing left to steer with, and the speed
// fell 0.6 g where the plan wanted 1.0 g. A driver feels a locked wheel (it stops turning) and
// comes off the pedal after the time he takes to feel it (driverFelt's, by skill: 0.08 s the best
// to 0.48 s the weakest, so a weak driver locks longer and runs wide more): the pedal's cap drops
// to a share of the pedal that locked it and climbs back as the wheels turn. A car with ABS
// (car.absOn) is left alone: MEASURED, hatch-rwd in the dry-grid mode run went 21.56 -> 22.32 m/s
// with the release on, so its wheels do read locked in a race and the release moved its braking.
import type { AiCar, CircuitState } from "./types.ts";
import { reactSeconds } from "./driverFelt.ts";
import { debugValue } from "../core/debug.ts";
import { FIX } from "../core/fixes.ts";

// m/s under which the wheels' speed is not read
const LOCK_FROM = 6;
// the cap after a locked step as a share of the pedal then, and the least it falls to
const CUT = 0.8, FLOOR = 0.15;
// 1/s the cap climbs back once the wheels turn
const RECOVER_PER_S = 1.5;

/**
 * The brake pedal with the lock-up released.
 * @param state the driver's state (lockCap, 0..1)
 * @param car the car (car.t.lockedF / lockedR: a wheel that has stopped turning)
 * @param skill the driver's skill, 0..1
 * @param brake the pedal the driver wants, 0..1
 * @param speed m/s
 * @param dt s
 * @returns the pedal, 0..1
 */
export function lockRelease(state: CircuitState, car: AiCar, skill: number, brake: number,
  speed: number, dt: number): number {
  // (a car with ABS lets go of a locking wheel itself: its pedal is the plan's, as before)
  if (!FIX.wideline || debugValue("WNOLOCK") || car.absOn) return brake;
  const cut = (debugValue("WLOCK_CUT") as number | undefined) ?? CUT,
    recover = (debugValue("WLOCK_REC") as number | undefined) ?? RECOVER_PER_S;
  let cap = state.lockCap ?? 1;
  const locked = (car.t.lockedF || car.t.lockedR) && speed > LOCK_FROM && brake > 0.05;
  state.lockT = locked ? (state.lockT ?? 0) + dt : 0;
  if (locked && state.lockT >= reactSeconds(skill)) {
    cap = Math.max(FLOOR, Math.min(cap, brake) * cut);
  }
  else if (!locked) cap = Math.min(1, cap + recover * dt);
  state.lockCap = cap;
  return Math.min(brake, cap);
}
