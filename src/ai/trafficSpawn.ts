// ai/trafficSpawn.ts: how the highway traffic puts cars on the road: picking a model and
// paint, placing a fresh car, finding a free off-screen spot, restarting and clearing room.
import { makeCar, reset } from "../vehicle.ts";
import { ROSTER } from "../cars.ts";
import { roadFrame, roadPose, roadSpan } from "../highway.ts";
import type { TrafficCar, TrafficVehicle } from "./types.ts";
import { CHASE_BEHIND, OWN_PAINT, PAINTS, SPAWN_AHEAD, SPAWN_BEHIND, VEH, geo, inService }
  from "./trafficCtx.ts";
import { mixed } from "./trafficStyle.ts";
import { bridgeCarBodies } from "./trafficBridge.ts";
import type { TrafficCtx, VisFn } from "./trafficCtx.ts";

/** A random row of a weighted table (the weight is the last column). */
export function pick<T extends (string | number)[]>(ctx: TrafficCtx, tab: T[]): T {
  let roll = ctx.rnd() * tab.reduce((sum, row) => sum + (row[row.length - 1] as number), 0);
  for (const row of tab) {
    roll -= row[row.length - 1] as number;
    if (roll <= 0) return row;
  }
  return tab[0];
}

/** Cruise speed by lane: the left lane slowest (UK: keep left unless overtaking). */
export function cruise(ctx: TrafficCtx, lane: number, laneCount: number) {
  return (
    90 + ctx.style.driving.cruiseKmh + (laneCount > 1 ? lane / (laneCount - 1) : 0.5) * 12
    + ctx.rnd() * 8
  ) / 3.6;
}

/** A car placed already moving gets the gear (and revs) that speed needs. */
export function gearFor(car: TrafficVehicle, speed: number) {
  const spec = car.spec, rpmAt = (gearNo: number) => (
    (speed / spec.wheelR) * spec.gears[gearNo - 1] * spec.finalDrive * 60 / (2 * Math.PI)
  );
  let best = 1;
  for (let gearNo = 1; gearNo <= spec.gears.length; gearNo++)
    if (rpmAt(gearNo) > spec.downshiftRpm * 1.15) best = gearNo;
  car.gear = best;
  car.rpm = Math.max(spec.idleRpm, Math.min(spec.redline, rpmAt(best)));
}

/**
 * A car's way along the road: 1 ours, -1 the other way's.
 * @param slot the car
 * @returns 1 or -1
 */
export const dirOf = (slot: { dir?: number }) => slot.dir ?? 1;

/**
 * The lanes a way's traffic drives (the other way's, its nearside first).
 * @param ctx the traffic
 * @param dir 1 our way, -1 the other way
 * @returns the lanes' offsets, m
 */
export const lanesOf = (ctx: TrafficCtx, dir = 1) =>
  (dir < 0 ? geo(ctx).oncoming : geo(ctx).own);

/**
 * A car whose numbers went bad (NaN) mended as the player's is (game/sim.ts
 * recoverCar): put back where it was at the start of the step (car._p, ai/trafficDrive.ts), on its
 * wheels, facing that way at its road speed, and handed back to the traffic (its road place read
 * again). Without a sound pose to go back to, false: the caller parks it (the traffic's own
 * off-screen respawn).
 * @param ctx the traffic
 * @param slot the broken car's slot
 * @returns it was mended
 */
export function mendBroken(ctx: TrafficCtx, slot: TrafficCar): boolean {
  const car = slot.car, pose = car._p;
  if (!pose || !Number.isFinite(pose.x + pose.y + pose.h) || !ctx.level) return false;
  const frame = roadFrame(ctx.level, pose.x, pose.y, null);
  if (!frame || !Number.isFinite(frame.s)) return false;
  const speed = Number.isFinite(slot.vAl) ? Math.max(0, slot.vAl) : 0;
  reset(car, pose.x, pose.y, pose.h);
  car.vx = Math.cos(pose.h) * speed;
  car.vy = Math.sin(pose.h) * speed;
  gearFor(car, speed);
  Object.assign(slot, { s: frame.s, vAl: speed, kOff: null, kin: false });
  return true;
}

/** Fill a slot with a fresh random car at road distance dist in lane, doing speed. */
export function fresh(
  ctx: TrafficCtx, slot: TrafficCar, dist: number, lane: number, speed: number, dir = 1,
) {
  const car = newTrafficVehicle(ctx);
  const lanes = lanesOf(ctx, dir), off = lanes[lane], pose = roadPose(ctx.level!, dist, off),
    heading = pose.h + (dir < 0 ? Math.PI : 0);
  reset(car, pose.x, pose.y, heading);
  car.vx = Math.cos(heading) * speed;
  car.vy = Math.sin(heading) * speed;
  gearFor(car, speed);
  Object.assign(slot, {
    car, lane, laneT: lane, laneOff: off, bias: 0,
    vWant: cruise(ctx, lane, lanes.length), s: dist, off, vAl: speed,
    ind: 0, indT: 0, think: ctx.rnd() * 0.3, keepLeftT: 0, wreck: false, deadT: 0,
    parked: false, kOff: null, kin: false, phys: true, dir, quick: false, quirk: null,
    racer: null, broke: null,
    police: null, rig: false,
    // (nor the last car's flashes, its moving over or its time stuck)
    yieldT: 0, edge: 0, flashBy: undefined, stuckGoT: 0,
  });
  // (a new car has no trip - ai/trafficTrips.ts)
  if (slot.trip) slot.trip = null;
  return slot;
}

/**
 * A road car for the traffic: a model and a paint picked by their weights, its aids as its spec.
 * @param ctx the traffic
 * @returns the car (not placed)
 */
