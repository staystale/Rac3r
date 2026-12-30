// ai/trafficRoam.ts - LEARNER TRAFFIC THAT ROAMS (docs/specs/tctraffic.md): the
// traffic's second PATH TYPE. A roaming car is a real traffic body (roadCar, the same contact,
// damage and drawing, in ctx.cars) that picks a random place - a free bay in a lot, or a road point
// to pass through - routes there over the level's road graph (ai/roadGraph.ts, roadRoute.ts),
// drives at learner pace keeping left, holds at the stop lines of roundabouts and side roads, and
// parks with the racers' one parking machine (driverPark.ts, through a ParkHost): engine off in the
// bay (standing.ts). A parked car stays until the site wakes it (ai/roamBalance.ts), then backs out
// and roams again. Bay cars the level parked are woken the same way and become roaming cars.
import { reset } from '../vehicle.ts';
import type { Level } from '../world/types.ts';
import { TRAFFIC_SHARE_MID } from '../world/learners.ts';
import { aheadCap, parkMarked, parkStateOf, planPark, startParkIn } from './driverPark.ts';
import type { BayCar } from './parkPick.ts';
import { makeRoamCar } from './roamCar.ts';
import { isResting } from './roamRest.ts';
import { hasJustLeft, renewCar } from './roamFresh.ts';
import { mayParkFrom, visitGoal } from './roamVisit.ts';
import { stepCop } from './roamCop.ts';
import type { RoamCar, RoamWorld } from './roamCar.ts';
import { noteParked, stepBalance } from './roamBalance.ts';
import { busyPlanOf, carsInWay, clearNodeNear, isQueueHead, parkExtras, stepYield }
  from './roamBusy.ts';
import { clearTakenBays } from './parkPick.ts';
import { joiningNode, keepRoadTo, randomNode } from './roamRoads.ts';
import { isGateBusy } from './roadGates.ts';
import type { WaitOrder } from './roadRules.ts';
import { nearestNode, roadGraphOf } from './roadGraph.ts';
import type { RoadGraph, RoadNode } from './roadGraph.ts';
import { buildRoute, findRoute } from './roadRoute.ts';
import type { RoutePath } from './roadRoute.ts';
import type { TrafficCtx } from './trafficCtx.ts';
import { pursuitInput, stepTrafficBody } from './trafficPhys.ts';
import { routeFieldOf } from './parkRoute.ts';
import { beginLod, carsNear, isDue, keepCap, keptCap, mayPlan, notePlan, noteFar,
  rideFar } from './roamLod.ts';
import { standingState } from './standing.ts';
import { rebuildCars } from './trafficSpawn.ts';
import type { AiCar, TrafficVehicle } from './types.ts';

// m/s2 a car brakes at to a stop line; m/s a car comes to the end of a leg to park at
const STOP_MS2 = 2, PARK_END_MPS = 3;
// m ahead along the route a car looks for the point it steers at: the least, the most, per m/s
const LOOK_MIN_M = 5, LOOK_MAX_M = 14, LOOK_PER_MPS = 0.7;
// the window of points a car's place is looked for in, behind and ahead
const FIND_BACK = 8, FIND_AHEAD = 30;
// the nodes ahead of its last one a car's place on them is looked for among
const NODE_WINDOW = 12;
// s: one car looks for a bay at a time, this far apart (a decision is a hitch to be spread)
const PLAN_GAP_S = 1.5;
// m: a car further than this from its window of the route has lost its place on it
const LOST_M = 12;
// m before its stop line a car starts to look at the gate; s a car may be held at one
const GATE_LOOK_M = 45, HOLD_MAX_S = 25;
// m left of a leg's end when the next leg is chosen (so a car never comes to a stop between legs)
const EXTEND_M = 45;
// s a car may be still, driving and not held, before it is put back on the road; and when it is
// held behind a car in its way
const STUCK_S = 25, STUCK_BEHIND_S = 120;
// s: a car held up by cars may wait this long (the queue's head is put back sooner, ai/roamBusy.ts)
const BUSY_STUCK_S = 20;
// the legs chosen in one step, over all the cars
const LEGS_PER_STEP = 1;
// m: a leg ends this near its last point, at this speed or less, and the car parks
const ARRIVE_M = 3.5;
// m/s a car standing in its bay, engine off, is asleep below this
const ASLEEP_MPS = 0.05;
// the most points ahead on its route, and the m off the car it wants, that a car looks toward for
// the car in its way
const AIM_LOOK_PTS = 10, AIM_LOOK_M = 5;
// the random nodes looked at for each car's start
const START_TRIES = 40;
// m the cars start apart from the player's spawn
const SPAWN_CLEAR_M = 45;

