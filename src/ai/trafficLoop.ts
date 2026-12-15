// ai/trafficLoop.ts - LEARNER TRAFFIC ON LOOPS (?tctraffic; docs/specs/tctraffic.md): the second
// PATH TYPE of the traffic (traffic.ts dispatches the highway's slots to trafficStep.ts and these
// cars here). Level data names the loops (Level.learners); a loop car is a real traffic body
// (roadCar, the same contact, damage and drawing, in ctx.cars) driven by the traffic's pursuit law
// (trafficPhys.ts) along its loop at learner pace, held behind a car in its way (the racers' own
// blockerOf), held at a roundabout's stop line while anyone is on the circle coming round to its
// entry, and - on the ring loop - parked by the racers' parking machine (driverPark.ts parkStep)
// through a ParkHost. POSSESSION: a car standing in a bay is woken (standing.ts wakeCar, request)
// now and then and made a loop car that backs out of its own bay and drives on.
import { FIX } from '../core/fixes.ts';
import { reset } from '../vehicle.ts';
import type { Level } from '../world/types.ts';
import { aheadCap, parkMarked, parkStateOf } from './driverPark.ts';
import { makeParkHost } from './parkHost.ts';
import type { ParkHost } from './parkHost.ts';
import { pickBayFor } from './parkPick.ts';
import type { BayCar } from './parkPick.ts';
import { planCarOf } from './parkPlan.ts';
import { buildLoopPath } from './trafficLoopPath.ts';
import type { Gate, LoopPath } from './trafficLoopPath.ts';
import { PAINTS } from './trafficCtx.ts';
import type { TrafficCtx } from './trafficCtx.ts';
import { roadCar } from './trafficDrop.ts';
import { pursuitInput, stepTrafficBody } from './trafficPhys.ts';
import { rebuildCars } from './trafficSpawn.ts';
import { standingOwner, wakeCar } from './standing.ts';
import type { AiCar, TrafficVehicle } from './types.ts';

// m/s2 a car brakes at to a stop line; the smallest it creeps to the line at
const STOP_MS2 = 2;
// m ahead along the loop a car looks for the point it steers at: the least, the most, per m/s
const LOOK_MIN_M = 5, LOOK_MAX_M = 14, LOOK_PER_MPS = 0.7;
// the window of points a car's place is looked for in, behind and ahead
const FIND_BACK = 8, FIND_AHEAD = 30;
// m upstream round a roundabout's circle that a car coming round matters; s it must be clear for;
// m either side of the circle's middle line a car counts as on it; m/s a car on it is "moving"
const UP_ARC_M = 40, GAP_S = 3.5, ON_CIRCLE_M = 6, MOVING_MPS = 0.5, STANDING_ARC_M = 14;
// m before its stop line a car starts to look at the roundabout
const GATE_LOOK_M = 45;
// s a car may be still, driving the loop and not held, before it is put back on it; and when it
// is held behind a car (the player standing in the road: it waits, a jam is the road's)
const STUCK_S = 25, STUCK_BEHIND_S = 120;
// s between asking a bay car to leave (the least and the most); the most cars it may have driving
const POSSESS_S: [number, number] = [40, 90], POSSESS_MAX = 3;
// m: bay cars further than this from the player may be asked to leave (it never wakes under you)
const POSSESS_AWAY_M = 20;
// m the cars start apart from the player's spawn
const SPAWN_CLEAR_M = 45;

/** One learner car. */
export interface LoopCar {
  car: TrafficVehicle;
  path: LoopPath;
  // its place on the path (a point's index)
  at: number;
  // m/s it cruises at
  vWant: number;
  // its parking (the ring loop's cars)
  host: ParkHost | null;
  // s still while it should be moving; s held at a stop line
  stillS: number;
  holdS: number;
  holding: boolean;
  // held by a car in its way this step (the tools read it)
  blocked: boolean;
  // taken from a bay (a possessed car)
  possessed: boolean;
}

/** What the tools read of the learner traffic. */
export interface LoopStats {
  holds: number;
  holdSeconds: number;
  stuckPutBacks: number;
  possessions: number;
  gateChecks: number;
}

/** The learner traffic's state. */
export interface LoopWorld {
  cars: LoopCar[];
  paths: LoopPath[];
  level: Level;
  clock: number;
  possessAt: number;
  stats: LoopStats;
  // the cars looked at this step (kept)
  scratch: TrafficVehicle[];
}

/**
 * The index of the path's point nearest a place, looked for in a window round the last one.
 * @param path the path
 * @param x world x
 * @param y world y
 * @param from the last index
 * @returns the index
 */
