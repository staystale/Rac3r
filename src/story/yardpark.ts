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
  rows: number; keepOut: KeepOut[]; slotM?: number; calm?: number;
  /** (optional) rows of slots round a middle, filled nearest the middle first (parkSpread) */
  spread?: { centreX: number; rows: { tailY: number; x0: number; x1: number }[] };
  /** (optional) yards for the cars this one has no room for, tried in this order (a field) */
  overflow?: Yard[];
  /** true: once the rows are full no car is put beyond the last (a yard that overflows) */
  capped?: boolean }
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
 * Parks cars in a yard, in the order given; those it has no room for go to the yards of its
 * overflow, in order, each parked in the order given.
 * @param cars the cars to park
 * @param yard the yard
 * @returns where each stands, in the same order (null: no room left for it)
 */
export function parkInYard(cars: YardCar[], yard: Yard): (Standing | null)[] {
  const places = parkRows(cars, yard);
  for (const next of yard.overflow ?? []) {
    const left = places.flatMap((place, index) => (place ? [] : [index]));
    if (!left.length) break;
    const more = parkRows(left.map((index) => cars[index]), next);
    left.forEach((index, order) => {
      places[index] = more[order];
    });
  }
  return places;
}

/** Parks cars in one yard's own rows (no overflow). */
function parkRows(cars: YardCar[], yard: Yard): (Standing | null)[] {
  if (yard.spread) return parkSpread(cars, yard);
  let cursor = yard.eastX, row = 0;
  return cars.map((car) => {
    if (yard.capped && row >= yard.rows) return null;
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

/** The slots a car takes in a spread yard: how many whole slots its box needs. */
const slotsNeeded = (reach: number, slotM: number): number => Math.ceil((2 * reach + GAP_M)
  / slotM);

/**
 * Parks cars in a SPREAD yard (Yard.spread): rows of slots round a middle, each car in the free
 * run of slots nearest the middle (the nearest row first among equals), so the first cars stand
 * right at the door and the rest spread out along the front to both sides. Cars are packed as in
 * a bay yard (whole slots, a little wonky); one too long for any free run gets no place.
 * @param cars the cars, in the order they come home
 * @param yard the yard (spread and slotM set)
 * @returns where each stands (null: no room left)
 */
export function parkSpread(cars: YardCar[], yard: Yard): (Standing | null)[] {
  const spread = yard.spread!, slotM = yard.slotM ?? 2.9;
  const taken = spread.rows.map(() => new Set<number>());
  // (a row's slots: i, so that the slot's middle is centreX + i x slotM, wholly inside the row)
  const reachOf = (row: number): [number, number] => [
    Math.ceil((spread.rows[row].x0 - spread.centreX) / slotM + 0.5),
    Math.floor((spread.rows[row].x1 - spread.centreX) / slotM - 0.5)];
  return cars.map((car) => {
    const draw = hash2d(seedOf(car.key));
    const wonky = (index: number): number => (draw(car.uses, index) - 0.5) * 2;
    const calm = yard.calm ?? 1, shift = WONKY_SHIFT_M * calm;
    const tilt = wonky(3) * WONKY_TILT_RAD * calm, box = extentOf(car, tilt);
    const need = slotsNeeded(box.along + shift, slotM);
    let best: { row: number; first: number; offset: number } | null = null;
    spread.rows.forEach((unused, row) => {
      const [low, high] = reachOf(row);
      for (let first = low; first + need - 1 <= high; first++) {
        let isFree = true;
        for (let slot = first; slot < first + need && isFree; slot++) {
          isFree = !taken[row].has(slot);
        }
        const offset = Math.abs(first + (need - 1) / 2);
        if (isFree && (!best || offset < best.offset - 1e-9)) best = { row, first, offset };
      }
    });
    if (!best) return null;
    const { row, first } = best as { row: number; first: number };
    for (let slot = first; slot < first + need; slot++) taken[row].add(slot);
    const centreX = spread.centreX + (first + (need - 1) / 2) * slotM + wonky(1) * shift;
    const centreY = spread.rows[row].tailY - box.across - shift + wonky(2) * shift;
    return { x: centreX, y: centreY, heading: (box.isLong ? 0 : -Math.PI / 2) + tilt };
  });
}
