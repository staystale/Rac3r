// ai/trafficLane.ts: a highway traffic car's lane decisions each step: the car ahead, choosing
// a lane (overtake, keep left, for no reason), indicating, drifting across, aborting, and the
// lean away from you.
import { CROSS_T, SPEEDER_IND, SPEEDER_LOOK_M } from "./trafficCtx.ts";
import type { TrafficCtx } from "./trafficCtx.ts";
import type { TrafficCar, TrafficEnt } from "./types.ts";
import { WOBBLE_LATE } from "./trafficQuirk.ts";
import { isYielding, yieldLane } from "./trafficYield.ts";

/** What every car's step shares: the step, everyone on the road and the road's lanes. */
export interface DriveEnv {
  dt: number;
  ents: TrafficEnt[];
  centres: number[];
  laneCount: number;
  minOff: number;
  maxOff: number;
  overrun?: number;   // m past its nearside limit a weaving driver may swing, onto a hard shoulder
}

// m ahead a car looks for one to follow, the least; a fast one as far as it needs to stop behind a
// standing queue: REACT_S of its speed, then braking at STOP_MS2 (MEASURED, trafficcheck dual: at
// 90-178 km/h 110 m was too late)
const LOOK_M = 110, REACT_S = 1.1, STOP_MS2 = 6.5;

/** The car ahead in my path (my lane line, or where I am now while crossing). */
export function findLead(slot: TrafficCar, ents: TrafficEnt[]) {
  const car = slot.car;
  let lead: TrafficEnt | null = null, gap = Infinity;
  const look = Math.max(LOOK_M, slot.vAl * REACT_S + slot.vAl ** 2 / (2 * STOP_MS2));
  for (const ent of ents) {
    if (ent.car === car) continue;
    // (ahead its own way: the other way's traffic looks down the road)
    const ahead = (slot.dir ?? 1) * (ent.s - slot.s);
    if (ahead <= 0 || ahead > look) continue;
    if (Math.min(Math.abs(ent.off - slot.laneOff), Math.abs(ent.off - slot.off)) > 2.3) continue;
    const bumperGap = ahead - (car.spec.len + ent.car.spec.len) / 2;
    if (bumperGap < gap) {
      gap = bumperGap;
      lead = ent;
    }
  }
  return { lead, gap };
}

/**
 * CLEAR for the WHOLE manoeuvre (MEASURED, trafficcheck: a ~26 m look back let
 * a car 25 km/h faster arrive alongside during the ~5 s it takes to indicate + cross ->
 * traffic-on-traffic crashes): room ahead for a slower car, and a car behind must
 * not be able to close the gap within CROSS_T
 */
function laneClear(slot: TrafficCar, env: DriveEnv, laneNo: number) {
  if (laneNo < 0 || laneNo >= env.laneCount) return false;
  // a lane someone is MOVING INTO is taken too (MEASURED: two cars from lanes 0 and 2
  // both took the empty middle lane at once)
  for (const ent of env.ents) {
    if (ent.car === slot.car
      || (Math.abs(ent.off - env.centres[laneNo]) > 2.4 && !(ent.t && ent.t.laneT === laneNo)))
      continue;
    const dir = slot.dir ?? 1, ahead = dir * (ent.s - slot.s), rel = slot.vAl - dir * ent.v;
    if (ahead < 14 + Math.max(0, rel) * 3 && ahead > -(12 + Math.max(0, -rel) * CROSS_T))
      return false;
  }
  return true;
}

/**
 * Whether a car is going for a slip road or a station ahead, still on the road
 * (ai/trafficTrips.ts).
 * @param slot the car
 * @returns it wants the nearside lane
 */
const wantsNearside = (slot: TrafficCar) => !!slot.trip && slot.trip.kind !== 'join'
  && !slot.trip.path;

/**
 * The lane a car must take whatever else: moving over for a police car or a flash (to its left,
 * never to its right); leaving by the slip ahead or going for fuel (over to the nearside lane, and
 * kept there).
 * @param slot the car
 * @param env the step's road
 * @returns the lane to move to, null to stay, undefined when nothing holds it
 */
