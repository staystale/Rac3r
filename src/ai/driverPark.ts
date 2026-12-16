// ai/driverPark.ts - THE AI PARKS (?tcpark, step 1: forward bays; owner 12-14: "AI parking ... one
// AI system"). Beside the pit state (ai/driverPits.ts): a driver on a level with bays now and then
// decides to park. On the ring it slows (a cap on the circuit driver's own speed) to where a road
// leaves it, then this state drives: along the road, along the aisle, one arc into a free bay,
// to a stand square in it at a crawl; waits; backs out turning toward the aisle's end; drives out
// along the road to the ring and waits for a gap before it pulls on; then the circuit driver has
// it again. The level gives only Level.bays, its ground and its solids. Phases:
// ring (driving as the circuit driver) > brake > in > stand > back > out > wait > merge > ring.
import { parkMiller } from '../core/random.ts';
import { FIX } from '../core/fixes.ts';
import { nearestIdx } from './line.ts';
import { blockerOf } from './revRoom.ts';
import { buildCourse, followCourse, metresLeft } from './parkFollow.ts';
import type { Course } from './parkFollow.ts';
import { pickBay } from './parkPick.ts';
import { keepLeftOnRoad } from './parkRoute.ts';
import type { BayCar, Pick } from './parkPick.ts';
import { aisleMiddleAhead, planCarOf } from './parkPlan.ts';
import { planFramesOf } from './parkKinds.ts';
import type { PlanCar } from './parkPlan.ts';
import type { ParkHost } from './parkHost.ts';
import type { Bay } from '../world/bays.ts';
import type { AiCar, DriveCtx, DriveInput } from './types.ts';
import { START_S, isStanding, parkCar, releaseCar, standingOwner, tickStanding, wakeCar }
  from './standing.ts';

// s: the first park comes after this (low, high); the gap between one park's end and the next
// decision; the stand in the bay
const FIRST_S: [number, number] = [30, 120], GAP_S: [number, number] = [40, 90];
const STAND_S: [number, number] = [10, 30];
// m/s: the speed the ring is left at, the road's top speed, the aisle's (walking pace), the
// reverse, and the speed the ring is joined at
const TURN_MPS = 4, ROAD_MPS = 7, AISLE_MPS = 1.6, REVERSE_MPS = 0.9, JOIN_MPS = 8;
// m/s2: the braking planned on the ring for the turn; m before the road's start the state drives
const RING_DECEL = 1.2, TAKEOVER_M = 16;
// m/s2: the braking planned for the slow down to the aisle's pace
const ENTRY_DECEL = 1.4;
// m before the aisle's entry the car is held to LEAD_MPS (m/s), so its heading has settled
const LEAD_M = 22, LEAD_MPS = 2.6;
// m/s within m of a bay: the pace in a car park's turns and aisles
const LOT_MPS = 3, LOT_NEAR_M = 14;
// m: how far from the stand the aisle must be clear of other cars before it backs out; m the
// ring's cars are looked for round the joining point; m/s a car counts as coming at
const AISLE_CLEAR_M = 9, JOIN_LOOK_M = 55, JOIN_MOVING_MPS = 2;
// m: how far left of the road's middle it drives (a 6 m road: two cars pass)
const LANE_OFFSET_M = 1.5;
// m along the aisle, from where the way out ends, at which it joins the aisle's middle line
const AISLE_JOIN_M = 3;
// m: further from its bay (standing, backing) or its course (on the way) the park is given up
const LOST_BAY_M = 6, LOST_BACKING_M = 14, LOST_COURSE_M = 14;
// m: the pose at the stand counts as square within this of the bay's middle and within this angle
export const SQUARE_M = 0.4, SQUARE_RAD = 0.0873;
// s still, mid-manoeuvre, before a short reverse frees it; the frees a trip may use before the
// park is given up as stuck; s the reverse lasts
// m: the distance a reverse into a bay settles its side and heading error over
const BACK_IN_SETTLE_M = 2;
const NUDGE_S = 3, MAX_NUDGES = 3, NUDGE_BACK_S = 1.6;
// m: the points of the ring joined after the road, and m/s the stopped car stands still under
const JOIN_RING_M = 30, STILL_MPS = 0.3;

