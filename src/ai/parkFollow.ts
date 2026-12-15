// ai/parkFollow.ts - THE FOLLOWER of a parking course (?tcpark): a polyline of the rear axle's
// points, driven forward or in reverse at a crawl, with a speed plan from the course's own bends
// and its end (a stop, or a set speed). The steering is the path's own curvature (the wheel angle
// that holds the bend) plus a feedback on the rear axle's heading and side error, both settled
// over a set distance (not a set time: a crawl and a drive settle alike). In reverse the same law
// with the heading turned about and the wheel sign flipped.
import type { PlanCar } from './parkPlan.ts';
import type { AiCar, DriveInput } from './types.ts';

// m/s2: the sideways acceleration a bend may ask for, and the braking a stop is planned with
const LAT_ACCEL = 2.2, BRAKE_DECEL = 1.4;
// m: the distance over which a heading or side error is settled (critically damped) at a crawl,
// and the m added per m/s (the car's yaw lags the wheel, so a faster car settles over more road);
// how many points the curvature is averaged over
const SETTLE_M = 3, SETTLE_PER_MPS = 0.8, CURVE_SPAN = 2;
// m: the shortest settle (at the course's end), and the share of what is left it settles over
const SETTLE_END_M = 1.4, END_SETTLE_SHARE = 0.8;
// m/s: the slowest the plan asks for before the last stretch, so a car does not stall; m of the
// last stretch in which it may fall to the end speed
const CREEP_MPS = 0.7, LAST_STRETCH_M = 0.6;
// the throttle / brake gain on the speed error (per m/s), the least error that brakes, and the
// most throttle (a crawl)
const SPEED_GAIN = 0.3, BRAKE_GAIN = 0.5, BRAKE_DEADBAND = 0.5, THROTTLE_MAX = 0.4;
// the least pedal while it wants to move (a crawl needs a push, and a steady one: a pedal that
// swings from none to much makes a crawl stop and start)
const PUSH_MIN = 0.2;
// m: the end counts as reached within this, along the course
const END_REACHED_M = 0.15;

/** A course: the rear axle's points, the m along to each, the speed planned at each. */
export interface Course {
  pts: number[];
  along: number[];
  speeds: number[];
  // the bend at each point, 1/m, + to the left of the way the course runs
  curve: number[];
  count: number;
  // +1 forward, -1 in reverse
  dir: number;
  // the index the car is at
  at: number;
  endSpeed: number;
  // m: the distance an error is settled over, when the course asks for its own (a reverse in
  // to a bay settles over less: it has to be square in a few m); none: the speed's own
  settleM?: number;
}

/**
 * Smooths a polyline once (cuts every corner at a quarter of each side); the ends stay.
 * @param pts x, y pairs
 * @returns the smoothed pairs
 */
function chaikin(pts: number[]): number[] {
  const out: number[] = [pts[0], pts[1]];
  for (let i = 0; i + 3 < pts.length; i += 2) {
    out.push(0.75 * pts[i] + 0.25 * pts[i + 2], 0.75 * pts[i + 1] + 0.25 * pts[i + 3],
      0.25 * pts[i] + 0.75 * pts[i + 2], 0.25 * pts[i + 1] + 0.75 * pts[i + 3]);
  }
  out.push(pts[pts.length - 2], pts[pts.length - 1]);
  return out;
}

/**
 * The curvature at a point of the course (three points' circle), 1/m.
 * @param pts the points
 * @param i the point's index
 * @returns 1/m
 */
function curvatureAt(pts: number[], i: number): number {
  return Math.abs(signedCurvatureAt(pts, i));
}

/**
 * The curvature at a point of the course, 1/m, + when it bends left (turns the way a heading
 * grows).
 * @param pts the points
 * @param i the point's index
 * @returns 1/m
 */
