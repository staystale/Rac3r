// GRIP PER AXLE (default since 12-19, was ?axlegrip): each AXLE's grip, plough, wet and brush
// come from ITS OWN two wheels'
// ground, not from the rear axle's one sample for the whole car (world/wear.ts used to set
// car.surface = the rear axle centre's surface, so a front-wheel-drive car's front tyres gripped,
// ploughed and wore by the ground under the REAR). The ground under each wheel is car.wheelSurf
// (world/wear.ts, one wheelSurfaceAt per wheel per step: nothing new is sampled while the car
// moves). A car stepped without world/wear.ts applyGround (the headless tools, carmeasure.ts)
// has no car.axleG, and every reader falls back to car.surface.
import type { Tyre } from '../cars.ts';
import { tyreGripOn } from './tyres.ts';

/** The numbers of a ground this reads (a world/types.ts Surface has them all). */
interface GroundNums {
  id: string; mu: number; plough?: number; brush?: number; longK?: number; peakK?: number;
  wetK?: number; hard?: boolean; under?: string; gripWetK?: number; coolK?: number; heatK?: number;
}

/** One axle's ground: the means of its two wheels' surface numbers. */
export interface AxleGround {
  surfMu: number;    // mean surface mu (the AI's own read; no tyre factor)
  tyreMu: number;    // mean of surface mu x that tyre's number for the surface
  plough: number; brush: number; longK: number; peakK: number; wetK: number;
  hardK: number;     // share of the axle's wheels on hard ground, 0, 0.5 or 1
  looseK: number;    // share of them on a loose spin-digging ground, 0, 0.5 or 1
}

/** The car's per-axle ground and the four wheels' own surfaces (FL, FR, RL, RR). */
export interface AxleGroundSet { F: AxleGround; R: AxleGround; wheels: GroundNums[] }

// grounds a SPINNING tyre digs into (physics/wheelspin.ts)
export const LOOSE_SPIN = new Set(['gravel', 'dirt', 'salt', 'saltlake']);

/** What the car carries for this (a vehicle.ts Car and a world/types.ts CarBody both have them). */
interface GripCar {
  spec: { tyre?: unknown }; wheelSurf?: unknown[] | null; wheelSurfClock?: number;
  axleOwn?: unknown[]; axleG?: unknown;
}

/**
 * One axle's ground from its two wheels' surfaces.
 * @param into the record to fill (reused)
 * @param one one wheel's surface
 * @param two the other's
 * @param tyre the fitted tyre, or null
 * @returns into
 */
function fillAxle(into: AxleGround, one: GroundNums, two: GroundNums, tyre: Tyre | null) {
  const mean = (pick: (own: GroundNums) => number) => (pick(one) + pick(two)) / 2;
  into.surfMu = mean((own) => own.mu);
  into.tyreMu = tyre ? (one.mu * tyreGripOn(tyre, one) + two.mu * tyreGripOn(tyre, two)) / 2
    : into.surfMu;
  into.plough = mean((own) => own.plough || 0);
  into.brush = mean((own) => own.brush || 0);
  into.longK = mean((own) => own.longK || 1);
  into.peakK = mean((own) => own.peakK || 1);
  into.wetK = mean((own) => own.wetK || 0);
  into.hardK = mean((own) => own.hard ? 1 : 0);
  into.looseK = mean((own) => LOOSE_SPIN.has(own.id) ? 1 : 0);
  return into;
}

const blank = (): AxleGround => ({ surfMu: 1, tyreMu: 1, plough: 0, brush: 0, longK: 1,
  peakK: 1, wetK: 0, hardK: 1, looseK: 0 });

/**
 * Fills car.axleG after the step's wear pass: the wheels' surfaces stepWear just
 * read, or - when it did not (a car under 0.6 m/s) - read here.
 * @param car the car
 * @param shiftX a crossing's own ground shift, m
 * @param clock the wear clock now (stepWear stamps car.wheelSurfClock with it)
 * @param sample the ground under a wheel at a point (world/wear.ts wheelSurfaceAt)
 * @param wheelsOf the car's four wheel spots (world/wear.ts carWheels)
 */
export function axleGroundStep(car: GripCar, shiftX: number, clock: number,
    sample: (x: number, y: number) => GroundNums,
    wheelsOf: (car: never) => { x: number; y: number }[]) {
  let wheels = car.wheelSurf as GroundNums[];
  if (car.wheelSurfClock !== clock || !wheels) {
    const spots = wheelsOf(car as never), own = (car.axleOwn || (car.axleOwn = [])) as GroundNums[];
    for (let i = 0; i < 4; i++) own[i] = sample(spots[i].x + shiftX, spots[i].y);
    wheels = own;
  }
  const tyre = (car.spec.tyre as Tyre | null | undefined) || null;
  const set = (car.axleG || (car.axleG = { F: blank(), R: blank(), wheels: [] })) as AxleGroundSet;
  for (let i = 0; i < 4; i++) set.wheels[i] = wheels[i];
  fillAxle(set.F, wheels[0], wheels[1], tyre);
  fillAxle(set.R, wheels[2], wheels[3], tyre);
}

/**
 * The car's own surface mu for planning (the AI's grip read): the mean of its two axles' when
 * car.axleG is set, car.surface.mu otherwise.
 * @param car the car
 * @returns the surface mu
 */
export function carSurfMu(car: { surface: { mu: number }; axleG?: AxleGroundSet | null }) {
  const ground = car.axleG;
  return ground ? (ground.F.surfMu + ground.R.surfMu) / 2 : car.surface.mu;
}