/** How one park went (read by the tools). */
export interface ParkRecord {
  bayLot: string; kind: string; offsetM: number; angleRad: number; seconds: number;
  rejoined: boolean;
}

/** A driver's parking: its phase, the trip, the tally. */
export interface ParkState {
  phase: 'ring' | 'brake' | 'in' | 'backin' | 'stand' | 'back' | 'out' | 'wait' | 'merge';
  nextAt: number;
  pick: Pick | null;
  course: Course | null;
  until: number;
  startedAt: number;
  stillS: number;
  // the end of a short reverse that frees a car held still, its wheel, and the frees this trip
  backUntil: number; backSteer: number; nudges: number; lost: number;
  attempts: number; completed: number; rejoined: number; stuck: number; none: number;
  nudged: number;
  records: ParkRecord[];
  // the controls it gives (kept: the driver's reaction layer holds on to them between thinks)
  controls: DriveInput;
  rnd: () => number;
}

/** What the step gives the driver: a cap on its own speed, or the controls (it drives). */
export interface ParkOut { cap: number; drive: DriveInput | null }

/** A car that holds a bay. */
type ParkCar = AiCar & BayCar;

const OUT: ParkOut = { cap: Infinity, drive: null };
const PLANS = new WeakMap<object, PlanCar>();

/**
 * A number drawn between two.
 * @param rnd the random stream
 * @param range low and high
 * @returns the number
 */
const between = (rnd: () => number, range: [number, number]) =>
  range[0] + (range[1] - range[0]) * rnd();

/**
 * The parking state of a driver (made on first use).
 * @param drv the driver
 * @returns the state
 */
export function parkStateOf(drv: ParkHost): ParkState {
  const holder = drv.state as { park?: ParkState };
  if (!holder.park) {
    const rnd = parkMiller(((drv.traits.seed || 4242) * 31 + 17) % 2147483647 || 1);
    holder.park = { phase: 'ring', nextAt: between(rnd, FIRST_S), pick: null, course: null,
      until: 0, startedAt: 0, stillS: 0, backUntil: 0, backSteer: 0, nudges: 0, nudged: 0, lost: 0,
      attempts: 0, completed: 0, rejoined: 0, stuck: 0,
      none: 0, records: [], rnd,
      controls: { steer: 0, throttle: 0, brake: 0, handbrake: 0, reverse: 0 } };
  }
  return holder.park;
}

/**
 * The plan's view of a car (kept by its spec).
 * @param car the car
 * @returns the measures
 */
function carPlanOf(car: AiCar): PlanCar {
  let plan = PLANS.get(car.spec);
  if (!plan) { plan = planCarOf(car.spec); PLANS.set(car.spec, plan); }
  return plan;
}

/**
 * The speed a car ahead (in the way) lets this one go at.
 * @param car the car
 * @param cars the other cars
 * @returns m/s (Infinity: free)
 */
export function aheadCap(car: AiCar, cars: AiCar[] | undefined): number {
  const blocker = blockerOf(car, cars);
  return blocker ? blocker.v + Math.sqrt(4 * Math.max(0, blocker.gap - 3)) : Infinity;
}

/**
 * Decides to park: a bay picked and the whole trip planned, or nothing (tried again later).
 * @param drv the driver
 * @param car the car
 * @param ctx what the game tells it
 * @param park the state
 */
function decide(drv: ParkHost, car: AiCar, ctx: DriveCtx, park: ParkState) {
  const holder = car as ParkCar;
  // (a roaming car has no ring: its trips are scored from where it is)
  const ring = drv.roads ? null : { pts: drv.main.pts, spacingM: drv.main.sp, at: drv.state.i! };
  const others = (ctx.cars ?? []) as ParkCar[];
  const busyLots = others.flatMap((other) => (other._parkMover ? [other._parkMover] : []));
  const pick = pickBay(drv.level, ring, carPlanOf(car), { self: holder, others, busyLots },
    park.rnd);
  if (!pick) {
    park.none++;
    park.nextAt = drv.state.t + between(park.rnd, GAP_S) / 4;
    return;
  }
  park.pick = pick;
  park.nudges = 0;
  holder._parkBay = pick.bay;
  park.phase = 'brake';
  park.attempts++;
  park.startedAt = drv.state.t;
}