/**
 * The index of the route's point nearest a place, looked for in a window round the last one.
 * @param route the route
 * @param x world x
 * @param y world y
 * @param from the last index
 * @returns the index
 */
function placeOn(route: RoutePath, x: number, y: number, from: number): number {
  let best = from, bestDist = Infinity;
  const first = Math.max(0, from - FIND_BACK), last = Math.min(route.n - 1, from + FIND_AHEAD);
  for (let i = first; i <= last; i++) {
    const dist = (route.pts[i].x - x) ** 2 + (route.pts[i].y - y) ** 2;
    if (dist < bestDist) { bestDist = dist; best = i; }
  }
  if (bestDist < LOST_M * LOST_M) return best;
  // (a car far from the window has lost its place: found again on the whole route)
  for (let i = 0; i < route.n; i++) {
    const dist = (route.pts[i].x - x) ** 2 + (route.pts[i].y - y) ** 2;
    if (dist < bestDist) { bestDist = dist; best = i; }
  }
  return best;
}

/**
 * The speed a stop line allows: the next gate ahead on the route, when its entry is busy.
 * @param roamCar the car
 * @param cars everyone
 * @param isQueueIgnored whether a standing car queued for a junction holds nobody
 * @param order who waits at their lines
 * @returns m/s (Infinity: free)
 */
function gateCap(roamCar: RoamCar, cars: TrafficVehicle[], isQueueIgnored: boolean,
  order?: WaitOrder): number {
  const route = roamCar.route!;
  for (const gate of route.gates) {
    const ahead = gate.stopIdx - roamCar.at;
    if (ahead < 0 || roamCar.at > gate.entryIdx) continue;
    const toLine = ahead * route.sp;
    if (toLine > GATE_LOOK_M) continue;
    if (roamCar.holdS > HOLD_MAX_S) continue;
    if (!isGateBusy(gate, route.pts[gate.entryIdx], roamCar.car, cars, isQueueIgnored,
      order)) continue;
    return Math.sqrt(2 * STOP_MS2 * Math.max(0, toLine - 1));
  }
  return Infinity;
}

/**
 * One car's drive along its route for a step.
 * @param roamCar the car
 * @param cap the speed the neighbours and the gates let it go at, m/s
 * @param dt the step, s
 */
function driveRoute(roamCar: RoamCar, cap: number, dt: number): void {
  const car = roamCar.car, route = roamCar.route!;
  const speed = Math.hypot(car.vx, car.vy);
  const along = car.vx * Math.cos(car.heading) + car.vy * Math.sin(car.heading);
  const look = Math.max(LOOK_MIN_M, Math.min(LOOK_MAX_M, LOOK_MIN_M + LOOK_PER_MPS * speed));
  const aim = route.pts[Math.min(route.n - 1, roamCar.at + Math.round(look / route.sp))];
  const target = Math.max(0, Math.min(roamCar.vWant, route.vBend[roamCar.at], cap));
  const input = pursuitInput(car, aim, speed, target, along, target < 0.2 ? 1 : 0);
  car.brakeLight = input.brake > 0.05 ? 1 : 0;
  stepTrafficBody(car, input, dt);
}

/**
 * Whether the car is on a leg of its roads and meant to be moving.
 * @param roamCar the car
 * @returns true when it should be moving
 */
const isMeantMoving = (roamCar: RoamCar): boolean => {
  const phase = parkStateOf(roamCar.host).phase;
  return !roamCar.holding && (phase === 'ring' || phase === 'brake');
};

/**
 * Chooses a leg for a car: a bay (when the draw says so and one is free and reachable) or a
 * place to pass through, and routes it there from where its route is (or where it is).
 * @param world the roaming traffic
 * @param roamCar the car
 * @param cars everyone (the bays other cars hold are not picked)
 */
