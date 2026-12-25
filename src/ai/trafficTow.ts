// ai/trafficTow.ts - SOME HIGHWAY VEHICLES TOW (?towtraffic; owner 12-23: "traffic towing: pickups,
// vans, 4x4s, rare"): a car joining the road on your way is now and then a pickup, a van or a 4x4
// (a roster car that may tow: towlimits.ts) with one of the towed bodies on its ball
// (physics/towbodies.ts, physics/trailer.ts attachTowBody), a body that is within the car's own
// limit. It is a RIG of the traffic (ai/trafficRig.ts: its trailer is a body of the traffic, real
// physics near a real car, lined up behind it otherwise) at TOW_SPEED_KMH, under the cruising
// traffic, and is not counted among the lorries.
import { FIX } from '../core/fixes.ts';
import { attachTowBody } from '../physics/trailer.ts';
import { TOW_BODIES, type TowBody } from '../physics/towbodies.ts';
import { towLimitOf } from '../towlimits.ts';
import { makeCar, reset } from '../vehicle.ts';
import { styleShare } from './trafficStyle.ts';
import type { TrafficCtx } from './trafficCtx.ts';
import { dirOf, gearFor, roomAt, setSpeed } from './trafficSpawn.ts';
import type { TrafficCar, TrafficVehicle } from './types.ts';

/** The share of cars joining the road on your way that tow (half the lorries, trafficRig.ts). */
export const TOW_SHARE = 0.04;
/** km/h a towing car does (EST: the UK limit for a car with a trailer is 60 mph, 97 km/h). */
export const TOW_SPEED_KMH = 88;
// m clear ahead and behind its lane that a towing car needs where it is put
const ROOM_AHEAD_M = 45, ROOM_BEHIND_M = 50;
// the cars that tow, by roster id (the pickups, vans and 4x4s of towlimits.ts's real figures)
const TOWERS = ['toyoter-hylux', 'nissun-patroll', 'mitsubushy-showgun', 'strange-l322',
  'estate-4x4', 'transfit-custom', 'defunder-110'];
// how often each look is seen on the road (a body not listed counts 1)
const LOOK_WEIGHT: Record<string, number> = { caravan: 3, boxtrailer: 3, horsebox: 2, boat: 2 };

/**
 * The bodies a car may pull, with their weights: its limit, braked or not by the body's brakes.
 * @param carId the car
 * @param look only bodies of this look (none given: all)
 * @returns [body, weight] rows
 */
function allowedBodies(carId: string, look?: string): [TowBody, number][] {
  const limit = towLimitOf(carId);
  if (!limit) return [];
  return TOW_BODIES.filter((body) => (!look || body.look === look) && body.massKg
    <= (body.brakes === 'none' ? limit.unbrakedKg : limit.brakedKg))
    .map((body) => [body, LOOK_WEIGHT[body.look] ?? 1]);
}

/**
 * Whether a tow fits where a slot is: nobody else of the traffic in its lane within the room.
 * @param ctx the traffic
 * @param slot the slot
 * @returns true when there is room
 */
function hasRoom(ctx: TrafficCtx, slot: TrafficCar): boolean {
  const others = ctx.list.filter((entry) => entry !== slot && !entry.parked);
  return roomAt(ctx, others, slot.s, slot.lane, ROOM_AHEAD_M, ROOM_BEHIND_M, dirOf(slot));
}

/** @returns the traffic's style asks for caravans by name */
const isCaravanRoad = (ctx: TrafficCtx): boolean => styleShare(ctx.style.mix, 'caravan') !== null;

/**
 * The share of cars joining the road that tow: more on a road that asks for caravans.
 * @param ctx the traffic
 * @returns 0..1
 */
export const towShareOf = (ctx: TrafficCtx): number => (FIX.towtraffic
  ? styleShare(ctx.style.mix, 'caravan') ?? TOW_SHARE : 0);

/**
 * A slot just placed made a towing car: its car replaced by a pickup, van or 4x4 with a body on
 * its ball, in the lane it was put in - only where there is room and the switches are on.
 * @param ctx the traffic
 * @param slot the slot
 * @returns true when it tows now
 */
export function makeTower(ctx: TrafficCtx, slot: TrafficCar): boolean {
  if (!ctx.level || !FIX.towing || !hasRoom(ctx, slot)) return false;
  const carId = TOWERS[Math.floor(ctx.rnd() * TOWERS.length)], 
    rows = allowedBodies(carId, isCaravanRoad(ctx) ? 'caravan' : undefined);
  const total = rows.reduce((sum, row) => sum + row[1], 0);
  if (!total) return false;
  let pick = ctx.rnd() * total, body = rows[0][0];
  for (const [row, weight] of rows) {
    pick -= weight;
    if (pick < 0) { body = row; break; }
  }
  const old = slot.car, car: TrafficVehicle = makeCar(carId);
  car.spec = { ...car.spec, id: carId + '#w' };
  car.traffic = true;
  car.absOn = !!(car.spec.aids && car.spec.aids.abs);
  car.tcsOn = !!(car.spec.aids && car.spec.aids.tcs);
  reset(car, old.x, old.y, old.heading);
  const trailer = attachTowBody(car, body.id);
  if (!trailer) return false;
  (trailer as unknown as TrafficVehicle).traffic = true;
  const speed = TOW_SPEED_KMH / 3.6;
  Object.assign(slot, { car, vWant: speed, rig: true, tow: true });
  setSpeed(slot, speed);
  gearFor(car, speed);
  return true;
}
