// ai/driverPitPick.ts - THE PIT BOX CHOSEN ON ENTERING THE LANE, for the AI (world/pitpick.ts):
// the box it brakes for before the pit lane's turn in (the one it would get now), the box it takes
// and holds at the turn in, the next free box past it when it rolls past its own, and the
// near-enough stop - mostly in its box, not on its middle to half a metre (owner 11-30: "smoothly
// rather than exactly").
import { nearestIdx } from "./line.ts";
import { pickBox, shareInBox } from "../world/pitpick.ts";
import type { BoxCar } from "../world/pitpick.ts";
import type { PitBox, PitLevel } from "../world/pitlane.ts";
import type { AiCar } from "./types.ts";
import type { AiPath } from "./driverCtx.ts";

// the share of what of a car's footprint can fit in its box that counts as stopped in it (the
// owner judges it on the phone), sampled ALONG_SAMPLES x ACROSS_SAMPLES (an F1 car is longer than a
// box: the player's 5 x 3 samples top out at 0.6 even on the box's middle)
const AI_IN_BOX_SHARE = 0.6, ALONG_SAMPLES = 9, ACROSS_SAMPLES = 5;

/** A car that may hold a box. */
export type PickCar = AiCar & BoxCar;

/** What the pick reads of a stop: its box's point on the branch. */
interface PickStop { boxI: number }

/** The pit lane and its branch. */
interface PickLane { pits: NonNullable<PitLevel['pits']>; branch: AiPath }

/**
 * The box a car would take now (before the turn in: what it brakes for), its point set on the
 * branch.
 * @param car the car
 * @param pit the stop (boxI written)
 * @param lane the pit lane and its branch
 * @param cars the other cars
 * @returns the box's index, -1 when none is free
 */
export function previewBox(car: PickCar, pit: PickStop, lane: PickLane, cars: AiCar[]): number {
  const index = pickBox(lane.pits, car, cars as PickCar[]);
  if (index >= 0) {
    const box = lane.pits.boxes[index];
    pit.boxI = nearestIdx(lane.branch.pts, box.x, box.y);
  }
  return index;
}

/**
 * Takes and holds a box (at the turn in; past its own, the next free one on).
 * @param car the car (_pitPick written)
 * @param pit the stop (boxI written)
 * @param lane the pit lane and its branch
 * @param cars the other cars
 * @param from the first box it may take
 * @returns true when it holds one
 */
export function holdBox(car: PickCar, pit: PickStop, lane: PickLane, cars: AiCar[], from = 0):
  boolean {
  const index = pickBox(lane.pits, car, cars as PickCar[], from);
  if (index < 0) return false;
  car._pitPick = index;
  const box = lane.pits.boxes[index];
  pit.boxI = nearestIdx(lane.branch.pts, box.x, box.y);
  return true;
}

/**
 * Gives a box back (off the lane, or out of its box and away).
 * @param car the car
 * @param pit the stop
 */
export function releaseBox(car: PickCar, pit: PickStop): void {
  car._pitPick = -1;
  pit.boxI = -1;
}

/**
 * The box a car holds.
 * @param car the car
 * @param lane the pit lane
 * @returns the box, or null
 */
export function heldBox(car: PickCar, lane: PickLane): PitBox | null {
  const index = car._pitPick ?? -1;
  return index >= 0 ? lane.pits.boxes[index] || null : null;
}

/**
 * Whether a car is stopped near enough in its box: AI_IN_BOX_SHARE of the share of its footprint
 * that can fit in the box.
 * @param car the car
 * @param box its box
 * @returns near enough
 */
export function nearEnough(car: AiCar, box: PitBox): boolean {
  const fits = Math.min(1, box.len / car.spec.len) * Math.min(1, box.wid / car.spec.wid);
  return shareInBox(car, box, ALONG_SAMPLES, ACROSS_SAMPLES) >= AI_IN_BOX_SHARE * fits;
}

/**
 * Whether another car is still to stop in a box further on than mine (a car pulling out waits for
 * it as for one on the fast lane: MEASURED, 20 AI, 5 of 9 missed stops were a car pulling out in
 * front of one crossing into the next box).
 * @param other the other car
 * @param mine my box's index
 * @returns true when its box is beyond mine
 */
export const boxBeyond = (other: AiCar, mine: number) => ((other as PickCar)._pitPick ?? -1)
  > mine;
