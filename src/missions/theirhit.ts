// missions/theirhit.ts - whether the other cars made the touches your car just had (?fairtouch;
// physics/touchfrom.ts), read against the road's direction under it.
import { game } from '../game/state.ts';
import { LEVEL } from '../world/state.ts';
import { querySubtrack } from '../world/tyrewall.ts';
import { takeTheirTouches, type TouchCalls, type TouchedCar } from '../physics/touchfrom.ts';

// each run's touches called so far
const CALLS: WeakMap<object, TouchCalls> = new WeakMap();

/**
 * Whether your car was touched this step, each time by the other car's doing.
 * @param run the mission's run (a new one starts with no touches called)
 * @param now the run's clock, s
 * @returns it was
 */
export function wasTheirTouch(run: object, now: number): boolean {
  const car: TouchedCar & { heading: number } = game.car;
  if (!car._touches) return false;
  let calls = CALLS.get(run);
  if (!calls) CALLS.set(run, calls = new Map());
  const track = LEVEL.subtrack,
    seg = track && track.segs[querySubtrack(track, car.x, car.y).seg ?? -1];
  const roadH = seg ? Math.atan2(seg.dy, seg.dx) : car.heading;
  return takeTheirTouches(car, calls, now, roadH);
}
