// ai/onefoot.ts - THE AI REWORK, D (?aipedals): one foot on the pedals. MEASURED before
// (tools/scratch/_aidiag.mjs PEDALS, a lone hatch at Oulton Pork): braking 29 % of the time, both
// pedals pressed 10 %, the foot swapping brake <-> throttle ~69 times a minute - the speed hunting
// the plan's falling curve a step at a time (the throttle on the moment it dipped under, the brake
// the moment it rose over). A driver brakes OR drives: the brake, when pressed, wins; and once off
// the brake the throttle waits until the car is FOOT_BAND under the speed it wants. MEASURED with
// it: both pressed 0.3-0.8 %, flips 39-66 a minute; aifieldcheck (8 circuits x hatch / F1 x 3
// seeds, Realish): incidents 486 -> 435, off-road -5 %, laps median 0.5 % quicker; with ?aispeed
// and ?aiexit: incidents 423, laps median 1.3 % quicker (11 of 16 quicker, 1 slower).
import { FIX } from '../core/fixes.ts';

// pedal under which a pedal counts as off
const PEDAL_OFF = 0.05;
// m/s under the target speed the car must fall, after braking, before the throttle comes back
const FOOT_BAND = 0.6;

/** The driver's foot (its state). */
interface FootState { onBrake?: boolean }

/**
 * The pedals with one foot (?aipedals; off, as given).
 * @param state the driver's state (onBrake: the foot is on the brake)
 * @param pedalsIn the throttle and brake the driver wants, 0..1
 * @param speed m/s
 * @param targetSpeed m/s
 * @returns the throttle and brake
 */
export function oneFoot(state: FootState, pedalsIn: { throttle: number; brake: number },
  speed: number, targetSpeed: number): { throttle: number; brake: number } {
  if (!FIX.aipedals) return pedalsIn;
  let { throttle, brake } = pedalsIn;
  if (brake > PEDAL_OFF) {
    throttle = 0;
    state.onBrake = true;
  } else if (state.onBrake && speed > targetSpeed - FOOT_BAND) {
    // (off the brake: coast until the car is clearly under the speed it wants)
    throttle = 0;
  } else if (throttle > PEDAL_OFF) {
    state.onBrake = false;
  }
  return { throttle, brake };
}