function chooseLeg(world: RoamWorld, roamCar: RoamCar, cars: TrafficVehicle[]): void {
  const car = roamCar.car, old = roamCar.route;
  const joining = old && roamCar.nodeAt < old.nodes.length - 1
    ? { node: old.nodes[roamCar.nodeAt], came: old.nodes[Math.max(0, roamCar.nodeAt - 1)] }
    : joiningNode(world.graph, car);
  if (!joining) return;
  const seed = Math.floor(world.draw() * 1e9);
  const from = old ? old.nodes[old.nodes.length - 1] : joining.node;
  const afterNode = old ? old.nodes[Math.max(0, old.nodes.length - 2)] : joining.came;
  let { goal, isPark } = pickGoal(world, roamCar, cars, from);
  let nodes = findRoute(world.graph, from, afterNode, goal, seed, world.stats.passes);
  if (!nodes && isPark) {
    cancelPark(roamCar);
    isPark = false;
    const other = randomNode(world.graph, world.draw, car, world.stats.passes);
    nodes = findRoute(world.graph, from, afterNode, other, seed, world.stats.passes);
  }
  if (!nodes) return;
  const keepFrom = old ? roamCar.nodeAt : 0;
  const all = old ? [...old.nodes.slice(keepFrom, -1), ...nodes] : nodes;
  roamCar.route = buildRoute(world.graph, world.level, all, roamCar.vWant,
    isPark ? PARK_END_MPS : roamCar.vWant);
  roamCar.isParkLeg = isPark;
  roamCar.nodeAt = 0;
  roamCar.at = placeOn(roamCar.route, car.x, car.y, 0);
  world.stats.legs++;
  if (isPark) world.stats.parkLegs++;
}

/**
 * The place a leg passes through: a cul-de-sac's visit goes between its two places, any other
 * road a random one.
 * @param world the roaming traffic
 * @param roamCar the car
 * @param from the node the leg starts at
 * @returns the node
 */
function passGoal(world: RoamWorld, roamCar: RoamCar, from: number): number {
  const visit = world.level.learners?.visit;
  return visit ? visitGoal(world.graph, visit, from)
    : randomNode(world.graph, world.draw, roamCar.car, world.stats.passes);
}

/**
 * Where a leg goes: the node a bay's road meets the graph at (a bay picked, when the draw says
 * so and one is free and reachable), else a place to pass through.
 * @param world the roaming traffic
 * @param roamCar the car
 * @param cars everyone
 * @param from the node the leg starts at
 * @returns the node, and whether the leg ends in a bay
 */
function pickGoal(world: RoamWorld, roamCar: RoamCar, cars: TrafficVehicle[], from: number):
  { goal: number; isPark: boolean } {
  // (a cul-de-sac's visitor parks only on its way in: ai/roamVisit.ts)
  const wantsBay = mayParkFrom(world.graph, world.level.learners?.visit, from)
    && world.draw() < (world.level.learners?.parkShare ?? 0)
    && world.clock >= world.planAt && mayPlan(world);
  if (wantsBay) world.planAt = world.clock + PLAN_GAP_S;
  if (wantsBay) notePlan(world);
  const pick = wantsBay && !parkStateOf(roamCar.host).pick
    ? planPark(roamCar.host, roamCar.car as unknown as AiCar,
      { cars: cars as unknown as AiCar[] } as never) : null;
  if (wantsBay && !pick) world.stats.noBay++;
  if (!pick) {
    return { goal: passGoal(world, roamCar, from), isPark: false };
  }
  const keep = keepRoadTo(world.graph, pick.road);
  return { goal: nearestNode(world.graph, pick.road[keep - 2], pick.road[keep - 1]),
    isPark: true };
}

/**
 * Takes back a bay the car picked but cannot be routed to.
 * @param roamCar the car
 */
function cancelPark(roamCar: RoamCar): void {
  const park = parkStateOf(roamCar.host);
  park.pick = null;
  park.phase = 'ring';
  park.attempts--;
  (roamCar.car as unknown as BayCar)._parkBay = null;
}

/**
 * Notes the nodes of the route the car has passed (the roads used) and where it is on its nodes.
 * @param world the roaming traffic
 * @param roamCar the car
 */
