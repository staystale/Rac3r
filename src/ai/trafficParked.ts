// ai/trafficParked.ts - REAL CARS STANDING IN BAYS (Level.bays with a carId: the Test Centre's
// car parks). Each is a real traffic car (the same body, damage, contact and drawing as every car:
// it is one of the traffic's cars while it matters), parked with its handbrake on. While nobody is
// near it is NOT one of them: no step, no contact, no drawing; a mover within WAKE_M puts it among
// them, where it sits asleep (not stepped) until something moves it; then it is stepped as any
// car, handbrake on, on its own tyres, until it has stood still for SLEEP_AFTER_S again.
import { reset } from "../vehicle.ts";
import { applyLivery } from "../cars.ts";
import { parkCar, standingInput } from "./standing.ts";
import type { Bay } from "../world/bays.ts";
import type { Livery } from "../menu/profile.ts";
import type { TrafficCtx, VisFn } from "./trafficCtx.ts";
import { stepTrafficBody } from "./trafficPhys.ts";
import { roadCar } from "./trafficDrop.ts";
import { rebuildCars } from "./trafficSpawn.ts";
import type { TrafficVehicle } from "./types.ts";
import { wearLook } from "../hurtwear.ts";
import type { HurtLook } from "../story/hurtlook.ts";

/** A car parked in a bay. */
export interface ParkedCar {
  car: TrafficVehicle;
  bay: Bay;
  live: boolean;      // among the traffic's cars (drawn and collided)
  asleep: boolean;    // live but not stepped: it has not been touched
  calmT: number;      // s it has stood still since it was last moved
  homeX: number;      // where it was put to sleep, m
  homeY: number;
  isHome?: boolean;   // a car of YOUR home (?homecars): always among the traffic, drawn
  isYard?: boolean;   // a car of your home's yard in a driven level: woken by what comes near
  shown?: boolean;    // a yard car in view (drawn): a body (live) only when a mover could reach it
}

/** A car that moves about: where it is and how fast. */
interface Mover { x: number; y: number; vx?: number; vy?: number }

// m: a mover this near wakes a parked car into the contact pass (a car at 60 m/s covers 12 m in
// CHECK_S, so 40 m is never crossed unseen); s: how often the movers are looked for
const WAKE_M = 40, CHECK_S = 0.2;
// m: a yard car this near the screen's edge is drawn as well; m: the room round a yard car in which
// a mover makes it a body (its speed adds to it)
const YARD_VIEW_M = 8, YARD_BODY_M = 10;
// m/s, rad/s, m: a car this slow and still, for SLEEP_AFTER_S, goes back to sleep; one that moves
// more than MOVED_M from where it slept, or any faster, is awake
const REST_SPEED = 0.05, REST_YAW = 0.03, SLEEP_AFTER_S = 1, MOVED_M = 0.02;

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
  // (engine off, woken only by an AI's request - never by a bump)
  parkCar(car, { request: true }, 'bay');
  (ctx.parked ??= []).push({ car, bay, live: false, asleep: true, calmT: 0, homeX: bay.x,
    homeY: bay.y });
}

/** Whether a parked car has been moved: it travels, turns, or is not where it slept. */
const isMoved = (entry: ParkedCar): boolean => isFartherThan(entry.car.vx, entry.car.vy, REST_SPEED)
  || Math.abs(entry.car.yawRate) > REST_YAW
  || isFartherThan(entry.car.x - entry.homeX, entry.car.y - entry.homeY, MOVED_M);

/** Whether a vector is longer than a length (squares: nothing is boxed per call). */
const isFartherThan = (alongX: number, alongY: number, lengthM: number): boolean =>
  alongX * alongX + alongY * alongY > lengthM * lengthM;

/**
 * One step: the parked cars that were touched are stepped (and put back to sleep once still), and
 * every CHECK_S the cars near a mover join the contact pass and those far from all of them and
 * asleep leave it.
 * @param ctx the traffic
 * @param dt the step, s
 * @param movers the cars that move about (the player, the AI)
 * @param visible the renderer's screen test: a yard car is awake while in view (it is drawn)
 */
export function stepParked(ctx: TrafficCtx, dt: number, movers: Mover[], visible?: VisFn): void {
  const list = ctx.parked;
  if (!list || !list.length) return;
  const looking = (ctx.parkedClock = (ctx.parkedClock ?? 0) + dt) >= CHECK_S;
  if (looking) ctx.parkedClock = 0;
  let changed = false;
  if (looking) gatherMovers(list, movers);
  for (let index = 0; index < list.length; index++) {
    const entry = list[index];
    if (entry.live) stepLive(entry, dt);
    // (the renderer keeps a still car's picture while this is set: render/cars.ts)
    (entry.car as { parkedStill?: boolean }).parkedStill = entry.asleep;
    if (!looking || entry.isHome) continue;
    if (lookAt(entry, visible)) changed = true;
  }
  if (changed) rebuildCars(ctx);
}

