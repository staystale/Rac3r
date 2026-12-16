// ai/roamBusy.ts - THE BUSY SITE (?tcbusy, docs/specs/tctraffic.md section 7): the top of the setup
// TRAFFIC slider made a genuinely busy learner site by the SAME roaming traffic: more cars on the
// move at once (the balance's targets raised), more cars parked (extra cars asleep in free bays at
// the start, they wake like any parked car), all there at the start, not after minutes; plus the
// give-way of two cars face to face (YIELD: one backs off a few metres so the other can pass),
// which the roads at a busy level need. At 50 % and below the numbers are the level's own.
import { FIX } from '../core/fixes.ts';
import type { Bay } from '../world/bays.ts';
import type { Learners } from '../world/learners.ts';
import { TRAFFIC_SHARE_MID } from '../world/learners.ts';
import type { Level } from '../world/types.ts';
import { carBehind } from './revRoom.ts';
import { learnerBody } from './roamCar.ts';
import type { RoamCar, RoamWorld } from './roamCar.ts';
import { setBayTaken } from './parkPick.ts';
import { parkOne } from './trafficParked.ts';
import { nearestNode } from './roadGraph.ts';
import type { TrafficCtx } from './trafficCtx.ts';
import { stepTrafficBody } from './trafficPhys.ts';
import type { AiCar, TrafficVehicle } from './types.ts';

// the numbers at 100 % (a tool may set them to measure): cars on the move at once (the least, the
// most), extra cars parked in free bays; measured: tools/scratch/eb-busy.mjs
// (docs/specs/tctraffic.md section 7)
export const BUSY_TOP = { moving: [10, 12] as [number, number], extraParked: 120 };
// ?tcrules: the top aims for what the owner asked, 20-30 moving (docs/specs/tctraffic.md section 8)
export const RULES_TOP: [number, number] = [20, 30];
// s between looks at whether too few cars are moving, and the share of the level's wake delays
// (a busy site wakes cars sooner)
const BUSY_TOP_UP_S = 1, BUSY_WAKE_SCALE = 0.4;
// s two cars face to face stand before one yields; s it backs for; its reverse throttle
const YIELD_AFTER_S = 5, YIELD_S = 2.5, YIELD_THROTTLE = 0.6;
// m: the other car must be this near, and in front, to be the one faced
const FACED_M = 9;
// m: held-up cars this near each other are one queue; a put-back's place is this clear of any car,
// searched within this far
const QUEUE_M = 15, CLEAR_M = 8, CLEAR_SEARCH_M = 80;
// m of clear side room, and the cosine of the heading difference, for two cars to pass nose to
// nose; m/s a car is moving at
const PASS_ROOM_M = 0.25, ONCOMING_COS = -0.7, MOVING_MPS = 0.5;

/** What the busy site changes of the level's numbers. */
export interface BusyPlan {
  moving: [number, number];
  extraParked: number;
  topUpS: number;
  wakeScale: number;
}

/**
 * The busy site's numbers at a slider share: none unless ?tcbusy and the slider is above its
 * middle.
 * Between the middle (the level's numbers) and the top they are drawn in a line.
 * @param data the level's learner traffic
 * @param share the setup's TRAFFIC slider, 0..1
 * @returns the plan, or null
 */
export function busyPlanOf(data: Learners, share: number): BusyPlan | null {
  if (!FIX.tcbusy || share <= TRAFFIC_SHARE_MID) return null;
  const along = Math.min(1, (share - TRAFFIC_SHARE_MID) / (1 - TRAFFIC_SHARE_MID));
  const mix = (low: number, top: number) => Math.round(low + (top - low) * along);
  const top = FIX.tcrules ? RULES_TOP : BUSY_TOP.moving;
  return { moving: [mix(data.moving[0], top[0]), mix(data.moving[1], top[1])],
    extraParked: Math.round(BUSY_TOP.extraParked * along), topUpS: BUSY_TOP_UP_S,
    wakeScale: 1 + (BUSY_WAKE_SCALE - 1) * along };
}

/**
 * Parks extra cars asleep in free bays (the level's reserved bays and those with a car excepted).
 * They are parked-list cars as the level's own: they wake by the balance, and a bay a woken one
 * leaves is free again.
 * @param ctx the traffic
 * @param level the level
 * @param data the level's learner traffic
 * @param count how many
 */
export function parkExtras(ctx: TrafficCtx, level: Level, data: Learners, count: number): void {
  const free = (level.bays ?? []).filter((bay: Bay) => !bay.carId && !bay.reserved);
  for (let made = 0; made < count && free.length; made++) {
    const bay = free.splice(Math.floor(ctx.rnd() * free.length), 1)[0];
    setBayTaken(bay, true);
    parkOne(ctx, bay, learnerBody(ctx, data));
  }
}

/**
 * A learner that ran into you (?tcfault) stops and backs off for the yield's time, as one car
 * does for another face to face.
 * @param world the roaming traffic
 * @param roamCar the car
 */
export function backOffAfterHit(world: RoamWorld, roamCar: RoamCar): void {
  roamCar.yieldUntil = world.clock + YIELD_S;
  roamCar.isHitBackOff = true;
  world.stats.yields++;
}

/**
 * The roaming car in front of this one that it is face to face with: near, ahead, also held up.
 * @param world the roaming traffic
 * @param roamCar the car
 * @returns the other car, or null
 */