export function newTrafficVehicle(ctx: TrafficCtx): TrafficVehicle {
  // (the table of what can be dealt now is mixed, so a style's class share is of that)
  const dealable = VEH.filter(([candId]) =>
    ROSTER.some((entry) => entry.id === candId)
      && inService(candId)),
    ids = mixed(dealable, ctx.style.mix),
    [vehId] = pick(ctx, ids), paintIdx = PAINTS.indexOf(pick(ctx, PAINTS)),
    [paint, trim] = PAINTS[paintIdx];
  const car: TrafficVehicle = makeCar(vehId);
  // (a vehicle in its own paint keeps it - the dice still roll, so the rest run the same)
  if (!OWN_PAINT.has(vehId)) car.spec = { ...car.spec, id: vehId + '#t' + paintIdx, paint, trim };
  else car.spec = { ...car.spec, id: vehId + '#t' };
  car.traffic = true;
  car.absOn = !!(car.spec.aids && car.spec.aids.abs);
  car.tcsOn = !!(car.spec.aids && car.spec.aids.tcs);
  return car;
}

/**
 * A placed car put moving at speed along its heading, its gear and revs for it.
 * @param slot the car
 * @param speed m/s
 */
export function setSpeed(slot: TrafficCar, speed: number) {
  const car = slot.car;
  car.vx = Math.cos(car.heading) * speed;
  car.vy = Math.sin(car.heading) * speed;
  slot.vAl = speed;
  gearFor(car, speed);
}

/** Rebuild the live car list from the slots that are not parked. */
export function rebuildCars(ctx: TrafficCtx) {
  ctx.cars.length = 0;
  ctx.ourSide.length = 0;
  const median = ctx.level?._hw?.geo.median ?? null;
  for (const slot of ctx.list) {
    if (slot.parked) continue;
    ctx.cars.push(slot.car);
    if (median == null || dirOf(slot) > 0) ctx.ourSide.push(slot.car);
    // (a rig's trailer is a body of the traffic too - ai/trafficRig.ts)
    const trailer = slot.rig
      ? (slot.car as { trailer?: TrafficVehicle }).trailer : null;
    if (trailer) {
      ctx.cars.push(trailer);
      if (median == null || dirOf(slot) > 0) ctx.ourSide.push(trailer);
    }
  }
  pushOwnCars(ctx);
}

/**
 * Puts the cars beside the slots into the live list: the bridges' cars, the wrecks, the parked
 * cars near someone and the roaming ones; the yard cars in view that are not bodies go to the
 * drawn-only list. Loops over the arrays that are kept: it makes no garbage of its own.
 * @param ctx the traffic
 */
function pushOwnCars(ctx: TrafficCtx): void {
  const bridged = bridgeCarBodies(ctx), wrecks = ctx.wrecks || [], parked = ctx.parked || [];
  for (let index = 0; index < bridged.length; index++) ctx.cars.push(bridged[index]);
  for (let index = 0; index < wrecks.length; index++) ctx.cars.push(wrecks[index]);
  const standing = ctx.standing ?? (ctx.standing = []);
  standing.length = 0;
  for (let index = 0; index < parked.length; index++) {
    const entry = parked[index];
    if (entry.live) ctx.cars.push(entry.car);
    else if (entry.shown) standing.push(entry.car);
  }
  const roaming = ctx.roam?.cars ?? [];
  for (let index = 0; index < roaming.length; index++) ctx.cars.push(roaming[index].car);
}

/**
 * Room for a car in `lane` at road distance dist? (nobody within `ahead` m in front /
 * `behind` m behind, in that lane)
 */
export function roomAt(
  ctx: TrafficCtx, ents: { s: number; off: number }[], dist: number, lane: number,
  ahead = 30, behind = 30, dir = 1,
) {
  const centre = lanesOf(ctx, dir)[lane];
  for (const ent of ents)
    if (Math.abs(ent.off - centre) < 2.6 && ent.s - dist < ahead && dist - ent.s < behind)
      return false;
  return true;
}

/**
 * A free OFF-SCREEN spot ahead of / behind playerS ('chase': CHASE_BEHIND behind, a police car
 * sent after you); null if there is none this step (try again next step).
 */
// m ahead your way's traffic is put back: as near as out of sight lets (the
// oncoming way's SPAWN_AHEAD) - MEASURED, tools/scratch/_trafficsides.mjs (a single carriageway,
// traffic 0.6): put back 300-470 m ahead, your way's cars kept about your speed out of sight
// ahead - 1.9 of them within 300 m of you on average, the other way's 3.2
const OWN_AHEAD = [140, 300];

export function spot(
  ctx: TrafficCtx, ents: { s: number; off: number }[], playerS: number, from: string,
  vis: VisFn, dir = 1,
) {
  const { s0: roadStart, s1: roadEnd } = roadSpan(ctx.level!),
    [near, far] = from === 'ahead' ? (dir > 0 ? OWN_AHEAD : SPAWN_AHEAD)
      : from === 'chase' ? CHASE_BEHIND : SPAWN_BEHIND,
    lanes = lanesOf(ctx, dir), laneCount = lanes.length;
  for (let attempt = 0; attempt < 8; attempt++) {
    const dist = playerS + (from === 'ahead' ? 1 : -1) * (near + ctx.rnd() * (far - near)),
      lane = (ctx.rnd() * laneCount) | 0;
    if (dist < roadStart + 60 || dist > roadEnd - 60
      || !roomAt(ctx, ents, dist, lane, 30, 30, dir)) continue;
    const pose = roadPose(ctx.level!, dist, lanes[lane]);
    if (vis(pose.x, pose.y, dist)) continue;
    return { s: dist, lane };
  }
  return null;
}
