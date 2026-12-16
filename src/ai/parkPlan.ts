// ai/parkPlan.ts - THE MANOEUVRE'S GEOMETRY for a forward bay: the way in (along the
// aisle on its far side, then one arc to the bay's axis and straight in) and the way out (back
// out turning toward the aisle's end, then forward out along the aisle). Built from the car's
// own wheelbase and steering lock, the bay's rectangle and the aisle's width (read from the
// bays across it), never from a level. Points are the REAR AXLE's path, x, y pairs in metres.
import { STEER_MAX } from '../vehicle.ts';
import type { Bay } from '../world/bays.ts';
import type { Solid } from '../world/types.ts';
import type { AiSpec } from './types.ts';
import { FIX } from '../core/fixes.ts';

// m kept clear of a parked car (tried widest first); m the approach line backs off the aisle's far
// side; the arc's radius as a share of the car's smallest
export const CLEAR_MARGINS_M = [0.35, 0.25, 0.15, 0.05];
const FAR_BACKOFF_M = [0, 0.3, 0.6, 0.9, 1.2];
const RADIUS_FACTORS = [1.05, 1.2, 1.4, 1.7];
// m: the road clearance kept between the car's side and a parked car or the far side of the
// aisle; the aisle width taken when no bay faces it
const SIDE_CLEAR_M = 0.75, DEFAULT_AISLE_M = 7, MIN_AISLE_M = 2;
// the share of full steering lock the plan turns with (the rest is left to the follower)
export const LOCK_SHARE = 0.9;
// m between the points of a plan; m of straight before the arc and after the last turn
export const POINT_M = 0.5, LEAD_M = 6;
// m the bay's row is looked for across, and the m past the last bay the aisle is entered at
const ROW_TOL_M = 0.6;
export const ENTRY_PAST_M = 9;
// rad: the angle a reverse turn is stopped at, tried in turn; m the first reverse is straight
const REVERSE_TURNS_DEG = [25, 35, 45, 55, 65];
// (back out straight until the nose is clear of the neighbours' front corners: the bay's front edge
// is 2.75 m from its middle, the car's nose 2 m from its own)
const REVERSE_STRAIGHT_M = [4.6, 5.3, 6];
// rad: the heading error at which the turn out is done; m the car's footprint is sampled at
const TURN_DONE_RAD = 0.04, SAMPLE_M = 0.6;
// m: the sim's step and the most distance it runs a turn for
const SIM_STEP_M = 0.25;
export const TURN_MAX_M = 14;

/** A car as the plan reads it: wheelbase, rear axle to its middle, size, steering lock. */
export interface PlanCar { wheelbaseM: number; rearToMiddleM: number; lenM: number; widM: number;
  lockRad: number }

/**
 * The plan's view of a car's spec.
 * @param spec the car's spec
 * @returns its wheelbase, rear overhang to its middle, size and lock
 */
export function planCarOf(spec: AiSpec): PlanCar {
  return { wheelbaseM: spec.L, rearToMiddleM: spec.L - spec.lf, lenM: spec.len, widM: spec.wid,
    lockRad: spec.steerMax || STEER_MAX };
}

/**
 * The smallest circle the front wheels' middle can turn on, m.
 * @param car the car
 * @returns m (large when the lock is zero)
 */
export const minRadiusM = (car: PlanCar) => car.wheelbaseM / Math.max(0.05, Math.tan(car.lockRad));

/** One bay, in its own frame: u along the way a car stands in it, v across (left of u). */
export interface BayFrame { x: number; y: number; cos: number; sin: number; heading: number }

/**
 * The frame of a bay.
 * @param bay the bay
 * @returns the frame
 */
export const frameOf = (bay: Bay): BayFrame => ({ x: bay.x, y: bay.y, heading: bay.heading,
  cos: Math.cos(bay.heading), sin: Math.sin(bay.heading) });

/**
 * A place in a bay's frame, in the world.
 * @param frame the frame
 * @param along m along the heading
 * @param across m across (left of it)
 * @param out the list the point is added to
 */
export function pushWorld(frame: BayFrame, along: number, across: number, out: number[]) {
  out.push(frame.x + frame.cos * along - frame.sin * across,
    frame.y + frame.sin * along + frame.cos * across);
}

