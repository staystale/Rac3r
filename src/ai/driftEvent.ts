// ai/driftEvent.ts - A DRIFT EVENT ASKS THE ONE AI FOR DRIFT (docs/specs/drift.md). The ask
// is data on the event (Level.drift: ctx.drift); this file turns it and the road into the slide
// controller's inputs (ai/driftControl.ts) and puts its controls over the driver's own while a
// slide is started, held or caught. No level, category or car name is read: the skill (traits),
// the car's grip and the road decide how well it drifts.
import { carSurfMu } from '../physics/axlegrip.ts';
import { GRAVITY } from "../cars.ts";
import { GAINS, driftStep, newDriftState } from "./driftControl.ts";
import type { DriftState } from "./driftControl.ts";
import type { DriftRef } from "./driftControl.ts";
import { learnStep, newLearnState } from "./driftLearn.ts";
import { querySubtrackInto } from "../world/tyrewall.ts";
import type { SubtrackHit } from "../world/types.ts";
import type { AiCar, DriveCtx, DriveInput } from "./types.ts";
import type { Drv, AiPath } from "./driverCtx.ts";

// the lateral grip of a held drift as a share of the car's own (MEASURED on the drift car, a steady
// drift on the skid pan: tools/scratch/_dpone.mjs)
const DRIFT_GRIP_K = 0.62;
// the share of its grip speed plan a driver carries into a drift event: a held drift's lateral grip
// is 0.62 of mu x g against the plan's 0.88 x grip, so the corner speeds go by sqrt(0.62 / 0.88)
const DRIFT_PLAN_K = 0.84;
// the speed plan's share a driver of skill 0 keeps (1 at skill 1)
const PACE_SKILL_0 = 0.8;
// m and s: the bend is read this far ahead of the front axle (+ the time at speed), over a span
const LOOK_BASE_M = 3, LOOK_TIME_S = 0.35, BEND_SPAN_M = 10;
// m and s: the heading aimed at is this far ahead (ai/driverSteps.ts steerAim)
const AIM_BASE_M = 2, AIM_TIME_S = 0.15;
// the path points the front axle is searched among, either side of the car's own
const SEARCH_BEHIND = 2, SEARCH_AHEAD = 10;

// m: how far ahead the road's bends are read for the slide's speed, and the braking the plan
// allows (m/s2: a slide's entry is braked to its bend's speed before the turn-in)
const PLAN_AHEAD_M = 70, PLAN_BRAKE = 7;
// m: the slide turns in this far before the bend (the controller reads the bend 10 m ahead): the
// speed is set for the slide there, not at the bend's own start
const PLAN_LEAD_M = 14;
// the slide's bend speed as a share of driftSpeed (MEASURED with the armco, cy-qsall.mjs:
// 1.0 and 1.25 and 1.5 and 1.6 finished less than 1.3 at difficulty 4; the plan's DRIFT_GRIP_K is
// the pan's, a road slide's own arc is flatter than a circle)
const PLAN_SLIDE_K = 1.3;
// the grip phase brakes this far over the plan (share), and the brake's gain (per m/s over)
const PLAN_OVER = 1.04, PLAN_BRAKE_K = 0.35;

// m: the angle's wander is cut by the room left to the road's edge: none left within ROOM_EDGE_M of
// the edge, all of it from ROOM_EDGE_M + ROOM_SPAN_M in
const ROOM_EDGE_M = 1.2, ROOM_SPAN_M = 3;

// the lap position the owner's profile is read at (one hit reused: no allocation per step)
const LAP_HIT: SubtrackHit = { dist: Infinity, side: 'left', trackDist: 0, seg: null };

const wrap = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle));

/** A point of the racing line: where, its heading and its offset off the road's middle. */
interface LinePoint {
  x: number;
  y: number;
  h: number;
  off?: number;
}

/**
 * The speed plan's scale in a drift event: the slide's corner speeds, by the driver's skill.
 * @param ctx what the game tells the driver (drift: the event's ask)
 * @param skill 0..1
 * @returns the multiplier on the plan (1 outside a drift event)
 */
export function driftScale(ctx: DriveCtx, skill: number): number {
  if (!ctx.drift) return 1;
  return DRIFT_PLAN_K * (PACE_SKILL_0 + (1 - PACE_SKILL_0) * Math.max(0, Math.min(1, skill)));
}

/**
 * A path point on the ROAD'S MIDDLE: the racing line's point less the line's own offset there (a
 * drift is held on the road's own bends, not on the racing line cut across them).
 * @param point the path point
 * @returns x, y
 */
function middleOf(point: LinePoint): [number, number] {
  const off = point.off ?? 0;
  return [point.x + Math.sin(point.h) * off, point.y - Math.cos(point.h) * off];
}

/**
 * The heading of the road's middle at a point, from its neighbours.
 * @param path the path
 * @param idx wraps / clamps a point index
 * @param pos the point
 * @returns rad
 */