function placeOn(path: LoopPath, x: number, y: number, from: number): number {
  let best = from, bestDist = Infinity;
  for (let back = -FIND_BACK; back <= FIND_AHEAD; back++) {
    const i = (from + back + path.n) % path.n;
    const dist = (path.pts[i].x - x) ** 2 + (path.pts[i].y - y) ** 2;
    if (dist < bestDist) { bestDist = dist; best = i; }
  }
  return best;
}

/**
 * The nearest point of a path to a place, anywhere on it.
 * @param path the path
 * @param x world x
 * @param y world y
 * @returns the index
 */
function nearestOn(path: LoopPath, x: number, y: number): number {
  let best = 0, bestDist = Infinity;
  for (let i = 0; i < path.n; i++) {
    const dist = (path.pts[i].x - x) ** 2 + (path.pts[i].y - y) ** 2;
    if (dist < bestDist) { bestDist = dist; best = i; }
  }
  return best;
}

/**
 * Whether anyone is on a roundabout's circle coming round to a gate's entry (moving the way the
 * circle runs and near enough in time, or standing on it close upstream).
 * @param gate the gate
 * @param path the car's path
 * @param self the car asking
 * @param cars everyone
 * @returns true when the entry is not clear
 */
export function isEntryBusy(gate: Gate, path: LoopPath, self: TrafficVehicle,
  cars: TrafficVehicle[]): boolean {
  const entry = path.pts[gate.entryIdx];
  const entryAngle = Math.atan2(entry.y - gate.centreY, entry.x - gate.centreX);
  for (const other of cars) {
    if (other === self) continue;
    const dx = other.x - gate.centreX, dy = other.y - gate.centreY;
    if (Math.abs(Math.hypot(dx, dy) - gate.radiusM) > ON_CIRCLE_M) continue;
    const angle = Math.atan2(dy, dx), full = 2 * Math.PI;
    const arcUp = ((((entryAngle - angle) * gate.sense) % full) + full) % full * gate.radiusM;
    if (arcUp > UP_ARC_M) continue;
    const along = gate.sense * (-other.vx * Math.sin(angle) + other.vy * Math.cos(angle));
    if (along < -MOVING_MPS) continue;
    if (arcUp <= Math.max(STANDING_ARC_M, along * GAP_S)) return true;
  }
  return false;
}

/**
 * The speed a stop line allows: the next gate ahead, when its entry is busy.
 * @param loopCar the car
 * @param cars everyone
 * @param stats the tally
 * @returns m/s (Infinity: free)
 */
function gateCap(loopCar: LoopCar, cars: TrafficVehicle[], stats: LoopStats): number {
  const path = loopCar.path;
  for (const gate of path.gates) {
    const ahead = (gate.stopIdx - loopCar.at + path.n) % path.n;
    if (ahead > path.n / 2) continue;
    const toLine = ahead * path.sp;
    if (toLine > GATE_LOOK_M) continue;
    stats.gateChecks++;
    if (!isEntryBusy(gate, path, loopCar.car, cars)) continue;
    return Math.sqrt(2 * STOP_MS2 * Math.max(0, toLine - 1));
  }
  return Infinity;
}

/**
 * One car's drive along its loop for a step.
 * @param loopCar the car
 * @param cap the speed the parking's braking or its neighbours let it go at, m/s
 * @param dt the step, s
 */
function driveLoop(loopCar: LoopCar, cap: number, dt: number): void {
  const car = loopCar.car, path = loopCar.path;
  const speed = Math.hypot(car.vx, car.vy);
  const along = car.vx * Math.cos(car.heading) + car.vy * Math.sin(car.heading);
  const look = Math.max(LOOK_MIN_M, Math.min(LOOK_MAX_M, LOOK_MIN_M + LOOK_PER_MPS * speed));
  const aim = path.pts[(loopCar.at + Math.round(look / path.sp)) % path.n];
  const target = Math.max(0, Math.min(loopCar.vWant, path.vBend[loopCar.at], cap));
  const input = pursuitInput(car, aim, speed, target, along, target < 0.2 ? 1 : 0);
  car.brakeLight = input.brake > 0.05 ? 1 : 0;
  stepTrafficBody(car, input, dt);
}

/**
 * The cap the cars about a car give it (the racers' own read of the car in its way).
 * @param loopCar the car
 * @param cars everyone
 * @returns m/s
 */
const neighbourCap = (loopCar: LoopCar, cars: TrafficVehicle[]): number =>
  aheadCap(loopCar.car as unknown as AiCar, cars as unknown as AiCar[]);

/**
 * Puts a stuck car back on its loop, where it is nearest, nose along it, still.
 * @param world the learner traffic
 * @param loopCar the car
 */
