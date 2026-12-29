// ai/roamCop.ts - A POLICE CAR PASSING A HOME (?homepass, Learners.policeShare): now and then
// a passer has gone out of view, a police car (the game's own, ai/trafficPolice.ts policeVehicle:
// livery, roof number, light bar) comes onto the road out of view, drives round faster than the
// street's pace and is taken away once it has gone out of view again. It only drives by: no chase,
// no stop, no wanted level (it is a roaming learner car with a police body, so it keeps the
// road's rules and the parked cars as every passer does). Three in four have the blues and the
// siren on (car.blues: render/lightbar.ts draws them, game/sirens.ts sounds them at
// car.sirenScale of the chase siren's level); the rest cruise by silent. Never two in a row.
import { reset } from '../vehicle.ts';
import { makeRoamCar } from './roamCar.ts';
import type { RoamWorld } from './roamCar.ts';
import { policeVehicle } from './trafficPolice.ts';
import { rebuildCars } from './trafficSpawn.ts';
import type { TrafficCtx } from './trafficCtx.ts';

// the share of passes with the blues and siren on
const BLUES_SHARE = 0.75;
// how much faster than the street's pace it drives, and m/s the most
const COP_PACE_FACTOR = 1.5, COP_MAX_MPS = 17;
// s after which a police car that never came into view is taken away
const COP_LIFE_S = 150;

/** Where a police car may start: a road point out of view, and the way it faces. */
export interface CopSpot { x: number; y: number; heading: number }

/**
 * Counts a visit when a passer leaves the view: it may call a police car (not after one).
 * @param world the roaming traffic
 * @param share the chance
 */
function noteVisit(world: RoamWorld, share: number): void {
  const cop = world.cop!;
  cop.visits++;
  if (cop.lastWasCop) cop.lastWasCop = false;
  else if (!cop.car && !cop.pending && world.draw() < share) cop.pending = true;
}

/**
 * Puts the police car on the road.
 * @param ctx the traffic
 * @param world the roaming traffic
 * @param spot where it starts
 */
function spawnCop(ctx: TrafficCtx, world: RoamWorld, spot: CopSpot): void {
  const data = world.level.learners!, cop = world.cop!;
  const body = policeVehicle(ctx);
  body.blues = world.draw() < BLUES_SHARE;
  body.sirenScale = data.copSirenScale ?? 1;
  const roamCar = makeRoamCar(ctx, world, body);
  roamCar.fromBay = false;
  roamCar.isCop = true;
  roamCar.vWant = Math.min(COP_MAX_MPS, roamCar.vWant * COP_PACE_FACTOR);
  reset(body, spot.x, spot.y, spot.heading);
  world.cars.push(roamCar);
  rebuildCars(ctx);
  cop.car = roamCar;
  cop.seen = false;
  cop.pending = false;
  cop.bornAt = world.clock;
  cop.cops++;
}

/**
 * Takes the police car away.
 * @param ctx the traffic
 * @param world the roaming traffic
 */
function removeCop(ctx: TrafficCtx, world: RoamWorld): void {
  const cop = world.cop!;
  world.cars.splice(world.cars.indexOf(cop.car!), 1);
  rebuildCars(ctx);
  cop.car = null;
  cop.lastWasCop = true;
}

/**
 * Counts the visits that ended this step (a passer out of view that was in view).
 * @param world the roaming traffic
 * @param share the chance a visit calls a police car
 * @param visible the renderer's screen test
 */
function countVisits(world: RoamWorld, share: number, visible: (x: number, y: number) => boolean) {
  for (const roamCar of world.cars) {
    if (roamCar.isCop) continue;
    const inView = visible(roamCar.car.x, roamCar.car.y);
    if (roamCar.visitSeen && !inView) noteVisit(world, share);
    roamCar.visitSeen = inView;
  }
}

/**
 * One step of the passing police: visits counted, a police car put on the road when one is due
 * (out of view), and taken away when it has passed.
 * @param ctx the traffic
 * @param world the roaming traffic
 * @param player where you are
 * @param visible the renderer's screen test (none: no police)
 * @param spotOf a place for a police car to start (the world, you), or null
 */
export function stepCop(ctx: TrafficCtx, world: RoamWorld, player: { x: number; y: number },
  visible: ((x: number, y: number) => boolean) | undefined,
  spotOf: (world: RoamWorld, player: { x: number; y: number }) => CopSpot | null): void {
  const share = world.level.learners?.policeShare ?? 0;
  if (!share || !visible) return;
  const cop = world.cop ??= { visits: 0, cops: 0, lastWasCop: false, pending: false, car: null,
    seen: false, bornAt: 0 };
  countVisits(world, share, visible);
  if (cop.car) {
    const inView = visible(cop.car.car.x, cop.car.car.y);
    if (inView) cop.seen = true;
    if ((cop.seen && !inView) || world.clock - cop.bornAt > COP_LIFE_S) removeCop(ctx, world);
  } else if (cop.pending) {
    const spot = spotOf(world, player);
    if (spot && !visible(spot.x, spot.y)) spawnCop(ctx, world, spot);
  }
}