function facedBy(world: RoamWorld, roamCar: RoamCar): RoamCar | null {
  const car = roamCar.car, cos = Math.cos(car.heading), sin = Math.sin(car.heading);
  for (const other of world.cars) {
    if (other === roamCar || !other.blocked || other.stillS < YIELD_AFTER_S / 2) continue;
    const dx = other.car.x - car.x, dy = other.car.y - car.y;
    if (Math.hypot(dx, dy) < FACED_M && dx * cos + dy * sin > 0) return other;
  }
  return null;
}

/**
 * The yield: of two cars held up face to face the later one backs off a moment, so the
 * other can go on (neither could, and the stuck rule would wait minutes). Nothing behind it.
 * @param world the roaming traffic
 * @param roamCar the car
 * @param cars everyone
 * @param dt the step, s
 * @returns true when the car is backing this step (nothing else drives it)
 */
export function stepYield(world: RoamWorld, roamCar: RoamCar, cars: TrafficVehicle[],
  dt: number): boolean {
  const car = roamCar.car;
  if (world.clock >= roamCar.yieldUntil) {
    if (!roamCar.blocked || roamCar.stillS < YIELD_AFTER_S) return false;
    const faced = facedBy(world, roamCar);
    if (!faced || world.cars.indexOf(faced) > world.cars.indexOf(roamCar)) return false;
    if (carBehind(car as unknown as AiCar, cars as unknown as AiCar[])) return false;
    roamCar.yieldUntil = world.clock + YIELD_S;
    roamCar.isHitBackOff = false;
    world.stats.yields++;
  }
  if (carBehind(car as unknown as AiCar, cars as unknown as AiCar[])) {
    roamCar.yieldUntil = 0;
    return false;
  }
  car.brakeLight = 0;
  stepTrafficBody(car, { steer: 0, throttle: roamCar.isHitBackOff ? 0 : YIELD_THROTTLE, brake: 0,
    handbrake: 0, reverse: roamCar.isHitBackOff ? YIELD_THROTTLE : 1 }, dt);
  roamCar.stillS = 0;
  return true;
}

/**
 * Whether a car held up for long is the head of its queue: no other held-up car within QUEUE_M that
 * has waited longer (put back one at a time, the rest of a jam moves on by itself).
 * @param world the roaming traffic
 * @param roamCar the car
 * @returns true when it is the one to put back
 */
export function isQueueHead(world: RoamWorld, roamCar: RoamCar): boolean {
  for (const other of world.cars) {
    if (other === roamCar || other.stillS <= roamCar.stillS) continue;
    const gap = Math.hypot(other.car.x - roamCar.car.x, other.car.y - roamCar.car.y);
    if (gap < QUEUE_M) return false;
  }
  return true;
}

/**
 * The graph node nearest a car with no car within CLEAR_M of it (a put-back's place).
 * @param world the roaming traffic
 * @param roamCar the car
 * @returns the node's index
 */
export function clearNodeNear(world: RoamWorld, roamCar: RoamCar): number {
  const car = roamCar.car, nodes = world.graph.nodes;
  let best = nearestNode(world.graph, car.x, car.y), bestDist = Infinity;
  for (let i = 0; i < nodes.length; i++) {
    const dist = Math.hypot(nodes[i].x - car.x, nodes[i].y - car.y);
    if (dist >= bestDist || dist > CLEAR_SEARCH_M) continue;
    const isClear = !world.scratch.some((other) => other !== car
      && Math.hypot(other.x - nodes[i].x, other.y - nodes[i].y) < CLEAR_M);
    if (isClear) { bestDist = dist; best = i; }
  }
  return best;
}

/**
 * The cars that are in a roaming car's way: all but the ones coming the other way with room to pass
 * (on a narrow road two cars on their own lines clear each other by less than the racers' blocker
 * margin, and each would wait for the other for good).
 * @param world the roaming traffic
 * @param looker where it looks from: x, y, heading (toward the point it steers at), spec
 * @param looker.x m
 * @param looker.y m
 * @param looker.heading rad
 * @param looker.spec the car's spec
 * @param cars everyone
 * @returns the cars (a list kept, reused)
 */
export function carsInWay(world: RoamWorld, looker: { x: number; y: number; heading: number;
  spec: unknown }, cars: TrafficVehicle[]): TrafficVehicle[] {
  const out = world.inWay;
  out.length = 0;
  const cos = Math.cos(looker.heading), sin = Math.sin(looker.heading);
  const myWid = (looker.spec as { wid: number }).wid;
  for (const other of cars) {
    const turn = Math.cos(other.heading - looker.heading);
    const side = Math.abs(-(other.x - looker.x) * sin + (other.y - looker.y) * cos);
    const room = (myWid + other.spec.wid) / 2 + PASS_ROOM_M;
    const isOncoming = turn < ONCOMING_COS && Math.hypot(other.vx, other.vy) > MOVING_MPS;
    // (?tcrules: a car held at its line beside the path, clear of it, is no car in the way: a
    // slip road's car waiting to merge runs 2 m off the lane it waits for)
    const isAside = side > room && !!world.byBody.get(other as never)?.holding;
    if (!((isOncoming || isAside) && side > room)) out.push(other);
  }
  return out;
}
