// ai/ghostWay.ts (?ghostdodge, owner 12-15, AI RACE EACH OTHER): when a car ahead is in my way.
import { FIX } from "../core/fixes.ts";
import { GRAVITY } from "../cars.ts";
import { carGrip } from "./line.ts";
import type { AiCar } from "./types.ts";

// m/s I must be closing on a car ahead going my way before it is clearly slower; s of travel a
// swerve round it needs; m ahead (a gap and the racing logic's range) a car near my speed is
// followed in its wake, whatever its speed
const CLEAR_V = 3, SWERVE_S = 1.3, RACE_NEAR_M = 16;

/**
 * A car not racing - stopped or crawling against my speed (a crash, a spin).
 * @param vAlong its m/s along my way
 * @param speed my m/s
 * @returns true when it is not racing
 */
export const racingNot = (vAlong: number, speed: number) => vAlong < Math.max(5, 0.5 * speed);

/**
 * Whether a car ahead is in my way yet. A car stopped or crawling always is (the stopped-car and
 * crawling-queue dodges). One I am closing on clearly (more than CLEAR_V, with how hard it brakes
 * read in) is from the distance a swerve round it plus my braking to its speed takes - physics,
 * not a fixed 45-70 m. One going about my speed is raced: out of my way until it is RACE_NEAR_M
 * ahead; the racing logic passes it, not a swerve.
 * @param car my car
 * @param speed my m/s
 * @param seenAs m ahead, its m/s along my way, how fast it slows (m/s/s)
 * @param seenAs.fwd m
 * @param seenAs.vAlong m/s
 * @param seenAs.dec m/s/s
 * @param seenAs.halted stopped or stranded
 * @returns true when it is in my way
 */
function inMyWay(car: AiCar, speed: number, seenAs: { fwd: number; vAlong: number; dec: number;
  halted: boolean }): boolean {
  const { fwd, vAlong, dec, halted } = seenAs;
  if (fwd <= RACE_NEAR_M || halted || racingNot(vAlong, speed)) return true;
  const closing = speed - vAlong + Math.max(0, dec) * 0.5;
  if (closing <= CLEAR_V) return false;
  const brakeDecel = 0.6 * carGrip(car.spec).brakeG * GRAVITY * (car.surface.mu || 1);
  return fwd < 8 + closing * SWERVE_S + closing * closing / (2 * Math.max(1, brakeDecel));
}

/**
 * With ?ghostdodge: a car ahead raced past - not the car I am attacking, not yet in my way.
 * @param car my car
 * @param speed my m/s
 * @param seenAs m ahead, its m/s along my way, how fast it slows (m/s/s), stopped or stranded,
 *   and whether I am attacking it
 * @param seenAs.fwd m
 * @param seenAs.vAlong m/s
 * @param seenAs.dec m/s/s
 * @param seenAs.halted stopped or stranded
 * @param seenAs.attacked the car I am attacking
 * @returns true to leave it out of my way
 */
export function racedPast(car: AiCar, speed: number, seenAs: { fwd: number; vAlong: number;
  dec: number; halted: boolean; attacked: boolean }): boolean {
  return FIX.ghostdodge && !seenAs.attacked && !inMyWay(car, speed, seenAs);
}
