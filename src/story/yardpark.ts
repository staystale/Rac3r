// story/yardpark.ts - PARKING YOUR CARS IN YOUR YARD (?homecars): pure maths, one yard in, the
// places out. Cars stand nose out in rows from the yard's east end to its west, each in a slot as
// wide as the car needs, tails on one line. Each car sits a little wonky: its tilt and its small
// shift change with how many times it was used (so a car is re-set each time it comes back), and
// the slot leaves room for the worst of both, so no two cars can touch. A car too long to stand
// nose out in the row (a bus) lies along it instead. No DOM: node tests it.
import { hash2d } from '../core/random.ts';

// rad and m: a car's tilt and shift never exceed these (the slots allow for them)
export const WONKY_TILT_RAD = 0.105;
export const WONKY_SHIFT_M = 0.3;
// m: the clear space left between two slots; the longest car that stands nose out; a row's depth
const SLOT_GAP_M = 0.2, UPRIGHT_MAX_M = 5.6, ROW_DEEP_M = 6.4;

/** A car to park: its size, and what its wonkiness comes from. */
export interface YardCar { lengthM: number; widthM: number; key: string; uses: number }
/** Where the rows run (x, east and west ends) and the line their cars' tails stand on (y), m. */
export interface Yard { eastX: number; westX: number; rearY: number }
/** Where a car stands: its middle, m, and its heading, rad. */
export interface Standing { x: number; y: number; heading: number }

/** @returns a whole number from a car's key (its wonkiness is drawn from it) */
const seedOf = (key: string): number => [...key].reduce((acc, letter) => (acc * 31
  + letter.charCodeAt(0)) | 0, 7);

/**
 * Parks cars in a yard, in the order given.
 * @param cars the cars to park
 * @param yard the yard
 * @returns where each stands, in the same order
 */
export function parkInYard(cars: YardCar[], yard: Yard): Standing[] {
  let cursor = yard.eastX, rearY = yard.rearY;
  return cars.map((car) => {
    const isLong = car.lengthM > UPRIGHT_MAX_M;
    const half = { along: (isLong ? car.lengthM : car.widthM) / 2,
      across: (isLong ? car.widthM : car.lengthM) / 2 };
    // (the room along the row at the worst tilt and shift)
    const slot = 2 * (half.along + half.across * Math.sin(WONKY_TILT_RAD) + WONKY_SHIFT_M)
      + SLOT_GAP_M;
    if (cursor - slot < yard.westX && cursor < yard.eastX) {
      cursor = yard.eastX;
      rearY += ROW_DEEP_M;
    }
    const draw = hash2d(seedOf(car.key));
    const wonky = (index: number): number => (draw(car.uses, index) - 0.5) * 2;
    const standing = { x: cursor - slot / 2 + wonky(1) * WONKY_SHIFT_M,
      y: rearY - half.across + wonky(2) * WONKY_SHIFT_M,
      heading: (isLong ? 0 : -Math.PI / 2) + wonky(3) * WONKY_TILT_RAD };
    cursor -= slot;
    return standing;
  });
}