function putBack(world: LoopWorld, loopCar: LoopCar): void {
  const place = nearestOn(loopCar.path, loopCar.car.x, loopCar.car.y);
  const point = loopCar.path.pts[place];
  reset(loopCar.car, point.x, point.y, point.h);
  loopCar.at = place;
  loopCar.stillS = 0;
  world.stats.stuckPutBacks++;
  if (loopCar.host) {
    loopCar.host.state.giveUp = false;
    loopCar.host.state.path = loopCar.host.main;
    loopCar.host.state.i = place;
    const park = parkStateOf(loopCar.host);
    (loopCar.car as unknown as BayCar)._parkBay = null;
    park.phase = 'ring';
    park.pick = null;
    park.course = null;
    park.nextAt = world.clock + park.rnd() * 60;
  }
}

/**
 * Whether a car is driving the loop (not parked, not held at a line).
 * @param loopCar the car
 * @returns true when it should be moving
 */
function isMeantMoving(loopCar: LoopCar): boolean {
  if (loopCar.holding) return false;
  const park = loopCar.host ? parkStateOf(loopCar.host) : null;
  return !park || park.phase === 'ring' || park.phase === 'brake';
}

/**
 * Notes whether a car is held at a stop line this step, and the tally.
 * @param world the learner traffic
 * @param loopCar the car
 * @param isHeld whether it is
 * @param dt the step, s
 */
function noteHold(world: LoopWorld, loopCar: LoopCar, isHeld: boolean, dt: number): void {
  if (isHeld && !loopCar.holding) world.stats.holds++;
  loopCar.holding = isHeld;
  loopCar.holdS = isHeld ? loopCar.holdS + dt : 0;
  if (isHeld) world.stats.holdSeconds += dt;
}

/**
 * One loop car's step.
 * @param world the learner traffic
 * @param loopCar the car
 * @param cars everyone (the loop cars, the parked cars near someone, you)
 * @param dt the step, s
 */
function stepOne(world: LoopWorld, loopCar: LoopCar, cars: TrafficVehicle[], dt: number): void {
  const car = loopCar.car;
  // (a car the parking machine drove has lost its place: found again on the whole loop)
  loopCar.at = loopCar.at < 0 ? nearestOn(loopCar.path, car.x, car.y)
    : placeOn(loopCar.path, car.x, car.y, loopCar.at);
  let cap = neighbourCap(loopCar, cars);
  loopCar.blocked = cap < 0.5;
  if (loopCar.host) {
    loopCar.host.state.t = world.clock;
    if (loopCar.host.state.path === loopCar.host.main) loopCar.host.state.i = loopCar.at;
    const others = cars as unknown as AiCar[];
    const out = parkMarked(loopCar.host, car as unknown as AiCar, { cars: others }, dt);
    if (out.drive) {
      car.brakeLight = out.drive.brake > 0.05 ? 1 : 0;
      stepTrafficBody(car, out.drive, dt);
      loopCar.stillS = 0;
      loopCar.holding = false;
      loopCar.at = -1;
      return;
    }
    cap = Math.min(cap, out.cap);
  }
  const line = gateCap(loopCar, cars, world.stats);
  noteHold(world, loopCar, line < cap && line < 1.5 && Math.hypot(car.vx, car.vy) < 1.5, dt);
  driveLoop(loopCar, Math.min(cap, line), dt);
  const still = Math.hypot(car.vx, car.vy) < 0.3;
  loopCar.stillS = still && isMeantMoving(loopCar) ? loopCar.stillS + dt : 0;
  const gaveUp = !!loopCar.host?.state.giveUp;
  const patience = loopCar.blocked ? STUCK_BEHIND_S : STUCK_S;
  if (loopCar.stillS > patience || gaveUp) putBack(world, loopCar);
}

/**
 * Makes one learner car on a loop.
 * @param ctx the traffic
 * @param world the learner traffic
 * @param path the loop
 * @param place the point it starts at
 * @param ring the ring loop (the parking's), or null
 * @returns the car
 */
function spawnCar(ctx: TrafficCtx, world: LoopWorld, path: LoopPath, place: number,
  ring: LoopPath | null): LoopCar {
  const data = world.level.learners!;
  const carId = data.carIds[Math.floor(ctx.rnd() * data.carIds.length) % data.carIds.length];
  const car = roadCar(carId), point = path.pts[place];
  const paint = PAINTS[Math.floor(ctx.rnd() * PAINTS.length) % PAINTS.length];
  const plates = ctx.rnd() < data.plateShare;
  const looks = (car.spec.looks ?? '') + (plates ? ',learner,' : '');
  car.spec = { ...car.spec, paint: paint[0], looks };
  reset(car, point.x, point.y, point.h);
  const pace = data.paceMps;
  const host = ring ? makeParkHost(world.level, ring, 1 + Math.floor(ctx.rnd() * 1e6)) : null;
  if (host) host.state.i = place;
  return { car, path, at: place, vWant: pace[0] + ctx.rnd() * (pace[1] - pace[0]), host, stillS: 0,
    holdS: 0, holding: false, blocked: false, possessed: false };
}

