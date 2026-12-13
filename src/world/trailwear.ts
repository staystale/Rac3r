// world/trailwear.ts - A TRAILER'S SIX WHEELS ON THE GROUND (?trailwheels). Each wheel of the three
// axles (world/wheels.ts: where they are drawn) reads its own ground for its grip and its mark
// (wheelSurf, read by physics/trailer.ts and marks.ts) and sweeps its own path over the wear cells
// as a car's tyre does (wear.ts sweepWheel: the same passes, jump guard and slow guard), but counts
// ONE pass on each cell it enters, so six wheels are six passes where the car's four are one.
import { crossingOf } from './crossinggeo.ts';
import { deckShiftOf } from './deckwear.ts';
import { setPassTyre } from './puddles.ts';
import { sweepWheel, wheelSurfaceAt } from './wear.ts';
import {
  fillTrailerWheels, makeWheelSeen, TRAILER_WHEELS, type WheelSeen,
} from './wheels.ts';
import type { CarBody, Wheel } from './types.ts';

// m/s below which a wheel wears nothing (stepWear's rule)
const SLOW_M_S = 0.6;
// m a wheel may move in one step before it is read as a teleport (stepWear's 3 m)
const JUMP_M = 3;
// where the wheels are now, reused
const NOW: Wheel[] = Array.from({ length: TRAILER_WHEELS }, () => ({ x: 0, y: 0 }));

/** A trailer as its wear reads it: a body, its wheels' slip speeds and what they have been over. */
export type WearTrailer = CarBody & { wheelSlip?: number[]; wheelSeen?: WheelSeen[] };

/**
 * One step of a trailer's six wheels over the ground: the ground under each (before this step's
 * pass), then each wheel's swept path (a crossing's own ground on a bridge or in a tunnel).
 * @param trailer the trailer, after its ground step (wear.ts applyGround)
 * @param dt the step, s
 */
export function stepTrailerWear(trailer: WearTrailer, dt: number): void {
  const deck = crossingOf(trailer), shiftX = deck ? deckShiftOf(trailer) : 0;
  const now = fillTrailerWheels(trailer, NOW);
  // (the ground is read while it stands still too: the grip needs it)
  const under = trailer.wheelSurf || (trailer.wheelSurf = []);
  for (let i = 0; i < TRAILER_WHEELS; i++) {
    now[i].x += shiftX;
    under[i] = wheelSurfaceAt(now[i].x, now[i].y);
  }
  if (Math.hypot(trailer.vx, trailer.vy) < SLOW_M_S) return;
  const before = trailer.prevWheels || (trailer.prevWheels = now.map((wheel) => ({ ...wheel })));
  const seen = trailer.wheelSeen || (trailer.wheelSeen = makeWheelSeen());
  setPassTyre(trailer.spec.tyre);
  if (Math.hypot(now[0].x - before[0].x, now[0].y - before[0].y) > JUMP_M) {
    for (let i = 0; i < TRAILER_WHEELS; i++) seen[i].cells.fill(-1);
  } else {
    for (let i = 0; i < TRAILER_WHEELS; i++) sweepWheel(trailer, 2 + (i & 1), before[i], now[i],
      trailer.wheelSlip ? trailer.wheelSlip[i] : 0, dt, seen[i]);
  }
  for (let i = 0; i < TRAILER_WHEELS; i++) {
    before[i].x = now[i].x;
    before[i].y = now[i].y;
  }
}