/**
 * The aisle a bay opens on: the m between its front edge and the front edge of the bays that
 * face it across (the lot's bays standing the other way), or the default.
 * @param bay the bay
 * @param bays the level's bays
 * @returns m
 */
export function aisleOf(bay: Bay, bays: Bay[]): number {
  const frame = frameOf(bay);
  let best = Infinity;
  for (const other of bays) {
    if (other.lot !== bay.lot || other.kind !== bay.kind || other === bay) continue;
    const dx = other.x - bay.x, dy = other.y - bay.y;
    const along = dx * frame.cos + dy * frame.sin, across = -dx * frame.sin + dy * frame.cos;
    const facing = Math.cos(other.heading - bay.heading) < -0.9;
    if (!facing || Math.abs(across) > bay.wid || along > 0) continue;
    const gap = -along - bay.len / 2 - other.len / 2;
    if (gap > MIN_AISLE_M) best = Math.min(best, gap);
  }
  return best < Infinity ? best : DEFAULT_AISLE_M;
}

/**
 * The span (along the aisle, m across the bay's axis) of the bays in this bay's row.
 * @param bay the bay
 * @param bays the level's bays
 * @returns the lowest and highest m across
 */
export function rowSpanOf(bay: Bay, bays: Bay[]): { low: number; high: number } {
  const frame = frameOf(bay);
  let low = 0, high = 0;
  for (const other of bays) {
    if (other.lot !== bay.lot || Math.cos(other.heading - bay.heading) < 0.99) continue;
    const dx = other.x - bay.x, dy = other.y - bay.y;
    const along = dx * frame.cos + dy * frame.sin, across = -dx * frame.sin + dy * frame.cos;
    if (Math.abs(along) > ROW_TOL_M) continue;
    low = Math.min(low, across - other.wid / 2);
    high = Math.max(high, across + other.wid / 2);
  }
  return { low, high };
}

/** The way in: the rear axle's points and where the aisle is entered. */
export interface WayIn {
  points: number[];
  // the aisle's entry, world x, y (on the approach line, past the row's end)
  entryX: number; entryY: number;
  radiusM: number;
  // a reverse or parallel bay: the points driven BACKING (rear axle, in order) from where the
  // points end to the bay
  reverse?: number[];
}

/** One try at the way in: the approach line's m out from the bay's front edge, the arc's radius. */
interface InTry { farM: number; radiusM: number }

/**
 * The rear axle's points for one try at the way in.
 * @param frame the bay's frame
 * @param car the car
 * @param shape the try, the side and the aisle's entry m along it
 * @param shape.try the approach line and radius
 * @param shape.side +1 or -1
 * @param shape.endV m along the aisle where the way starts
 * @returns the points
 */
function inPoints(frame: BayFrame, car: PlanCar, shape: { try: InTry; side: number;
  endV: number }): number[] {
  const { side, endV } = shape, { radiusM: radius, farM } = shape.try, lineU = -farM;
  const points: number[] = [], arcStartV = side * radius;
  const run = Math.max(0, Math.abs(endV - arcStartV));
  const runSteps = Math.max(1, Math.ceil(run / POINT_M));
  for (let i = 0; i <= runSteps; i++) {
    pushWorld(frame, lineU, endV + (arcStartV - endV) * (i / runSteps), points);
  }
  const arcSteps = Math.ceil((Math.PI / 2) * radius / POINT_M);
  for (let i = 1; i <= arcSteps; i++) {
    const angle = (Math.PI / 2) * (i / arcSteps);
    pushWorld(frame, lineU + radius - radius * Math.cos(angle),
      side * (radius - radius * Math.sin(angle)), points);
  }
  // the straight in: the rear axle ends the car's rear overhang behind the bay's middle
  const arcEndU = lineU + radius, finalU = -car.rearToMiddleM;
  const inSteps = Math.max(1, Math.ceil((finalU - arcEndU) / POINT_M));
  for (let i = 1; i <= inSteps; i++) {
    pushWorld(frame, arcEndU + (finalU - arcEndU) * i / inSteps, 0, points);
  }
  return points;
}

/**
 * Whether a car driving the rear axle's points keeps clear of the solids by a margin.
 * @param points x, y pairs
 * @param car the car
 * @param solids the solids near
 * @param margin m kept all round
 * @returns true when clear all the way
 */
