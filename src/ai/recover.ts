// ai/recover.ts - RECOVERY BY PHYSICS (?airecover). MEASURED (tools/scratch/aitune, docs/specs/
// ai-tuning.md): a front already sliding past its peak was given full lock and full throttle
// (the "loose understeer" rule keeps driving on loose ground), so the car ploughed on instead of
// turning (naffcar d4: throttle 1, lock -1 for 4 s, 130 -> 16 km/h, 28 m off). Three rules, all
// from the tyre under the car, none from the level, while the car's centre is past the road's
// edge:
// - the steering is held to what the front tyre can use: past FRONT_OVER x its peak slip more
//   lock only ploughs, so the lock eases with the slip;
// - the throttle is gated by wheel slip: past its peak slip a driven tyre gives less, not more;
// - a car stuck off the road reverses after STUCK_OFF_S, not the 2.5 s of a stand-still.
// TRIED AND DROPPED: capping the target speed off the road by the arc that closes the gap to
// the road (estonia -2.4 s, corsica rain off -3 s, but shelsley +8 s and 7 stuck put-backs).
import { FIX } from "../core/fixes.ts";
import type { AiCar, CircuitState } from "./types.ts";

// x the front tyre's peak slip past which the lock is eased, and the least share of it kept
const FRONT_OVER = 1.3, LOCK_MIN = 0.35;
// m/s under which a slip angle is noise
const SLIP_FROM_MS = 5;
// the least share of the throttle a slipping tyre gets
const THROTTLE_MIN = 0.2;
// s a car still off the road waits before it reverses (a stand-still's wait is STUCK_T)
export const STUCK_OFF_S = 1;

/**
 * Notes whether the car's centre is past the road's edge (on the racing line's own path).
 * @param state the driver's state (offRoad)
 * @param onMain the car is on the main path (a branch has no edge to read)
 * @param lineOff m the line is off the road's middle
 * @param aim the rejoin facts (actual: m the car is off the line)
 * @param halfWidth m the road's half width
 */
export function noteOffRoad(state: CircuitState, onMain: boolean, lineOff: number,
  aim: { actual: number } | null | undefined, halfWidth: number): void {
  const reach = Math.abs(lineOff + (aim?.actual ?? 0));
  state.offRoad = FIX.airecover && onMain && reach > halfWidth;
}

/**
 * The slip of each axle over its tyre's peak.
 * @param car the car (car.t slip angles and peaks, rad)
 * @param speed m/s
 * @returns front and rear ratios, 0 at a crawl
 */
function slipRatios(car: AiCar, speed: number): { front: number; rear: number } {
  if (speed < SLIP_FROM_MS) return { front: 0, rear: 0 };
  return {
    front: Math.abs(car.t.slipF || 0) / (car.t.aPeakF || 0.1),
    rear: Math.abs(car.t.slipR || 0) / (car.t.aPeakR || 0.1),
  };
}

/**
 * The steering with the front tyre's limit in it: a front sliding past FRONT_OVER x its peak
 * (and more than the rear) is ploughing, so the lock eases with the slip. Off the road only.
 * @param state the driver's state (offRoad)
 * @param car the car
 * @param steer the lock asked, -1..1
 * @param speed m/s
 * @returns the lock, -1..1
 */
export function usableSteer(state: CircuitState, car: AiCar, steer: number,
  speed: number): number {
  if (!state.offRoad) return steer;
  const { front, rear } = slipRatios(car, speed);
  if (front <= FRONT_OVER || front <= rear) return steer;
  return steer * Math.max(LOCK_MIN, FRONT_OVER / front);
}

/**
 * The throttle with the wheels' slip in it: past its peak slip a tyre gives less. Off the road
 * only.
 * @param state the driver's state (offRoad)
 * @param car the car
 * @param throttle the throttle asked, 0..1
 * @param speed m/s
 * @returns the throttle, 0..1
 */
export function slipThrottle(state: CircuitState, car: AiCar, throttle: number,
  speed: number): number {
  if (!state.offRoad) return throttle;
  const { front, rear } = slipRatios(car, speed);
  const ratio = Math.max(front, rear);
  return ratio <= 1 ? throttle : throttle * Math.max(THROTTLE_MIN, 1 / (ratio * ratio));
}

/**
 * The seconds a car still wants before it is stuck: shorter off the road.
 * @param state the driver's state (offRoad)
 * @param seconds the usual wait
 * @returns s
 */
export function stuckWait(state: { offRoad?: boolean }, seconds: number): number {
  return state.offRoad ? Math.min(seconds, STUCK_OFF_S) : seconds;
}
