// Where a car's four wheels touch the ground (wear.ts: the tyre paths that wear the surface).
import type { CarBody, Wheel } from "./types.ts";

// carWheels / vehicle.ts tyre index (0 FL +y, 1 FR -y, 2 RL +y, 3 RR -y) <-> damage corner (0 front
// -y, 1 front +y, 2 rear -y, 3 rear +y). It is its own inverse: the same table maps either way.
export const CORNER_OF_WHEEL: readonly number[] = [1, 0, 3, 2];

/** What carWheels reads of a car. */
export type WheelBase = Pick<CarBody, 'x' | 'y' | 'heading'>
  & { spec: { lf: number; lr: number; trackWidth?: number; trackR?: number } };

/**
 * Half an axle's track, m: the front's trackWidth; the rear's its own trackR where a car has one
 * (the bus's twin rear wheels sit narrower than its front), else the same.
 * @param spec the car (trackWidth, trackR)
 * @param rear the rear axle
 * @param fallback m, the track for a car with none
 * @returns m
 */
export function halfTrackAt(spec: { trackWidth?: number; trackR?: number }, rear: boolean,
  fallback = 1.5): number {
  return ((rear && spec.trackR) || spec.trackWidth || fallback) / 2;
}

/**
 * The four wheel contact points of a car, FL FR RL RR (L = +lateral, as vehicle.js indexes tyres).
 * @param car the car
 * @returns the wheels, world m
 */
export function carWheels(car: WheelBase): Wheel[] {
  const spec = car.spec;
  const cosH = Math.cos(car.heading), sinH = Math.sin(car.heading);
  const halfFront = halfTrackAt(spec, false), halfRear = halfTrackAt(spec, true);
  const frontX = car.x + cosH * spec.lf, frontY = car.y + sinH * spec.lf;
  const rearX = car.x - cosH * spec.lr, rearY = car.y - sinH * spec.lr;
  return [
    { x: frontX - sinH * halfFront, y: frontY + cosH * halfFront }, // FL
    { x: frontX + sinH * halfFront, y: frontY - cosH * halfFront }, // FR
    { x: rearX - sinH * halfRear, y: rearY + cosH * halfRear }, // RL
    { x: rearX + sinH * halfRear, y: rearY - cosH * halfRear }, // RR
  ];
}

/**
 * Whether a corner's wheel has come off (owner 11-01: a wheel that is gone takes nothing more -
 * no air, wear, puncture or rim; its hub may still spark on hard ground).
 * @param car the car (damage.ts sets wheelOff)
 * @param corner the damage corner
 * @returns true when that wheel is gone
 */
export function wheelGone(car: { wheelOff?: boolean[] }, corner: number): boolean {
  return !!car.wheelOff && car.wheelOff[corner];
}

/**
 * METAL at a corner - a wheel gone (its hub) or a tyre run to the rim: no rubber there,
 * so it wears and marks no ground (owner 11-03: rims and hubs must not mark soft ground); on hard
 * ground world/metalscrape.ts scores it.
 * @param car the car
 * @param car.wheelOff the wheels gone, by corner
 * @param car.onRim the tyres run to the rim, by corner
 * @param corner the damage corner
 * @returns true when metal touches the ground there
 */
export function metalCorner(car: { wheelOff?: boolean[]; onRim?: boolean[] },
    corner: number): boolean {
  return wheelGone(car, corner) || (!!car.onRim && car.onRim[corner]);
}

// m between a trailer's axles (EST: a tri-axle's usual spread); render/axlerows.ts draws them here
export const TRAILER_AXLE_SPREAD_M = 1.31;
/** A semi-trailer's wheels: three axles, two sides. */
export const TRAILER_WHEELS = 6;
/**
 * Whether a body is a semi-trailer (its wheels are its axle group: six, none at its nose).
 * @param car the body
 * @returns true for a trailer
 */
export const isTrailerBody = (car: { spec: object }): boolean =>
  (car.spec as { kind?: string }).kind === 'trailer';