function signedCurvatureAt(pts: number[], i: number): number {
  const prevX = pts[2 * i - 2], prevY = pts[2 * i - 1], midX = pts[2 * i], midY = pts[2 * i + 1];
  const nextX = pts[2 * i + 2], nextY = pts[2 * i + 3];
  const cross = (midX - prevX) * (nextY - prevY) - (midY - prevY) * (nextX - prevX);
  const sides = Math.hypot(midX - prevX, midY - prevY) * Math.hypot(nextX - midX, nextY - midY)
    * Math.hypot(nextX - prevX, nextY - prevY);
  return sides > 1e-6 ? (2 * cross) / sides : 0;
}

/**
 * Makes a course from points: smoothed, with its speed plan (bends, a ceiling, the end).
 * @param pts the rear axle's x, y pairs
 * @param dir +1 forward, -1 in reverse
 * @param limits the ceiling (m/s) and the speed at the end (m/s)
 * @param limits.topSpeed m/s
 * @param limits.endSpeed m/s
 * @param smooth how many times the corners are cut
 * @returns the course
 */
export function buildCourse(pts: number[], dir: number, limits: { topSpeed: number;
  endSpeed: number }, smooth = 2): Course {
  let line = pts;
  for (let pass = 0; pass < smooth && line.length > 6; pass++) line = chaikin(line);
  const count = line.length / 2, along: number[] = [0], speeds: number[] = [];
  for (let i = 1; i < count; i++) {
    along.push(along[i - 1] + Math.hypot(line[2 * i] - line[2 * i - 2],
      line[2 * i + 1] - line[2 * i - 1]));
  }
  for (let i = 0; i < count; i++) {
    const bend = i > 0 && i < count - 1 ? curvatureAt(line, i) : 0;
    speeds.push(Math.min(limits.topSpeed, bend > 1e-4 ? Math.sqrt(LAT_ACCEL / bend)
      : limits.topSpeed));
  }
  speeds[count - 1] = limits.endSpeed;
  for (let i = count - 2; i >= 0; i--) {
    const reach = Math.sqrt(speeds[i + 1] ** 2 + 2 * BRAKE_DECEL * (along[i + 1] - along[i]));
    const floor = along[count - 1] - along[i] > LAST_STRETCH_M ? CREEP_MPS : 0;
    speeds[i] = Math.max(Math.min(speeds[i], reach), Math.min(floor, speeds[i]));
  }
  return { pts: line, along, speeds, curve: curvesOf(line, count), count, dir, at: 0,
    endSpeed: limits.endSpeed };
}

/**
 * The signed curvature of every point, averaged over a few neighbours.
 * @param line the points
 * @param count how many
 * @returns 1/m per point
 */
function curvesOf(line: number[], count: number): number[] {
  const raw: number[] = [];
  for (let i = 0; i < count; i++) {
    raw.push(i > 0 && i < count - 1 ? signedCurvatureAt(line, i) : 0);
  }
  return raw.map((bend, i) => {
    let sum = 0, used = 0;
    const last = Math.min(count - 1, i + CURVE_SPAN);
    for (let near = Math.max(0, i - CURVE_SPAN); near <= last; near++) {
      sum += raw[near];
      used++;
    }
    return used ? sum / used : bend;
  });
}

/**
 * The m left to the course's end.
 * @param course the course
 * @returns m
 */
export const metresLeft = (course: Course) => course.along[course.count - 1]
  - course.along[course.at];

/**
 * Moves the course's index to the point nearest the rear axle (forward only, a short window).
 * @param course the course (at changed)
 * @param axleX the rear axle's x
 * @param axleY the rear axle's y
 */
function advance(course: Course, axleX: number, axleY: number) {
  let best = course.at, bestDist = Infinity;
  const stop = Math.min(course.count - 1, course.at + 12);
  for (let i = course.at; i <= stop; i++) {
    const dist = Math.hypot(course.pts[2 * i] - axleX, course.pts[2 * i + 1] - axleY);
    if (dist < bestDist) { bestDist = dist; best = i; }
  }
  course.at = best;
}

/**
 * The controls that follow a course for one step; writes them into `out`.
 * @param course the course
 * @param car the car
 * @param plan the car's measures
 * @param out the controls (written)
 * @param speedCap m/s a car ahead lets it go at (Infinity: none)
 * @returns true once the end is reached
 */