/** One look at a parked car: a body or not, drawn or not; true when either changed. */
function lookAt(entry: ParkedCar, visible?: VisFn): boolean {
  let changed = false;
  const near = wakes(entry);
  if (near !== entry.live && (near || entry.asleep)) {
    entry.live = near;
    changed = true;
  }
  // (a yard car in view is drawn at once; it is a body only when something could reach it)
  const isShown = entry.live || (!!entry.isYard && !!visible
    && visible(entry.car.x, entry.car.y, YARD_VIEW_M));
  if (isShown !== !!entry.shown) {
    entry.shown = isShown;
    changed = true;
  }
  return changed;
}

// the movers of the look in hand and how far each reaches (kept, so a look makes no array)
const lookMovers: Mover[] = [], lookReach: number[] = [];
// how many of them are the player and the AI (a bay car is woken by those alone, as it always was)
let lookDrivers = 0;

/**
 * The movers of a look: the player and the AI, and any parked car that is itself moving (shoved by
 * a car, it can reach its neighbours), with how far each reaches before the next look.
 * @param list the parked cars
 * @param movers the cars that move about
 */
function gatherMovers(list: ParkedCar[], movers: Mover[]): void {
  lookMovers.length = 0;
  for (let index = 0; index < movers.length; index++) lookMovers.push(movers[index]);
  lookDrivers = lookMovers.length;
  for (let index = 0; index < list.length; index++) {
    const entry = list[index];
    if (!entry.asleep && entry.live) lookMovers.push(entry.car as Mover);
  }
  for (let index = 0; index < lookMovers.length; index++) {
    const mover = lookMovers[index], vx = mover.vx ?? 0, vy = mover.vy ?? 0;
    lookReach[index] = YARD_BODY_M + Math.sqrt(vx * vx + vy * vy) * 2 * CHECK_S;
  }
}

/**
 * Whether a parked car should be a body now: a mover within WAKE_M of it; a yard car, only when a
 * mover could reach it before the next look (a margin and two look-out intervals of its speed).
 */
function wakes(entry: ParkedCar): boolean {
  const car = entry.car, count = entry.isYard ? lookMovers.length : lookDrivers;
  for (let index = 0; index < count; index++) {
    const alongX = lookMovers[index].x - car.x, alongY = lookMovers[index].y - car.y;
    const reach = entry.isYard ? lookReach[index] : WAKE_M;
    if (alongX * alongX + alongY * alongY < reach * reach) return true;
  }
  return false;
}

/** A live parked car's step: asleep until moved, then driven until it has been still a while. */
function stepLive(entry: ParkedCar, dt: number): void {
  if (entry.asleep) {
    if (!isMoved(entry)) return;
    entry.asleep = false;
    entry.calmT = 0;
  }
  stepTrafficBody(entry.car, standingInput(entry.car), dt);
  if (isMoved(entry)) {
    entry.calmT = 0;
    // (a car that has settled somewhere new sleeps there)
    if (!isFartherThan(entry.car.vx, entry.car.vy, REST_SPEED)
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

/**
 * Stands your home's cars in a level that is driven (the Carstle's track): real parked cars, each
 * asleep and not among the traffic until something comes near or it is in view; hit, one moves,
 * dents and sounds as any parked car does. Nothing is kept: they stand again at the next start.
 * @param ctx the traffic
 * @param stands the cars, each with its bay
 */
export function parkYard(ctx: TrafficCtx, stands: HomeStand[]): void {
  ctx.parked = (ctx.parked ?? []).filter((entry) => !entry.isYard);
  for (const stand of stands) {
    const car = roadCar(stand.bay.carId!);
    car.spec = applyLivery({ ...car.spec }, stand.livery);
    if (stand.hurt) wearLook(car, stand.hurt);
    parkOne(ctx, stand.bay, car);
    ctx.parked[ctx.parked.length - 1].isYard = true;
  }
  rebuildCars(ctx);
}

/**
 * A car standing at home: the bay it stands in, the paint, livery and stickers it wears, and the
 * damage it shows (none: whole).
 */
export interface HomeStand { bay: Bay; livery: Livery | null; hurt?: HurtLook | null }

/**
 * Stands the cars of your home outside it (?homecars): the home's earlier cars leave, each new
 * one is a real car in its own livery, parked and asleep, drawn whether or not anyone is near.
 * @param ctx the traffic
 * @param stands the cars, each with its bay (the bay's carId is the model)
 */
export function parkHome(ctx: TrafficCtx, stands: HomeStand[]): void {
  ctx.parked = (ctx.parked ?? []).filter((entry) => !entry.isHome && !entry.isYard);
  for (const stand of stands) {
    const car = roadCar(stand.bay.carId!);
    car.spec = applyLivery({ ...car.spec }, stand.livery);
    if (stand.hurt) wearLook(car, stand.hurt);
    parkOne(ctx, stand.bay, car);
    const entry = ctx.parked[ctx.parked.length - 1];
    entry.live = true;
    entry.isHome = true;
  }
  rebuildCars(ctx);
}
