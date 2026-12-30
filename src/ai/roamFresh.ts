// ai/roamFresh.ts - A NEW CAR EACH VISIT (Learners.freshCar; ?homestreets): when a roaming car has
// left the view, out of sight, it is made over as another car: a model and a paint that are not
// those of the last three cars to leave (nor of a car now on the road), standing where the old one
// stood at the same speed. Nothing changes in view. Police cars are not made over.
import { reset } from '../vehicle.ts';
import { learnerBody, makeRoamCar } from './roamCar.ts';
import type { RoamCar, RoamWorld } from './roamCar.ts';
import { parkStateOf } from './driverPark.ts';
import { rebuildCars } from './trafficSpawn.ts';
import type { TrafficCtx } from './trafficCtx.ts';

// how many of the cars that have gone a new car may not be
const NOT_AGAIN = 3;

/**
 * Whether a car has just gone out of view while it is driving round (not parking).
 * @param world the roaming traffic
 * @param roamCar the car
 * @param visible the renderer's screen test (none: no car is made over)
 * @returns true on the step it leaves
 */
export function hasJustLeft(world: RoamWorld, roamCar: RoamCar,
  visible?: (x: number, y: number) => boolean): boolean {
  if (!world.level.learners?.freshCar || !visible || roamCar.isCop) return false;
  const isShown = visible(roamCar.car.x, roamCar.car.y);
  const left = roamCar.wasShown && !isShown;
  roamCar.wasShown = isShown;
  return left && parkStateOf(roamCar.host).phase === 'ring' && roamCar.parkedAt === 0;
}

/**
 * Makes the car at a place in the list over as another car.
 * @param ctx the traffic
 * @param world the roaming traffic
 * @param index its place in world.cars
 */
export function renewCar(ctx: TrafficCtx, world: RoamWorld, index: number): void {
  const old = world.cars[index], gone = old.car;
  world.recent.push({ carId: gone.spec.id, paint: gone.spec.paint ?? '' });
  if (world.recent.length > NOT_AGAIN) world.recent.shift();
  const onRoad = world.cars.map((roam) => roam.car.spec.id);
  const body = learnerBody(ctx, world.level.learners!, {
    carIds: [...world.recent.map((one) => one.carId), ...onRoad],
    paints: world.recent.map((one) => one.paint) });
  const fresh = makeRoamCar(ctx, world, body);
  fresh.fromBay = false;
  fresh.vWant = old.vWant;
  fresh.restUntil = old.restUntil;
  fresh.wasInView = old.wasInView;
  fresh.visitSeen = old.visitSeen;
  reset(body, gone.x, gone.y, gone.heading);
  body.vx = gone.vx;
  body.vy = gone.vy;
  world.cars[index] = fresh;
  world.byBody.delete(gone);
  world.byBody.set(body, fresh);
  world.stats.fresh++;
  rebuildCars(ctx);
}