/**
 * A roaming car decides to park: a bay picked and the trip planned, or nothing (the car goes on
 * roaming). The trip starts (startParkIn) when the car has driven the graph's roads to where the
 * lot's road leaves them.
 * @param drv the roaming car's host
 * @param car the car
 * @param ctx what the game tells it
 * @returns the pick, or null when no bay is free and reachable
 */
export function planPark(drv: ParkHost, car: AiCar, ctx: DriveCtx): Pick | null {
  const park = parkStateOf(drv);
  park.pick = null;
  decide(drv, car, ctx, park);
  return park.pick;
}

/**
 * A roaming car at the end of its roads starts the drive in: its lot's road, the aisle, the bay.
 * @param drv the car's host
 * @param car the car
 */
export function startParkIn(drv: ParkHost, car: AiCar) {
  startIn(drv, car, parkStateOf(drv));
}

/**
 * The m of ring ahead from the car's point to where the road leaves it.
 * @param drv the driver
 * @param pick the pick
 * @returns m
 */
function ringAhead(drv: ParkHost, pick: Pick): number {
  const count = drv.main.n;
  return ((((pick.exitIdx - drv.state.i!) % count) + count) % count) * drv.main.sp;
}

/**
 * Drops the road's last point when the aisle's entry lies back the way the road came (the road's
 * last cell is a little past the entry: driven, it is a turn about on the spot).
 * @param road the road's points, x, y pairs from the ring (changed)
 * @param wayIn the way in (its entry)
 */
function dropStub(road: number[], wayIn: { entryX: number; entryY: number }) {
  const count = road.length;
  if (count < 4) return;
  const heading = Math.atan2(road[count - 1] - road[count - 3], road[count - 2] - road[count - 4]);
  const toEntry = Math.atan2(wayIn.entryY - road[count - 1], wayIn.entryX - road[count - 2]);
  if (Math.cos(toEntry - heading) < 0) road.length = count - 2;
}

/**
 * Starts the drive in: the route from the car's rear axle to the ring cell's road, the aisle, the
 * bay.
 * @param drv the driver
 * @param car the car
 * @param park the state
 */
function startIn(drv: ParkHost, car: AiCar, park: ParkState) {
  const pick = park.pick!, plan = carPlanOf(car);
  const cos = Math.cos(car.heading), sin = Math.sin(car.heading);
  const pts = [car.x - cos * plan.rearToMiddleM, car.y - sin * plan.rearToMiddleM];
  const road: number[] = [];
  // (a roaming car's road ends where the graph's roads are, not at the ring)
  const lastAt = drv.roads ? drv.roads.keepRoad(pick.road) - 2 : pick.road.length - 4;
  for (let i = lastAt; i >= 0; i -= 2) road.push(pick.road[i], pick.road[i + 1]);
  dropStub(road, pick.wayIn);
  pts.push(...keepLeftOnRoad(drv.level, [pts[0], pts[1], ...road], LANE_OFFSET_M).slice(2));
  pts.push(...pick.wayIn.points);
  const course = buildCourse(pts, 1, { topSpeed: ROAD_MPS, endSpeed: 0 }, 2);
  limitNearBays(course, drv.level.bays ?? []);
  slowFrom(course, { x: pick.wayIn.entryX, y: pick.wayIn.entryY },
    { top: AISLE_MPS, leadTop: LEAD_MPS });
  park.course = course;
  park.phase = 'in';
}

/**
 * Caps a course's speed plan from a point on (the aisle's walking pace); the plan before it is
 * made again backwards so the car has slowed by then.
 * @param course the course
 * @param from where the aisle starts
 * @param from.x world x
 * @param from.y world y
 * @param pace the aisle's top speed, and the speed over the LEAD_M before it (m/s)
 * @param pace.top m/s
 * @param pace.leadTop m/s
 */