/**
 * A corner with no wheel to tear off - a trailer's nose corners, its kingpin (its
 * wheels are its axle group at the back). A hit there used to flag the wheel gone, bill it and
 * draw a snapped corner that is not there.
 * @param car the body
 * @param corner the damage corner (0, 1 front)
 * @returns true when nothing can be torn off there
 */
export const hasNoWheel = (car: { spec: object }, corner: number): boolean =>
  corner < 2 && isTrailerBody(car);

/**
 * Whether a body's wheel wear is its own (world/trailwear.ts, not stepWear's four wheels).
 * @param car the body
 * @returns true for a trailer
 */
export const hasOwnWheelWear = (car: { spec: object }): boolean =>
  isTrailerBody(car);

/**
 * How far a trailer's axle is from its middle along it, m (negative: behind).
 * @param spec the trailer's spec (lr)
 * @param axle 0, 1, 2 (the front axle of the group first)
 * @returns m
 */
export const trailerAxleX = (spec: { lr: number; tow?: { axles: number; spreadM: number } },
  axle: number): number => (spec.tow
  ? -spec.lr + ((spec.tow.axles - 1) / 2 - axle) * spec.tow.spreadM
  : -spec.lr + (1 - axle) * TRAILER_AXLE_SPREAD_M);

/**
 * How many wheels a trailer body has: its axles' two each (an artic's trailer: six).
 * @param spec the trailer's spec
 * @returns the count
 */
export const trailerWheelCount = (spec: { lr: number; tow?: { axles: number } }): number =>
  spec.tow ? spec.tow.axles * 2 : TRAILER_WHEELS;

/**
 * Half the distance between a trailer's wheels, m: where they are DRAWN (render/cars.ts
 * wheelMetrics: at the body's edge, or at the track if that is wider).
 * @param spec the trailer's spec
 * @returns m
 */
export const trailerHalfTrack = (spec: { wid?: number; trackWidth?: number }): number =>
  Math.max((spec.trackWidth || 1.5) / 2, (spec.wid || 0) / 2);

/**
 * The six wheel contact points of a trailer: axle by axle (front of the group first), the
 * +lateral wheel then the -lateral one.
 * @param car the trailer
 * @param out six points, filled in place
 * @returns out
 */
export function fillTrailerWheels(car: WheelBase, out: Wheel[]): Wheel[] {
  const spec = car.spec, cosH = Math.cos(car.heading), sinH = Math.sin(car.heading);
  const half = trailerHalfTrack(spec);
  for (let axle = 0; axle < 3; axle++) {
    const along = trailerAxleX(spec, axle);
    const midX = car.x + cosH * along, midY = car.y + sinH * along;
    for (let side = 0; side < 2; side++) {
      const across = side ? -half : half, wheel = out[axle * 2 + side];
      wheel.x = midX - sinH * across;
      wheel.y = midY + cosH * across;
    }
  }
  return out;
}

/** What a wheel remembers of the cells it has just been over (one pass per cell entered). */
export interface WheelSeen { cells: Float64Array; next: number }
const SEEN_CELLS = 4;
/**
 * A fresh memory for each of a trailer's wheels.
 * @returns the six memories
 */
export const makeWheelSeen = (): WheelSeen[] => Array.from({ length: TRAILER_WHEELS },
  () => ({ cells: new Float64Array(SEEN_CELLS).fill(-1), next: 0 }));

/**
 * Whether a wheel has not been over this cell lately: if so it notes it (a pass to count).
 * @param seen the wheel's memory
 * @param key the cell's wear key
 * @returns true when the pass counts
 */
export function takeCell(seen: WheelSeen, key: number): boolean {
  for (let i = 0; i < SEEN_CELLS; i++) if (seen.cells[i] === key) return false;
  seen.cells[seen.next] = key;
  seen.next = (seen.next + 1) % SEEN_CELLS;
  return true;
}
