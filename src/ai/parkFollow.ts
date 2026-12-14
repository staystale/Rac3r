// ai/parkFollow.ts - THE FOLLOWER of a parking course (?tcpark): a polyline of the rear axle's
// points, driven forward or in reverse at a crawl by pure pursuit, with a speed plan from the
// course's own bends and its end (a stop, or a set speed). The pursuit steers the rear axle's
// path, which is what a car's steering controls; in reverse the same law with the heading
// turned about and the wheel sign flipped.
import type { PlanCar } from './parkPlan.ts';
import type { AiCar, DriveInput } from './types.ts';

// m/s2: the sideways acceleration a bend may ask for, and the braking a stop is planned with
const LAT_ACCEL = 2.2, BRAKE_DECEL = 1.4;
// m: the pursuit's reach ahead, as a base plus a share of the speed (s), and its limits
const LOOK_BASE_M = 1.4, LOOK_PER_MPS = 0.55, LOOK_MIN_M = 2, LOOK_MAX_M = 7;
// m/s: the slowest the plan asks for before the last stretch, so a car does not stall; m of the
// last stretch in which it may fall to the end speed
const CREEP_MPS = 0.7, LAST_STRETCH_M = 0.6;
// the throttle / brake gain on the speed error (per m/s), the least error that brakes, and the
// most throttle (a crawl)
const SPEED_GAIN = 0.7, BRAKE_GAIN = 0.5, BRAKE_DEADBAND = 0.25, THROTTLE_MAX = 0.55;
// m: the end counts as reached within this, along the course
const END_REACHED_M = 0.15;

/** A course: the rear axle's points, the m along to each, the speed planned at each. */
export interface Course {
  pts: number[];
  along: number[];
  speeds: number[];
  count: number;
  // +1 forward, -1 in reverse
  dir: number;
  // the index the car is at
  at: number;
  endSpeed: number;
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
  const ax = pts[2 * i - 2], ay = pts[2 * i - 1], bx = pts[2 * i], by = pts[2 * i + 1];
  const cx = pts[2 * i + 2], cy = pts[2 * i + 3];
  const cross = Math.abs((bx - ax) * (cy - ay) - (by - ay) * (cx - ax));
  const sides = Math.hypot(bx - ax, by - ay) * Math.hypot(cx - bx, cy - by)
    * Math.hypot(cx - ax, cy - ay);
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
  return { pts: line, along, speeds, count, dir, at: 0, endSpeed: limits.endSpeed };
}

/**
 * The m left to the course's end.
 * @param course the course
 * @returns m
 */
export const metresLeft = (course: Course) => course.along[course.count - 1] - course.along[course.at];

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
 * The point the pursuit aims at: the first point `reach` m on from the car's, or past the end
 * on the last segment's line.
 * @param course the course
 * @param reach m
 * @param aim the point (x, y) written here
 */
function aimPoint(course: Course, reach: number, aim: { x: number; y: number }) {
  const want = course.along[course.at] + reach, last = course.count - 1;
  let i = course.at;
  while (i < last && course.along[i] < want) i++;
  aim.x = course.pts[2 * i]; aim.y = course.pts[2 * i + 1];
  if (i === last && last > 0 && course.along[i] < want) {
    const dx = course.pts[2 * i] - course.pts[2 * i - 2], dy = course.pts[2 * i + 1] - course.pts[2 * i - 1];
    const size = Math.hypot(dx, dy) || 1, extra = want - course.along[i];
    aim.x += (dx / size) * extra; aim.y += (dy / size) * extra;
  }
}

const AIM = { x: 0, y: 0 };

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
  const reach = Math.max(LOOK_MIN_M, Math.min(LOOK_MAX_M, LOOK_BASE_M + LOOK_PER_MPS * speed));
  aimPoint(course, reach, AIM);
  const facing = course.dir > 0 ? car.heading : car.heading + Math.PI;
  const bearing = Math.atan2(AIM.y - axleY, AIM.x - axleX);
  const error = Math.atan2(Math.sin(bearing - facing), Math.cos(bearing - facing));
  const dist = Math.max(0.5, Math.hypot(AIM.x - axleX, AIM.y - axleY));
  const wheel = course.dir * Math.atan2(2 * plan.wheelbaseM * Math.sin(error), dist);
  out.steer = Math.max(-1, Math.min(1, wheel / plan.lockRad));
  const done = metresLeft(course) < END_REACHED_M
    || (course.at === course.count - 1 && Math.hypot(course.pts[2 * course.at] - axleX,
      course.pts[2 * course.at + 1] - axleY) < END_REACHED_M * 2);
  const wanted = done ? course.endSpeed : Math.min(course.speeds[course.at], speedCap);
  pedals(out, course, wanted, speed, signed);
  return done;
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
  const drive = against ? 0 : Math.max(0, Math.min(THROTTLE_MAX, error * SPEED_GAIN));
  out.throttle = course.dir > 0 ? drive : 0;
  out.reverse = course.dir < 0 ? drive : 0;
  out.brake = against || (error < -BRAKE_DEADBAND && wanted < speed)
    ? Math.min(1, -error * BRAKE_GAIN + (wanted < 0.05 ? 0.5 : 0)) : 0;
  if (wanted < 0.05 && speed < 0.4) out.brake = 1;
  out.handbrake = 0;
}