function noteNodes(world: RoamWorld, roamCar: RoamCar): void {
  const route = roamCar.route!, nodes = world.graph.nodes, car = roamCar.car;
  const distTo = (index: number) => Math.hypot(nodes[route.nodes[index]].x - car.x,
    nodes[route.nodes[index]].y - car.y);
  let best = roamCar.nodeAt;
  for (let i = best + 1; i < Math.min(route.nodes.length, roamCar.nodeAt + NODE_WINDOW); i++) {
    if (distTo(i) < distTo(best)) best = i;
  }
  // (a node is passed when the car's place on the route moves on to it)
  if (best !== roamCar.nodeAt) {
    const node = route.nodes[best];
    if (distTo(best) < 4 && world.stats.passes[node] < 65535) world.stats.passes[node]++;
  }
  roamCar.nodeAt = best;
}

/**
 * Puts a stuck car back on the roads: where the graph is nearest, nose along it, still.
 * @param world the roaming traffic
 * @param roamCar the car
 */
function putBack(world: RoamWorld, roamCar: RoamCar): void {
  const car = roamCar.car, graph = world.graph;
  // (a spot with no car on it, so the put-back starts no new jam)
  const node = graph.nodes[world.busy ? clearNodeNear(world, roamCar)
    : nearestNode(graph, car.x, car.y)];
  const edge = node.out.find((out) => !out.link) ?? node.out[0];
  const next = graph.nodes[edge.to];
  const heading = Math.atan2(next.y - node.y, next.x - node.x);
  // (on its own side of the road, keeping left, not on the middle line where a car put
  // back the other way would meet it nose to nose)
  const side = world.order ? node.off : 0;
  reset(car, node.x + Math.sin(heading) * side, node.y - Math.cos(heading) * side, heading);
  roamCar.route = null;
  roamCar.stillS = 0;
  roamCar.holdS = 0;
  world.stats.stuckPutBacks++;
  const park = parkStateOf(roamCar.host);
  roamCar.host.state.giveUp = false;
  (car as unknown as BayCar)._parkBay = null;
  park.phase = 'ring';
  park.pick = null;
  park.course = null;
}

/**
 * Notes whether a car is held at a stop line this step, and the tally.
 * @param world the roaming traffic
 * @param roamCar the car
 * @param isHeld whether it is
 * @param dt the step, s
 */
function noteHold(world: RoamWorld, roamCar: RoamCar, isHeld: boolean, dt: number): void {
  if (isHeld && !roamCar.holding) world.stats.holds++;
  if (!isHeld && roamCar.holdS > 0) {
    world.stats.holdEnds++;
    world.stats.holdEndSeconds += roamCar.holdS;
    world.stats.holdMaxS = Math.max(world.stats.holdMaxS, roamCar.holdS);
  }
  roamCar.holding = isHeld;
  if (isHeld && roamCar.holdS > HOLD_MAX_S && roamCar.holdS - dt <= HOLD_MAX_S) {
    world.stats.holdTimeouts++;
  }
  roamCar.holdS = isHeld ? roamCar.holdS + dt : 0;
  if (isHeld) world.stats.holdSeconds += dt;
}

/**
 * Chooses a leg for a car (only a few legs a step, over all the cars: a car without a
 * route waits its turn, one with a route drives on).
 * @param world the roaming traffic
 * @param roamCar the car
 * @param cars everyone
 */
function takeLeg(world: RoamWorld, roamCar: RoamCar, cars: TrafficVehicle[]): void {
  if (world.order && world.legBudget <= 0) return;
  world.legBudget--;
  chooseLeg(world, roamCar, cars);
}

/**
 * Notes the car's place on its route and its nodes (a far car's on every few steps only).
 * @param world the roaming traffic
 * @param roamCar the car
 * @param route its route
 */
function notePlace(world: RoamWorld, roamCar: RoamCar, route: RoutePath): void {
  if (!isDue(world, roamCar)) return;
  roamCar.at = placeOn(route, roamCar.car.x, roamCar.car.y, roamCar.at);
  noteNodes(world, roamCar);
}

/**
 * The drive along the route: the tyres' physics, or a far, free car carried along it
 * (ai/roamLod.ts).
 * @param world the roaming traffic
 * @param roamCar the car
 * @param cars everyone
 * @param cap the speed the neighbours and the gates let it go at, m/s
 * @param dt the step, s
 */