function slowFrom(course: Course, from: { x: number; y: number },
  pace: { top: number; leadTop: number }) {
  let first = 0, best = Infinity;
  for (let i = 0; i < course.count; i++) {
    const dist = Math.hypot(course.pts[2 * i] - from.x, course.pts[2 * i + 1] - from.y);
    if (dist < best) { best = dist; first = i; }
  }
  for (let i = 0; i < course.count; i++) {
    const lead = course.along[first] - course.along[i] < LEAD_M;
    if (i >= first) course.speeds[i] = Math.min(course.speeds[i], pace.top);
    else if (lead) course.speeds[i] = Math.min(course.speeds[i], pace.leadTop);
  }
  for (let i = first - 1; i >= 0; i--) {
    const reach = Math.sqrt(course.speeds[i + 1] ** 2
      + 2 * ENTRY_DECEL * (course.along[i + 1] - course.along[i]));
    course.speeds[i] = Math.min(course.speeds[i], reach);
  }
}

/**
 * How square the car stands in its bay.
 * @param car the car
 * @param pick the pick
 * @returns the m off the bay's middle and the angle off its heading, rad
 */
function squareness(car: AiCar, pick: Pick): { offsetM: number; angleRad: number } {
  const bay = pick.bay, dx = car.x - bay.x, dy = car.y - bay.y;
  const across = -dx * Math.sin(bay.heading) + dy * Math.cos(bay.heading);
  const along = dx * Math.cos(bay.heading) + dy * Math.sin(bay.heading);
  const turn = car.heading - bay.heading;
  return { offsetM: Math.hypot(across, along),
    angleRad: Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))) };
}

/**
 * Whether other cars are near the aisle in front of the bay (a car backing out waits).
 * @param pick the pick
 * @param self the car backing out
 * @param cars the other cars
 * @returns true when one is
 */
const aisleBusy = (pick: Pick, self: AiCar, cars: AiCar[] | undefined) =>
  !!cars && cars.some((other) => other !== self
    && Math.hypot(other.x - pick.bay.x, other.y - pick.bay.y) < AISLE_CLEAR_M);

/**
 * Whether a car is coming along the ring toward the joining point (a car on it, moving, behind
 * or beside the point, heading about the ring's way).
 * @param drv the driver
 * @param pick the pick
 * @param self the joining car
 * @param cars the other cars
 * @returns true while one is coming
 */
function ringComing(drv: ParkHost, pick: Pick, self: AiCar, cars: AiCar[] | undefined): boolean {
  const point = drv.main.pts[pick.exit.joinIdx], cos = Math.cos(point.h), sin = Math.sin(point.h);
  return !!cars && cars.some((other) => {
    if (other === self) return false;
    const dx = point.x - other.x, dy = point.y - other.y;
    const behind = dx * cos + dy * sin;
    const speed = Math.hypot(other.vx, other.vy);
    return speed > JOIN_MOVING_MPS && behind > -8 && behind < JOIN_LOOK_M
      && Math.abs(-dx * sin + dy * cos) < 14 && Math.cos(other.heading - point.h) > 0.5;
  });
}

/**
 * Starts a course backing out of the bay.
 * @param park the state
 */
function startBack(drv: ParkHost, park: ParkState) {
  const pick = park.pick!;
  // (a reverse bay is left nose first: no reverse leg)
  if (pick.wayOut.back.length < 4) { startOut(drv, park); return; }
  park.course = buildCourse(pick.wayOut.back, -1, { topSpeed: REVERSE_MPS, endSpeed: 0 }, 1);
  park.phase = 'back';
}

/**
 * Starts the reverse leg into a reverse or parallel bay: the car has stopped where the way in
 * ends and backs along the plan's points.
 * @param park the state
 */
function startBackIn(park: ParkState) {
  park.course = buildCourse(park.pick!.wayIn.reverse!, -1, { topSpeed: REVERSE_MPS,
    endSpeed: 0 }, 1);
  park.course.settleM = BACK_IN_SETTLE_M;
  park.phase = 'backin';
}

/**
 * Holds a course to LOT_MPS wherever it runs within LOT_NEAR_M of a bay (a car park's aisles and
 * turns), the speed plan made again backwards so the car has slowed by then.
 * @param course the course
 * @param bays the level's bays
 */