function middleHeading(path: AiPath, idx: (pos: number) => number, pos: number): number {
  const before = middleOf(path.pts[idx(pos - 1)] as LinePoint);
  const after = middleOf(path.pts[idx(pos + 1)] as LinePoint);
  return Math.atan2(after[1] - before[1], after[0] - before[0]);
}

/**
 * The road as the controller reads it: the front axle's offset from its middle (+ left), the
 * heading ahead and the bend ahead (1/m, + left).
 * @param car the car
 * @param path the path
 * @param nearIdx the car's point on it
 * @param idx wraps / clamps a point index
 * @param speed m/s
 * @returns the reading
 */
export function roadReading(car: AiCar, path: AiPath, nearIdx: number,
  idx: (pos: number) => number, speed: number) {
  const spacing = Math.max(0.01, path.sp);
  const frontX = car.x + Math.cos(car.heading) * car.spec.lf;
  const frontY = car.y + Math.sin(car.heading) * car.spec.lf;
  let frontIdx = nearIdx, best = Infinity;
  for (let offset = -SEARCH_BEHIND; offset <= SEARCH_AHEAD; offset++) {
    const pos = idx(nearIdx + offset), mid = middleOf(path.pts[pos] as LinePoint);
    const dist2 = (mid[0] - frontX) ** 2 + (mid[1] - frontY) ** 2;
    if (dist2 < best) {
      best = dist2;
      frontIdx = pos;
    }
  }
  const mid = middleOf(path.pts[frontIdx] as LinePoint);
  const heading = middleHeading(path, idx, frontIdx);
  const look = Math.round((AIM_BASE_M + speed * AIM_TIME_S) / spacing);
  const bendAt = Math.round((LOOK_BASE_M + speed * LOOK_TIME_S) / spacing);
  const span = Math.max(1, Math.round(BEND_SPAN_M / spacing));
  const turn = wrap(middleHeading(path, idx, frontIdx + bendAt + span)
    - middleHeading(path, idx, frontIdx + bendAt));
  return { hAhead: middleHeading(path, idx, frontIdx + look), hHere: heading,
    kappa: turn / (span * spacing),
    cross: (frontX - mid[0]) * -Math.sin(heading) + (frontY - mid[1]) * Math.cos(heading) };
}

/**
 * The speed a held drift carries in a bend of this curvature, m/s.
 * @param car the car
 * @param kappa 1/m (the bend)
 * @returns m/s, Infinity on a straight
 */
export function driftSpeed(car: AiCar, kappa: number): number {
  const grip = DRIFT_GRIP_K * GRAVITY * car.spec.mu * Math.max(0.1, carSurfMu(car));
  return Math.abs(kappa) < 1e-4 ? Infinity : Math.sqrt(grip / Math.abs(kappa));
}

/** The path's bend curvature (1/m, unsigned) at each point, read as roadReading reads it. */
const BEND_MEMO = new WeakMap<AiPath, Float32Array>();

/**
 * The bend at each point of a path: the turn of the road's middle over BEND_SPAN_M from there.
 * @param path the path
 * @param idx wraps / clamps a point index
 * @returns 1/m per point
 */
function bendsOf(path: AiPath, idx: (pos: number) => number): Float32Array {
  const memo = BEND_MEMO.get(path);
  if (memo) return memo;
  const count = path.pts.length, spacing = Math.max(0.01, path.sp);
  const span = Math.max(1, Math.round(BEND_SPAN_M / spacing));
  const bends = new Float32Array(count);
  for (let pos = 0; pos < count; pos++) {
    const turn = wrap(middleHeading(path, idx, pos + span) - middleHeading(path, idx, pos));
    bends[pos] = Math.abs(turn)
      / (span * spacing);
  }
  BEND_MEMO.set(path, bends);
  return bends;
}

/**
 * The speed a slide carries in a bend of this curvature: the held lateral acceleration GAINS.planA
 * (m/s2, measured on the pan: docs/specs/drift.md 10.8) over the bend's radius, or (planA 0) the
 * grip-derived speed x PLAN_SLIDE_K.
 * @param car the car
 * @param kappa 1/m
 * @returns m/s
 */
function bendSpeedAt(car: AiCar, kappa: number): number {
  if (GAINS.planA > 0) {
    return Math.abs(kappa) < 1e-4 ? Infinity : Math.sqrt(GAINS.planA / Math.abs(kappa));
  }
  return driftSpeed(car, kappa) * PLAN_SLIDE_K;
}

/**
 * The speed a slide may carry HERE so that it can be slowed to every bend's speed ahead: the
 * slide's speed in each bend of the next PLAN_AHEAD_M, raised by what braking gives over the
 * distance (v^2 = vBend^2 + 2 a s). The entry is set for the slide, not for the grip line.
 * @param car the car
 * @param path the path
 * @param nearIdx the car's point on it
 * @param idx wraps / clamps a point index
 * @returns m/s (Infinity on a straight road)
 */
