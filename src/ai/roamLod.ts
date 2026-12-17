// ai/roamLod.ts - THE ROAMING CARS' LEVEL OF DETAIL (?tcperf, docs/specs/tctraffic.md): the
// highway's own rule (ai/trafficStep.ts assignPhys, ai/trafficPhys.ts carryKinematic) for the
// roaming traffic. A car that nothing can touch - out of view, far from you, alone on a road leg -
// is CARRIED along its route at its planned speed (x, y, heading, vx, vy, yaw rate and wheel set
// every step) instead of being driven by the tyres, the ground and the damage: those are two
// thirds of a roaming car's cost, and about 26 of the 28 cars at the busy site are far at any
// moment. It goes back to the physics (the highway's wake: seated on the ground again, the gear
// for its speed, the yaw rate and wheel the road needs) where the road runs straight, or at once
// when it must (you come into view, a car near, a stop line ahead). The far cars' other work is
// thinned the same way: they look at the cars within NEAR_CAR_M only, and decide every
// DECIDE_EVERY-th step. Off (?tcperf off) none of this runs.
import { gearFor } from './trafficSpawn.ts';
import { parkStateOf } from './driverPark.ts';
import { rolling } from '../roll.ts';
import { tooInjured } from '../damage.ts';
import type { RoamCar, RoamWorld } from './roamCar.ts';
import type { RoutePath } from './roadRoute.ts';
import type { TrafficCtx } from './trafficCtx.ts';
import type { TrafficVehicle } from './types.ts';

// m: a car rides only further than this from you and out of view: the 844x390 view's
// half-diagonal is 20 m at rest (measured, tools/scratch/eo-frames.mjs) and the screen test adds
// 14 m, so 34 m, and the view zooms out with speed (the test is the renderer's own); one already
// riding goes on while it is further than STAY_M; nearer than FORCE_M it is driven at once
const FAR_M = 60, STAY_M = 50, FORCE_M = 30;
// m: another car (roaming, or parked and live) this near stops a car riding; this near, at once
// (hazardOf)
const PAIR_M = 45, PAIR_FORCE_M = 30, PAIR_NEAR_M = 20;
// m/s: another car this much faster toward than away is coming closer
const CLOSING_MPS = 0.5;
// m/s: a car slower than this is standing; m: a standing car is no hazard to a carried one unless
// it is within this of the next ROAD_AHEAD_M of its route (a car parked in a bay by the road is
// not)
const STANDING_MPS = 0.3, ON_PATH_M = 5, ROAD_AHEAD_M = 45;
// m: a car within this of a stop line (the gate's cap brakes a carried car to it from further), or
// within GATE_PAST_M past the junction's entry, is driven
const GATE_LINE_M = 12, GATE_PAST_M = 10;
// m of route left: a bay leg's end (the drive in starts there) and a road leg's
const PARK_END_M = 70, PARK_END_FORCE_M = 55, LEG_END_M = 30, LEG_END_FORCE_M = 15;
// m: the cars a roaming car looks at for the car in its way (the blocker is within 8 m, revRoom.ts)
const NEAR_CAR_M = 45;
// the far cars decide on every this-many'th step
const DECIDE_EVERY = 4;
// steps a car handed back to the physics stays so (no flapping at the border)
const COOLDOWN_STEPS = 120;
// m/s2 a carried car speeds up and slows down at (the pedal's own is about 5; at 5 six PC runs
// left more cars stuck than at 3); m/s a car must be doing to be carried; m/s the carried car's
// sideways drift onto its route's line may be at the most; m the route must be within this of
// the car to carry it
const ACCEL_MS2 = 2, DECEL_MS2 = 3, MIN_RIDE_MPS = 1, LATERAL_MPS = 1, ON_ROUTE_M = 3;
// the points either side of the car the route is looked for in; the points its bend is read to
const WINDOW_BACK = 2, WINDOW_AHEAD = 3, BEND_PTS = 3;
// s: bay plans (a car looking for a bay, a parked car woken) start this far apart, so no two are in
// one frame (a plan is a search: 5 to 120 ms on the laptop at its worst)
const PLAN_SPREAD_S = 1 / 30;
// damage over this on any part: a real car (damage.ts)
const HURT = 0.02;

/** One roaming car's level of detail. */
interface LodCar {
  // carried now
  riding: boolean;
  // the step it may be carried again from; its place in the round of decisions
  freeAt: number;
  slot: number;
  // far from you and out of view this step
  far: boolean;
  // what the last look at the neighbours and the gates found: 0 free, 1 wake where straight,
  // 2 wake now
  scan: number;
  // the cap the cars in the way let it go at, kept between decisions
  cap: number;
}

