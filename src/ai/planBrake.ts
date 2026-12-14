// ai/planBrake.ts - THE SPEED PLAN'S BRAKING WITHIN THE FRICTION CIRCLE. The plan took
// the corner speed at a share of the cornering grip AND the braking decel at a share of the braking
// grip at the same point, though a tyre has one grip to give: braking into a bend that already
// asks 0.9 g across leaves nothing for braking (Pembreezy, d 405-430: brake 0.6 held for 25 m, the
// car's speed 26.3 -> 26.1 m/s, front slip 0.25 rad against a peak of 0.10, 8 m wide at the
// hairpin). The decel at a point is cut by what the cornering there uses.

import { FIX } from "../core/fixes.ts";

// share of the circle's grip the cornering may use before braking is cut to the floor
const USED_MAX = 0.95;
// ?dirtbank: the share of the cornering grip the plan counts as the circle's radius. A car braking
// hard into a bend slides its front wide well inside the grip it holds in a steady turn (MEASURED,
// Nitrous Nook: at 0.7 g braking and 0.35 g across, front slip 0.3 rad, 6 m wide, onto the bank)
const COMBINED_SHARE = 0.8;

/**
 * The braking decel left at a point that is also cornering.
 * @param brakeDecel m/s/s the plan's braking decel with no cornering
 * @param speed m/s the car carries there
 * @param radius m the line's radius there
 * @param cornerGrip m/s/s the most the tyres give across (grip x the car's cornering g x gravity)
 * @returns m/s/s
 */
export function brakeLeft(brakeDecel: number, speed: number, radius: number,
  cornerGrip: number): number {
  const circle = FIX.dirtbank ? cornerGrip * COMBINED_SHARE : cornerGrip;
  const used = Math.min(USED_MAX, speed * speed / (Math.max(1, radius) * Math.max(1, circle)));
  return brakeDecel * Math.sqrt(1 - used * used);
}

/**
 * The speed at a point from which the car can still brake down to the next point's speed, with
 * the cornering here taking its share of the grip.
 * @param nextSpeed m/s at the next point
 * @param decel m/s/s the plan's braking decel with no cornering
 * @param ownSpeed m/s the plan allows here from the corner alone
 * @param radius m the line's radius here
 * @param cornerGrip m/s/s the most the tyres give across
 * @param spacing m between the points
 * @returns m/s
 */
export function brakeReach(nextSpeed: number, decel: number, ownSpeed: number, radius: number,
  cornerGrip: number, spacing: number): number {
  const plain = Math.sqrt(nextSpeed * nextSpeed + 2 * decel * spacing);
  const left = brakeLeft(decel, Math.min(ownSpeed, plain), radius, cornerGrip);
  return Math.sqrt(nextSpeed * nextSpeed + 2 * left * spacing);
}
