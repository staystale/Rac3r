// ai/parkPick.ts - THE BAY A CAR PARKS IN: a free forward bay, picked from a few drawn
// at random by the shortest way (from the ring, along the road, into the bay) and, on the ring,
// the shortest way on to where the road leaves it. Free: no parked car in it (the level's props),
// no other car standing in it or holding it. Reads Level.bays and the route field only.
import type { Bay } from '../world/bays.ts';
import type { Level, Solid } from '../world/types.ts';
import { costFromRing, obstaclesOf, routeFieldOf, wayToRing } from './parkRoute.ts';
import { aisleEndOf, entrySideOf } from './parkPlan.ts';
import { planFrameOf, planFramesOf, planInFor, planOutFor } from './parkKinds.ts';
import type { PlanCar, WayIn, WayOut } from './parkPlan.ts';
import type { PathPoint } from './types.ts';
import { nearestIdx } from './line.ts';
import { FIX } from '../core/fixes.ts';

// how many free bays are drawn and weighed for one park
const DRAWN_BAYS = 6;
// m: a parked car's middle within this of a bay's middle fills the bay
const FILLED_M = 1.4;
// m the ring ahead must give before the road leaves it, else the next lap: the braking room from
// the ring's 25 m/s down to the turn at the plan's 1.2 m/s2 (v squared over twice that, 260 m)
const MIN_NOTICE_M = 280;

// the bays a parked extra car (ai/roamBusy.ts) sleeps in: not free, though the level data
// does not name a car there; made anew each session
const TAKEN = new Set<Bay>();

/**
 * Marks a bay as filled by a car the traffic parked there (or free again).
 * @param bay the bay
 * @param isTaken filled or not
 */
export function setBayTaken(bay: Bay, isTaken: boolean): void {
  if (isTaken) TAKEN.add(bay);
  else TAKEN.delete(bay);
}

/** Frees every bay a parked extra car filled (a session starts). */
export const clearTakenBays = (): void => TAKEN.clear();

/** The ring a car drives: its points, their spacing and the car's point. */
export interface Ring { pts: PathPoint[]; spacingM: number; at: number }

/** Where a roaming car is (it has no ring). */
interface Place { x: number; y: number }

/**
 * The m of ring ahead of a car to a point on it (a whole lap more when it is too near to brake).
 * @param ring the ring
 * @param joinIdx the point
 * @returns m
 */
function aheadOnRing(ring: Ring, joinIdx: number): number {
  const count = ring.pts.length;
  const ahead = (((joinIdx - ring.at) % count) + count) % count * ring.spacingM;
  return ahead < MIN_NOTICE_M ? ahead + count * ring.spacingM : ahead;
}

// the plans kept for one bay (?tcperf), at the most
const NEAR_KEPT = 48;

/**
 * What a list of solids is, as a key: how many, and the cars among them (where each stands).
 * @param solids the solids
 * @returns the key
 */
function solidsKey(solids: Solid[]): string {
  let key = String(solids.length);
  for (const solid of solids) {
    if (solid.kind === 'car') key += `|${solid.x},${solid.y},${solid.rot},${solid.w},${solid.h}`;
  }
  return key;
}

const MEMO = new WeakMap<Bay, Map<string, unknown>>();

/**
 * A plan made once: the way in and the way out of a bay depend only on the bay, the end of the
 * aisle, the car's measures and what stands in the way (the level's own solids), so each is worked
 * out the first time and kept (a park decision is then a look-up, not a search).
 * @param level the level
 * @param geo the framed bay
 * @param name which plan
 * @param car the car's measures
 * @param solids what the car keeps clear of (only the level's own list is kept)
 * @param make works the plan out
 * @returns the plan
 */
function memoised<T>(level: Level, geo: Bay, name: string, car: PlanCar, solids: Solid[],
  make: () => T): T {
  const isLevelOwn = solids === obstaclesOf(level);
  if (!isLevelOwn && !FIX.tcperf) return make();
  const key = `${name}|${car.wheelbaseM},${car.rearToMiddleM},${car.lenM},${car.widM},`
    + car.lockRad + (isLevelOwn ? '' : `|${solidsKey(solids)}`);
  let table = MEMO.get(geo);
  if (!table) { table = new Map(); MEMO.set(geo, table); }
  // (?tcperf: the plans round standing cars are kept too, by what stands there: the same cars
  // in the same places are the same plan; the table is cleared when it passes NEAR_KEPT)
  if (table.size > NEAR_KEPT) table.clear();
  if (!table.has(key)) table.set(key, make());
  return table.get(key) as T;
}

/** A car as the pick reads it: where it is, the bay it holds. */
export interface BayCar { x: number; y: number; _parkBay?: Bay | null; _parkMover?: string | null }

