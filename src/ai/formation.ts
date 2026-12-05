// THE ROLLING START'S FORMATION (owner: "the cars weave sometimes oddly /
// crash before the race even starts / start off set including the player"). MEASURED
// (tools/scratch/_rollstart.mjs, Naffcar, 5 AI): before the green each AI drove its own RACE
// driver capped at the pace (its racing line, attack and cover moves) - cars left their columns
// by up to 5 m and closed to 0.26 m - and the player's car was driven to the centreline. Now the
// game drives every car the same way until the green: the scripted driver (autodrive.ts) along
// its grid column, at the pace car's speed, closing on its own slot behind the pole car.
import { querySubtrack } from '../world/tyrewall.ts';
import type { Subtrack } from '../world/types.ts';
import { roadFrame, roadPose } from '../highway.ts';
import { steerCap, steerDemand } from './steerLaw.ts';
import { gearFor } from './trafficSpawn.ts';
import type { Car } from '../vehicle.ts';
import type { AiCar, DriveInput, HighwayLevel } from './types.ts';

// the speed to close on the slot: this many m/s per m of gap, at most FORM_SPREAD m/s either side
// of the pace
const FORM_GAIN = 0.4, FORM_SPREAD = 4;
// throttle and brake gains, per m/s off the target speed; the throttle stays gentle (a formation
// lap, as the old pace cap's 0.55)
const THROTTLE_GAIN = 0.5, THROTTLE_MAX = 0.55, BRAKE_GAIN = 0.4, BRAKE_MAX = 0.6;

/** A scripted driver (autodrive.ts) that can hold a column. */
interface ColumnDriver {
  drive: (car: AiCar, dt?: number, opts?: { offsetM?: number }) => DriveInput;
}

/** One car's place in the formation. */
export interface FormationPlace {
  columnM: number;    // its grid column, m across the road (game/grid.ts gridColumn)
  backM: number;      // how far behind the pole car its slot is, m
}

/**
 * A car's controls in the formation: along its column, at the pace, closing on its slot.
 * @param car the car
 * @param driver its scripted driver (its own: the driver keeps the car's progress)
 * @param place its column and slot
 * @param pole the pole car (the front of the formation)
 * @param sub the lap
 * @param paceMps the formation's speed, m/s
 * @param throttleMax the most throttle it may use (the game's: whatever holds the pace)
 * @returns the controls
 */
export function formationInput(car: AiCar, driver: ColumnDriver, place: FormationPlace,
    pole: AiCar, sub: Subtrack, paceMps: number, throttleMax = THROTTLE_MAX): DriveInput {
  const steer = driver.drive(car, 0, { offsetM: place.columnM }).steer;
  const total = sub.totalDist;
  const myDist = querySubtrack(sub, car.x, car.y).trackDist;
  const slotDist = querySubtrack(sub, pole.x, pole.y).trackDist - place.backM;
  let gapM = slotDist - myDist;
  gapM -= Math.round(gapM / total) * total;
  return { steer, ...slotPedals(car, gapM, stationPace(car, pole, paceMps), throttleMax),
    handbrake: 0 };
}

/**
 * The speed a car keeps station at: the pace for the pole, the POLE'S OWN SPEED for the rest
 * (owner 11-04: the highway's formation was out of step). MEASURED (_rollhw.mjs): every
 * car aimed at the pace from a standstill, so a driver with more power (traits.power) launched
 * harder at the same throttle and ran 4.5 m into the next slot before the gap closing caught it.
 * @param car the car
 * @param pole the pole car
 * @param paceMps the formation's speed, m/s
 * @returns m/s
 */
function stationPace(car: AiCar, pole: AiCar, paceMps: number) {
  if (pole === car) return paceMps;
  return Math.min(paceMps, Math.hypot(pole.vx, pole.vy));
}

