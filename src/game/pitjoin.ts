// game/pitjoin.ts: the cars coming out of an open track's pits onto the lap (car.joining): the
// drivers already lapping slow and let them in (ai/headway.ts).
import { onPitLane, type PitLevel } from '../world/pitlane.ts';
import { game } from './state.ts';
import type { AiCar } from '../ai/types.ts';

// m of the pit lane's end that count as coming out, s a car counts as joining after it is out, and
// m/s under which it is waiting in the lane, not coming out
const LANE_END_M = 50, JOIN_S = 7, WAITING_V = 3;
// s between two looks at a car
const LOOK_S = 0.1;

const LEFT: WeakMap<AiCar, number> = new WeakMap();
let wait = 0;

/**
 * Whether a car is on the last of the pit lane and moving.
 * @param level the level
 * @param car the car
 * @returns true when it is about to come out
 */
function isComingOut(level: PitLevel, car: AiCar): boolean {
  const pts = level.pits!.pts, [endX, endY] = pts[pts.length - 1];
  return Math.hypot(endX - car.x, endY - car.y) < LANE_END_M
    && Math.hypot(car.vx, car.vy) > WAITING_V && onPitLane(level, car.x, car.y);
}

/**
 * Marks the cars joining the lap from the pits, ten times a second.
 * @param level the level
 * @param dt the step, s
 */
export function stepPitJoins(level: PitLevel, dt: number): void {
  if (!level.pits || !level.subtrack || (wait -= dt) > 0) return;
  wait = LOOK_S;
  markJoining(level, game.car);
  for (const entry of game.ai) markJoining(level, entry.car);
}

/**
 * Marks one car, joining or not.
 * @param level the level
 * @param car the car
 */
function markJoining(level: PitLevel, car: AiCar): void {
  const left = isComingOut(level, car) ? JOIN_S : (LEFT.get(car) ?? 0) - LOOK_S;
  LEFT.set(car, left);
  car.joining = left > 0;
}