function heldLane(slot: TrafficCar, env: DriveEnv): number | null | undefined {
  if (isYielding(slot, env)) return yieldLane(slot, (laneNo) => laneClear(slot, env, laneNo));
  if (!wantsNearside(slot)) return undefined;
  return slot.lane > 0 && laneClear(slot, env, slot.lane - 1) ? slot.lane - 1 : null;
}

/** Is a car slower than I want to go ahead of me in that lane? */
function slowIn(slot: TrafficCar, env: DriveEnv, laneNo: number) {
  for (const ent of env.ents) {
    if (ent.car === slot.car || Math.abs(ent.off - env.centres[laneNo]) > 2.0) continue;
    const dir = slot.dir ?? 1, ahead = dir * (ent.s - slot.s);
    if (ahead > 0 && ahead < 70 && dir * ent.v < slot.vWant - 2) return true;
  }
  return false;
}

/**
 * Blocked by a slower car: overtake on the right, else rarely on the left (a speeder either
 * side).
 */
function overtakeLane(ctx: TrafficCtx, slot: TrafficCar, env: DriveEnv) {
  // (a rig overtakes into the middle lane at most - ai/trafficRig.ts)
  if (slot.rig) return slot.lane < 1 && laneClear(slot, env, slot.lane + 1) ? slot.lane + 1 : null;
  if (laneClear(slot, env, slot.lane + 1)) return slot.lane + 1;
  if (slot.racer) return laneClear(slot, env, slot.lane - 1) ? slot.lane - 1 : null;
  return ctx.rnd() < ctx.style.driving.overtake && laneClear(slot, env, slot.lane - 1)
    && !slowIn(slot, env, slot.lane - 1)
    ? slot.lane - 1 : null;
}

/**
 * Whether the car ahead holds a car up: slower than it wants to go, and near.
 * @param slot the car
 * @param lead the car ahead, or null
 * @param gap m to it
 * @returns held up
 */
const isHeldUp = (slot: TrafficCar, lead: TrafficEnt | null, gap: number): boolean =>
  !!lead && (slot.dir ?? 1) * lead.v < slot.vWant - 3 && gap < (slot.racer ? SPEEDER_LOOK_M : 45);

/**
 * Pick a lane to move to (or none): move over, overtake, keep left, or now and then
 * for no reason.
 */
function chooseLane(
  ctx: TrafficCtx, slot: TrafficCar, env: DriveEnv, lead: TrafficEnt | null, gap: number,
) {
  const rnd = ctx.rnd;
  const held = heldLane(slot, env);
  if (held !== undefined) return held;
  const blocked = isHeldUp(slot, lead, gap);
  let goLane: number | null = null;
  if (blocked) goLane = overtakeLane(ctx, slot, env);
  else if (slot.lane > 0 && slot.keepLeftT > 8 && laneClear(slot, env, slot.lane - 1)
    && !slowIn(slot, env, slot.lane - 1)) goLane = slot.lane - 1;   // keep left
  // now and then, for no reason
  else if (env.laneCount > 1 && !slot.rig && rnd() < ctx.style.driving.laneChange) {
    const laneNo = slot.lane + (rnd() < 0.5 ? 1 : -1);
    if (laneClear(slot, env, laneNo)) goLane = laneNo;
  }
  return goLane;
}
/** LANE DECISIONS, a few times a second. */
export function laneDecisions(
  ctx: TrafficCtx, slot: TrafficCar, env: DriveEnv, lead: TrafficEnt | null, gap: number,
) {
  if (!((slot.think -= env.dt) <= 0 && !slot.wreck)) return;
  slot.think = (0.25 + ctx.rnd() * 0.15) * (slot.quirk?.kind === 'wobble' ? WOBBLE_LATE : 1);
  slot.keepLeftT += 0.3;
  if (slot.laneT === slot.lane) {
    const goLane = chooseLane(ctx, slot, env, lead, gap);
    if (goLane != null) {
      slot.laneT = goLane;
      slot.ind = Math.sign(goLane - slot.lane);
      slot.indT = slot.racer ? SPEEDER_IND : ctx.style.driving.indicateS;
    }
  } else if (slot.indT > 0 && !laneClear(slot, env, slot.laneT)) {   // changed its mind
    slot.laneT = slot.lane;
    slot.ind = 0;
  }
}
