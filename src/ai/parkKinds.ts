// ai/parkKinds.ts - THE OTHER TWO BAY KINDS of the one park machine (?tcpark): a REVERSE bay (drive
// past it, stop, back in on an arc and straighten, pull out nose first) and a PARALLEL bay (stop
// alongside the gap's front end, back in on a lock and the counter-lock, pull out with a look and a
// lock). A bay says which it is (Bay.kind); nothing here names a level.
//
// How: every kind is planned in the same FRAME as a forward bay (u into the bay, the aisle behind
// it on the -u side, v along the aisle): a reverse bay turned about, a parallel bay turned a
// quarter (its road is its aisle, its kerb its back). A way IN to a reverse or parallel bay is the
// way OUT of it run backwards: the car's rear axle can drive any path in either direction, so the
// way out (forward from the bay, straight, an arc, a lead) is planned and the way in is that path
// reversed, with the approach along the aisle to its end. Clearances come from the same footprint
// test the forward plan uses (parkPlan.ts simulate, pathClear).
import type { Bay } from '../world/bays.ts';
import type { Solid } from '../world/types.ts';
import { CLEAR_MARGINS_M, ENTRY_PAST_M, LEAD_M, POINT_M, TURN_MAX_M, frameOf,
  pathClear, planIn, planOut, pushWorld, rowSpanOf, simulate } from './parkPlan.ts';
import type { PlanCar, Pose, WayIn, WayOut } from './parkPlan.ts';

const QUARTER_RAD = Math.PI / 2;
// m the car drives straight out of a reverse bay before it turns (its way in ends with this
// straight: the car backs square into the bay), tried in turn; m of straight after the turn
const REVERSE_RUN_M = [4.4, 5.2, 3.8, 6, 3.2, 2.6];
const REVERSE_LEAD_M = 3;
// the share of full lock the path is planned on (the follower keeps the rest to correct with)
const PLAN_LOCK_SHARE = 0.75;
// deg: how far a parallel car's heading swings out and back (the angle it backs in at), tried in
// turn; m it backs straight at the end (squares up); m of lead after the swing
const PARALLEL_TURNS_DEG = [40, 45, 50, 55];
const PARALLEL_SQUARE_M = 0.5, PARALLEL_LEAD_M = 1;
// m a parallel car backs before it pulls out (a look at the car in front, then the lock)
const PARALLEL_BACK_M = [0, 0.4, 0.8, 1.2];
// deg: the angle a parallel car pulls out at, tried in turn
const PULL_TURNS_DEG = [30, 40, 50, 60, 70];
// m: the footprint of the way in is tested this wide of the aisle's approach line at least
const APPROACH_MARGIN_M = 0.05;

const FRAMES = new WeakMap<Bay, Bay>(), FRAME_LISTS = new WeakMap<Bay[], Bay[]>();

/**
 * The bay as the planner frames it (kept, so it is the same object every time): a forward bay as
 * it is; a reverse bay turned about (its way in is nose first in that frame); a parallel bay turned
 * a quarter and swapped in size (its depth is its length, so the road is its aisle).
 * @param bay the bay
 * @returns the framed bay (a copy but for a forward bay)
 */
export function planFrameOf(bay: Bay): Bay {
  if (bay.kind === 'forward') return bay;
  let frame = FRAMES.get(bay);
  if (!frame) {
    frame = bay.kind === 'reverse' ? { ...bay, heading: bay.heading + Math.PI }
      : { ...bay, heading: bay.heading - QUARTER_RAD, len: bay.wid, wid: bay.len };
    FRAMES.set(bay, frame);
  }
  return frame;
}

/**
 * The level's bays as the planner frames them (kept).
 * @param bays the bays
 * @returns the framed bays, in the same order
 */
export function planFramesOf(bays: Bay[]): Bay[] {
  let list = FRAME_LISTS.get(bays);
  if (!list) { list = bays.map(planFrameOf); FRAME_LISTS.set(bays, list); }
  return list;
}

/**
 * The heading a car stands in a framed bay with.
 * @param geo the framed bay
 * @returns rad
 */
const standHeadingOf = (geo: Bay) => geo.kind === 'reverse' ? geo.heading + Math.PI
  : geo.kind === 'parallel' ? geo.heading + QUARTER_RAD : geo.heading;

/**
 * The rear axle's pose of a car standing square in a framed bay.
 * @param geo the framed bay
 * @param car the car
 * @returns the pose
 */
function standPoseOf(geo: Bay, car: PlanCar): Pose {
  const heading = standHeadingOf(geo);
  return { x: geo.x - Math.cos(heading) * car.rearToMiddleM,
    y: geo.y - Math.sin(heading) * car.rearToMiddleM, heading };
}

/**
 * The car taken as wider and longer by a margin (the follower is not exact).
 * @param car the car
 * @param margin m
 * @returns the fat car
 */
