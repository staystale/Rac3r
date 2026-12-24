// ai/trafficGarageSlip.ts - A GARAGE'S SLIP ROAD OUT (?garageslip; highway/laybys.ts stationSlip):
// a car leaving the pumps of a dual carriageway's garage crosses the forecourt to the slip's lane,
// builds speed along it, indicating, and joins the nearside lane once there is a gap - or waits at
// the lane's end for one.
import { stationSlip } from '../highway/laybys.ts';
import type { TrafficCtx } from './trafficCtx.ts';
import type { DriveEnv } from './trafficLane.ts';
import type { TrafficBroke, TrafficCar } from './types.ts';

// m past the station's middle: it begins across to the slip's lane, is in it, may first join
const ACROSS_FROM_M = 8, ACROSS_TILL_M = 38, JOIN_FROM_M = 80;
// m/s^2 it pulls away at, and slows at for the lane's end or a car on the slip; m kept to that car
const AWAY_MS2 = 2, SLOW_MS2 = 3, KEEP_M = 8;
// m of road it takes to move across into the nearside lane (at a walk: the least)
const MERGE_M = 45, MERGE_LEAST_M = 18;
// m clear ahead and behind to join, plus CLOSING_S s of the speed between them; m from the lane's
// middle a car is in it
const GAP_M = 15, CLOSING_S = 3, IN_LANE_M = 2.4;

/** The slip road out of the station a car is leaving: m past its middle, and its offset. */
interface GarageSlip { past: number; off: number; laneTill: number }

/**
 * The slip road out of the station of a fuel stop, on a road whose stations have one.
 * @param ctx the traffic
 * @param stop the fuel stop
 * @returns the slip (past: filled in by stepSlip), or null
 */
export function slipAhead(ctx: TrafficCtx, stop: TrafficBroke): GarageSlip | null {
  const slip = stop.at == null ? null : stationSlip(ctx.level!);
  return slip && { past: 0, off: -(ctx.level!._hw.geo.hw + slip.wide / 2),
    laneTill: slip.laneTill };
}

/**
 * A share 0..1 eased (smoothstep).
 * @param share the share
 * @returns eased
 */
const eased = (share: number) => {
  const clamped = Math.max(0, Math.min(1, share));
  return clamped * clamped * (3 - 2 * clamped);
};

/**
 * Whether the nearside lane has a gap for the car now, by its speed and theirs.
 * @param slot the car
 * @param env the step's road
 * @returns a gap
 */
const hasGap = (slot: TrafficCar, env: DriveEnv) => !env.ents.some((ent) => {
  const isMovingIn = !!ent.t && ent.t.laneT === 0 && ent.t.lane === 1;
  if (ent.car === slot.car || (Math.abs(ent.off - env.centres[0]) > IN_LANE_M && !isMovingIn))
    return false;
  const gap = ent.s - slot.s, faster = ent.v - slot.vAl;
  return gap < GAP_M + Math.max(0, -faster) * CLOSING_S
    && gap > -(GAP_M + Math.max(0, faster) * CLOSING_S);
});

/**
 * The most speed that still stops short of what is ahead on the slip: a car in its path, and,
 * until it is joining, the lane's end.
 * @param slot the car
 * @param env the step's road
 * @param toEnd m to the lane's end
 * @returns m/s
 */
function slipSpeedCap(slot: TrafficCar, env: DriveEnv, toEnd: number): number {
  let room = slot.broke!.joinAt == null ? toEnd : Infinity;
  for (const ent of env.ents) {
    const gap = ent.s - slot.s;
    if (ent.car === slot.car || gap <= 0 || Math.abs(ent.off - slot.off) > IN_LANE_M) continue;
    // (a car moving on: its own stopping distance is room too)
    room = Math.min(room, gap - KEEP_M + Math.max(0, ent.v) ** 2 / (2 * SLOW_MS2));
  }
  return Math.sqrt(2 * SLOW_MS2 * Math.max(0, room));
}

/**
 * One step of a car leaving by the slip road: its offset and speed (its stop's off, v).
 * @param slot the car
 * @param env the step's road
 * @param slip the slip road
 * @returns true when it is in the nearside lane
 */
export function stepSlip(slot: TrafficCar, env: DriveEnv, slip: GarageSlip): boolean {
  const stop = slot.broke!, past = slot.s - stop.at!;
  if (stop.joinAt == null && past > JOIN_FROM_M && hasGap(slot, env)) {
    stop.joinAt = past;
    stop.joinM = Math.max(MERGE_LEAST_M, Math.min(MERGE_M, slot.vAl * 3));
  }
  stop.off = stop.stopOff + (slip.off - stop.stopOff)
    * eased((past - ACROSS_FROM_M) / (ACROSS_TILL_M - ACROSS_FROM_M));
  const share = stop.joinAt == null ? 0 : eased((past - stop.joinAt) / stop.joinM!);
  stop.off += (env.centres[0] - stop.off) * share;
  stop.v = Math.min(slot.vWant, stop.v + AWAY_MS2 * env.dt,
    slipSpeedCap(slot, env, slip.laneTill - past));
  return share >= 1;
}
