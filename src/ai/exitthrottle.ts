// ai/exitthrottle.ts - THE AI REWORK, C (?aiexit; owner-approved 11-23): the throttle opened as the
// wheel unwinds, within the grip circle that is left. A tyre gives so much grip in all, turning
// plus driving: with the car turning at a share u of its grip, sqrt(1 - u^2) is left to drive on.
// MEASURED before (tools/scratch/_aidiag.mjs): full throttle a few metres past a hairpin's apex
// with the wheel still turned, the hatch 1-5 m wide past it, the F1 at Moanaco 27-37 m.
import { FIX } from '../core/fixes.ts';
import { AIR_DENSITY } from '../vehicle.ts';
import { GRAVITY } from '../cars.ts';
import { carGrip } from './line.ts';
import type { AiCar } from './types.ts';

// the least throttle the cap leaves (a car at its grip still pulls a little)
const EXIT_FLOOR = 0.15;
// m/s: carstats' grip is measured at 60 km/h (the downforce it already holds there)
const GRIP_READ_MS = 16.7;
// m/s: under this the turn is not read (a yaw rate at a crawl is noise)
const EXIT_FROM_MS = 5;

/** The car's spec as the cap reads its downforce. */
interface AeroSpec { mass?: number; downforceF?: number; downforceR?: number }

/**
 * The cornering grip the car has at this speed, m/s2: its measured grip x the ground's, its
 * downforce counted at the speed (grip x (1 + a v^2) / (1 + a v60^2), a = its downforce per
 * (m/s)^2 over its weight).
 * @param car the car
 * @param speed m/s
 * @returns m/s2
 */
function gripAt(car: AiCar, speed: number): number {
  const spec = car.spec as AiCar['spec'] & AeroSpec;
  const wings = (spec.downforceF || 0) + (spec.downforceR || 0);
  const down = spec.mass ? 0.5 * AIR_DENSITY * wings / (spec.mass * GRAVITY) : 0;
  const aero = (1 + down * speed * speed) / (1 + down * GRIP_READ_MS * GRIP_READ_MS);
  return carGrip(spec).gripG * GRAVITY * (car.surface.mu || 1) * aero;
}

/**
 * The throttle within the grip circle (?aiexit; off, the throttle given).
 * @param car the car (its yaw rate: the turn it is making now)
 * @param speed m/s
 * @param throttle the throttle the driver wants
 * @param free true when the throttle is meant past the grip (a held drift, a forced throttle)
 * @returns the throttle
 */
export function exitThrottle(car: AiCar, speed: number, throttle: number, free: boolean): number {
  if (!FIX.aiexit || free || throttle <= EXIT_FLOOR || speed < EXIT_FROM_MS) return throttle;
  const used = Math.min(1, Math.abs(car.yawRate * speed) / gripAt(car, speed));
  return Math.min(throttle, Math.max(EXIT_FLOOR, Math.sqrt(1 - used * used)));
}
