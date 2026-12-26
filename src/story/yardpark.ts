// story/yardpark.ts - PARKING YOUR CARS IN YOUR YARD (?homecars): pure maths, one yard in, the
// places out. Cars stand nose out in rows from the yard's east end to its west, tails on one line,
// each a little wonky: its tilt and its shifts along and across change with how many times it was
// used (so a car is re-set each time it comes back). Each car is packed by the box round its
// actual turned footprint, so no two touch, and none stands on a keep-out (a caravan's steps, a
// bin): the row jumps past it. A car too long to stand nose out in the row (a bus) lies along it.
// A car with no room left in the yard's rows gets no place (null). A yard with painted bays gives
// slotM, the bays' width: each car then takes a whole number of bays, standing in their middle,
// and calm scales its wonkiness down so it keeps between the lines. No DOM: node tests it.
import { hash2d } from '../core/random.ts';

// rad and m: a car's tilt and its shifts along and across the row never exceed these
export const WONKY_TILT_RAD = 0.175;
export const WONKY_SHIFT_M = 0.3;
// m: the clear space between two cars, and round a keep-out; the longest car that stands nose out
const GAP_M = 0.2, UPRIGHT_MAX_M = 5.6;

/** A car to park: its size, and what its wonkiness comes from. */
export interface YardCar { lengthM: number; widthM: number; key: string; uses: number }
/** A box nothing may stand on (m). */
export interface KeepOut { x0: number; x1: number; y0: number; y1: number }
/**
 * Where the rows run (x, east and west ends), the line their cars' tails stand on (y) and how
 * far the next row's line is, how many rows there are, and what the cars must keep clear of, m.
 */
export interface Yard { eastX: number; westX: number; rearY: number; rowDeepM: number;
  rows: number; keepOut: KeepOut[]; slotM?: number; calm?: number }
/** Where a car stands: its middle, m, and its heading, rad. */
export interface Standing { x: number; y: number; heading: number }

/** @returns a whole number from a car's key (its wonkiness is drawn from it) */
const seedOf = (key: string): number => [...key].reduce((acc, letter) => (acc * 31
  + letter.charCodeAt(0)) | 0, 7);

/** The box round a car turned by a tilt (the heading's own: lying along the row or not). */
function extentOf(car: YardCar, tiltRad: number): { along: number; across: number;
  isLong: boolean } {
  const isLong = car.lengthM > UPRIGHT_MAX_M;
  const long = car.lengthM / 2, wide = car.widthM / 2;
  const cos = Math.cos(tiltRad), sin = Math.abs(Math.sin(tiltRad));
  return isLong ? { along: long * cos + wide * sin, across: wide * cos + long * sin, isLong }
    : { along: wide * cos + long * sin, across: long * cos + wide * sin, isLong };
}

/**
 * Parks cars in a yard, in the order given.
 * @param cars the cars to park
 * @param yard the yard
 * @returns where each stands, in the same order (null: no room left for it)
 */
export function parkInYard(cars: YardCar[], yard: Yard): (Standing | null)[] {
  let cursor = yard.eastX, row = 0;
  return cars.map((car) => {
    const draw = hash2d(seedOf(car.key));
    const wonky = (index: number): number => (draw(car.uses, index) - 0.5) * 2;
    const calm = yard.calm ?? 1, shift = WONKY_SHIFT_M * calm;
    const tilt = wonky(3) * WONKY_TILT_RAD * calm, box = extentOf(car, tilt);
    // (half the room it needs along the row: its box and the shifts it may take)
    const reach = box.along + shift;
    const used = yard.slotM ? Math.ceil((2 * reach + GAP_M) / yard.slotM) * yard.slotM : 0;
    for (;;) {
      const rearY = yard.rearY + row * yard.rowDeepM, top = rearY - 2 * box.across;
      const blocker = yard.keepOut.find((out) => out.y1 > top - GAP_M && out.y0 < rearY + GAP_M
        && out.x1 > cursor - 2 * reach - GAP_M && out.x0 < cursor);
      if (blocker) {
        cursor = blocker.x0 - GAP_M;
        continue;
      }
      if (cursor - (used || 2 * reach + GAP_M) < yard.westX - (used ? 1e-6 : 0)) {
        if (++row >= yard.rows) return null;
        cursor = yard.eastX;
        continue;
      }
      const centreX = used ? cursor - used / 2 + wonky(1) * shift
        : cursor - box.along - shift + wonky(1) * shift;
      const centreY = rearY - box.across - shift + wonky(2) * shift;
      cursor = used ? cursor - used : centreX - box.along - GAP_M;
      return { x: centreX, y: centreY, heading: (box.isLong ? 0 : -Math.PI / 2) + tilt };
    }
  });
}