/** What the traffic's level of detail keeps and the tools read. */
export interface LodWorld {
  ctx: TrafficCtx;
  visible: (x: number, y: number) => boolean;
  player: { x: number; y: number };
  step: number;
  next: number;
  // the clock the next bay plan may start at
  planFrom: number;
  // the cars near one car (kept)
  near: TrafficVehicle[];
  // the tally: steps carried, steps driven far, carried, handed back, handed back at once
  ridden: number; driven: number; rides: number; handOvers: number; forcedOvers: number;
  // a tool may set it: each hand-over is noted in it (the car, the clock)
  watch: { roamCar: RoamCar; clock: number; isForced: boolean }[] | null;
}

const WORLDS = new WeakMap<RoamWorld, LodWorld>();
const CARS = new WeakMap<RoamCar, LodCar>();

/**
 * The level of detail of a roaming traffic (made on first use).
 * @param world the roaming traffic
 * @param ctx the traffic
 * @returns it
 */
export function lodWorldOf(world: RoamWorld, ctx: TrafficCtx): LodWorld {
  let lod = WORLDS.get(world);
  if (!lod) {
    lod = { ctx, visible: () => true, player: { x: 0, y: 0 }, step: 0, next: 0, planFrom: 0,
      near: [], ridden: 0, driven: 0, rides: 0, handOvers: 0, forcedOvers: 0, watch: null };
    WORLDS.set(world, lod);
  }
  return lod;
}

/**
 * The state of a roaming traffic's level of detail, or undefined before its first step.
 * @param world the roaming traffic
 * @returns it
 */
export const lodStatsOf = (world: RoamWorld): LodWorld | undefined => WORLDS.get(world);

/**
 * Whether a bay plan may start now (one in a frame at the most).
 * @param world the roaming traffic
 * @returns true when it may
 */
export const mayPlan = (world: RoamWorld): boolean => world.clock >= WORLDS.get(world)!.planFrom;

/**
 * Notes that a bay plan started.
 * @param world the roaming traffic
 */
export function notePlan(world: RoamWorld): void {
  WORLDS.get(world)!.planFrom = world.clock + PLAN_SPREAD_S;
}

/**
 * One step begins: where you are and what the screen shows.
 * @param world the roaming traffic
 * @param ctx the traffic
 * @param player your car
 * @param visible the renderer's screen test (with its margin)
 */
export function beginLod(world: RoamWorld, ctx: TrafficCtx, player: { x: number; y: number },
  visible: ((x: number, y: number) => boolean) | undefined): void {
  const lod = lodWorldOf(world, ctx);
  lod.step++;
  lod.visible = visible ?? lod.visible;
  lod.player = player;
}

/**
 * A car's state (made on first use).
 * @param lod the level of detail
 * @param roamCar the car
 * @returns it
 */
function carOf(lod: LodWorld, roamCar: RoamCar): LodCar {
  let own = CARS.get(roamCar);
  if (!own) {
    own = { riding: false, freeAt: 0, slot: lod.next++ % DECIDE_EVERY, far: false, scan: 0,
      cap: Infinity };
    CARS.set(roamCar, own);
  }
  return own;
}

/**
 * Whether the car is carried now (the tools read it).
 * @param roamCar the car
 * @returns true when carried
 */
export const isRiding = (roamCar: RoamCar): boolean => !!CARS.get(roamCar)?.riding;

/**
 * Notes whether the car is far from you and out of view this step.
 * @param world the roaming traffic
 * @param roamCar the car
 * @returns true when far
 */
export function noteFar(world: RoamWorld, roamCar: RoamCar): boolean {
  const lod = WORLDS.get(world)!, own = carOf(lod, roamCar), car = roamCar.car;
  const dx = car.x - lod.player.x, dy = car.y - lod.player.y;
  own.far = dx * dx + dy * dy > FAR_M * FAR_M && !lod.visible(car.x, car.y);
  if (own.far) lod.driven++;
  return own.far;
}

/**
 * Whether the car's heavier decisions are due this step: a near car's every step, a far car's
 * every DECIDE_EVERY-th (its own place in the round).
 * @param world the roaming traffic
 * @param roamCar the car
 * @returns true when due
 */
export function isDue(world: RoamWorld, roamCar: RoamCar): boolean {
  const lod = WORLDS.get(world)!, own = carOf(lod, roamCar);
  return !own.far || (lod.step + own.slot) % DECIDE_EVERY === 0;
}