/** A car as the plan sees it when it stands in the way: where, how it points, how big, how fast. */
export interface StandingCar { x: number; y: number; heading?: number; vx?: number; vy?: number;
  spec?: { len: number; wid: number } }

// m: a car standing this near a bay is in the way of a trip to or from it; m/s it counts as
// standing
const NEAR_CAR_M = 14, STANDING_MPS = 0.3;

/**
 * What a trip to or from a bay must keep clear of: the level's own obstacles and every car
 * standing near the bay (a car another driver parked is as much in the way as a parked car the
 * level put there). The plans are kept per bay only while nothing stands near it.
 * @param level the level
 * @param bay the bay
 * @param others the other cars
 * @param self the car planning (not in its own way)
 * @param base the obstacles to start from
 * @returns the obstacles
 */
function solidsNear(level: Level, bay: Bay, others: StandingCar[], self: BayCar | null,
  base = obstaclesOf(level)): Solid[] {
  const extra: Solid[] = [];
  for (const other of others) {
    if (other === (self as unknown) || !other.spec || other.heading === undefined) continue;
    if (Math.hypot(other.x - bay.x, other.y - bay.y) > NEAR_CAR_M) continue;
    if (Math.hypot(other.vx ?? 0, other.vy ?? 0) > STANDING_MPS) continue;
    // (the car standing in this very bay is the one leaving it)
    if (Math.hypot(other.x - bay.x, other.y - bay.y) < FILLED_M) continue;
    extra.push({ x: other.x, y: other.y, w: other.spec.len, h: other.spec.wid, rot: other.heading,
      kind: 'car', r: Math.hypot(other.spec.len, other.spec.wid) / 2 });
  }
  return extra.length ? [...base, ...extra] : base;
}

/** Where a trip leaves the aisle: which end, the point on its line, the road on to the ring. */
export interface Exit {
  // +1 / -1: the end of the aisle (as planIn's side)
  side: number;
  x: number; y: number;
  // the road from there to the ring (x, y pairs, the ring cell last) and the ring's point it meets
  road: number[];
  joinIdx: number;
}

/** What a pick comes to: the bay, the way in, the way out, the road between and the exit. */
export interface Pick {
  bay: Bay;
  // the bay as the planner frames it (parkKinds.ts planFrameOf): the aisle behind it
  geo: Bay; side: number; wayIn: WayIn; wayOut: WayOut;
  // the road from the aisle's entry to the ring, x, y pairs, the ring cell last
  road: number[];
  exitIdx: number;
  exit: Exit;
}

/**
 * Whether a bay is free for a car.
 * @param bay the bay
 * @param asker the car asking
 * @param cars the other cars
 * @returns true when free
 */
function isFree(bay: Bay, asker: BayCar, cars: BayCar[]): boolean {
  if (bay.carId || bay.reserved || TAKEN.has(bay)) return false;
  return !cars.some((other) => other !== asker && (other._parkBay === bay
    || Math.hypot(other.x - bay.x, other.y - bay.y) < FILLED_M * 2));
}

/**
 * The road from a place to the ring and the ring's point it comes out at.
 * @param level the level
 * @param ringPts the ring's points
 * @param place x, y
 * @param closeAisles the one-way lots shut to through traffic (the way out of one)
 * @returns the road and the point's index, or null when no road reaches the place
 */
function roadFrom(level: Level, ringPts: PathPoint[] | null, place: [number, number],
  closeAisles = false): { road: number[]; joinIdx: number } | null {
  const field = routeFieldOf(level, closeAisles);
  if (!(costFromRing(field, place[0], place[1]) < Infinity)) return null;
  const road: number[] = [];
  wayToRing(field, place[0], place[1], road);
  // (no ring: a roaming car joins the road graph, not a ring; the ring's index is not used)
  return { road, joinIdx: ringPts ? nearestIdx(ringPts, road[road.length - 2],
    road[road.length - 1]) : 0 };
}

/**
 * How long a trip into a bay is: the ring ahead and the road from it (a roaming car has no ring:
 * the straight way from where it is to the aisle's entry).
 * @param level the level
 * @param ring the ring and the car's point on it, or null
 * @param from where the car is
 * @param joinIdx the ring's point the road meets
 * @param wayIn the way in (its entry)
 * @returns m
 */
function tripScore(level: Level, ring: Ring | null, from: Place, joinIdx: number,
  wayIn: { entryX: number; entryY: number }): number {
  if (!ring) return Math.hypot(wayIn.entryX - from.x, wayIn.entryY - from.y);
  return aheadOnRing(ring, joinIdx) + costFromRing(routeFieldOf(level), wayIn.entryX,
    wayIn.entryY);
}