function limitNearBays(course: Course, bays: Bay[]) {
  for (let i = 0; i < course.count; i++) {
    const x = course.pts[2 * i], y = course.pts[2 * i + 1];
    if (bays.some((bay) => Math.abs(bay.x - x) < LOT_NEAR_M && Math.abs(bay.y - y) < LOT_NEAR_M)) {
      course.speeds[i] = Math.min(course.speeds[i], LOT_MPS);
    }
  }
  for (let i = course.count - 2; i >= 0; i--) {
    const reach = Math.sqrt(course.speeds[i + 1] ** 2
      + 2 * ENTRY_DECEL * (course.along[i + 1] - course.along[i]));
    course.speeds[i] = Math.min(course.speeds[i], reach);
  }
}

/**
 * Starts the course out: the forward leg, the aisle back to its entry, the road, to the stop
 * short of the ring.
 * @param drv the driver
 * @param park the state
 */
function startOut(drv: ParkHost, park: ParkState) {
  const pick = park.pick!, pts = [...pick.wayOut.forward];
  const last = { x: pts[pts.length - 2], y: pts[pts.length - 1] };
  pts.push(...aisleMiddleAhead(pick.geo, planFramesOf(drv.level.bays ?? []), last,
    pick.exit.side, AISLE_JOIN_M));
  pts.push(pick.exit.x, pick.exit.y);
  const outRoad = pick.exit.road;
  const outEnd = drv.roads ? drv.roads.keepRoad(outRoad) : outRoad.length - 2;
  pts.push(...keepLeftOnRoad(drv.level, outRoad.slice(0, outEnd), LANE_OFFSET_M));
  const course = buildCourse(pts, 1, { topSpeed: ROAD_MPS, endSpeed: 0 }, 2);
  limitNearBays(course, drv.level.bays ?? []);
  park.course = course;
  park.phase = 'out';
}

/**
 * Starts the course on to the ring: the road's last stretch, the ring's cell, the ring's points.
 * @param drv the driver
 * @param car the car
 * @param park the state
 */
function startMerge(drv: ParkHost, car: AiCar, park: ParkState) {
  const pick = park.pick!, plan = carPlanOf(car);
  const cos = Math.cos(car.heading), sin = Math.sin(car.heading);
  const pts = [car.x - cos * plan.rearToMiddleM, car.y - sin * plan.rearToMiddleM];
  const outRoad = pick.exit.road;
  pts.push(outRoad[outRoad.length - 2], outRoad[outRoad.length - 1]);
  const steps = Math.ceil(JOIN_RING_M / drv.main.sp), count = drv.main.n;
  for (let i = 2; i <= steps; i++) {
    const point = drv.main.pts[(pick.exit.joinIdx + i) % count];
    pts.push(point.x, point.y);
  }
  park.course = buildCourse(pts, 1, { topSpeed: JOIN_MPS, endSpeed: JOIN_MPS }, 2);
  park.phase = 'merge';
}

/**
 * The circuit driver has the car again: its place on the line found, the next park timed.
 * @param drv the driver
 * @param car the car
 * @param park the state
 */
function handBack(drv: ParkHost, car: AiCar, park: ParkState) {
  const state = drv.state;
  state.path = drv.main;
  state.i = drv.roads ? null : nearestIdx(drv.main.pts, car.x, car.y);
  state.dodge = 0; state.slowT = 0; state.outN = 0; state.heldT = 0; state.revUntil = 0;
  state.giveUp = false;
  (car as ParkCar)._parkBay = null;
  park.rejoined++;
  const record = park.records[park.records.length - 1];
  if (record) record.rejoined = true;
  park.phase = 'ring';
  park.course = null;
  park.pick = null;
  park.nextAt = state.t + between(park.rnd, GAP_S);
}

/**
 * Whether the car is no longer where the park puts it (put back on the road by the game, shoved
 * far off): further than LOST_BAY_M (standing) or LOST_BACKING_M (backing out) from its bay, or
 * LOST_COURSE_M from its course on the way.
 * @param car the car
 * @param park the state
 * @returns true when lost
 */
function isLost(car: AiCar, park: ParkState): boolean {
  const pick = park.pick, course = park.course;
  if (!pick) return false;
  if (park.phase === 'stand' || park.phase === 'back') {
    return Math.hypot(car.x - pick.bay.x, car.y - pick.bay.y)
      > (park.phase === 'stand' ? LOST_BAY_M : LOST_BACKING_M);
  }
  if (!course) return false;
  return distanceToCourse(car, course) > LOST_COURSE_M;
}

