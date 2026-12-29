// ai/roamRest.ts - A QUIET STREET'S GAP BETWEEN VISITS (Learners.visitGapS): a roaming car that has
// left the view stands where it is, out of view, for a random time before it drives on and comes
// round again. A level without visitGapS is untouched. A resting car is out of view, so nothing
// shows it standing; the home streets use it with one car on the move.
import type { RoamCar, RoamWorld } from './roamCar.ts';

/**
 * Whether a roaming car sits this step out (it has left the view and its rest is not over).
 * @param world the roaming traffic
 * @param roamCar the car
 * @param visible the renderer's screen test (none: no car rests)
 * @returns true when the car is resting
 */
export function isResting(world: RoamWorld, roamCar: RoamCar,
  visible?: (x: number, y: number) => boolean): boolean {
  const gap = world.level.learners?.visitGapS;
  if (!gap || !visible) return false;
  const car = roamCar.car, inView = visible(car.x, car.y);
  if (roamCar.wasInView && !inView) {
    roamCar.restUntil = world.clock + gap[0] + world.draw() * (gap[1] - gap[0]);
    car.vx = 0;
    car.vy = 0;
  }
  roamCar.wasInView = inView;
  return !inView && world.clock < roamCar.restUntil;
}
