// world/pitpick.ts - A BOX CHOSEN ON ENTERING THE PIT LANE (owner 11-30: "assign a car a
// different spot if there's a car in a box next to it ... it's generated upon entering the pit and
// decides where to pit you based on what's free"; "smoothly rather than exactly"). No car has a
// fixed box: on entering the lane each takes the free box FURTHEST along it whose two neighbours
// are free too (failing that one free neighbour, failing that any free box) and holds it until it
// leaves the lane. Furthest first: a newcomer's box lies before every box in use, so it never turns
// in behind a car about to pull out of one (MEASURED, tools/scratch/_pitaicheck.mjs MISSTRACE, 20
// AI: 5 of the 9 missed stops in 80 were that). The footprint share in a box (the player's stop
// rule, and the AI's near-enough stop - ai/driverPits.ts) lives here too.
//
// A car longer than its box (a bus, a rig with its trailer) lies across the boxes beside its own:
// ?pitsall reserves those too (boxSpan) - none is given to another car, and a long car is given a
// box only where the boxes it will lie across are free.
import { FIX } from '../core/fixes.ts';
import { rigExtents, towedBodies } from '../physics/trailer.ts';
import type { Tractor } from '../physics/trailer.ts';
import type { PitBox, Pits } from './pitlane.ts';

/**
 * A car as the pick reads it: its place and size, the box it holds (-1 / none: none), and the
 * trailer it tows.
 */
export interface BoxCar {
  x: number; y: number; heading: number; spec: { len: number; wid: number }; _pitPick?: number;
  trailer?: object | null;
}

/** The boxes a car lies across when stopped in one: how many behind it and ahead of it. */
interface BoxSpan { behind: number; ahead: number }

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
    || shareInBox(other, box) > 0
    || (FIX.pitsall && towedBodies(other).some((body) => shareInBox(body, box) > 0))));
}

/**
 * How many boxes a car lies across each side of the one it stands in (its middle on the box's):
 * its whole length, trailer included (the front its half length, the rear to its trailer's tail:
 * physics/trailer.ts rigExtents), against the boxes' pitch. A car that fits its box lies across
 * none.
 * @param car the car
 * @param boxes the lane's boxes (lane order)
 * @returns the span
 */
export function boxSpan(car: BoxCar, boxes: PitBox[]): BoxSpan {
  if (boxes.length < 2) return { behind: 0, ahead: 0 };
  const pitch = Math.hypot(boxes[1].x - boxes[0].x, boxes[1].y - boxes[0].y);
  const { front, rear } = rigExtents(car as unknown as Tractor, Boolean(car.trailer));
  const across = (reach: number) => Math.max(0, Math.ceil((reach + boxes[0].len / 2) / pitch) - 1);
  return { behind: across(rear), ahead: across(front) };
}

/**
 * The boxes no other car may be given: the ones held or stood in (boxFree) and, with ?pitsall,
 * the ones a car holding a box lies across.
 * @param boxes the lane's boxes
 * @param asker the car asking
 * @param cars the other cars
 * @returns taken, by box
 */
function takenBoxes(boxes: PitBox[], asker: BoxCar, cars: BoxCar[]): boolean[] {
  const taken = boxes.map((box, index) => !boxFree(box, index, asker, cars));
  if (!FIX.pitsall) return taken;
  for (const other of cars) {
    const held = other._pitPick ?? -1;
    if (other === asker || held < 0) continue;
    const { behind, ahead } = boxSpan(other, boxes);
    for (let index = Math.max(0, held - behind); index <= held + ahead && index < boxes.length;
      index++) taken[index] = true;
  }
  return taken;
}

/**
 * The boxes a car may be given: free, and (?pitsall) with every box it would lie across free too
 * (a box past the lane's end counts as free).
 * @param boxes the lane's boxes
 * @param asker the car asking
 * @param cars the other cars
 * @returns free, by box
 */
function freeBoxes(boxes: PitBox[], asker: BoxCar, cars: BoxCar[]): boolean[] {
  const taken = takenBoxes(boxes, asker, cars);
  if (!FIX.pitsall) return taken.map((isTaken) => !isTaken);
  const { behind, ahead } = boxSpan(asker, boxes);
  return boxes.map((box, index) => {
    for (let near = index - behind; near <= index + ahead; near++) if (taken[near]) return false;
    return true;
  });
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
  const boxes = pits.boxes, free = freeBoxes(boxes, asker, cars);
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