export function slidePlan(car: AiCar, path: AiPath, nearIdx: number,
  idx: (pos: number) => number): number {
  const bends = bendsOf(path, idx), spacing = Math.max(0.01, path.sp);
  const count = Math.max(1, Math.round(PLAN_AHEAD_M / spacing));
  let plan = Infinity;
  for (let ahead = 0; ahead <= count; ahead++) {
    const bendSpeed = bendSpeedAt(car, bends[idx(nearIdx + ahead)]);
    plan = Math.min(plan, Math.sqrt(bendSpeed * bendSpeed + 2 * PLAN_BRAKE
      * Math.max(0, ahead * spacing - PLAN_LEAD_M)));
  }
  return plan;
}

/** Where the driver is on its path, for the controller. */
export interface PathSpot {
  path: AiPath;
  nearIdx: number;
  idx: (pos: number) => number;
  speed: number;
  dt: number;
}

/** Where the driver is on its path, for the controller. */
export interface PathSpot {
  car: AiCar;
  path: AiPath;
  nearIdx: number;
  idx: (pos: number) => number;
  speed: number;
  dt: number;
}

/**
 * The owner's targets here (ai/driftLearn.ts): his profile read at the car's lap metre, or none
 * when the event has no profile, the level no lap or the switch is off.
 * @param drv the driver
 * @param ctx what the game tells the driver
 * @param spot where the driver is on its path
 * @param mem the controller's memory (its learner is made at the first step)
 * @param skill 0..1
 * @returns the targets, or undefined
 */
function ownerTargets(drv: Drv, ctx: DriveCtx, spot: PathSpot, mem: DriftState,
  skill: number) {
  const profile = ctx.drift?.profile, sub = drv.level.subtrack;
  if (!GAINS.learn || !profile || !sub || !ctx.drift) return undefined;
  mem.learn ??= newLearnState(drv.traits.seed || 1, skill, ctx.drift);
  querySubtrackInto(sub, spot.car.x, spot.car.y, LAP_HIT);
  return learnStep(mem.learn, profile, LAP_HIT.trackDist, spot.speed, skill, mem.t);
}

/**
 * The controls of a drift event's drive: the slide controller's while a slide is started, held or
 * caught, else the driver's own.
 * @param drv the driver
 * @param ctx what the game tells the driver (drift: the event's ask)
 * @param spot where the driver is on its path
 * @param base the driver's own controls this step
 * @returns the controls
 */
function driftControls(drv: Drv, ctx: DriveCtx, spot: PathSpot, base: DriveInput): DriveInput {
  if (!ctx.drift || spot.path !== drv.main) return base;
  const { state, traits } = drv, { car } = spot;
  const read = roadReading(car, spot.path, spot.nearIdx, spot.idx, spot.speed);
  // (a driver behind its target pushes: more angle asked, a faster plan; ahead, it plays safe)
  const push = ctx.drift.push ?? 0;
  const pace = (PACE_SKILL_0 + (1 - PACE_SKILL_0) * Math.max(0, Math.min(1, traits.skill)))
    * (1 + GAINS.pushSpeed * push) * (ctx.drift.pace ?? 1);
  const half = (drv.level.subtrack?.width ?? 12) / 2;
  state.drift ??= newDriftState(traits.seed || 1);
  const learn = ownerTargets(drv, ctx, spot, state.drift, traits.skill);
  const slide = slidePlan(car, spot.path, spot.nearIdx, spot.idx);
  const vWant = learn ? Math.min(state.vT, learn.speed) * pace
    : Math.min(state.vT * pace, slide * pace);
  const ref: DriftRef = { ...read, vWant, learn,
    room: (half - Math.abs(read.cross) - ROOM_EDGE_M) / ROOM_SPAN_M };
  const askAngle = ctx.drift.angle * (1 + (push > 0 ? GAINS.pushAngle : GAINS.pushSafe) * push);
  const out = driftStep(car, ref, { angle: askAngle, skill: traits.skill }, state.drift,
    spot.dt);
  if (!out.drifting) {
    // a slide's entry is set for the slide: over its plan the car brakes before the turn-in
    const over = spot.speed - vWant * PLAN_OVER;
    if (over <= 0) return base;
    return { ...base, throttle: 0, brake: Math.min(1, Math.max(base.brake, over * PLAN_BRAKE_K)) };
  }
  state.steerHold = null;
  return { steer: out.steer, throttle: out.throttle, brake: out.brake,
    handbrake: out.handbrake };
}

/**
 * The controls of a drift event's drive, and a tandem chase's own brake over them: a chaser too
 * close and closing lifts and brakes (DriftEvent.brake), never to ram the lead.
 * @param drv the driver
 * @param ctx what the game tells the driver (drift: the event's ask)
 * @param spot where the driver is on its path
 * @param base the driver's own controls this step
 * @returns the controls
 */
export function driftOr(drv: Drv, ctx: DriveCtx, spot: PathSpot, base: DriveInput): DriveInput {
  const out = driftControls(drv, ctx, spot, base);
  const stop = ctx.drift?.brake ?? 0;
  if (stop <= 0) return out;
  return { ...out, throttle: 0, brake: Math.max(out.brake, stop), handbrake: 0 };
}