function driveOrRide(world: RoamWorld, roamCar: RoamCar, cars: TrafficVehicle[], cap: number,
  dt: number): void {
  if (rideFar(world, roamCar, cars, cap, dt)) return;
  driveRoute(roamCar, cap, dt);
}

/**
 * A roaming car on its roads for a step: a leg chosen when it has none or its leg is nearly done,
 * the trip into a lot started at the end of a bay leg, else the drive along the route.
 * @param world the roaming traffic
 * @param roamCar the car
 * @param cars everyone
 * @param cap what the neighbours let it go at
 * @param dt the step, s
 */
function roamStep(world: RoamWorld, roamCar: RoamCar, cars: TrafficVehicle[], cap: number,
  dt: number): void {
  const car = roamCar.car, park = parkStateOf(roamCar.host);
  let route = roamCar.route;
  if (!route || (!roamCar.isParkLeg && route.n - roamCar.at < EXTEND_M / route.sp)) {
    takeLeg(world, roamCar, cars);
    route = roamCar.route;
    if (!route) return;
  }
  notePlace(world, roamCar, route);
  const end = route.pts[route.n - 1];
  const isThere = Math.hypot(end.x - car.x, end.y - car.y) < ARRIVE_M
    || roamCar.at >= route.n - 2;
  if (roamCar.isParkLeg && isThere && park.pick) {
    roamCar.route = null;
    roamCar.isParkLeg = false;
    startParkIn(roamCar.host, car as unknown as AiCar);
    return;
  }
  if (world.order) world.order.selfWaitS = roamCar.holdS;
  const line = gateCap(roamCar, cars, !!world.busy, world.order);
  noteHold(world, roamCar, line < cap && line < 1.5 && Math.hypot(car.vx, car.vy) < 1.5, dt);
  driveOrRide(world, roamCar, cars, Math.min(cap, line), dt);
  if (isThere && !roamCar.isParkLeg) roamCar.route = null;
}

/**
 * Whether a car stands untouched in its bay (engine off, still): nothing to step.
 * @param car the car
 * @param phase its parking phase
 * @returns true when asleep
 */
const isAsleepInBay = (car: TrafficVehicle, phase: string): boolean => phase === 'stand'
  && standingState(car) === 'parked' && Math.hypot(car.vx, car.vy) < ASLEEP_MPS;

// what a car looks along for the car in its way: a stand-in for the car that points at its aim
const LOOKER = { x: 0, y: 0, heading: 0, spec: undefined as unknown };

/**
 * The speed the cars in a roaming car's way let it go at, read along the way it is going (the
 * point it steers at), not the way its nose points: a car that has just joined a road, or is held
 * crooked at a line, would else see a car beside its path as ahead of it, and two such cars each
 * waiting for the other would never move.
 * @param world the roaming traffic
 * @param roamCar the car
 * @param cars everyone
 * @returns m/s (Infinity: free)
 */
function pathCap(world: RoamWorld, roamCar: RoamCar, cars: TrafficVehicle[]): number {
  const car = roamCar.car, route = roamCar.route;
  if (!route) return aheadCap(car as unknown as AiCar, cars as unknown as AiCar[]);
  // (the first point AIM_LOOK_M off: a kink in the route's first metres is no direction)
  let aim = route.pts[Math.min(route.n - 1, roamCar.at + 1)];
  for (let i = roamCar.at + 1; i < Math.min(route.n, roamCar.at + AIM_LOOK_PTS); i++) {
    aim = route.pts[i];
    if (Math.hypot(aim.x - car.x, aim.y - car.y) >= AIM_LOOK_M) break;
  }
  const dx = aim.x - car.x, dy = aim.y - car.y;
  LOOKER.x = car.x;
  LOOKER.y = car.y;
  LOOKER.heading = Math.hypot(dx, dy) > 1 ? Math.atan2(dy, dx) : car.heading;
  LOOKER.spec = car.spec;
  // (a car coming the other way with room to pass is not in the way)
  const inWay = world.busy || world.order ? carsInWay(world, LOOKER as never, cars) : cars;
  return aheadCap(LOOKER as unknown as AiCar, inWay as unknown as AiCar[]);
}

