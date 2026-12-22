// world/pitpick.ts - A BOX CHOSEN ON ENTERING THE PIT LANE (owner 11-30: "assign a car a
// different spot if there's a car in a box next to it ... it's generated upon entering the pit and
// decides where to pit you based on what's free"; "smoothly rather than exactly"). No car has a
// fixed box: on entering the lane each takes the free box FURTHEST along it whose two neighbours
// are free too (failing that one free neighbour, failing that any free box) and holds it until it
// leaves the lane. Furthest first: a newcomer's box lies before every box in use, so it never turns
// in behind a car about to pull out of one (MEASURED, tools/scratch/_pitaicheck.mjs MISSTRACE, 20
// AI: 5 of the 9 missed stops in 80 were that). The footprint share in a box (the player's stop
// rule, and the AI's near-enough stop - ai/driverPits.ts) lives here too.
import type { PitBox, Pits } from './pitlane.ts';

/** A car as the pick reads it: its place and size, and the box it holds (-1 / none: none). */
export interface BoxCar {
  x: number; y: number; heading: number; spec: { len: number; wid: number }; _pitPick?: number;
}

/**
 * The share of a car's footprint inside a box, sampled `along` x `across` points.
 * @param car the car
 * @param box the box
 * @param along samples along the car (5: the player's stop rule)
 * @param across samples across it (3: the player's)
 * @returns 0..1
 */
export function shareInBox(car: BoxCar, box: PitBox, along = 5, across = 3): number {
  // (a quick reject: further from the box's middle than its corner and the car's can reach)
  const reach = (car.spec.len + car.spec.wid + box.len + box.wid) / 2;
  if (Math.abs(car.x - box.x) > reach || Math.abs(car.y - box.y) > reach) return 0;
  const cos = Math.cos(car.heading), sin = Math.sin(car.heading);
  const boxCos = Math.cos(box.heading), boxSin = Math.sin(box.heading);
  let inside = 0;
  for (let i = 0; i < along; i++) for (let j = 0; j < across; j++) {
    const alongM = (i / (along - 1) - 0.5) * car.spec.len;
    const acrossM = (j / (across - 1) - 0.5) * car.spec.wid;
    const dx = car.x + cos * alongM - sin * acrossM - box.x;
    const dy = car.y + sin * alongM + cos * acrossM - box.y;
    if (Math.abs(dx * boxCos + dy * boxSin) <= box.len / 2
      && Math.abs(-dx * boxSin + dy * boxCos) <= box.wid / 2) inside++;
  }
  return inside / (along * across);
}

/**
 * Whether a box is free for a car: held by no other car, and no other car standing in it.
 * @param box the box
 * @param index its index (lane order)
 * @param asker the car asking
 * @param cars the other cars
 * @returns free
 */
function boxFree(box: PitBox, index: number, asker: BoxCar, cars: BoxCar[]): boolean {
  return !cars.some((other) => other !== asker && (other._pitPick === index
    || shareInBox(other, box) > 0));
}

/**
 * The box a car takes: the free one furthest along the lane with both neighbours free (a lane end
 * counts as free), failing that one, failing that none. An overshoot (`from` past the box it
 * missed) takes the NEXT free one on instead.
 * @param pits the pit lane (its boxes in lane order)
 * @param asker the car
 * @param cars the other cars
 * @param from the first index it may take (> 0: the next free one from there)
 * @returns the box's index, -1 when none is free
 */
export function pickBox(pits: Pits, asker: BoxCar, cars: BoxCar[], from = 0): number {
  const boxes = pits.boxes, free = boxes.map((box, index) => boxFree(box, index, asker, cars));
  if (from > 0) return free.findIndex((isFree, index) => isFree && index >= from);
  const freeAt = (index: number) => index < 0 || index >= boxes.length || free[index];
  let best = -1, bestRoom = -1;
  for (let index = boxes.length - 1; index >= Math.max(0, from); index--) {
    if (!free[index]) continue;
    const room = Number(freeAt(index - 1)) + Number(freeAt(index + 1));
    if (room > bestRoom) {
      best = index;
      bestRoom = room;
    }
    if (room === 2) break;
  }
  return best;
}

/**
 * The share of a car's footprint a box can hold at most (1 for a car that fits it): a bus longer
 * than the box, a monster truck wider than it, can only ever have this share in it.
 * @param car the car
 * @param box the box
 * @returns 0..1
 */
export const boxFitShare = (car: BoxCar, box: PitBox): number =>
  Math.min(1, box.len / car.spec.len) * Math.min(1, box.wid / car.spec.wid);
