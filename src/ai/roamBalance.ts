// ai/roamBalance.ts - THE SITE'S POPULATION (docs/specs/tctraffic.md): every parked car
// - the bay cars the level parked and the cars that roamed and parked - may become traffic. When a
// car parks, another parked car wakes after a random time; a car that parks may also wake itself
// after a random wait. A number of cars on the move at once (Level.learners.moving) is kept: below
// the least, one wakes soon; at the most, a wake waits. A woken bay car is taken out of the level's
// parked list and made a roaming car that backs out of its own bay (standing.ts and the parking
// machine do it); it never wakes within WAKE_AWAY_M of you, nor beside a mission's bay.
import { planCarOf } from './parkPlan.ts';
import { parkStateOf } from './driverPark.ts';
import { pickBayFor, setBayTaken } from './parkPick.ts';
import type { BayCar, StandingCar } from './parkPick.ts';
import { makeRoamCar } from './roamCar.ts';
import { mayPlan, notePlan } from './roamLod.ts';
import type { RoamCar, RoamWorld } from './roamCar.ts';
import { isStanding, standingOwner } from './standing.ts';
import type { TrafficCtx } from './trafficCtx.ts';
import { rebuildCars } from './trafficSpawn.ts';
import type { TrafficVehicle } from './types.ts';

// m: a parked car this near the player never wakes; a bay car this near a bay the level keeps free
// (a mission's) never wakes
const WAKE_AWAY_M = 20, RESERVED_NEAR_M = 8;
// s between looks at whether too few cars are moving; s a wake waits when too many are moving
const TOP_UP_S = 3, DEFER_S: [number, number] = [5, 12];

/** A wake to come: a car (or any parked car, none named) wakes when the clock gets there. */
interface WakeEvent { at: number; who: RoamCar | null }

/** The balance's state. */
export interface Balance {
  events: WakeEvent[];
  topUpAt: number;
  // the cars on the move now
  moving: number;
}

/**
 * A number drawn between two.
 * @param draw a random stream, 0..1
 * @param range low and high
 * @returns the number
 */
const between = (draw: () => number, range: [number, number]) =>
  range[0] + (range[1] - range[0]) * draw();

/**
 * Whether a roaming car is standing in a bay (not asked to leave).
 * @param roamCar the car
 * @returns true when parked
 */
const isParked = (roamCar: RoamCar): boolean =>
  parkStateOf(roamCar.host).phase === 'stand' && !roamCar.isLeaving && roamCar.parkedAt > 0;

/**
 * How much of the level's wake delays a wake waits (the busy site wakes sooner).
 * @param world the roaming traffic
 * @returns the share, 1 at the level's own numbers
 */
const wakeScale = (world: RoamWorld): number => world.busy?.wakeScale ?? 1;

/**
 * A roaming car has parked: another parked car will wake after a while, and this one may wake
 * itself after a wait.
 * @param world the roaming traffic
 * @param roamCar the car
 */
export function noteParked(world: RoamWorld, roamCar: RoamCar): void {
  roamCar.parkedAt = world.clock;
  if (roamCar.isLeaving) return;
  const data = world.level.learners!;
  const slow = wakeScale(world);
  world.balance.events.push({ at: world.clock + slow * between(world.draw, data.wakeAfterS),
    who: null });
  if (world.draw() < data.selfWakeShare) {
    world.balance.events.push({ at: world.clock + slow * between(world.draw, data.waitS),
      who: roamCar });
  }
}

/**
 * Whether a bay car may be woken: away from you, not beside a bay the level keeps free.
 * @param world the roaming traffic
 * @param car the car
 * @param player where you are
 * @returns true when it may
 */
function mayWake(world: RoamWorld, car: TrafficVehicle, player: { x: number; y: number }): boolean {
  if (Math.hypot(car.x - player.x, car.y - player.y) < WAKE_AWAY_M) return false;
  return !(world.level.bays ?? []).some((bay) => bay.reserved
    && Math.hypot(bay.x - car.x, bay.y - car.y) < RESERVED_NEAR_M);
}

/**
 * Wakes a car that is parked in a bay of its own making: it is let go when its aisle is clear.
 * @param ctx the traffic
 * @param world the roaming traffic
 * @param roamCar the car
 * @returns false when no way out is clear (it stays)
 */
function wakeRoamer(ctx: TrafficCtx, world: RoamWorld, roamCar: RoamCar): boolean {
  const park = parkStateOf(roamCar.host);
  const bay = (roamCar.car as unknown as BayCar)._parkBay;
  // (the way out is planned again now: a car may have parked beside it since)
  const pick = bay ? pickBayFor(world.level, null, planCarOf(roamCar.car.spec as never), bay,
    ctx.cars as unknown as StandingCar[]) : null;
  if (!pick) return false;
  park.pick = pick;
  park.until = world.clock;
  (roamCar.car as unknown as BayCar)._parkMover = park.pick?.bay.lot ?? null;
  roamCar.isLeaving = true;
  world.stats.wakes++;
  return true;
}

/**
 * Wakes a bay car the level parked: made a roaming car that stands in its bay and leaves it.
 * @param ctx the traffic
 * @param world the roaming traffic
 * @param index the car's place in the parked list
 * @returns true when it was woken
 */