/**
 * Whether a car has been still, on the move and not held at a line, for longer than it may be:
 * a car held up by cars waits longer (the busy site puts back only a queue's head, sooner).
 * @param world the roaming traffic
 * @param roamCar the car
 * @returns true when it is to be put back on the road
 */
function isOverdue(world: RoamWorld, roamCar: RoamCar): boolean {
  const patience = roamCar.blocked ? (world.busy ? BUSY_STUCK_S : STUCK_BEHIND_S) : STUCK_S;
  return roamCar.stillS > patience && (!world.busy || isQueueHead(world, roamCar));
}

/**
 * One roaming car's step: the parking machine drives it while it parks or leaves; otherwise it
 * roams.
 * @param world the roaming traffic
 * @param roamCar the car
 * @param cars everyone (the roaming cars, the parked cars near someone, you)
 * @param dt the step, s
 */
function stepOne(world: RoamWorld, roamCar: RoamCar, cars: TrafficVehicle[], dt: number): void {
  const car = roamCar.car;
  // (the cars within 45 m only, and a far car's decision every few steps: ai/roamLod.ts)
  noteFar(world, roamCar);
  let cap = keptCap(world, roamCar)
    ?? keepCap(world, roamCar, pathCap(world, roamCar, carsNear(world, roamCar, cars)));
  roamCar.blocked = cap < 0.5;
  roamCar.host.state.t = world.clock;
  const out = parkMarked(roamCar.host, car as unknown as AiCar,
    { cars: cars as unknown as AiCar[] }, dt);
  const park = parkStateOf(roamCar.host);
  if (out.drive) {
    car.brakeLight = out.drive.brake > 0.05 ? 1 : 0;
    // (a car standing in its bay, untouched, takes no physics: it is asleep as the level's own are)
    if (!isAsleepInBay(car, park.phase)) stepTrafficBody(car, out.drive, dt);
    roamCar.stillS = 0;
    roamCar.holding = false;
    if (park.phase === 'stand' && !roamCar.parkedAt) noteParked(world, roamCar);
    return;
  }
  roamCar.parkedAt = 0;
  roamCar.isLeaving = false;
  if (world.busy && stepYield(world, roamCar, cars, dt)) return;
  cap = Math.min(cap, out.cap);
  roamStep(world, roamCar, cars, cap, dt);
  const still = Math.hypot(car.vx, car.vy) < 0.3;
  roamCar.stillS = still && isMeantMoving(roamCar) ? roamCar.stillS + dt : 0;
  if (isOverdue(world, roamCar) || roamCar.host.state.giveUp) putBack(world, roamCar);
}

/**
 * A place for a car to start: of a few random nodes, the one farthest from every car placed (and
 * from where you start), so the cars begin spread over the whole site.
 * @param graph the graph
 * @param draw a random stream, 0..1
 * @param placed the places taken
 * @returns the node, or null when none is clear of where you start
 */
function farthestNode(graph: RoadGraph, draw: () => number, placed: { x: number; y: number }[]):
  RoadNode | null {
  let best: RoadNode | null = null, bestGap = SPAWN_CLEAR_M;
  for (let tries = 0; tries < START_TRIES; tries++) {
    const node = graph.nodes[Math.floor(draw() * graph.nodes.length) % graph.nodes.length];
    const gap = Math.min(...placed.map((spot) => Math.hypot(node.x - spot.x, node.y - spot.y)));
    if (gap > bestGap) { bestGap = gap; best = node; }
  }
  return best;
}

/**
 * A place for a passing police car: a road point far from you and every car, and the way along.
 * @param world the roaming traffic
 * @param player where you are
 * @returns the place, or null
 */
function copSpot(world: RoamWorld, player: { x: number; y: number }):
  { x: number; y: number; heading: number } | null {
  const placed = [player, ...world.cars.map((roam) => roam.car)];
  const node = farthestNode(world.graph, world.draw, placed);
  const edge = node?.out.find((out) => !out.link);
  if (!node || !edge) return null;
  const next = world.graph.nodes[edge.to];
  return { x: node.x, y: node.y, heading: Math.atan2(next.y - node.y, next.x - node.x) };
}