/**
 * How far a car is from its course: from the way on to the next point or the way from the last one
 * (a long straight has few points, and the nearest point may lie ahead of the car).
 * @param car the car
 * @param course the course
 * @returns m
 */
function distanceToCourse(car: AiCar, course: Course): number {
  let best = Math.hypot(car.x - course.pts[2 * course.at], car.y - course.pts[2 * course.at + 1]);
  for (const from of [course.at - 1, course.at]) {
    if (from < 0 || from >= course.count - 1) continue;
    const x = course.pts[2 * from], y = course.pts[2 * from + 1];
    const dx = course.pts[2 * from + 2] - x, dy = course.pts[2 * from + 3] - y;
    const length = Math.hypot(dx, dy);
    if (length < 1e-6) continue;
    const along = ((car.x - x) * dx + (car.y - y) * dy) / length;
    if (along > 0 && along < length) {
      best = Math.min(best, Math.abs(-(car.x - x) * dy + (car.y - y) * dx) / length);
    }
  }
  return best;
}

/**
 * Gives a park up: the circuit driver has the car, its place on the line found again.
 * @param drv the driver
 * @param car the car
 * @param park the state
 */
function abandon(drv: ParkHost, car: AiCar, park: ParkState) {
  handBack(drv, car, park);
  park.rejoined--;
  park.lost++;
  // (the game's stuck watch puts it back on the road: it is off it, in a car park or its way)
  drv.state.giveUp = true;
}

/**
 * Watches for a car that has stopped where it should be moving.
 * @param drv the driver
 * @param car the car
 * @param park the state
 * @param dt s
 */
function watchStuck(drv: ParkHost, car: AiCar, park: ParkState, dt: number) {
  const moving = Math.hypot(car.vx, car.vy) > 0.15;
  const waiting = park.phase === 'stand' || park.phase === 'wait' || park.phase === 'back';
  park.stillS = moving || waiting ? 0 : park.stillS + dt;
  if (park.stillS < NUDGE_S) return;
  park.stillS = 0;
  if (park.nudges < MAX_NUDGES) {
    park.nudges++;
    park.nudged++;
    park.backUntil = drv.state.t + NUDGE_BACK_S;
    park.backSteer = car.delta > 0 ? -1 : 1;
    return;
  }
  park.stuck++;
  (car as ParkCar)._parkBay = null;
  drv.state.giveUp = true;
  park.phase = 'ring';
  park.course = null;
  park.nextAt = drv.state.t + between(park.rnd, GAP_S);
}

/**
 * Notes the end of the drive in: how square, how long.
 * @param drv the driver
 * @param car the car
 * @param park the state
 */
function arrived(drv: ParkHost, car: AiCar, park: ParkState) {
  const pick = park.pick!, square = squareness(car, pick);
  park.completed++;
  park.records.push({ bayLot: pick.bay.lot, kind: pick.bay.kind, offsetM: square.offsetM,
    angleRad: square.angleRad,
    seconds: drv.state.t - park.startedAt, rejoined: false });
  if (park.records.length > 64) park.records.shift();
  // (a roaming car stays until the site wakes it: ai/roamBalance.ts)
  park.until = drv.roads ? Infinity : drv.state.t + between(park.rnd, STAND_S);
  park.phase = 'stand';
  // (?parkedsys: the engine goes off in the bay; the request starts it START_S before it leaves)
  if (FIX.parkedsys) parkCar(car, { request: true }, 'park');
}

/**
 * Drives the course of the phase one step; true once its end is reached and the car is still.
 * @param car the car
 * @param park the state
 * @param ctx what the game tells it
 * @param stopped whether the course ends at a stop (the car must be still)
 * @returns true when done
 */
function driveCourse(car: AiCar, park: ParkState, ctx: DriveCtx, stopped: boolean): boolean {
  const cap = aheadCap(car, ctx.cars);
  const end = followCourse(park.course!, car, carPlanOf(car), park.controls, cap);
  const still = Math.hypot(car.vx, car.vy) < STILL_MPS;
  return end && (still || !stopped) && metresLeft(park.course!) < 0.6;
}

/**
 * The controls of a car standing still: straight, the brake on.
 * @param controls the controls (written)
 */