/**
 * The pedals that hold the pace and close on the slot.
 * @param car the car
 * @param gapM m to its slot (> 0: the slot is ahead)
 * @param paceMps the formation's speed, m/s
 * @param throttleMax the most throttle it may use
 * @returns throttle and brake
 */
function slotPedals(car: AiCar, gapM: number, paceMps: number, throttleMax = THROTTLE_MAX) {
  const target = paceMps + Math.max(-FORM_SPREAD, Math.min(FORM_SPREAD, gapM * FORM_GAIN));
  return holdSpeed(Math.hypot(car.vx, car.vy), target, throttleMax);
}

/**
 * The pedals that hold a speed: throttle and brake by how far off it the car is.
 * @param speed the car's speed, m/s
 * @param target the speed to hold, m/s
 * @param throttleMax the most throttle (default the formation's gentle THROTTLE_MAX)
 * @returns throttle and brake
 */
export function holdSpeed(speed: number, target: number, throttleMax = THROTTLE_MAX) {
  const throttle = speed < target ? Math.min(throttleMax, (target - speed) * THROTTLE_GAIN) : 0;
  const brake = speed > target + 0.5 ? Math.min(BRAKE_MAX, (speed - target) * BRAKE_GAIN) : 0;
  return { throttle, brake };
}

/**
 * The HIGHWAY's formation (owner 11-04: "rolling starts seem not to hold formation on
 * highways"): the same as a circuit's - its grid lane, at the pace, closing on its slot behind the
 * pole car - read along the road (it is built as you go: no lap to measure along), steered by the
 * one steering law (ai/steerLaw.ts). (Was: each racer's own race driver capped at the pace - the
 * circuit driver races for its line and gaps, so the formation broke up before the green.)
 * @param car the car
 * @param place its lane (m off the road's base line) and m behind the pole's slot
 * @param pole the pole car
 * @param level the highway
 * @param paceMps the formation's speed, m/s
 * @param throttleMax the most throttle it may use (the game's: whatever holds the pace)
 * @returns the controls, or null (off the road there is)
 */
export function roadFormationInput(car: AiCar, place: FormationPlace, pole: AiCar,
    level: HighwayLevel, paceMps: number, throttleMax = THROTTLE_MAX): DriveInput | null {
  const half = car.spec.L / 2, cosH = Math.cos(car.heading), sinH = Math.sin(car.heading);
  const axle = roadFrame(level, car.x + cosH * half, car.y + sinH * half, car._hwf ? car._hwf.s
    : null);
  const poleAt = pole === car ? axle : roadFrame(level, pole.x, pole.y, pole._hwf ? pole._hwf.s
    : null);
  if (!axle || !poleAt) return null;
  const speed = Math.hypot(car.vx, car.vy), lock = car.spec.steerMax || 0.56;
  const ahead = roadPose(level, axle.s + 2 + speed * 0.15, place.columnM);
  let psi = ahead.h - car.heading;
  psi = Math.atan2(Math.sin(psi), Math.cos(psi));
  // (the cross-track error in the world's terms, as psi is: a right-hand road's road frame is the
  // mirror - highway/road.ts HwState.hand; unturned, the formation steered away from its column)
  const cross = (level._hw.hand ?? 1) * (axle.off - place.columnM);
  const demand = steerDemand(psi, cross, speed, car.yawRate, car.delta, car.spec.L);
  const cap = steerCap(car.spec.L, (car.spec.mu || 1) * (car.surface.mu || 1), speed, lock);
  const steer = Math.max(-cap, Math.min(cap, demand / lock));
  return { steer, ...slotPedals(car, poleAt.s - place.backM - (axle.s - half),
    stationPace(car, pole, paceMps), throttleMax), handbrake: 0 };
}

// the pose trackPose fills (one object: a placed field costs no allocation)
const POSE = { x: 0, y: 0, h: 0 };