export function pathClear(points: number[], car: PlanCar, solids: Solid[],
  margin: number): boolean {
  const count = points.length / 2;
  for (let i = 0; i < count; i++) {
    const from = Math.min(i, count - 2);
    const heading = Math.atan2(points[2 * from + 3] - points[2 * from + 1],
      points[2 * from + 2] - points[2 * from]);
    if (!isClear({ x: points[2 * i], y: points[2 * i + 1], heading }, car, solids, margin)) {
      return false;
    }
  }
  return true;
}

/**
 * The way in to a forward bay: from the aisle's entry along the aisle, one arc onto the bay's
 * axis, then straight to where the car's middle is the bay's middle. The approach line and the
 * radius are searched (widest clearance first) for the first that keeps the whole car clear of the
 * parked cars either side and across.
 * @param bay the bay
 * @param bays the level's bays
 * @param car the car
 * @param side +1 to enter from the bay's left end of its row, -1 from the right
 * @param solids what the car must keep clear of
 * @returns the way in, or null when no try is clear
 */
export function planIn(bay: Bay, bays: Bay[], car: PlanCar, side: number,
  solids: Solid[]): WayIn | null {
  const frame = frameOf(bay), aisle = aisleOf(bay, bays), span = rowSpanOf(bay, bays);
  const near = solids.filter((solid) => Math.hypot(solid.x - bay.x, solid.y - bay.y)
    < (solid.r ?? 0) + 25);
  const farMax = bay.len / 2 + aisle - car.widM / 2 - SIDE_CLEAR_M;
  const endV = side > 0 ? span.high + ENTRY_PAST_M : span.low - ENTRY_PAST_M;
  const entry: number[] = [];
  pushWorld(frame, -farMax, endV, entry);
  for (const margin of CLEAR_MARGINS_M) for (const back of FAR_BACKOFF_M) {
    for (const factor of RADIUS_FACTORS) {
      const shape = { try: { farM: farMax - back, radiusM: minRadiusM(car) * factor }, side, endV };
      const points = inPoints(frame, car, shape);
      if (pathClear(points, car, near, margin)) {
        const lineEntry: number[] = [];
        pushWorld(frame, -shape.try.farM, endV, lineEntry);
        return { points, entryX: lineEntry[0], entryY: lineEntry[1],
          radiusM: shape.try.radiusM };
      }
    }
  }
  return null;
}

/** A pose of the rear axle. */
export interface Pose { x: number; y: number; heading: number }

/**
 * Whether a car at a pose stands clear of the solids near it (its footprint sampled).
 * @param pose the rear axle's pose
 * @param car the car
 * @param solids the solids near
 * @param margin m kept clear all round
 * @returns true when clear
 */
function isClear(pose: Pose, car: PlanCar, solids: Solid[], margin = 0.1): boolean {
  if (FIX.tcperf) return isClearBySolid(pose, car, solids, margin);
  const cos = Math.cos(pose.heading), sin = Math.sin(pose.heading);
  const midX = pose.x + cos * car.rearToMiddleM, midY = pose.y + sin * car.rearToMiddleM;
  const alongN = Math.ceil(car.lenM / SAMPLE_M), acrossN = Math.ceil(car.widM / SAMPLE_M);
  for (let i = 0; i <= alongN; i++) for (let j = 0; j <= acrossN; j++) {
    const along = (i / alongN - 0.5) * car.lenM, across = (j / acrossN - 0.5) * car.widM;
    const pointX = midX + cos * along - sin * across, pointY = midY + sin * along + cos * across;
    for (const solid of solids) {
      const offX = pointX - solid.x, offY = pointY - solid.y;
      const solidCos = Math.cos(solid.rot), solidSin = Math.sin(solid.rot);
      if (Math.abs(offX * solidCos + offY * solidSin) < solid.w / 2 + margin
        && Math.abs(-offX * solidSin + offY * solidCos) < solid.h / 2 + margin) return false;
    }
  }
  return true;
}

/**
 * isClear, a solid at a time (?tcperf): the same answer (a car is clear when no sample point is
 * inside any solid), with each solid's turn worked out once, not at every sample point.
 * @param pose the car's pose
 * @param car the car
 * @param solids the solids near
 * @param margin m kept clear all round
 * @returns true when clear
 */