/**
 * Starts the roaming traffic of a level (none without Level.learners): its cars spread over the
 * roads, clear of where you start.
 * @param ctx the traffic
 * @param level the level
 * @param share the setup's TRAFFIC slider, 0..1 (the middle: the level's own numbers; 0: no cars)
 */
export function startRoam(ctx: TrafficCtx, level: Level, share = TRAFFIC_SHARE_MID): void {
  ctx.roam = undefined;
  const data = level.learners;
  if (!data || share <= 0 || data.off) return;
  // (the slider: its middle is the level's own numbers, the top twice as many)
  const scale = share / TRAFFIC_SHARE_MID;
  // (above the middle the busy site's numbers: ai/roamBusy.ts)
  const busy = busyPlanOf(data, share);
  const moving: [number, number] = busy ? busy.moving
    : [Math.max(1, Math.round(data.moving[0] * scale)),
      Math.max(1, Math.round(data.moving[1] * scale))];
  const graph = roadGraphOf(level);
  if (!graph.nodes.length) return;
  // (the parking's route fields are built now, at the start, not at the first car's decision)
  routeFieldOf(level);
  routeFieldOf(level, true);
  clearTakenBays();
  if (busy) parkExtras(ctx, level, data, busy.extraParked);
  const world: RoamWorld = { cars: [], graph, level, clock: 0, planAt: 0, scratch: [],
    draw: ctx.rnd, moving, busy, inWay: [], byBody: new Map(), legBudget: 0,
    balance: { events: [], topUpAt: 0, moving: 0 },
    stats: { holds: 0, holdSeconds: 0, holdTimeouts: 0, holdEnds: 0, holdEndSeconds: 0,
      holdMaxS: 0, stuckPutBacks: 0, yields: 0,
      wakes: 0, selfWakes: 0, legs: 0, parkLegs: 0, noBay: 0,
      passes: new Uint16Array(graph.nodes.length),
      movingMin: Infinity, movingMax: 0, movingSum: 0, movingSteps: 0, fresh: 0 }, recent: [] };
  const count = data.startMoving ?? moving[0] + Math.floor(ctx.rnd() * (moving[1] - moving[0] + 1));
  const placed: { x: number; y: number }[] = [level.spawn];
  for (let made = 0; made < count; made++) {
    const node = farthestNode(graph, ctx.rnd, placed);
    const edge = node?.out.find((out) => !out.link);
    if (!node || !edge) continue;
    const roamCar = makeRoamCar(ctx, world, null);
    const next = graph.nodes[edge.to];
    reset(roamCar.car, node.x, node.y, Math.atan2(next.y - node.y, next.x - node.x));
    world.cars.push(roamCar);
    placed.push(node);
  }
  world.order = { selfWaitS: 0, waitOf: (car) => {
    const other = world.byBody.get(car as TrafficVehicle);
    return other && other.holding ? other.holdS : 0;
  } };
  ctx.roam = world;
  rebuildCars(ctx);
}

/**
 * One step of the roaming traffic.
 * @param ctx the traffic
 * @param dt the step, s
 * @param player the player's car
 * @param visible the renderer's screen test (a car out of view may be carried)
 */
export function stepRoam(ctx: TrafficCtx, dt: number, player: TrafficVehicle,
  visible?: (x: number, y: number) => boolean): void {
  const world = ctx.roam;
  if (!world) return;
  beginLod(world, ctx, player, visible);
  world.clock += dt;
  stepCop(ctx, world, player, visible, copSpot);
  const cars = world.scratch;
  cars.length = 0;
  cars.push(player, ...ctx.cars);
  world.legBudget = LEGS_PER_STEP;
  if (world.order) {
    world.byBody.clear();
    for (const roamCar of world.cars) world.byBody.set(roamCar.car, roamCar);
  }
  for (let index = 0; index < world.cars.length; index++) {
    if (hasJustLeft(world, world.cars[index], visible)) {
      const old = world.cars[index].car;
      renewCar(ctx, world, index);
      cars[cars.indexOf(old)] = world.cars[index].car;
    }
    const roamCar = world.cars[index];
    if (!isResting(world, roamCar, visible)) stepOne(world, roamCar, cars, dt);
  }
  stepBalance(ctx, world, player);
}
