// ai/driftEvent.ts - A DRIFT EVENT ASKS THE ONE AI FOR DRIFT (?drift, docs/specs/drift.md). The ask
// is data on the event (Level.drift: ctx.drift); this file turns it and the road into the slide
// controller's inputs (ai/driftControl.ts) and puts its controls over the driver's own while a
// slide is started, held or caught. No level, category or car name is read: the skill (traits),
// the car's grip and the road decide how well it drifts.
import { GRAVITY } from "../cars.ts";
import { driftStep, newDriftState } from "./driftControl.ts";
import type { DriftRef } from "./driftControl.ts";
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
  return { hAhead: middleHeading(path, idx, frontIdx + look), kappa: turn / (span * spacing),
    cross: (frontX - mid[0]) * -Math.sin(heading) + (frontY - mid[1]) * Math.cos(heading) };
}

/**
 * The speed a held drift carries in a bend of this curvature, m/s.
 * @param car the car
 * @param kappa 1/m (the bend)
 * @returns m/s, Infinity on a straight
 */
export function driftSpeed(car: AiCar, kappa: number): number {
  const grip = DRIFT_GRIP_K * GRAVITY * car.spec.mu * Math.max(0.1, car.surface.mu);
  return Math.abs(kappa) < 1e-4 ? Infinity : Math.sqrt(grip / Math.abs(kappa));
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
 * The controls of a drift event's drive: the slide controller's while a slide is started, held or
 * caught, else the driver's own.
 * @param drv the driver
 * @param ctx what the game tells the driver (drift: the event's ask)
 * @param spot where the driver is on its path
 * @param base the driver's own controls this step
 * @returns the controls
 */
export function driftOr(drv: Drv, ctx: DriveCtx, spot: PathSpot, base: DriveInput): DriveInput {
  if (!ctx.drift || spot.path !== drv.main) return base;
  const { state, traits } = drv, { car } = spot;
  const read = roadReading(car, spot.path, spot.nearIdx, spot.idx, spot.speed);
  const pace = PACE_SKILL_0 + (1 - PACE_SKILL_0) * Math.max(0, Math.min(1, traits.skill));
  const vWant = Math.min(state.vT * pace, driftSpeed(car, read.kappa) * pace);
  const ref: DriftRef = { ...read, vWant };
  state.drift ??= newDriftState(traits.seed || 1);
  const out = driftStep(car, ref, { angle: ctx.drift.angle, skill: traits.skill }, state.drift,
    spot.dt);
  if (!out.drifting) return base;
  state.steerHold = null;
  return { steer: out.steer, throttle: out.throttle, brake: out.brake,
    handbrake: out.handbrake };
}