/**
 * The cars within NEAR_CAR_M of a car, in the order they were given (the one in its way is among
 * them: it is within 8 m).
 * @param world the roaming traffic
 * @param roamCar the car
 * @param cars everyone
 * @returns the cars (a list kept)
 */
export function carsNear(world: RoamWorld, roamCar: RoamCar, cars: TrafficVehicle[]):
  TrafficVehicle[] {
  const out = WORLDS.get(world)!.near, car = roamCar.car;
  out.length = 0;
  for (const other of cars) {
    const dx = other.x - car.x, dy = other.y - car.y;
    if (dx * dx + dy * dy < NEAR_CAR_M * NEAR_CAR_M) out.push(other);
  }
  return out;
}

/**
 * The cap kept from the last decision of a far car that is not due, or null when it decides now.
 * @param world the roaming traffic
 * @param roamCar the car
 * @returns m/s, or null
 */
export function keptCap(world: RoamWorld, roamCar: RoamCar): number | null {
  return isDue(world, roamCar) ? null : CARS.get(roamCar)!.cap;
}

/**
 * Keeps a decision's cap.
 * @param world the roaming traffic
 * @param roamCar the car
 * @param cap m/s
 * @returns the cap
 */
export function keepCap(world: RoamWorld, roamCar: RoamCar, cap: number): number {
  CARS.get(roamCar)!.cap = cap;
  return cap;
}

/** The wrapped angle. */
const wrap = (angle: number): number => Math.atan2(Math.sin(angle), Math.cos(angle));

/** Where a car is on its route. */
const PLACE = { index: 0, along: 0, side: 0, x: 0, y: 0 };

/**
 * The car's place on its route near its last point: the segment, the share along it and the m
 * to its left (a negative number to its right).
 * @param route the route
 * @param car the car
 * @param last the last point
 * @returns true when the car is within ON_ROUTE_M of the route there (PLACE is set)
 */
function placeNear(route: RoutePath, car: TrafficVehicle, last: number): boolean {
  let best = Infinity;
  const first = Math.max(0, last - WINDOW_BACK), end = Math.min(route.n - 2, last + WINDOW_AHEAD);
  for (let i = first; i <= end; i++) {
    const from = route.pts[i], onward = route.pts[i + 1];
    const dx = onward.x - from.x, dy = onward.y - from.y, len2 = dx * dx + dy * dy;
    const along = len2 > 1e-9
      ? Math.max(0, Math.min(1, ((car.x - from.x) * dx + (car.y - from.y) * dy) / len2)) : 0;
    const offX = car.x - (from.x + dx * along), offY = car.y - (from.y + dy * along);
    const dist = offX * offX + offY * offY;
    if (dist < best) {
      best = dist;
      PLACE.index = i;
      PLACE.along = along;
      PLACE.side = (dx * (car.y - from.y) - dy * (car.x - from.x))
        / Math.max(1e-9, Math.sqrt(len2));
    }
  }
  return best < ON_ROUTE_M * ON_ROUTE_M;
}

/**
 * Whether a car is on the next ROAD_AHEAD_M of a car's route (within ON_PATH_M of a point).
 * @param roamCar the car
 * @param other the other car
 * @returns true when it is
 */
function isOnPath(roamCar: RoamCar, other: TrafficVehicle): boolean {
  const route = roamCar.route!, last = Math.min(route.n - 1, roamCar.at + ROAD_AHEAD_M / route.sp);
  for (let i = roamCar.at; i <= last; i += 2) {
    const dx = route.pts[i].x - other.x, dy = route.pts[i].y - other.y;
    if (dx * dx + dy * dy < ON_PATH_M * ON_PATH_M) return true;
  }
  return false;
}

/**
 * How much another car near is a hazard to a carried one: 0 none, 1 to be handed back where the
 * road runs straight, 2 at once. A car coming closer is one from PAIR_M and at once from
 * PAIR_FORCE_M (it may stop or turn across); one going the same way, or away, only when it is
 * within PAIR_NEAR_M.
 * @param car the car
 * @param other the other car (within PAIR_M)
 * @param dist2 the m2 between them
 * @returns 0, 1 or 2
 */
function hazardOf(car: TrafficVehicle, other: TrafficVehicle, dist2: number): number {
  const dx = other.x - car.x, dy = other.y - car.y;
  const closing = -(dx * (other.vx - car.vx) + dy * (other.vy - car.vy)) / Math.sqrt(dist2 + 1e-9);
  if (closing > CLOSING_MPS) return dist2 < PAIR_FORCE_M * PAIR_FORCE_M ? 2 : 1;
  if (dist2 < PAIR_NEAR_M * PAIR_NEAR_M / 4) return 2;
  return dist2 < PAIR_NEAR_M * PAIR_NEAR_M ? 1 : 0;
}

