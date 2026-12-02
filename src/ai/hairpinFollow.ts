// ai/hairpinFollow.ts: ?hairpinfollow - cars following into a hairpin nudged the car ahead, on its
// line, braking too late. The 'boxed' follow cap (a car on the best line, no way past:
// driverTraffic.ts gapStep) counted on 0.9 of the brakes x the ground's grip; the speed plan brakes
// at 0.70 (line.ts K_BRAKE x the car's factors) x the line's grip - the rain's wetness is in both
// grips. With the switch the boxed cap brakes as the plan does.
// MEASURED (tools/scratch/_followdiag.mjs, 20 cars, 180 s, rain seeds 1-4 + dry 1-2, off -> on):
// Dongington hairpin touches 31 -> 23, contacts 319 -> 271, the same pace; Moanaco touches 44 -> 32
// (on the same line 21 -> 9), contacts 445 -> 410, ~3 % less distance covered.
import { GRAVITY } from "../cars.ts";
import { carGrip, planGrips } from "./line.ts";
import type { AiCar } from "./types.ts";
import type { Drv } from "./driverCtx.ts";
import { FIX } from "../core/fixes.ts";
import { matchSpeed } from "./dodge.ts";
import { holdBehind } from "./liftFirst.ts";

/**
 * The m/s/s the boxed follow cap counts on braking at, as the speed plan brakes.
 * @param drv the driver (its braking grip, its pace dial, its path)
 * @param car my car
 * @param nearIdx my point on my path
 * @returns m/s/s
 */
export function planDecel(drv: Drv, car: AiCar, nearIdx: number): number {
  const { kBrake } = planGrips(car.spec, drv.traits.kBrake, drv.traits.paceK ?? 1);
  return kBrake * (drv.state.path.pts[nearIdx].mu || 1) * carGrip(car.spec).brakeG * GRAVITY;
}

// boxed in: the share of full braking planned without ?hairpinfollow (late: going round is tried
// first, braking only once it must - owner 11-04: "avoid it not just brake... it should brake too
// if it needs to"), and the m kept behind the car
const BOXED_BRAKE = 0.9, BOXED_GAP_M = 3;

/**
 * The BOXED follow cap (driverTraffic.ts gapStep): arrive BOXED_GAP_M behind the car on my line at
 * its speed, and match it as it slows (ai/dodge.ts matchSpeed). MEASURED (pacesuite): a pack
 * abreast at 185 km/h kept its foot down to 9 m from 90 km/h traffic, wrecks.
 * @param drv the driver
 * @param car my car
 * @param block the car on my line: its gap (m), m/s and slowing (m/s/s)
 * @param nearIdx my point on my path
 * @returns the cap (m/s) and, for ?liftfirst, the car held behind
 */
export function boxedCap(drv: Drv, car: AiCar, block: { gap: number; v: number; dec?: number },
  nearIdx: number) {
  const decel = FIX.hairpinfollow ? planDecel(drv, car, nearIdx)
    : BOXED_BRAKE * carGrip(car.spec).brakeG * GRAVITY * (car.surface.mu || 1);
  let cap = Math.sqrt(Math.max(0, block.v) ** 2
    + 2 * decel * Math.max(0, block.gap - BOXED_GAP_M));
  if (block.dec) {
    cap = Math.min(cap, matchSpeed(Math.max(0, block.v), block.dec, decel,
      block.gap - BOXED_GAP_M));
  }
  return { cap, hold: holdBehind(block.gap - BOXED_GAP_M, block.v, block.dec) };
}
