// ai/liftFirst.ts: ?liftfirst - brake lights with no visible reason: held up behind a slower car
// and closing on it slowly, an AI LIFTS first and brakes only if the gap keeps closing. One rule
// for every AI - it holds its speed where it can.
// MEASURED before (tools/scratch/_sightdiag.mjs, Dongington, 20 cars): of the braking under what
// the dry road allows, ~60 % was for traffic ahead, most of it 'boxed' (behind a car on the best
// line, no way past) - the follow cap is under the speed by a few m/s whenever the gap shrinks a
// little, and any 0.3 m/s over it was a brake light.

import { FIX } from "../core/fixes.ts";

// m/s/s a lift slows a car by (vehicle.ts ENGINE_BRAKE 0.18 g x the revs, ~0.1 g mid-range, plus
// drag and rolling: physics/loads.ts "a real car in gear pulls ~0.1-0.15 g"): closing on the car
// ahead slower than a lift can take off in the gap left, no brake
export const LIFT_DECEL = 1.0;
// m/s/s the car ahead slowing by from which it is matched with the brake as before (it is braking)
const LEAD_BRAKING = 1;

/** The car a follow cap is held behind: the gap left past the one kept, its m/s, its slowing. */
export interface FollowHold {
  room: number;   // m past the gap kept
  v: number;      // its m/s along my way
  dec: number;    // m/s/s it slows by as I read it (0 when not)
}

/**
 * Whether the brake the car ahead asks for is a lift only: it is not braking, and closing on it
 * at this speed a lift stops the closing within the gap left.
 * @param hold the car held behind (null: none - another cap set the speed)
 * @param speed my m/s
 * @returns true to lift, not brake, for it
 */
export function liftOnly(hold: FollowHold | null | undefined, speed: number): boolean {
  if (!hold || hold.dec > LEAD_BRAKING) return false;
  const closing = speed - hold.v;
  if (closing <= 0) return true;
  if (hold.room <= 0) return false;
  return closing * closing / (2 * hold.room) <= LIFT_DECEL;
}

/**
 * The car a follow cap is held behind, for ?liftfirst (undefined with it off: nothing is kept).
 * @param room m past the gap kept
 * @param speedAlong its m/s along my way
 * @param slowing m/s/s it slows by as I read it, if it does
 * @returns the hold, or undefined
 */
export function holdBehind(room: number, speedAlong: number, slowing?: number) {
  return FIX.liftfirst ? { room, v: speedAlong, dec: slowing ?? 0 } : undefined;
}
