// ai/trafficSlide.ts - A TRAFFIC CAR THAT HAS LOST GRIP IS NOT PUT STRAIGHT IN VIEW (owner 12-23:
// "some vehicles that seemed to lose grip or control got reset into their lanes straight"). A
// traffic car is real physics only near a real car (ai/trafficStep.ts assignPhys), and is carried
// along its lane line otherwise - which sets its heading and velocity to the lane's at once. A car
// still sliding or spinning when it left the near zone was put straight on screen. Now it stays
// real physics until it is back on its line, or at rest and off screen.
import { roadPose } from '../highway.ts';
import type { TrafficCtx, VisFn } from './trafficCtx.ts';
import type { TrafficCar } from './types.ts';

// rad its heading may be off the road's, and off its own direction of travel, before it counts
// as sliding; m/s under which it is standing
const SLIDE_HEADING = 0.15, SLIDE_SLIP = 0.12, STANDING_MS = 1;
// m a car on screen may be from its own lane line (it slid off): carried, it would jump back
const OFF_LINE_M = 2;

const wrap = (angle: number): number => Math.atan2(Math.sin(angle), Math.cos(angle));

/**
 * Whether a car is out of line - sliding, spinning, standing across the road or off its lane
 * line on screen - so that carrying it would put it straight: its nose off the road's or off the
 * way it moves (a moving car), or (a standing one, or one off its line) still on screen.
 * @param ctx the traffic
 * @param slot the car (real physics until now)
 * @param vis the screen test
 * @returns it must stay real physics
 */
export function isUnsettled(ctx: TrafficCtx, slot: TrafficCar, vis: VisFn): boolean {
  const car = slot.car, speed = Math.hypot(car.vx, car.vy);
  const pose = roadPose(ctx.level!, slot.s, slot.off),
    faced = pose.h + ((slot.dir ?? 1) < 0 ? Math.PI : 0);
  if (Math.abs(wrap(car.heading - faced)) > SLIDE_HEADING) {
    return speed > STANDING_MS || vis(car.x, car.y, slot.s);
  }
  if (speed > STANDING_MS && Math.abs(wrap(Math.atan2(car.vy, car.vx) - car.heading))
    > SLIDE_SLIP) return true;
  return Math.abs(slot.off - slot.laneOff) > OFF_LINE_M && vis(car.x, car.y, slot.s);
}
