// ai/formation.ts - THE ROLLING START'S FORMATION: a car PLACED in it (placeInFormation) by the
// game (game/rollgrid.ts) - owner: "the cars weave sometimes oddly / crash before the race even
// starts / start off set including the player". Until 12-05 the cars were DRIVEN to their slots
// (a scripted driver along its column, closing on the slot at the pole's speed); MEASURED
// (tools/scratch/_rollspeed.mjs): the cars behind settled 1.6-2.8 m short and slower, so the
// whole grid is carried as one instead. holdSpeed is the pedals that hold a speed.
import { gearFor } from './trafficSpawn.ts';
import type { Car } from '../vehicle.ts';

// throttle and brake gains, per m/s off the target speed; the throttle stays gentle (a formation
// lap, as the old pace cap's 0.55)
const THROTTLE_GAIN = 0.5, THROTTLE_MAX = 0.55, BRAKE_GAIN = 0.4, BRAKE_MAX = 0.6;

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
 * THE ROLLING GRID CARRIED AS ONE: a car PLACED in the formation - at a pose, rolling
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