const fatOf = (car: PlanCar, margin: number): PlanCar =>
  ({ ...car, lenM: car.lenM + 2 * margin, widM: car.widM + 2 * margin });

/**
 * The solids near a framed bay.
 * @param solids the level's solids
 * @param geo the framed bay
 * @returns those within the plan's reach
 */
const nearBay = (solids: Solid[], geo: Bay) => solids.filter((solid) =>
  Math.hypot(solid.x - geo.x, solid.y - geo.y) < (solid.r ?? 0) + 25);

/** A forward path out of a bay: straight, then arcs round to each heading in turn, then a lead. */
interface OutShape { runM: number; turns: number[]; leadM: number }

/**
 * The rear axle's points of a forward path: straight `runM`, an arc to each heading (rad from the
 * start's, the wheel over toward it), then straight `leadM`.
 * @param start the rear axle's pose
 * @param shape the path
 * @param check the car and the solids it must keep clear of
 * @param check.car the car
 * @param check.solids the solids
 * @returns the points and where it ends, or null when the car would touch something
 */
function outPath(start: Pose, shape: OutShape, check: { car: PlanCar; solids: Solid[] }):
  { pts: number[]; end: Pose } | null {
  const lock = check.car.lockRad * PLAN_LOCK_SHARE, pose = { ...start }, pts = [pose.x, pose.y];
  const straight = (max: number) => max <= 0 || simulate(pose, pts, { dir: 1, steer: 0, max,
    stopAt: null, towardPlus: true }, check);
  if (!straight(shape.runM)) return null;
  let held = 0;
  for (const turn of shape.turns) {
    const sign = turn >= held ? 1 : -1;
    if (!simulate(pose, pts, { dir: 1, steer: sign * lock, max: TURN_MAX_M,
      stopAt: start.heading + turn, towardPlus: sign > 0 }, check)) return null;
    held = turn;
  }
  return straight(shape.leadM) ? { pts, end: pose } : null;
}

/**
 * The points in the opposite order (a path driven the other way).
 * @param pts x, y pairs
 * @returns the pairs, last first
 */
function reversedPairs(pts: number[]): number[] {
  const out: number[] = [];
  for (let i = pts.length - 2; i >= 0; i -= 2) out.push(pts[i], pts[i + 1]);
  return out;
}

/**
 * The way in along the aisle to where a path out of the bay ends, and the reverse leg back along
 * that path to the bay.
 * @param geo the framed bay
 * @param geoBays the framed bays
 * @param way the path out (its end is where the car stops before it backs in)
 * @param way.pts the path's points
 * @param way.end the path's end
 * @param side +1 / -1: the end of the aisle the car comes from
 * @returns the way in (its reverse leg set)
 */
function wayInAlong(geo: Bay, geoBays: Bay[], way: { pts: number[]; end: Pose },
  side: number): WayIn {
  const frame = frameOf(geo), span = rowSpanOf(geo, geoBays);
  const lineU = (way.end.x - geo.x) * frame.cos + (way.end.y - geo.y) * frame.sin;
  const entry: number[] = [];
  pushWorld(frame, lineU, side > 0 ? span.high + ENTRY_PAST_M : span.low - ENTRY_PAST_M, entry);
  const run = Math.hypot(way.end.x - entry[0], way.end.y - entry[1]);
  const steps = Math.max(1, Math.ceil(run / POINT_M)), points: number[] = [];
  for (let i = 0; i <= steps; i++) {
    points.push(entry[0] + (way.end.x - entry[0]) * i / steps,
      entry[1] + (way.end.y - entry[1]) * i / steps);
  }
  return { points, entryX: entry[0], entryY: entry[1], radiusM: 0,
    reverse: reversedPairs(way.pts) };
}

/**
 * The way in to a reverse bay: along the aisle past the bay, stop, back in on an arc and straight.
 * @param geo the framed bay
 * @param geoBays the framed bays
 * @param car the car
 * @param side +1 / -1: the end of the aisle the car comes from
 * @param solids what the car must keep clear of
 * @returns the way in, or null when no try is clear
 */
function planInReverse(geo: Bay, geoBays: Bay[], car: PlanCar, side: number,
  solids: Solid[]): WayIn | null {
  const start = standPoseOf(geo, car), near = nearBay(solids, geo);
  for (const margin of CLEAR_MARGINS_M) for (const runM of REVERSE_RUN_M) {
    const fat = fatOf(car, margin);
    const way = outPath(start, { runM, turns: [side * QUARTER_RAD], leadM: REVERSE_LEAD_M },
      { car: fat, solids: near });
    if (!way) continue;
    const wayIn = wayInAlong(geo, geoBays, way, side);
    if (pathClear(wayIn.points, fat, near, APPROACH_MARGIN_M)) {
      return { ...wayIn, radiusM: car.wheelbaseM / Math.max(0.05, Math.tan(car.lockRad)) };
    }
  }
  return null;
}