/**
 * A pose on the lap at a road distance and a side - onTrack's (world/tyrewall.ts), but BLENDED
 * between the two centreline points round it: onTrack snaps to the point behind (1.5 m apart), a
 * car carried along by it would move in 1.5 m jumps.
 * @param sub the lap
 * @param dist m along the lap (wrapped)
 * @param side m to the left (+) of the centreline, along the road's normal
 * @returns the pose (shared: read it before the next call)
 */
export function trackPose(sub: Subtrack, dist: number, side: number) {
  const pts = sub.pts, total = sub.totalDist, along = ((dist % total) + total) % total;
  let low = 0, high = pts.length - 1;
  while (low < high) {
    const mid = (low + high + 1) >> 1;
    if (pts[mid].dist <= along) low = mid; else high = mid - 1;
  }
  const from = pts[low], next = pts[(low + 1) % pts.length],
    span = (low + 1 < pts.length ? next.dist : total) - from.dist,
    blend = span > 0 ? (along - from.dist) / span : 0;
  let turn = next.heading - from.heading;
  turn = Math.atan2(Math.sin(turn), Math.cos(turn));
  POSE.h = from.heading + turn * blend;
  POSE.x = from.x + (next.x - from.x) * blend + (from.nx + (next.nx - from.nx) * blend) * side;
  POSE.y = from.y + (next.y - from.y) * blend + (from.ny + (next.ny - from.ny) * blend) * side;
  return POSE;
}

/**
 * THE ROLLING GRID CARRIED AS ONE (?rollgrid): a car PLACED in the formation - at a pose, rolling
 * straight at a speed, as if the grid were one carried block - not driven. The motion fields are
 * reset()'s (vehicle.ts) for a car rolling straight: no yaw, no steering, no slip, the wheels at
 * road speed (wU cleared: the first physics step after sets them rolling with the car), the
 * clutch in, a gear and revs for the speed (ai/trafficSpawn.ts gearFor). Tyre temperatures, wear
 * and fuel are left as they were: nothing here runs the tyres or the engine.
 * @param car the car
 * @param pose where, and facing which way
 * @param speedMps its speed along its heading, m/s
 */
export function placeInFormation(car: Car, pose: { x: number; y: number; h: number },
    speedMps: number) {
  const prev = car._p;
  if (prev) {
    prev.x = car.x; prev.y = car.y; prev.h = car.heading;
  } else car._p = { x: car.x, y: car.y, h: car.heading };
  car.x = pose.x; car.y = pose.y; car.heading = pose.h;
  car.vx = Math.cos(pose.h) * speedMps; car.vy = Math.sin(pose.h) * speedMps;
  car.yawRate = 0; car.delta = 0; car.wheelSpin = 0;
  car.wU = undefined; car.absP = undefined;
  car.slipFPrev = 0; car.aPeakFPrev = 0.12; car.align = 1; car.clutch = 1; car.brakeArmed = true;
  car.gearLock = 0; car.shiftTimer = 0; car.aLongPrev = 0; car.reverseTimer = 0; car.transfer = 0;
  car.revLatch = false; car.FyFlag = 0; car.FyRlag = 0; car.throttleUsed = 0;
  // (the body rides the ground it is on: applyGround's first-step branch, wear.ts, sets the
  // springs' heights to it and their speeds to 0 - a car carried over a banking otherwise kept the
  // height it was placed at, and its first real step read the whole difference as a bump)
  car.groundInit = false; car.loadK = 1; car.air = 0;
  const telemetry = car.t;
  telemetry.slipF = 0; telemetry.slipR = 0; telemetry.spinF = false; telemetry.spinR = false;
  telemetry.slidingF = false; telemetry.slidingR = false; telemetry.lockedF = false;
  telemetry.lockedR = false; telemetry.speed = speedMps; telemetry.vLong = speedMps;
  telemetry.vLat = 0;
  gearFor(car as Parameters<typeof gearFor>[0], speedMps);
}

/**
 * A placed car's body height on the ground (applyGround set the springs to it).
 * @param car the car
 */
export function restOnGround(car: Car) {
  car.z = (car.zF + car.zR) / 2;
}