function isClearBySolid(pose: Pose, car: PlanCar, solids: Solid[], margin: number): boolean {
  const cos = Math.cos(pose.heading), sin = Math.sin(pose.heading);
  const midX = pose.x + cos * car.rearToMiddleM, midY = pose.y + sin * car.rearToMiddleM;
  const alongN = Math.ceil(car.lenM / SAMPLE_M), acrossN = Math.ceil(car.widM / SAMPLE_M);
  for (const solid of solids) {
    const solidCos = Math.cos(solid.rot), solidSin = Math.sin(solid.rot);
    const halfW = solid.w / 2 + margin, halfH = solid.h / 2 + margin;
    for (let i = 0; i <= alongN; i++) for (let j = 0; j <= acrossN; j++) {
      const along = (i / alongN - 0.5) * car.lenM, across = (j / acrossN - 0.5) * car.widM;
      const offX = midX + cos * along - sin * across - solid.x;
      const offY = midY + sin * along + cos * across - solid.y;
      if (Math.abs(offX * solidCos + offY * solidSin) < halfW
        && Math.abs(-offX * solidSin + offY * solidCos) < halfH) return false;
    }
  }
  return true;
}

/**
 * Drives a pose on in the sim: a distance (m), forward or back, with the front wheels at an
 * angle, stopping early when the heading reaches a target.
 * @param pose the pose (changed)
 * @param run the points are added to; run.points
 * @param move how: dir (+1 forward, -1 back), steer (rad), max m, stopAt heading (rad) or null
 * @param check the car and the solids it must keep clear of
 * @param check.car the car
 * @param check.solids the solids
 * @returns false when the car touched a solid
 */
export function simulate(pose: Pose, run: number[], move: { dir: number; steer: number; max: number;
  stopAt: number | null; towardPlus: boolean }, check: { car: PlanCar; solids: Solid[] }): boolean {
  const { car, solids } = check;
  for (let travelled = 0; travelled < move.max; travelled += SIM_STEP_M) {
    if (move.stopAt !== null) {
      const error = Math.atan2(Math.sin(move.stopAt - pose.heading),
        Math.cos(move.stopAt - pose.heading));
      if (Math.abs(error) < TURN_DONE_RAD || (error > 0) !== move.towardPlus) break;
    }
    const turn = move.dir * SIM_STEP_M * Math.tan(move.steer) / car.wheelbaseM;
    pose.x += move.dir * SIM_STEP_M * Math.cos(pose.heading + turn / 2);
    pose.y += move.dir * SIM_STEP_M * Math.sin(pose.heading + turn / 2);
    pose.heading += turn;
    if (!isClear(pose, car, solids)) return false;
    if ((Math.round(travelled / SIM_STEP_M) % 2) === 1) run.push(pose.x, pose.y);
  }
  run.push(pose.x, pose.y);
  return true;
}

/** The way out: the reverse leg's and the forward leg's rear axle points. */
export interface WayOut { back: number[]; forward: number[] }

/**
 * One try at the way out: back straight, back turning toward the aisle's end until the heading
 * has turned by `turnRad`, then forward turning on until it points along the aisle, then on
 * straight.
 * @param start the rear axle's pose in the bay
 * @param car the car
 * @param plan side (+1 / -1: the end of the aisle it leaves toward), turnRad, straightM
 * @param plan.side +1 or -1
 * @param plan.turnRad rad the reverse turns the heading by
 * @param plan.straightM m the first reverse is straight
 * @param solids the solids near the bay
 * @returns the legs, or null when the car would touch something
 */
function tryOut(start: Pose, car: PlanCar, plan: { side: number; turnRad: number;
  straightM: number }, solids: Solid[]): WayOut | null {
  const { side } = plan, lock = car.lockRad * LOCK_SHARE, check = { car, solids };
  const pose = { ...start }, back: number[] = [pose.x, pose.y], forward: number[] = [];
  const reverseTo = start.heading + side * plan.turnRad;
  if (plan.straightM > 0 && !simulate(pose, back, { dir: -1, steer: 0, max: plan.straightM,
    stopAt: null, towardPlus: true }, check)) return null;
  if (!simulate(pose, back, { dir: -1, steer: -side * lock, max: TURN_MAX_M, stopAt: reverseTo,
    towardPlus: side > 0 }, check)) return null;
  forward.push(pose.x, pose.y);
  const along = start.heading + side * Math.PI / 2;
  if (!simulate(pose, forward, { dir: 1, steer: side * lock, max: TURN_MAX_M, stopAt: along,
    towardPlus: side > 0 }, check)) return null;
  const run = LEAD_M;
  const pushed = { ...pose };
  return simulate(pushed, forward, { dir: 1, steer: 0, max: run, stopAt: null,
    towardPlus: true }, check) ? { back, forward } : null;
}

