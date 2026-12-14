// ai/parkPick.ts - THE BAY A CAR PARKS IN (?tcpark): a free forward bay, picked from a few drawn
// at random by the shortest way (from the ring, along the road, into the bay) and, on the ring,
// the shortest way on to where the road leaves it. Free: no parked car in it (the level's props),
// no other car standing in it or holding it. Reads Level.bays and the route field only.
import type { Bay } from '../world/bays.ts';
import type { Level } from '../world/types.ts';
import { costFromRing, routeFieldOf, wayToRing } from './parkRoute.ts';
import { planIn, planOut } from './parkPlan.ts';
import type { PlanCar, WayIn, WayOut } from './parkPlan.ts';
import type { PathPoint } from './types.ts';
import { nearestIdx } from './line.ts';

// how many free bays are drawn and weighed for one park
const DRAWN_BAYS = 6;
// m: a parked car's middle within this of a bay's middle fills the bay
const FILLED_M = 1.4;
// m the ring ahead must give before the road leaves it (the braking room), else the next lap
export const MIN_NOTICE_M = 110;

/** A car as the pick reads it: where it is, the bay it holds. */
export interface BayCar { x: number; y: number; _parkBay?: Bay | null }

/** What a pick comes to: the bay, the way in, the way out, the road between and the exit. */
export interface Pick {
  bay: Bay; side: number; wayIn: WayIn; wayOut: WayOut;
  // the road from the aisle's entry to the ring, x, y pairs, the ring cell last
  road: number[];
  exitIdx: number;
}

const FILLED = new WeakMap<Level, Set<Bay>>();

/**
 * The bays the level's parked-car props fill (found once).
 * @param level the level
 * @returns the set
 */
function filledBays(level: Level): Set<Bay> {
  let set = FILLED.get(level);
  if (!set) {
    set = new Set();
    for (const prop of level.props ?? []) {
      if (prop.kind !== 'parkedcar') continue;
      for (const bay of level.bays ?? []) {
        if (Math.hypot(prop.x - bay.x, prop.y - bay.y) < FILLED_M) set.add(bay);
      }
    }
    FILLED.set(level, set);
  }
  return set;
}

/**
 * Whether a bay is free for a car.
 * @param level the level
 * @param bay the bay
 * @param asker the car asking
 * @param cars the other cars
 * @returns true when free
 */
function isFree(level: Level, bay: Bay, asker: BayCar, cars: BayCar[]): boolean {
  if (filledBays(level).has(bay)) return false;
  return !cars.some((other) => other !== asker && (other._parkBay === bay
    || Math.hypot(other.x - bay.x, other.y - bay.y) < FILLED_M * 2));
}

/**
 * Picks a bay and plans the whole trip.
 * @param level the level (its bays, ground and ring)
 * @param ring the ring's points and its spacing, and the car's point on it
 * @param ring.pts the ring's points
 * @param ring.spacingM m between them
 * @param ring.at the car's point
 * @param car the car's measures
 * @param cars the car asking and the other cars
 * @param cars.self the car asking
 * @param cars.others the other cars
 * @param draw a random stream, 0..1
 * @returns the pick, or null when none is free and reachable
 */
export function pickBay(level: Level, ring: { pts: PathPoint[]; spacingM: number; at: number },
  car: PlanCar, cars: { self: BayCar; others: BayCar[] }, draw: () => number): Pick | null {
  const bays = level.bays ?? [], field = routeFieldOf(level);
  const free = bays.filter((bay) => bay.kind === 'forward'
    && isFree(level, bay, cars.self, cars.others));
  const tried: { score: number; pick: Pick }[] = [];
  for (let i = 0; i < Math.min(DRAWN_BAYS, free.length); i++) {
    const bay = free.splice(Math.floor(draw() * free.length), 1)[0];
    for (const side of [1, -1]) {
      const wayIn = planIn(bay, bays, car, side);
      if (!(costFromRing(field, wayIn.entryX, wayIn.entryY) < Infinity)) continue;
      const road: number[] = [];
      wayToRing(field, wayIn.entryX, wayIn.entryY, road);
      const exitIdx = nearestIdx(ring.pts, road[road.length - 2], road[road.length - 1]);
      const count = ring.pts.length;
      let ahead = (((exitIdx - ring.at) % count) + count) % count * ring.spacingM;
      if (ahead < MIN_NOTICE_M) ahead += count * ring.spacingM;
      const score = ahead + costFromRing(field, wayIn.entryX, wayIn.entryY);
      tried.push({ score, pick: { bay, side, wayIn, wayOut: null as unknown as WayOut, road,
        exitIdx } });
    }
  }
  tried.sort((first, second) => first.score - second.score);
  for (const { pick } of tried) {
    const out = planOut(pick.bay, car, pick.side, level.solids ?? []);
    if (out) { pick.wayOut = out; return pick; }
  }
  return null;
}