function wakeBayCar(ctx: TrafficCtx, world: RoamWorld, index: number): boolean {
  const entry = ctx.parked![index];
  const plan = planCarOf(entry.car.spec as never);
  const pick = pickBayFor(world.level, null, plan, entry.bay,
    ctx.cars as unknown as StandingCar[]);
  if (!pick) return false;
  const roamCar = makeRoamCar(ctx, world, entry.car);
  const park = parkStateOf(roamCar.host);
  roamCar.host.state.t = world.clock;
  park.pick = pick;
  park.phase = 'stand';
  park.until = world.clock;
  park.startedAt = world.clock;
  (entry.car as unknown as BayCar)._parkBay = entry.bay;
  (entry.car as unknown as BayCar)._parkMover = entry.bay.lot;
  roamCar.isLeaving = true;
  roamCar.parkedAt = world.clock;
  ctx.parked!.splice(index, 1);
  // (a bay an extra parked car leaves is free for any car again)
  setBayTaken(entry.bay, false);
  world.cars.push(roamCar);
  world.stats.wakes++;
  rebuildCars(ctx);
  return true;
}

/**
 * The lots a car is parking in or leaving (no other car is woken in one).
 * @param ctx the traffic
 * @returns the lots' names
 */
const busyLotsOf = (ctx: TrafficCtx): string[] => ctx.cars.flatMap((car) => {
  const lot = (car as unknown as BayCar)._parkMover;
  return lot ? [lot] : [];
});

/**
 * Wakes one parked car: the one named, or any parked car at random.
 * @param ctx the traffic
 * @param world the roaming traffic
 * @param player where you are
 * @param who the car to wake, or null for any
 * @returns whether one was woken
 */
function wakeOne(ctx: TrafficCtx, world: RoamWorld, player: { x: number; y: number },
  who: RoamCar | null): boolean {
  const busy = busyLotsOf(ctx);
  const lotOf = (roamCar: RoamCar) => (roamCar.car as unknown as BayCar)._parkBay?.lot ?? '';
  if (who && isParked(who) && mayWake(world, who.car, player) && !busy.includes(lotOf(who))
    && wakeRoamer(ctx, world, who)) {
    world.stats.selfWakes++;
    return true;
  }
  const roamers = world.cars.filter((roamCar) => isParked(roamCar)
    && mayWake(world, roamCar.car, player) && !busy.includes(lotOf(roamCar)));
  const bayIdx: number[] = [];
  (ctx.parked ?? []).forEach((entry, i) => {
    // (a car of your own home never drives off: only its place there says where it stands)
    if (!entry.isHome && standingOwner(entry.car) === 'bay' && isStanding(entry.car)
      && !busy.includes(entry.bay.lot) && mayWake(world, entry.car, player)) bayIdx.push(i);
  });
  for (let tries = 0; tries < 6 && roamers.length + bayIdx.length; tries++) {
    const choice = Math.floor(world.draw() * (roamers.length + bayIdx.length));
    if (choice < roamers.length) {
      if (wakeRoamer(ctx, world, roamers[choice])) return true;
      roamers.splice(choice, 1);
      continue;
    }
    const slot = choice - roamers.length;
    if (wakeBayCar(ctx, world, bayIdx[slot])) return true;
    bayIdx.splice(slot, 1);
  }
  return false;
}

/**
 * One step of the balance: the cars on the move counted, the wakes that are due made (or put off
 * when too many are moving), and one woken when too few move.
 * @param ctx the traffic
 * @param world the roaming traffic
 * @param player where you are
 */
export function stepBalance(ctx: TrafficCtx, world: RoamWorld, player: { x: number; y: number }):
  void {
  const balance = world.balance, stats = world.stats;
  balance.moving = world.cars.filter((roamCar) => !isParked(roamCar)).length;
  stats.movingMin = Math.min(stats.movingMin, balance.moving);
  stats.movingMax = Math.max(stats.movingMax, balance.moving);
  stats.movingSum += balance.moving;
  stats.movingSteps++;
  const due = balance.events.filter((event) => event.at <= world.clock);
  if (due.length) balance.events = balance.events.filter((event) => event.at > world.clock);
  for (const event of due) {
    // (one wake's plan in a frame: the rest of the due wakes wait for the next)
    if (balance.moving < world.moving[1]) {
      if (!mayPlan(world)) {
        balance.events.push(event);
        continue;
      }
      notePlan(world);
    }
    if (balance.moving >= world.moving[1]) {
      balance.events.push({ at: world.clock + between(world.draw, DEFER_S), who: event.who });
    } else {
      const isWoken = wakeOne(ctx, world, player, event.who);
      // (a car whose way out is blocked, with none to go in its stead, tries again later)
      if (!isWoken && event.who) {
        balance.events.push({ at: world.clock + between(world.draw, DEFER_S), who: event.who });
      }
      balance.moving++;
    }
  }
  if (world.clock >= balance.topUpAt && mayPlan(world)) {
    if (balance.moving < world.moving[0]) notePlan(world);
    balance.topUpAt = world.clock + (world.busy?.topUpS ?? TOP_UP_S);
    if (balance.moving < world.moving[0]) wakeOne(ctx, world, player, null);
  }
}
