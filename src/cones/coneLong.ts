// cones/coneLong.ts - A LOOSE CONTAINER AS THE BOX IT IS (?loosesolid): a 40 foot container thrown
// off a trailer is 12.19 x 2.44 m and 18 t. The loose objects are circles, so it was a 1.3 m
// circle at its middle: a car drove through its ends, a trailer lay across it, and a hit threw it
// at the car's speed and spun it by a random kick whatever its weight. Here a car meets a row of
// circles along its length (cones/coneCar.ts longContact), and the hit is a real impulse with the
// car's mass, the container's mass and a box's moment of inertia, at the point it touched.
import { FIX } from '../core/fixes.ts';
import type { ConeCar, Loose } from './coneTypes.ts';

/**
 * How bouncy a car's hit on a loose container is: a car into a steel box crumples and barely
 * bounces (0.1; a car on a car is 0.25, loose pieces 0.45 - cones/coneConsts.ts RESTITUTION).
 */
export const CONTAINER_RESTITUTION = 0.1;

/** m: a container's length and width (render/loadlooks.ts draws the same). */
export const CONTAINER_LEN_M = 12.19, CONTAINER_WID_M = 2.44;
/** The circles a car is tested against along the container, and the m between their centres. */
export const LONG_CIRCLES = 13;
// m: the span of the circle centres (the ends are the first and last circle's edge)
const LONG_SPAN_M = CONTAINER_LEN_M - 2 * 1.3;
export const LONG_PITCH_M = LONG_SPAN_M / (LONG_CIRCLES - 1);
/** m: how far from the centre a car can touch a loose box (half its length, and a car's reach). */
export const LONG_REACH_M = CONTAINER_LEN_M / 2 + 4;
/** m: the first circle's distance along the container from its centre. */
export const LONG_FIRST_M = -LONG_SPAN_M / 2;

/**
 * Whether this loose object is met as a box (a container, with ?loosesolid on).
 * @param obj the loose object
 * @returns true for a long box
 */
export function isLongBox(obj: Loose): boolean {
  return FIX.loosesolid && obj.kind === 'container';
}

/**
 * A car's hit on a loose container: the impulse along the contact normal from both masses and the
 * box's inertia at the point touched; the car gets its share back (its speed and turn).
 * @param obj the container (its velocity and spin change in place)
 * @param car the car
 * @param hit the contact: normal pointing at the container, the car's touching point in the
 *   car's frame, the car's point velocity, m/s
 * @returns the container's speed after the hit, m/s
 */
export function longHit(obj: Loose, car: ConeCar, hit: { wnx: number; wny: number;
  nearX: number; nearY: number; pvx: number; pvy: number }): number {
  const { wnx, wny, nearX, nearY, pvx, pvy } = hit;
  const cosH = Math.cos(car.heading), sinH = Math.sin(car.heading);
  const leverX = car.x + nearX * cosH - nearY * sinH - obj.x;
  const leverY = car.y + nearX * sinH + nearY * cosH - obj.y;
  const arm = leverX * wny - leverY * wnx;
  const touchVx = obj.vx - obj.spin * leverY, touchVy = obj.vy + obj.spin * leverX;
  const closing = (pvx - touchVx) * wnx + (pvy - touchVy) * wny;
  obj.moved = true;
  obj.hitCount = (obj.hitCount || 0) + 1;
  if (closing > 0) {
    const inertia = obj.mass * (CONTAINER_LEN_M ** 2 + CONTAINER_WID_M ** 2) / 12;
    const impulse = (1 + CONTAINER_RESTITUTION) * closing
      / (1 / car.spec.mass + 1 / obj.mass + arm * arm / inertia);
    obj.vx += wnx * impulse / obj.mass;
    obj.vy += wny * impulse / obj.mass;
    obj.spin += arm * impulse / inertia;
    const carSpeedChange = impulse / car.spec.mass;
    car.vx -= wnx * carSpeedChange;
    car.vy -= wny * carSpeedChange;
    car.yawRate -= (nearX * wny - nearY * wnx) * (carSpeedChange / (car.spec.len * 0.5));
  }
  return Math.hypot(obj.vx, obj.vy);
}