function holdStill(controls: DriveInput) {
  controls.steer = 0;
  controls.throttle = 0;
  controls.reverse = 0;
  controls.handbrake = 0;
  controls.brake = 1;
}

/**
 * A car standing in its bay: held, then backing out when its time is up and the aisle is clear.
 * With ?parkedsys the handbrake holds it with its engine off (no brake light); the engine starts
 * START_S before it is due to leave and it goes once it has started.
 * @param drv the driver
 * @param car the car
 * @param ctx what the game tells it
 * @param park the state
 * @param dt s
 */
function standStep(drv: ParkHost, car: AiCar, ctx: DriveCtx, park: ParkState, dt: number) {
  holdStill(park.controls);
  if (FIX.parkedsys) {
    Object.assign(park.controls, { brake: 0, handbrake: 1 });
    if (isStanding(car) && drv.state.t >= park.until - START_S) wakeCar(car, { request: true });
    tickStanding(car, dt);
  }
  if (drv.state.t >= park.until && !aisleBusy(park.pick!, car, ctx.cars)
    && !(FIX.parkedsys && isStanding(car))) startBack(drv, park);
}

/**
 * A car waiting at the road's end for a gap: on a ring it merges when none is coming; a roaming
 * car goes back to the graph's roads when no car is coming along them.
 * @param drv the driver
 * @param car the car
 * @param ctx what the game tells it
 * @param park the state
 */
function waitStep(drv: ParkHost, car: AiCar, ctx: DriveCtx, park: ParkState) {
  if (drv.roads) {
    if (!drv.roads.isJoinBusy(car)) handBack(drv, car, park);
  } else if (!ringComing(drv, park.pick!, car, ctx.cars)) startMerge(drv, car, park);
}

/**
 * The step of the phases in which this state drives.
 * @param drv the driver
 * @param car the car
 * @param ctx what the game tells it
 * @param park the state
 */
function driveStep(drv: ParkHost, car: AiCar, ctx: DriveCtx, park: ParkState, dt: number) {
  const pick = park.pick!;
  if ((park.phase === 'in' || park.phase === 'backin') && driveCourse(car, park, ctx, true)) {
    if (park.phase === 'in' && pick.wayIn.reverse) startBackIn(park);
    else arrived(drv, car, park);
  } else if (park.phase === 'stand') standStep(drv, car, ctx, park, dt);
  else if (park.phase === 'back' && driveCourse(car, park, ctx, true)) startOut(drv, park);
  else if (park.phase === 'out' && driveCourse(car, park, ctx, true)) park.phase = 'wait';
  else if (park.phase === 'wait') {
    holdStill(park.controls);
    waitStep(drv, car, ctx, park);
  } else if (park.phase === 'merge' && driveCourse(car, park, ctx, false)) {
    handBack(drv, car, park);
  }
}

/**
 * The part of a park spent on the ring: the time to decide, then the speed cap down to the turn.
 * @param drv the driver
 * @param car the car
 * @param ctx what the game tells it
 * @param park the state
 * @returns true once this state has the wheel (the cap is written into OUT while it brakes)
 */
function ringStep(drv: ParkHost, car: AiCar, ctx: DriveCtx, park: ParkState): boolean {
  const state = drv.state;
  // (a roaming car drives its roads itself, and starts the trip in at their end)
  if (drv.roads && (park.phase === 'ring' || park.phase === 'brake')) return false;
  if (park.phase === 'ring') {
    if (state.t >= park.nextAt && state.path === drv.main && state.i !== null
      && Math.hypot(car.vx, car.vy) > 1) decide(drv, car, ctx, park);
    if (park.phase === 'ring') return false;
  }
  if (park.phase === 'brake') {
    if (state.path !== drv.main) return false;
    const toExit = ringAhead(drv, park.pick!) - TAKEOVER_M;
    OUT.cap = Math.sqrt(TURN_MPS * TURN_MPS + 2 * RING_DECEL * Math.max(0, toExit));
    if (toExit > 0) return false;
    startIn(drv, car, park);
  }
  return true;
}

