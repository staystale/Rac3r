// ai/trafficParked.ts - REAL CARS STANDING IN BAYS (Level.bays with a carId: the Test Centre's
// car parks). Each is a real traffic car (the same body, damage, contact and drawing as every car:
// it is one of the traffic's cars while it matters), parked with its handbrake on. While nobody is
// near it is NOT one of them: no step, no contact, no drawing; a mover within WAKE_M puts it among
// them, where it sits asleep (not stepped) until something moves it; then it is stepped as any
// car, handbrake on, on its own tyres, until it has stood still for SLEEP_AFTER_S again.
import { reset } from "../vehicle.ts";
import { FIX } from "../core/fixes.ts";
import { parkCar, standingInput } from "./standing.ts";
import type { Bay } from "../world/bays.ts";
import type { TrafficCtx } from "./trafficCtx.ts";
import { stepTrafficBody } from "./trafficPhys.ts";
import { roadCar } from "./trafficDrop.ts";
import { rebuildCars } from "./trafficSpawn.ts";
import type { DriveInput, TrafficVehicle } from "./types.ts";

/** A car parked in a bay. */
export interface ParkedCar {
  car: TrafficVehicle;
  bay: Bay;
  live: boolean;      // among the traffic's cars (drawn and collided)
  asleep: boolean;    // live but not stepped: it has not been touched
  calmT: number;      // s it has stood still since it was last moved
  homeX: number;      // where it was put to sleep, m
  homeY: number;
}

// m: a mover this near wakes a parked car into the contact pass (a car at 60 m/s covers 12 m in
// CHECK_S, so 40 m is never crossed unseen); s: how often the movers are looked for
const WAKE_M = 40, CHECK_S = 0.2;
// m/s, rad/s, m: a car this slow and still, for SLEEP_AFTER_S, goes back to sleep; one that moves
// more than MOVED_M from where it slept, or any faster, is awake
const REST_SPEED = 0.05, REST_YAW = 0.03, SLEEP_AFTER_S = 1, MOVED_M = 0.02;
// the handbrake, as a parked car holds it
const PARKED_INPUT: DriveInput = { steer: 0, throttle: 0, brake: 0, handbrake: 1, reverse: 0 };

/**
 * Parks the real cars of a level's bays (one for each bay that names a car).
 * @param ctx the traffic
 * @param bays the level's bays
 */
export function parkBays(ctx: TrafficCtx, bays: Bay[]): void {
  ctx.parked = [];
  for (const bay of bays) {
    if (!bay.carId) continue;
    const car = roadCar(bay.carId);
    if (bay.carPaint) car.spec = { ...car.spec, paint: bay.carPaint };
    parkOne(ctx, bay, car);
  }
  rebuildCars(ctx);
}

/**
 * Parks one real car in a bay: asleep in the parked list.
 * @param ctx the traffic
 * @param bay the bay
 * @param car the car (made, not placed)
 */
export function parkOne(ctx: TrafficCtx, bay: Bay, car: TrafficVehicle): void {
  reset(car, bay.x, bay.y, bay.heading);
  // (?parkedsys: engine off, woken only by an AI's request - never by a bump)
  if (FIX.parkedsys) parkCar(car, { request: true }, 'bay');
  (ctx.parked ??= []).push({ car, bay, live: false, asleep: true, calmT: 0, homeX: bay.x,
    homeY: bay.y });
}

/** Whether a parked car has been moved: it travels, turns, or is not where it slept. */
const isMoved = (entry: ParkedCar): boolean => Math.hypot(entry.car.vx, entry.car.vy) > REST_SPEED
  || Math.abs(entry.car.yawRate) > REST_YAW
  || Math.hypot(entry.car.x - entry.homeX, entry.car.y - entry.homeY) > MOVED_M;

/**
 * One step: the parked cars that were touched are stepped (and put back to sleep once still), and
 * every CHECK_S the cars near a mover join the contact pass and those far from all of them and
 * asleep leave it.
 * @param ctx the traffic
 * @param dt the step, s
 * @param movers the cars that move about (the player, the AI)
 */
export function stepParked(ctx: TrafficCtx, dt: number, movers: { x: number; y: number }[]): void {
  const list = ctx.parked;
  if (!list || !list.length) return;
  const looking = (ctx.parkedClock = (ctx.parkedClock ?? 0) + dt) >= CHECK_S;
  if (looking) ctx.parkedClock = 0;
  let changed = false;
  for (const entry of list) {
    if (entry.live) stepLive(entry, dt);
    if (!looking) continue;
    const near = movers.some((mover) => Math.hypot(mover.x - entry.car.x, mover.y - entry.car.y)
      < WAKE_M);
    if (near !== entry.live && (near || entry.asleep)) {
      entry.live = near;
      changed = true;
    }
  }
  if (changed) rebuildCars(ctx);
}

/** A live parked car's step: asleep until moved, then driven until it has been still a while. */
function stepLive(entry: ParkedCar, dt: number): void {
  if (entry.asleep) {
    if (!isMoved(entry)) return;
    entry.asleep = false;
    entry.calmT = 0;
  }
  stepTrafficBody(entry.car, FIX.parkedsys ? standingInput(entry.car) : PARKED_INPUT, dt);
  if (isMoved(entry)) {
    entry.calmT = 0;
    // (a car that has settled somewhere new sleeps there)
    if (Math.hypot(entry.car.vx, entry.car.vy) <= REST_SPEED
      && Math.abs(entry.car.yawRate) <= REST_YAW) entry.calmT = dt;
  } else entry.calmT += dt;
  if (entry.calmT > SLEEP_AFTER_S) {
    entry.asleep = true;
    entry.calmT = 0;
    entry.car.vx = entry.car.vy = entry.car.yawRate = 0;
    entry.homeX = entry.car.x;
    entry.homeY = entry.car.y;
  }
}
