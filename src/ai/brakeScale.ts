// ai/brakeScale.ts - THE PEDAL IN THE CAR'S OWN BRAKE (?wideline, round 5). The driver's pedal law
// (the trim per m/s over the plan, the dead floors, the understeer brake) was tuned on road cars,
// where full pedal asks 1.8 g (cars.ts brakeMaxDecel). The single-seaters ask 5-6 g at full pedal
// (carreal.ts: the Formula Won 6.0, the Formula Too 5.0, the feeder cars 5.5), so the same law is
// 3 x as hard on them: a pedal of 0.3 is already their tyres' limit (1.6-1.8 g), and the trim's 0.25
// cap (1.5 g) or a 0.6 held through the turn-in locked both axles. MEASURED (tools/scratch/
// ft-kinkdiag.mjs, Sillystone's kink, the Formula Won, 2 seeds of 20): every car that left the
// road there had locked wheels (16 of 16), none of 5 that did not lock did; hatch-rwd (1.8, ABS)
// 0 offs. The pedal is read in road-car units and put in the car's own: x REF_DECEL / its full
// decel when that is more.
import type { AiCar } from "./types.ts";
import { FIX } from "../core/fixes.ts";
import { debugValue } from "../core/debug.ts";

// g: the full-pedal braking of the cars the pedal law was tuned on (cars.ts SHARED)
const REF_DECEL_G = 1.8;

/**
 * A car's full-pedal braking, g (its brakeMaxDecel x its brakes' torque).
 * @param car the car
 * @returns g
 */
export function fullPedalG(car: AiCar): number {
  const spec = car.spec as { brakeMaxDecel?: number };
  const torque = (car as { mods?: { brakeTorque?: number } }).mods?.brakeTorque ?? 1;
  return (spec.brakeMaxDecel ?? REF_DECEL_G) * torque;
}

/**
 * The full-pedal braking the driver's pedal law is read against, g: the car's own, but no more than
 * the road cars' (?wideline).
 * @param car the car
 * @returns g
 */
export function lawPedalG(car: AiCar): number {
  const own = fullPedalG(car);
  return FIX.wideline && !debugValue("WNOPEDALK") ? Math.min(own, REF_DECEL_G) : own;
}

/**
 * The share the law's pedal is put at in the car's own brake (1 for a road car, 0.3 for the Formula
 * Won).
 * @param car the car
 * @returns 0..1
 */
export function pedalScale(car: AiCar): number {
  return lawPedalG(car) / fullPedalG(car);
}
