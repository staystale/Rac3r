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