/**
 * Starts the learner traffic of a level (none without Level.learners): its loops and its cars
 * spread round them, clear of where you start.
 * @param ctx the traffic
 * @param level the level
 */
export function startLoops(ctx: TrafficCtx, level: Level): void {
  ctx.loops = undefined;
  const data = level.learners;
  if (!FIX.tctraffic || !data) return;
  const paths = data.loops.map((loop) => buildLoopPath(level, loop, data.paceMps[1]));
  const world: LoopWorld = { cars: [], paths, level, clock: 0, scratch: [],
    possessAt: POSSESS_S[0] + ctx.rnd() * (POSSESS_S[1] - POSSESS_S[0]),
    stats: { holds: 0, holdSeconds: 0, stuckPutBacks: 0, possessions: 0, gateChecks: 0 } };
  const ring = paths.find((path) => path.parks) ?? null;
  data.loops.forEach((loop, index) => {
    const path = paths[index];
    for (let round = 0; round < loop.cars; round++) {
      const place = Math.floor(((round + 0.5) / loop.cars) * path.n + ctx.rnd() * 10) % path.n;
      const point = path.pts[place];
      if (Math.hypot(point.x - level.spawn.x, point.y - level.spawn.y) < SPAWN_CLEAR_M) continue;
      world.cars.push(spawnCar(ctx, world, path, place, path.parks ? ring : null));
    }
  });
  ctx.loops = world;
  rebuildCars(ctx);
}

/**
 * Asks a bay car to leave now and then: woken, taken out of the parked list and made a loop car
 * that backs out of its own bay (the parking machine starts at its stand) and drives on.
 * @param ctx the traffic
 * @param world the learner traffic
 * @param player where you are
 * @param player.x world x
 * @param player.y world y
 */
function possessOne(ctx: TrafficCtx, world: LoopWorld, player: { x: number; y: number }): void {
  const ring = world.paths.find((path) => path.parks);
  if (!FIX.parkedsys || !ring || !ctx.parked) return;
  if (world.cars.filter((loopCar) => loopCar.possessed).length >= POSSESS_MAX) return;
  const pool = ctx.parked.filter((entry) => entry.bay.kind === 'forward'
    && standingOwner(entry.car) === 'bay'
    && Math.hypot(entry.car.x - player.x, entry.car.y - player.y) > POSSESS_AWAY_M);
  if (!pool.length) return;
  const entry = pool[Math.floor(ctx.rnd() * pool.length)];
  const host = makeParkHost(world.level, ring, 1 + Math.floor(ctx.rnd() * 1e6));
  const place = nearestOn(ring, entry.car.x, entry.car.y);
  host.state.i = place;
  host.state.t = world.clock;
  const pick = pickBayFor(world.level, { pts: ring.pts, spacingM: ring.sp, at: place },
    planCarOf(entry.car.spec as never), entry.bay);
  if (!pick || !wakeCar(entry.car, { request: true })) return;
  const park = parkStateOf(host);
  park.pick = pick;
  park.phase = 'stand';
  park.until = world.clock;
  park.startedAt = world.clock;
  (entry.car as unknown as BayCar)._parkBay = entry.bay;
  ctx.parked.splice(ctx.parked.indexOf(entry), 1);
  const pace = world.level.learners!.paceMps;
  world.cars.push({ car: entry.car, path: ring, at: place, vWant: pace[0]
    + ctx.rnd() * (pace[1] - pace[0]), host, stillS: 0, holdS: 0, holding: false,
  blocked: false, possessed: true });
  world.stats.possessions++;
  rebuildCars(ctx);
}

/**
 * One step of the learner traffic.
 * @param ctx the traffic
 * @param dt the step, s
 * @param player the player's car
 */
export function stepLoops(ctx: TrafficCtx, dt: number, player: TrafficVehicle): void {
  const world = ctx.loops;
  if (!world) return;
  world.clock += dt;
  const cars = world.scratch;
  cars.length = 0;
  cars.push(player, ...ctx.cars);
  for (const loopCar of world.cars) stepOne(world, loopCar, cars, dt);
  if (world.clock >= world.possessAt) {
    world.possessAt = world.clock + POSSESS_S[0] + ctx.rnd() * (POSSESS_S[1] - POSSESS_S[0]);
    possessOne(ctx, world, player);
  }
}