/**
 * What the neighbours and the stop lines say of a car: 0 it may ride, 1 it should go back to the
 * physics where the road runs straight, 2 at once.
 * @param roamCar the car
 * @param cars everyone (roaming cars, the parked cars near someone, you)
 * @returns 0, 1 or 2
 */
function scanOf(roamCar: RoamCar, cars: TrafficVehicle[]): number {
  const car = roamCar.car, route = roamCar.route!, gap = route.sp;
  let level = 0;
  for (const other of cars) {
    if (other === car) continue;
    const dx = other.x - car.x, dy = other.y - car.y, dist2 = dx * dx + dy * dy;
    if (dist2 >= PAIR_M * PAIR_M) continue;
    if (other.vx * other.vx + other.vy * other.vy < STANDING_MPS * STANDING_MPS
      && !isOnPath(roamCar, other)) continue;
    const hazard = hazardOf(car, other, dist2);
    if (hazard === 2) return 2;
    level = Math.max(level, hazard);
  }
  for (const gate of route.gates) {
    const toLine = (gate.stopIdx - roamCar.at) * gap;
    const passed = Math.max(gate.entryIdx, gate.stopIdx) + GATE_PAST_M / gap;
    if (roamCar.at > passed || toLine > GATE_LINE_M) continue;
    return 2;
  }
  const left = (route.n - 1 - roamCar.at) * gap;
  if (roamCar.isParkLeg) {
    if (left < PARK_END_FORCE_M) return 2;
    if (left < PARK_END_M) level = 1;
  } else {
    if (left < LEG_END_FORCE_M) return 2;
    if (left < LEG_END_M) level = 1;
  }
  return level;
}

/**
 * Whether the car is one that nothing can touch and nothing waits for: on a road leg, meant to be
 * moving, not held or yielding, not damaged or tumbling.
 * @param world the roaming traffic
 * @param roamCar the car
 * @returns true when it is
 */
function isFree(world: RoamWorld, roamCar: RoamCar): boolean {
  const car = roamCar.car, phase = parkStateOf(roamCar.host).phase;
  if (!roamCar.route || (phase !== 'ring' && phase !== 'brake')) return false;
  if (roamCar.holding || roamCar.blocked || roamCar.yieldUntil > world.clock) return false;
  if (rolling(car) || tooInjured(car)) return false;
  return !(car.dmg && car.dmg.some((part) => part > HURT));
}

/**
 * The car goes back to the physics (the highway's wake, trafficPhys.ts drivePhysics): seated on the
 * ground where it is, the gear for its speed; the yaw rate and the wheel were kept at what the
 * road needs by every carried step.
 * @param lod the level of detail
 * @param own the car's state
 * @param roamCar the car
 * @param isForced whether it was woken at once
 * @param clock the traffic's clock, s
 */
function handBack(lod: LodWorld, own: LodCar, roamCar: RoamCar, isForced: boolean,
  clock: number): void {
  own.riding = false;
  own.freeAt = lod.step + COOLDOWN_STEPS;
  roamCar.car.groundInit = false;
  gearFor(roamCar.car, Math.hypot(roamCar.car.vx, roamCar.car.vy));
  lod.handOvers++;
  if (isForced) lod.forcedOvers++;
  lod.watch?.push({ roamCar, clock, isForced });
}

/**
 * Carries the car one step along its route: its speed to the target (the bend, the neighbours, the
 * gates), its place on along the points, its sideways drift onto the line at no more than
 * LATERAL_MPS, the nose along the road (into the drift), the yaw rate and wheel the bend needs.
 * @param roamCar the car
 * @param cap the speed the neighbours let it go at, m/s
 * @param dt the step, s
 */
