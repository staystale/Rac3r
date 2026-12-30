// ai/roamCar.ts - THE ROAMING CAR AND THE ROAMING TRAFFIC'S STATE (ai/trafficRoam.ts):
// what one roaming car holds, what the traffic holds, and the making of a car (a new roster car, or
// a bay car the level parked that has been woken).
import { PAINTS } from './trafficCtx.ts';
import type { TrafficCtx } from './trafficCtx.ts';
import { roadCar } from './trafficDrop.ts';
import { makeRoadHost } from './parkHost.ts';
import type { ParkHost } from './parkHost.ts';
import { isGateBusy } from './roadGates.ts';
import type { RoadGraph } from './roadGraph.ts';
import type { RoutePath } from './roadRoute.ts';
import { keepRoadTo } from './roamRoads.ts';
import type { Balance } from './roamBalance.ts';
import type { BusyPlan } from './roamBusy.ts';
import type { WaitOrder } from './roadRules.ts';
import type { Level } from '../world/types.ts';
import type { Learners } from '../world/learners.ts';
import type { TrafficVehicle } from './types.ts';

/** One roaming car. */
export interface RoamCar {
  car: TrafficVehicle;
  host: ParkHost;
  route: RoutePath | null;
  // its place on the route (a point's index) and the last node of the route it has passed
  at: number;
  nodeAt: number;
  // whether the leg it is on ends in a bay
  isParkLeg: boolean;
  // m/s it cruises at
  vWant: number;
  stillS: number;
  holdS: number;
  holding: boolean;
  blocked: boolean;
  // taken from a bay of the level (a woken bay car), not made roaming
  fromBay: boolean;
  // the clock it parked at, and whether it has been asked to leave
  parkedAt: number;
  isLeaving: boolean;
  // the clock a yield (backing off from a car face to face, ai/roamBusy.ts) lasts to
  yieldUntil: number;
  // the clock a rest out of view lasts to (Learners.visitGapS), and whether it was in view
  restUntil: number;
  wasInView: boolean;
  // a police car passing (ai/roamCop.ts), and whether a visit was in view
  isCop: boolean;
  visitSeen: boolean;
  // whether it was in view the last step (ai/roamFresh.ts: it is made new when it leaves)
  wasShown: boolean;
}

/** The passing police's state: visits counted, whether the last passer was police, one due. */
export interface CopState {
  visits: number;
  cops: number;
  lastWasCop: boolean;
  pending: boolean;
  car: RoamCar | null;
  seen: boolean;
  bornAt: number;
}

/** What the tools read of the roaming traffic. */
export interface RoamStats {
  holds: number;
  holdSeconds: number;
  holdTimeouts: number;
  // the holds that ended (a car went on from a line), their seconds and the longest, s
  holdEnds: number;
  holdEndSeconds: number;
  holdMaxS: number;
  stuckPutBacks: number;
  yields: number;
  wakes: number;
  selfWakes: number;
  legs: number;
  parkLegs: number;
  noBay: number;
  // the passes cars have made over each of the graph's nodes
  passes: Uint16Array;
  // moving at once, sampled every step: the least, the most, the sum and the steps
  movingMin: number;
  movingMax: number;
  movingSum: number;
  movingSteps: number;
  // the cars made new when they left the view (ai/roamFresh.ts)
  fresh: number;
}

/** The roaming traffic's state. */
export interface RoamWorld {
  cars: RoamCar[];
  graph: RoadGraph;
  level: Level;
  clock: number;
  // the clock the next car may look for a bay at
  planAt: number;
  balance: Balance;
  stats: RoamStats;
  // the cars looked at this step (kept)
  scratch: TrafficVehicle[];
  draw: () => number;
  // the cars on the move at once, the least and the most (Level.learners.moving scaled by the
  // setup's TRAFFIC slider)
  moving: [number, number];
  // at the top of the slider: the busy site's numbers (ai/roamBusy.ts)
  busy: BusyPlan | null;
  // the cars in a roaming car's way (kept, ai/roamBusy.ts)
  inWay: TrafficVehicle[];
  // who waits at a line (the order of arrival), and each body's roaming car (kept)
  order?: WaitOrder;
  byBody: Map<TrafficVehicle, RoamCar>;
  // the legs that may still be chosen this step (a leg is a route search: 30 cars all
  // choosing in one frame at the start stalled it)
  legBudget: number;
  // the passing police (ai/roamCop.ts)
  cop?: CopState;
  // the models and paints of the last cars to leave the view, newest last (ai/roamFresh.ts)
  recent: { carId: string; paint: string }[];
}

// the draws made to find a model or a paint that is not one to avoid
const AVOID_TRIES = 40;

/**
 * A new learner car's body: a roster car in a random paint, mostly wearing L plates.
 * @param ctx the traffic
 * @param data the level's learner traffic
 * @param avoid models and paints not to draw (a car that has just gone, ai/roamFresh.ts)
 * @param avoid.carIds the roster ids
 * @param avoid.paints the paint colours
 * @returns the body (not placed)
 */
export function learnerBody(ctx: TrafficCtx, data: Learners,
  avoid?: { carIds: string[]; paints: string[] }): TrafficVehicle {
  const pick = <T>(list: T[], banned: (item: T) => boolean): T => {
    let item = list[Math.floor(ctx.rnd() * list.length) % list.length];
    for (let tries = 0; avoid && banned(item) && tries < AVOID_TRIES; tries++) {
      item = list[Math.floor(ctx.rnd() * list.length) % list.length];
    }
    return item;
  };
  const carId = pick(data.carIds, (name) => avoid!.carIds.includes(name));
  const car = roadCar(carId);
  const paint = pick(PAINTS, (one) => avoid!.paints.includes(one[0]));
  const own = data.paintOf?.[carId];
  const looks = (car.spec.looks ?? '') + (ctx.rnd() < data.plateShare ? ',learner,' : '');
  car.spec = { ...car.spec, paint: own ?? paint[0], looks };
  return car;
}

/**
 * Makes one roaming car.
 * @param ctx the traffic
 * @param world the roaming traffic
 * @param body the car's body (a roster car), or null for a new one
 * @returns the car (not placed)
 */
export function makeRoamCar(ctx: TrafficCtx, world: RoamWorld, body: TrafficVehicle | null):
  RoamCar {
  const data = world.level.learners!;
  const host = makeRoadHost(world.level, roadsOf(world), 1 + Math.floor(ctx.rnd() * 1e6));
  host.state.t = world.clock;
  const pace = data.paceMps;
  const car = body ?? learnerBody(ctx, data);
  return { car, host, route: null, at: 0, nodeAt: 0, isParkLeg: false,
    vWant: pace[0] + ctx.rnd() * (pace[1] - pace[0]), stillS: 0, holdS: 0, holding: false,
    blocked: false, fromBay: !!body, parkedAt: 0, isLeaving: false, yieldUntil: 0,
    restUntil: 0, wasInView: false, isCop: false, visitSeen: false,
    wasShown: false };
}

/**
 * What a roaming car's parking asks of the graph (shared by all its cars).
 * @param world the roaming traffic
 * @returns the answers
 */
function roadsOf(world: RoamWorld) {
  return {
    keepRoad: (road: number[]) => keepRoadTo(world.graph, road),
    isJoinBusy: (car: { x: number; y: number }) => isGateBusy({ stopIdx: 0, entryIdx: 0,
      centreX: car.x, centreY: car.y, radiusM: 0, sense: 0 }, { x: car.x, y: car.y, h: 0, R: 0,
      turn: 0, mu: 1 }, car as never, world.scratch, !!world.busy),
  };
}