/**
 * The way out of a reverse bay: straight out nose first, then an arc toward the end of the aisle.
 * @param geo the framed bay
 * @param car the car
 * @param side +1 / -1: the end of the aisle the car leaves toward
 * @param solids what the car must keep clear of
 * @returns the way out (no reverse leg), or null when no try is clear
 */
function planOutReverse(geo: Bay, car: PlanCar, side: number, solids: Solid[]): WayOut | null {
  const start = standPoseOf(geo, car), near = nearBay(solids, geo);
  for (const margin of CLEAR_MARGINS_M) for (const runM of REVERSE_RUN_M) {
    const way = outPath(start, { runM, turns: [-side * QUARTER_RAD], leadM: LEAD_M },
      { car: fatOf(car, margin), solids: near });
    if (way) return { back: [], forward: way.pts };
  }
  return null;
}

/**
 * The way in to a parallel bay: along the road to alongside the gap's front end, stop, back in on
 * a lock and the counter-lock, square up.
 * @param geo the framed bay
 * @param geoBays the framed bays
 * @param car the car
 * @param side +1 / -1: the end of the road the car comes from (the traffic's way: -1)
 * @param solids what the car must keep clear of
 * @returns the way in, or null when no try is clear
 */
function planInParallel(geo: Bay, geoBays: Bay[], car: PlanCar, side: number,
  solids: Solid[]): WayIn | null {
  const start = standPoseOf(geo, car), near = nearBay(solids, geo);
  for (const margin of CLEAR_MARGINS_M) for (const deg of PARALLEL_TURNS_DEG) {
    const fat = fatOf(car, margin), swing = deg * Math.PI / 180;
    const way = outPath(start, { runM: PARALLEL_SQUARE_M, turns: [swing, 0],
      leadM: PARALLEL_LEAD_M }, { car: fat, solids: near });
    if (!way) continue;
    const wayIn = wayInAlong(geo, geoBays, way, side);
    if (pathClear(wayIn.points, fat, near, APPROACH_MARGIN_M)) {
      return { ...wayIn, radiusM: car.wheelbaseM / Math.max(0.05, Math.tan(car.lockRad)) };
    }
  }
  return null;
}

/**
 * The way out of a parallel bay: back a little (a look), then forward on a lock toward the road and
 * the counter-lock along it.
 * @param geo the framed bay
 * @param car the car
 * @param solids what the car must keep clear of
 * @returns the way out, or null when no try is clear
 */
function planOutParallel(geo: Bay, car: PlanCar, solids: Solid[]): WayOut | null {
  const start = standPoseOf(geo, car), near = nearBay(solids, geo);
  for (const margin of CLEAR_MARGINS_M) for (const backM of PARALLEL_BACK_M) {
    const fat = fatOf(car, margin), pose = { ...start }, back: number[] = [pose.x, pose.y];
    if (backM > 0 && !simulate(pose, back, { dir: -1, steer: 0, max: backM, stopAt: null,
      towardPlus: true }, { car: fat, solids: near })) continue;
    for (const deg of PULL_TURNS_DEG) {
      const way = outPath(pose, { runM: 0, turns: [deg * Math.PI / 180, 0], leadM: LEAD_M },
        { car: fat, solids: near });
      if (way) return { back: backM > 0 ? back : [], forward: way.pts };
    }
  }
  return null;
}

/**
 * The way in to a framed bay, by its kind.
 * @param geo the framed bay (planFrameOf)
 * @param geoBays the framed bays (planFramesOf)
 * @param car the car
 * @param side +1 / -1: the end of the aisle the car comes from
 * @param solids what the car must keep clear of
 * @returns the way in, or null when none is clear
 */
export function planInFor(geo: Bay, geoBays: Bay[], car: PlanCar, side: number,
  solids: Solid[]): WayIn | null {
  if (geo.kind === 'reverse') return planInReverse(geo, geoBays, car, side, solids);
  if (geo.kind === 'parallel') return planInParallel(geo, geoBays, car, side, solids);
  return planIn(geo, geoBays, car, side, solids);
}

/**
 * The way out of a framed bay, by its kind.
 * @param geo the framed bay (planFrameOf)
 * @param car the car
 * @param side +1 / -1: the end of the aisle the car leaves toward
 * @param solids what the car must keep clear of
 * @returns the way out, or null when none is clear
 */
export function planOutFor(geo: Bay, car: PlanCar, side: number, solids: Solid[]): WayOut | null {
  if (geo.kind === 'reverse') return planOutReverse(geo, car, side, solids);
  if (geo.kind === 'parallel') return planOutParallel(geo, car, solids);
  return planOut(geo, car, side, solids);
}