export function followCourse(course: Course, car: AiCar, plan: PlanCar, out: DriveInput,
  speedCap = Infinity): boolean {
  const cos = Math.cos(car.heading), sin = Math.sin(car.heading);
  const axleX = car.x - cos * plan.rearToMiddleM, axleY = car.y - sin * plan.rearToMiddleM;
  advance(course, axleX, axleY);
  const speed = Math.hypot(car.vx, car.vy);
  const signed = car.vx * cos + car.vy * sin;
  const wheel = course.dir * steerFor(course, car, plan, { axleX, axleY });
  out.steer = Math.max(-1, Math.min(1, wheel / plan.lockRad));
  const done = metresLeft(course) < END_REACHED_M
    || (course.at === course.count - 1 && Math.hypot(course.pts[2 * course.at] - axleX,
      course.pts[2 * course.at + 1] - axleY) < END_REACHED_M * 2);
  const wanted = done ? course.endSpeed : Math.min(course.speeds[course.at], speedCap);
  pedals(out, course, wanted, speed, signed);
  return done;
}

/**
 * The wheel angle that holds the course: its own bend plus the feedback on the rear axle's heading
 * and side error (in the frame of the way the car is going: backing, the heading turned about).
 * @param course the course
 * @param car the car
 * @param plan the car's measures
 * @param axle the rear axle's place
 * @param axle.axleX world x
 * @param axle.axleY world y
 * @returns rad, + turns the heading up (as driving forward; the caller flips it backing)
 */
function steerFor(course: Course, car: AiCar, plan: PlanCar, axle: { axleX: number;
  axleY: number }): number {
  const last = course.count - 1, from = Math.min(course.at, last - 1);
  const dx = course.pts[2 * from + 2] - course.pts[2 * from];
  const dy = course.pts[2 * from + 3] - course.pts[2 * from + 1];
  const tangent = Math.atan2(dy, dx);
  const side = -(axle.axleX - course.pts[2 * from]) * Math.sin(tangent)
    + (axle.axleY - course.pts[2 * from + 1]) * Math.cos(tangent);
  const facing = course.dir > 0 ? car.heading : car.heading + Math.PI;
  const turned = Math.atan2(Math.sin(facing - tangent), Math.cos(facing - tangent));
  // (nearing the end it settles over what is left of the course, so it arrives on the line)
  const room = Math.max(SETTLE_END_M, END_SETTLE_SHARE * metresLeft(course));
  const own = course.settleM ?? SETTLE_M + SETTLE_PER_MPS * Math.hypot(car.vx, car.vy);
  const settle = 1 / Math.min(room, own);
  const bend = course.curve[course.at] - 2 * settle * turned - settle * settle * side;
  return Math.atan(plan.wheelbaseM * bend);
}

/**
 * The pedals for a wanted speed: throttle (or the reverse pedal) under it, the brake over it.
 * @param out the controls (written)
 * @param course the course (its direction)
 * @param wanted m/s
 * @param speed m/s
 * @param signed m/s along the car's heading (negative backing)
 */
function pedals(out: DriveInput, course: Course, wanted: number, speed: number, signed: number) {
  const error = wanted - speed;
  const against = course.dir * signed < -0.3;
  const push = wanted > CREEP_MPS * 0.5 && error > -BRAKE_DEADBAND ? PUSH_MIN : 0;
  const drive = against ? 0 : Math.max(push, Math.min(THROTTLE_MAX, error * SPEED_GAIN));
  out.throttle = course.dir > 0 ? drive : 0;
  out.reverse = course.dir < 0 ? drive : 0;
  out.brake = against || (error < -BRAKE_DEADBAND && wanted < speed)
    ? Math.min(1, -error * BRAKE_GAIN + (wanted < 0.05 ? 0.5 : 0)) : 0;
  if (wanted < 0.05 && speed < 0.4) out.brake = 1;
  out.handbrake = 0;
}
