// ai/trafficDrive.ts: one highway traffic car's step: the lane decisions, the lean away from
// you and the speed to hold; then it is carried (kinematic) or driven by the real physics.
import { SPEEDER_HEADWAY, geo, handOf } from "./trafficCtx.ts";
import type { TrafficCtx } from "./trafficCtx.ts";
import { FIX } from "../core/fixes.ts";
import { crossLanes, leanAway } from "./trafficAcross.ts";
import { findLead, laneDecisions } from "./trafficLane.ts";
import type { DriveEnv } from "./trafficLane.ts";
import { paceOf, stepQuirk } from "./trafficQuirk.ts";
import { carryKinematic, drivePhysics } from "./trafficPhys.ts";
import { driveBroken, mayBreak } from "./trafficBreak.ts";
import { driveSpeeder } from "./trafficSpeeder.ts";
import { edgeOver, isYielding, tuckOncoming, wayPace, yieldSlowing } from "./trafficYield.ts";
import { driveFuelStop } from "./trafficFuel.ts";
import { drivePolice } from "./trafficPolice.ts";
import { driveTrip, signalTrip, tripSlowing } from "./trafficTrips.ts";
import type { TrafficCar, TrafficEnt } from "./types.ts";

// s to meeting a car coming at it in its lane within which the other way's car brakes, the most
// it brakes, and the m it edges toward its own verge then (Deaf Valley: following it,
// it stopped dead in the road - MEASURED, hwracecheck: racers ran into the queue; braking in full
// as it edged over, it spun off - tools/trafficcheck.mjs TWOWAY=1: 92 car-steps off the road)
const MEET_T = 3, MEET_BRAKE = 0.5, MEET_EDGE_M = 0.8;
// m a car has edged toward the hard shoulder (moving over) past which it signals
const EDGE_SIGNAL_M = 0.3;

/** SPEED: cruise, or follow the car ahead; hard braking when a collision is close. */
function speedTarget(ctx: TrafficCtx, slot: TrafficCar, lead: TrafficEnt | null, gap: number,
  boost = 1) {
  let vTarget = slot.vWant * boost, brakeX = 0;
  const dir = slot.dir ?? 1;
  if (dir < 0) slot.bias = 0;
  if (lead && dir < 0 && dir * lead.v < 0) {
    // the other way's car and one coming at it (a racer passing): no following - it brakes and
    // edges over as the meeting nears
    const ttc = gap / Math.max(1, slot.vAl - dir * lead.v);
    if (ttc < MEET_T) {
      brakeX = MEET_BRAKE * (MEET_T - ttc) / MEET_T;
      slot.bias = MEET_EDGE_M;
    }
    return { vTarget, brakeX };
  }
  if (lead) {
    // (the lead's speed this car's way)
    const leadV = dir * lead.v;
    // (a speeder tailgates)
    const { gap0, headway } = ctx.style.driving;
    const wantGap = gap0 + (slot.racer ? SPEEDER_HEADWAY : headway) * Math.max(0, slot.vAl);
    vTarget = Math.min(vTarget, Math.max(0, leadV + (gap - wantGap) * 0.4));
    if (gap < 2.5) vTarget = 0;
    const close = slot.vAl - leadV;
    if (close > 0.5) {
      const ttc = gap / close;
      if (ttc < 2.5) brakeX = Math.min(1, (2.5 - ttc) / 1.8);
    }
  }
  return { vTarget, brakeX };
}

/**
 * The lane decisions of a car's step (the other way's traffic changes lane as ours does past a
 * central reservation, and keeps its lane on a road with none).
 * @param ctx the traffic
 * @param slot the car
 * @param env the step's road
 * @param lead the car ahead, or null
 * @param gap m to it
 * @returns the road it drives on this step
 */
function stepLanes(ctx: TrafficCtx, slot: TrafficCar, env: DriveEnv, lead: TrafficEnt | null,
  gap: number): DriveEnv {
  if ((slot.dir ?? 1) > 0) {
    laneDecisions(ctx, slot, env, lead, gap);
    crossLanes(ctx, slot, env);
    leanAway(slot, env);
    // (in the nearside lane, edged toward the hard shoulder - ai/trafficYield.ts)
    return edgeOver(slot, env, ctx.level!._cfg.shoulder, isYielding(slot, env));
  }
  if (FIX.bothways && geo(ctx).median != null) {
    laneDecisions(ctx, slot, env, lead, gap);
    crossLanes(ctx, slot, env);
  } else if (FIX.moveover && geo(ctx).median == null) {
    // (a two-way road's oncoming car keeps in to its own side for an emergency vehicle coming)
    tuckOncoming(slot, env);
  }
  return env;
}

/** One traffic car's step: decide (lane, lean, speed), then carry it or drive it. */
export function driveOne(ctx: TrafficCtx, slot: TrafficCar, env: DriveEnv) {
  const car = slot.car;
  car._p = { x: car.x, y: car.y, h: car.heading };
  const speed = Math.hypot(car.vx, car.vy);
  // (leaving by a slip road, for fuel, joining from an on-ramp - ai/trafficTrips.ts)
  if (driveTrip(ctx, slot, env, speed)) return;
  // (a car with an issue pulls over and stops; a speeder near a real car is the racing driver's)
  mayBreak(ctx, slot, env);
  if (slot.broke) {
    if (slot.broke.at != null) driveFuelStop(ctx, slot, env, speed);
    else driveBroken(ctx, slot, env, speed);
    return;
  }
  // (a police car waiting, or chasing near a real car: ai/trafficPolice.ts)
  if (slot.police && drivePolice(ctx, slot, env, speed)) return;
  if (slot.racer && slot.phys) {
    driveSpeeder(ctx, slot, env, speed);
    return;
  }
  const { lead, gap } = findLead(slot, env.ents);
  env = stepLanes(ctx, slot, env, lead, gap);
  stepQuirk(slot, env.dt);
  // (an emergency vehicle behind: a gap on its left by speeding up or easing off,
  // ai/trafficYield.ts)
  const way = FIX.moveover ? wayPace(ctx, slot, env, lead, gap) : null;
  const target = speedTarget(ctx, slot, lead, gap, way ? way.boost : 1), brakeX = target.brakeX;
  // (asked over with the lane on its left taken alongside, it eases off to drop in
  // behind - ai/trafficYield.ts)
  // (and one that cannot get across to its exit in time eases off for a gap - 1 with no trip)
  const slowing = way ? Math.min(way.ease, yieldSlowing(slot)) : yieldSlowing(slot);
  const vTarget = target.vTarget * slowing * tripSlowing(slot) * paceOf(slot, env.ents);
  // ---- LOD (MEASURED, tools/_tfprof: applyGround alone is ~17 us per car-step,
  // 18 cars = 0.57 ms a step = a phone frame's budget gone): a car OUT OF VIEW and > PHYS_NEAR
  // m from every real car (you, the AI) is KINEMATIC — the same decisions, then carried
  // along its lane line at its speed (2 m/s^2 up, 7 down, 9 in an emergency). It becomes a
  // real car again before you can see it or touch it.
  if (!slot.phys) carryKinematic(ctx, slot, env, vTarget, brakeX);
  else drivePhysics(ctx, slot, env, speed, vTarget, brakeX);
  // (edging over for someone: its left indicator on)
  if ((slot.edge ?? 0) < -EDGE_SIGNAL_M) car.indicator = -handOf(ctx);
  // (leaving at the slip ahead: its left indicator on)
  signalTrip(slot, handOf(ctx));
}
