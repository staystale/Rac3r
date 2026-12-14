// ai/trafficDrop.ts - A DRIVERLESS CAR PUT ON THE ROAD (physics/cargoloose.ts: a car
// transporter's cars come off its back). On a highway with a parked spare slot it is the traffic's
// own wreck (a slot with `wreck` set: it brakes and sits as one, ai/trafficPhys.ts, and the
// traffic sees it and recycles it). Anywhere else - a circuit, the Lab, a stage, or no spare
// slot - it joins ctx.wrecks, which rebuildCars adds to the traffic's cars (so it is drawn,
// collides and takes damage like any traffic car) and stepWrecks drives with the traffic's own
// body step. At most MAX_WRECKS stay (the oldest goes); on a highway one more than WRECK_BEHIND_M
// behind you goes.
import { roadFrame } from "../highway.ts";
import { makeCar, reset } from "../vehicle.ts";
import { FIX } from "../core/fixes.ts";
import { markDead } from "./standing.ts";
import type { TrafficCtx } from "./trafficCtx.ts";
import { stepTrafficBody } from "./trafficPhys.ts";
import { gearFor, newTrafficVehicle, rebuildCars } from "./trafficSpawn.ts";
import type { DriveInput, TrafficCar, TrafficVehicle } from "./types.ts";

// driverless cars kept off a slot, and the road distance behind the player a highway one goes at
const MAX_WRECKS = 8, WRECK_BEHIND_M = 300;
// a wreck brakes (as ai/trafficPhys.ts physicsInput's)
const WRECK_INPUT: DriveInput = { steer: 0, throttle: 0, brake: 0.7, handbrake: 0, reverse: 0 };

/** Where a dropped car stands and how it moves. */
export interface DropPose { x: number; y: number; heading: number; vx: number; vy: number }

/**
 * A roster car as a traffic car, in its own paint (what was drawn on the transporter's deck).
 * @param carId the roster id
 * @returns the car
 */
export function roadCar(carId: string): TrafficVehicle {
  const car: TrafficVehicle = makeCar(carId);
  car.traffic = true;
  car.absOn = !!(car.spec.aids && car.spec.aids.abs);
  car.tcsOn = !!(car.spec.aids && car.spec.aids.tcs);
  return car;
}

/**
 * Puts a driverless road car on the ground.
 * @param ctx the traffic
 * @param pose where, which way it faces (rad) and how it moves (m/s)
 * @param carId the roster car (none: a traffic car of the dice's choosing)
 * @returns the car
 */
export function dropWreck(ctx: TrafficCtx, pose: DropPose, carId?: string): TrafficVehicle {
  const car = carId ? roadCar(carId) : newTrafficVehicle(ctx);
  // (a trailer's own: a reset or restart takes it away again - clearLoadCars)
  (car as { fromLoad?: boolean }).fromLoad = true;
  reset(car, pose.x, pose.y, pose.heading);
  car.vx = pose.vx;
  car.vy = pose.vy;
  car.hazard = true;
  // (?parkedsys: driverless - its engine is off)
  if (FIX.parkedsys) markDead(car);
  gearFor(car, Math.hypot(pose.vx, pose.vy));
  const frame = ctx.level?._hw ? roadFrame(ctx.level, pose.x, pose.y, null) : null;
  const slot = frame && Number.isFinite(frame.s)
    ? ctx.list.find((entry) => entry.parked && (entry.dir ?? 1) > 0) : undefined;
  if (slot && frame) {
    Object.assign(slot, {
      car, lane: 0, laneT: 0, laneOff: frame.off, bias: 0, vWant: 0, s: frame.s, off: frame.off,
      vAl: Math.hypot(pose.vx, pose.vy), ind: 0, indT: 0, think: 1, keepLeftT: 0, wreck: true,
      deadT: 0, parked: false, kOff: null, kin: false, phys: true, dir: 1, quick: false,
      racer: null, broke: null, police: null,
    } as Partial<TrafficCar>);
  } else {
    const list = ctx.wrecks || (ctx.wrecks = []);
    list.push(car);
    if (list.length > MAX_WRECKS) list.shift();
  }
  rebuildCars(ctx);
  return car;
}

/**
 * One physics step of the driverless cars that have no slot: braking, the traffic's body step.
 * @param ctx the traffic
 * @param dt the step, s
 * @param playerS the player's road distance on a highway (none elsewhere)
 */
export function stepWrecks(ctx: TrafficCtx, dt: number, playerS?: number): void {
  const list = ctx.wrecks;
  if (!list || !list.length) return;
  for (const car of list) stepTrafficBody(car, WRECK_INPUT, dt);
  if (playerS === undefined || !ctx.level) return;
  const behind = list.filter((car) => {
    const frame = roadFrame(ctx.level!, car.x, car.y, null);
    return !!frame && frame.s < playerS - WRECK_BEHIND_M;
  });
  if (!behind.length) return;
  ctx.wrecks = list.filter((car) => !behind.includes(car));
  rebuildCars(ctx);
}

/**
 * The cars a trailer let off its deck go (a RESET or RESTART puts the transporter's cars back on
 * it): the ones with no slot, and the slots the highway gave them.
 * @param ctx the traffic
 * @returns how many went
 */
export function clearLoadCars(ctx: TrafficCtx): number {
  const isLoad = (car: unknown) => !!(car as { fromLoad?: boolean }).fromLoad;
  const before = (ctx.wrecks || []).length;
  if (ctx.wrecks) ctx.wrecks = ctx.wrecks.filter((car) => !isLoad(car));
  let count = before - (ctx.wrecks || []).length;
  for (const slot of ctx.list) {
    if (!slot.parked && isLoad(slot.car)) { slot.parked = true; count++; }
  }
  if (count) rebuildCars(ctx);
  return count;
}