/**
 * The way out of a forward bay: the shortest try of those that keep clear of every solid
 * (the parked cars either side and across).
 * @param bay the bay (the car stands in it)
 * @param car the car
 * @param side +1 / -1: which end of the aisle the car leaves toward (the end it came from)
 * @param solids the level's solids
 * @returns the legs, or null when no try is clear
 */
export function planOut(bay: Bay, car: PlanCar, side: number, solids: Solid[]): WayOut | null {
  const near = solids.filter((solid) => Math.hypot(solid.x - bay.x, solid.y - bay.y)
    < (solid.r ?? 0) + 20);
  const start: Pose = { x: bay.x - Math.cos(bay.heading) * car.rearToMiddleM,
    y: bay.y - Math.sin(bay.heading) * car.rearToMiddleM, heading: bay.heading };
  // (the car taken as wider and longer by the margin, widest first: the follower is not exact)
  for (const margin of CLEAR_MARGINS_M) for (const straightM of REVERSE_STRAIGHT_M) {
    const fat = { ...car, lenM: car.lenM + 2 * margin, widM: car.widM + 2 * margin };
    for (const deg of REVERSE_TURNS_DEG) {
      const way = tryOut(start, fat, { side, turnRad: deg * Math.PI / 180, straightM }, near);
      if (way) return way;
    }
  }
  return null;
}

/**
 * How far from a bay's middle (m, on the aisle's side) a car drives the aisle: down its middle, or
 * in a street (parallel bays) down the lane nearest the kerb.
 * @param bay the framed bay
 * @param aisle the aisle's width, m
 * @returns m
 */
const laneOffsetM = (bay: Bay, aisle: number) =>
  bay.len / 2 + (bay.kind === 'parallel' ? aisle / 4 : aisle / 2);

/**
 * A point on the aisle's middle line ahead of a place, toward the end of the aisle a car leaves
 * by (it joins the way out from the turn to the aisle's line, so it never runs along the bays'
 * noses).
 * @param bay the bay the car left
 * @param bays the level's bays
 * @param from where the car is (world)
 * @param from.x world x
 * @param from.y world y
 * @param side +1 / -1: the end it leaves toward (as planOut)
 * @param aheadM m along the aisle from the place's own place across
 * @returns x, y of the point
 */
export function aisleMiddleAhead(bay: Bay, bays: Bay[], from: { x: number; y: number },
  side: number, aheadM: number): [number, number] {
  const frame = frameOf(bay), aisle = aisleOf(bay, bays);
  const dx = from.x - bay.x, dy = from.y - bay.y;
  const across = -dx * frame.sin + dy * frame.cos;
  const out: number[] = [];
  pushWorld(frame, -laneOffsetM(bay, aisle), across + side * aheadM, out);
  return [out[0], out[1]];
}

/**
 * The end of the aisle a one-way aisle is entered at: the side (as planIn's) a car must come from
 * so that it drives the aisle the way the level says.
 * @param bay the bay (its flowRad)
 * @returns +1 or -1, or 0 when the aisle is two-way
 */
export function entrySideOf(bay: Bay): number {
  // (a street is driven the traffic's way: in at the end behind the gap)
  if (bay.kind === 'parallel') return -1;
  if (bay.flowRad === undefined) return 0;
  const along = Math.cos(bay.flowRad) * -Math.sin(bay.heading)
    + Math.sin(bay.flowRad) * Math.cos(bay.heading);
  return along > 0 ? -1 : 1;
}

/**
 * A point on the aisle's middle line just beyond its end, toward a side.
 * @param bay the bay
 * @param bays the level's bays
 * @param side +1 / -1: the end (as planIn's side)
 * @returns x, y
 */
export function aisleEndOf(bay: Bay, bays: Bay[], side: number): [number, number] {
  const frame = frameOf(bay), span = rowSpanOf(bay, bays), out: number[] = [];
  const endV = side > 0 ? span.high + ENTRY_PAST_M : span.low - ENTRY_PAST_M;
  pushWorld(frame, -laneOffsetM(bay, aisleOf(bay, bays)), endV, out);
  return [out[0], out[1]];
}