/**
 * The parking step of a driver: while it drives on the ring, the speed cap that brings it to
 * where the road leaves it; while it parks, the controls.
 * @param drv the driver
 * @param car the car
 * @param ctx what the game tells it
 * @param dt s
 * @returns the cap, and the controls while this state drives (a shared object)
 */
export function parkStep(drv: ParkHost, car: AiCar, ctx: DriveCtx, dt: number): ParkOut {
  OUT.cap = Infinity;
  OUT.drive = null;
  const park = parkStateOf(drv), state = drv.state;
  // (any phase but the stand has the engine running)
  if (FIX.parkedsys && park.phase !== 'stand' && isStanding(car)
    && standingOwner(car) === 'park') releaseCar(car);
  if (!drv.level.bays?.length || ctx.hold) return OUT;
  if (!ringStep(drv, car, ctx, park)) return OUT;
  if (isLost(car, park)) {
    abandon(drv, car, park);
    return OUT;
  }
  if (state.t < park.backUntil) {
    Object.assign(park.controls, { steer: park.backSteer, throttle: 0, brake: 0, reverse: 0.5 });
  } else driveStep(drv, car, ctx, park, dt);
  watchStuck(drv, car, park, dt);
  OUT.drive = isDriving(park) ? park.controls : null;
  return OUT;
}

/**
 * Whether this state has the wheel (any phase but the ring's and the brake's).
 * @param park the state
 * @returns true when it drives
 */
const isDriving = (park: ParkState) => park.phase !== 'ring' && park.phase !== 'brake';

const IDLE: ParkOut = { cap: Infinity, drive: null };

/**
 * The step's result with the car marked as a mover in its lot (or not).
 * @param car the car
 * @param drv the driver
 * @param out the step's result
 * @returns out
 */
const marked = (car: AiCar, drv: ParkHost, out: ParkOut) => {
  markMover(car, parkStateOf(drv), !!drv.roads);
  return out;
};

/**
 * The parking step when ?tcpark is on, else nothing (no cap, no controls).
 * @param drv the driver
 * @param car the car
 * @param ctx what the game tells it
 * @param dt s
 * @returns the cap and the controls
 */
export const parkTurn = (drv: ParkHost, car: AiCar, ctx: DriveCtx, dt: number): ParkOut =>
  (FIX.tcpark ? parkMarked(drv, car, ctx, dt) : IDLE);

/**
 * The parking step with the car marked as a mover in its lot while it parks or leaves (so no
 * other car picks a bay in that lot meanwhile): the racers' (parkTurn) and the traffic's use.
 * @param drv the driver
 * @param car the car
 * @param ctx what the game tells it
 * @param dt s
 * @returns the cap and the controls
 */
export const parkMarked = (drv: ParkHost, car: AiCar, ctx: DriveCtx, dt: number): ParkOut =>
  marked(car, drv, parkStep(drv, car, ctx, dt));

/**
 * Where a driver is in a park, for the game's stuck watch (game/aistuck.ts): 'stand' while it
 * stands in its bay or waits to pull onto the ring (no watch counts it: still, off the road and
 * going nowhere is the plan), 'drive' while it drives to or from its bay (only the one for a car
 * that has stayed put counts), null when it is not parking (or ?tcpark is off).
 * @param state the driver's state
 * @returns the part of the park
 */
export function parkTripOf(state: object): 'stand' | 'drive' | null {
  const park = (state as { park?: ParkState }).park;
  if (!FIX.tcpark || !park || !isDriving(park)) return null;
  return park.phase === 'stand' || park.phase === 'wait' ? 'stand' : 'drive';
}

/**
 * Marks the car as moving in a lot (parking or leaving: not on the ring, not standing in a bay),
 * so no other car picks a bay in that lot meanwhile.
 * @param car the car
 * @param park its park state
 * @param isRoaming whether it is a roaming car (a car in its bay asked to leave counts)
 */
function markMover(car: AiCar, park: ParkState, isRoaming: boolean) {
  // (a roaming car in its bay with a time to leave set is a mover too: it is about to back out)
  const isLeaving = isRoaming && park.phase === 'stand' && Number.isFinite(park.until);
  const moving = park.pick && park.phase !== 'ring' && (park.phase !== 'stand' || isLeaving);
  (car as ParkCar)._parkMover = moving ? park.pick!.bay.lot : null;
}