function carry(roamCar: RoamCar, cap: number, dt: number): void {
  const car = roamCar.car, route = roamCar.route!, pts = route.pts, gap = route.sp;
  // (the car's speed along its nose: the highway's slot.vAl)
  let speed = Math.hypot(car.vx, car.vy);
  const target = Math.max(0, Math.min(roamCar.vWant, route.vBend[roamCar.at], cap));
  speed += Math.max(-DECEL_MS2 * dt, Math.min(ACCEL_MS2 * dt, target - speed));
  if (speed < 0) speed = 0;
  const side = PLACE.side;
  const place = Math.min(route.n - 1, PLACE.index + PLACE.along + speed * dt / gap);
  const index = Math.min(route.n - 2, Math.floor(place)), share = place - index;
  const from = pts[index], onward = pts[index + 1];
  const road = from.h + wrap(onward.h - from.h) * share;
  const step = LATERAL_MPS * dt, left = side - Math.max(-step, Math.min(step, side));
  const drift = (left - side) / dt;
  const faced = road + Math.atan2(drift, Math.max(3, speed));
  car.x = from.x + (onward.x - from.x) * share - Math.sin(road) * left;
  car.y = from.y + (onward.y - from.y) * share + Math.cos(road) * left;
  car.heading = faced;
  car.vx = Math.cos(road) * speed - Math.sin(road) * drift;
  car.vy = Math.sin(road) * speed + Math.cos(road) * drift;
  // (the yaw rate and the wheel held at what the BEND needs: the highway's measured bug - woken
  // with both 0 in a bend, a car ran off the edge)
  const ahead = Math.min(route.n - 1, index + BEND_PTS), span = (ahead - index) * gap;
  const curve = span > 0 ? wrap(pts[ahead].h - from.h) / span : 0;
  car.yawRate = speed * curve;
  car.delta = Math.atan(curve * car.spec.L);
  car.brakeLight = speed > target + 0.8 ? 1 : 0;
  roamCar.at = Math.round(place);
}

/**
 * Whether a free car far from you may start to be carried: alone, moving along its nose, on its
 * route.
 * @param lod the level of detail
 * @param own the car's state
 * @param roamCar the car
 * @param cars everyone
 * @returns true when it may
 */
function mayStart(lod: LodWorld, own: LodCar, roamCar: RoamCar, cars: TrafficVehicle[]): boolean {
  const car = roamCar.car;
  if (!own.far) return false;
  if (lod.step < own.freeAt || (lod.step + own.slot) % DECIDE_EVERY !== 0) return false;
  const along = car.vx * Math.cos(car.heading) + car.vy * Math.sin(car.heading);
  if (along < MIN_RIDE_MPS || !placeNear(roamCar.route!, car, roamCar.at)) return false;
  own.scan = scanOf(roamCar, cars);
  return own.scan === 0;
}

/**
 * How badly a carried car needs the physics: 0 not at all, 1 where the road runs straight, 2 now.
 * @param lod the level of detail
 * @param own the car's state
 * @param roamCar the car
 * @param cars everyone
 * @returns 0, 1 or 2
 */
function wantsBack(lod: LodWorld, own: LodCar, roamCar: RoamCar, cars: TrafficVehicle[]): number {
  const car = roamCar.car;
  const dx = car.x - lod.player.x, dy = car.y - lod.player.y, dist2 = dx * dx + dy * dy;
  if ((lod.step + own.slot) % DECIDE_EVERY === 0) own.scan = scanOf(roamCar, cars);
  if (own.scan === 2 || dist2 < FORCE_M * FORCE_M) return 2;
  if (dist2 < STAY_M * STAY_M || lod.visible(car.x, car.y)) return Math.max(1, own.scan);
  return own.scan;
}

/**
 * The far car's step: carried, or not - the car goes on to the physics when this returns false.
 * A free car far from you (and out of view) is carried; one carried goes back to the physics where
 * the route is straight enough for its speed (route.vBend at its cruise), or at once when it must.
 * @param world the roaming traffic
 * @param roamCar the car (on its route, its place noted)
 * @param cars everyone
 * @param cap the speed the neighbours and the gates let it go at, m/s
 * @param dt the step, s
 * @returns true when the car was carried this step (nothing else drives it)
 */
export function rideFar(world: RoamWorld, roamCar: RoamCar, cars: TrafficVehicle[], cap: number,
  dt: number): boolean {
  const lod = WORLDS.get(world)!, own = carOf(lod, roamCar);
  if (!own.riding) {
    if (!isFree(world, roamCar) || !mayStart(lod, own, roamCar, cars)) return false;
    own.riding = true;
    lod.rides++;
  } else {
    let level = isFree(world, roamCar) ? wantsBack(lod, own, roamCar, cars) : 2;
    const route = roamCar.route!;
    if (level === 1 && route.vBend[roamCar.at] < roamCar.vWant) level = 0;
    const isLost = level < 2 && !placeNear(route, roamCar.car, roamCar.at);
    if (level >= 2 || isLost || level === 1) {
      handBack(lod, own, roamCar, level >= 2 || isLost, world.clock);
      return false;
    }
  }
  carry(roamCar, cap, dt);
  lod.ridden++;
  return true;
}