/**
 * The trips to a bay (one for each end of a two-way aisle it may enter by, one for a one-way
 * aisle), scored by the road and the ring ahead.
 * @param level the level
 * @param ring the ring's points, spacing and the car's point
 * @param ring.pts the ring's points
 * @param ring.spacingM m between them
 * @param ring.at the car's point
 * @param car the car's measures
 * @param bay the bay
 * @param solids what the car must keep clear of
 * @returns the trips, each with its score (m)
 */
function tripsTo(level: Level, ring: Ring | null, car: PlanCar, bay: Bay, from: Place,
  solids = obstaclesOf(level)): { score: number; pick: Pick; solids: Solid[] }[] {
  const geo = planFrameOf(bay), geoBays = planFramesOf(level.bays ?? []);
  const out: { score: number; pick: Pick; solids: Solid[] }[] = [];
  const oneWay = entrySideOf(geo), ringPts = ring ? ring.pts : null;
  for (const side of oneWay ? [oneWay] : [1, -1]) {
    const wayIn = memoised(level, geo, `in${side}`, car, solids,
      () => planInFor(geo, geoBays, car, side, solids));
    const into = wayIn && roadFrom(level, ringPts, [wayIn.entryX, wayIn.entryY]);
    if (!wayIn || !into) continue;
    // (a one-way aisle is left by its other end, on in the way it was driven)
    const exitSide = oneWay ? -side : side;
    const spot: [number, number] = oneWay ? aisleEndOf(geo, geoBays, exitSide)
      : [wayIn.entryX, wayIn.entryY];
    const away = oneWay ? roadFrom(level, ringPts, spot, true) : into;
    if (!away) continue;
    const score = tripScore(level, ring, from, into.joinIdx, wayIn);
    out.push({ score, solids, pick: { bay, geo, side, wayIn, wayOut: null as unknown as WayOut,
      road: into.road, exitIdx: into.joinIdx,
      exit: { side: exitSide, x: spot[0], y: spot[1], road: away.road, joinIdx: away.joinIdx } } });
  }
  return out;
}

/**
 * Picks a bay and plans the whole trip.
 * @param level the level (its bays, ground and ring)
 * @param ring the ring's points and its spacing, and the car's point on it (none: a roaming car,
 * whose trips are scored by the straight way to the bay)
 * @param car the car's measures
 * @param cars the car asking and the other cars
 * @param cars.self the car asking
 * @param cars.others the other cars
 * @param cars.busyLots the lots a car is already parking in or leaving (not picked from)
 * @param draw a random stream, 0..1
 * @returns the pick, or null when none is free and reachable
 */
export function pickBay(level: Level, ring: Ring | null, car: PlanCar,
  cars: { self: BayCar; others: BayCar[]; busyLots: string[] }, draw: () => number): Pick | null {
  const free = (level.bays ?? []).filter((bay) => !cars.busyLots.includes(bay.lot)
    && isFree(bay, cars.self, cars.others));
  const tried: { score: number; pick: Pick; solids: Solid[] }[] = [];
  for (let i = 0; i < Math.min(DRAWN_BAYS, free.length); i++) {
    const bay = free.splice(Math.floor(draw() * free.length), 1)[0];
    const solids = solidsNear(level, bay, cars.others as StandingCar[], cars.self);
    tried.push(...tripsTo(level, ring, car, bay, cars.self, solids));
  }
  return firstWithWayOut(level, tried, car);
}

/**
 * The best trip that has a way out of its bay.
 * @param level the level
 * @param tried the trips, their scores and what each must keep clear of
 * @param car the car's measures
 * @returns the pick (its way out set), or null
 */
function firstWithWayOut(level: Level, tried: { score: number; pick: Pick; solids: Solid[] }[],
  car: PlanCar): Pick | null {
  tried.sort((first, second) => first.score - second.score);
  for (const { pick, solids } of tried) {
    const out = memoised(level, pick.geo, `out${pick.exit.side}`, car, solids,
      () => planOutFor(pick.geo, car, pick.exit.side, solids));
    if (out) { pick.wayOut = out; return pick; }
  }
  return null;
}

/**
 * The trip out of one named bay (a parked car asked to leave it): the same trips and way out as a
 * park into it, scored the same.
 * @param level the level
 * @param ring the ring's points, spacing and the car's point (none: a roaming car)
 * @param car the car's measures
 * @param bay the bay the car stands in
 * @param others the other cars (those standing near the bay are in the way of the trip out)
 * @returns the pick, or null when the bay has no way out
 */
export function pickBayFor(level: Level, ring: Ring | null, car: PlanCar, bay: Bay,
  others: StandingCar[] = []): Pick | null {
  // (the car standing in the bay is the one leaving it: its own box is not in its way)
  const own = obstaclesOf(level).filter((solid) => solid.kind !== 'bay'
    || solid.x !== bay.x || solid.y !== bay.y);
  const solids = solidsNear(level, bay, others, null, own);
  return firstWithWayOut(level, tripsTo(level, ring, car, bay, bay, solids), car);
}
