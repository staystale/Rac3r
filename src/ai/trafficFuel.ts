// ai/trafficFuel.ts - TRAFFIC AT THE PETROL STATIONS (owner 11-11: "Can traffic
// use petrol stations"): a car of our way that rolled for a roadside station (ai/trafficTrips.ts:
// 5 in 40 of the cars passing one, police cruising too) and is in the nearside lane coming up to
// it (highway/stations.ts: a lay-by's, Deaf Valley's LAST GASP; not a services' - it is off its
// side road) indicates left, slows and pulls onto the forecourt,
// stops beside the pumps (PUMP_S), then pulls out - indicating right, once the nearside lane is
// clear behind it - and drives on; now and then a car put back ahead is one already at the pumps.
// It is a car with an issue that is not broken (ai/trafficBreak.ts: its TrafficBroke, its
// roadside road, PARKED, roadsideFree): its stop is a place, not wherever it slows to a halt.
import { roadFrame, roadPose, roadSpan } from '../highway.ts';
import { reset } from '../vehicle.ts';
import { bitsOf } from '../carbits.ts';
import { geo, handOf } from './trafficCtx.ts';
import type { TrafficCtx } from './trafficCtx.ts';
import type { DriveEnv } from './trafficLane.ts';
import { carryKinematic, drivePhysics } from './trafficPhys.ts';
import { cruise, setSpeed } from './trafficSpawn.ts';
import { roadsideFree } from './trafficBreak.ts';
import type { TrafficCar, TrafficEnt } from './types.ts';
import { slipAhead, stepSlip } from './trafficGarageSlip.ts';
import { START_S, isStanding, parkCar, standingInput, tickStanding } from './standing.ts';

// of the cars put back ahead by a station, the share already at its pumps
const AT_PUMP_SHARE = 0.25;
// s at the pumps, the least and the most
const PUMP_S = [10, 20];
// m ahead of a car a station is chosen, the nearest and the furthest (time to slow)
const CHOOSE_M = [70, 170];
// m toward the road from the station's middle it stops: level with the pumps along the canopy's
// road-side edge, clear of its posts on the way in and out and half seen (under the canopy a car
// is hidden - PHOTOGRAPHED: at 2.6 m in, beside the island, it was out of sight; world/
// desertjunk.ts GAS_CANOPY 8 m deep round 1 m in, GAS_POSTS 4 m in); m past its edge a roadside
// station's middle can be (a lay-by's at 10 m, Deaf Valley's apron 10 m; a services' is further)
const PUMP_IN_M = 5.2, ROADSIDE_M = 14;
// m before the station's middle the forecourt begins (its lay-by's flat half + taper: highway/
// laybys.ts STATION_FLAT_M / 2 + STATION_TAPER_M), and before it the car is all the way across
const TAPER_M = 37, ACROSS_M = 10;
// m/s it comes onto the forecourt at; m/s^2 it slows at on the road and brakes at to the pump;
// m/s^2 it pulls away at
const IN_MS = 8, SLOW_MS2 = 2.5, STOP_MS2 = 3, AWAY_MS2 = 2;
// m of the nearside lane behind it (and ahead) that must be clear for it to pull out
const CLEAR_BEHIND_M = 70, CLEAR_AHEAD_M = 20, CLEAR_ACROSS_M = 2.4;
// s of the speed between them a car coming up behind must still have in hand as it joins, and m
const CLOSING_S = 3, JOIN_GAP_M = 15;
// s from the pump to the lane (its start, then the forecourt's length pulling away), and m/s there
const JOIN_S = START_S + Math.sqrt(2 * TAPER_M / AWAY_MS2), JOIN_MS = Math.sqrt(2 * TAPER_M
  * AWAY_MS2);

/** The roadside stations on our side: each one's middle's road s and its offset, m. */
export interface Station { s: number; off: number }
// the stations by road (the props seen last), and the road's end then (a new stretch: looked again)
const STATIONS = new WeakMap<object, { end: number; list: Station[] }>();

/**
 * The roadside stations on our side of the road loaded now (looked for again as the road grows).
 * @param ctx the traffic
 * @returns their middles (s, off), m
 */
export function stationsOf(ctx: TrafficCtx): Station[] {
  const level = ctx.level!, end = roadSpan(level).s1;
  let known = STATIONS.get(level);
  if (known && known.end === end) return known.list;
  const half = geo(ctx).hw, list: Station[] = [];
  for (const prop of level.props) {
    if (prop.kind !== 'gasstation' || prop._s == null) continue;
    const frame = roadFrame(level, prop.x, prop.y, prop._s);
    if (frame && frame.off < 0 && -frame.off < half + ROADSIDE_M)
      list.push({ s: frame.s, off: frame.off });
  }
  STATIONS.set(level, known = { end, list });
  return known.list;
}

/**
 * Whether a station is near enough ahead of a car to pull in for it (CHOOSE_M: time to slow).
 * @param slot the car
 * @param station the station
 * @returns in reach
 */
export const inPullInReach = (slot: TrafficCar, station: Station) =>
  station.s - slot.s > CHOOSE_M[0] && station.s - slot.s < CHOOSE_M[1];

/**
 * Whether a car is too near a station (or past it) to pull in for it now.
 * @param slot the car
 * @param station the station
 * @returns too near
 */
export const pastPullIn = (slot: TrafficCar, station: Station) =>
  station.s - slot.s <= CHOOSE_M[0];

/**
 * Whether another car is already pulling in at (or out of) a station's pumps - two
 * pulling in at once met at the pumps (MEASURED, tools/scratch/_hwtrips.mjs DEBUG=1).
 * @param ents everyone on the road
 * @param slot the car asking
 * @param dist the station's road s, m
 * @returns one is
 */
const isBoundFor = (ents: TrafficEnt[], slot: TrafficCar, dist: number) =>
  ents.some((ent) => ent.t && ent.t !== slot && ent.t.broke?.at === dist);

/**
 * A car pulls in at a station's pumps, if they are free: its stop begun.
 * @param ctx the traffic
 * @param slot the car
 * @param env the step's road
 * @param station the station
 * @returns pulling in
 */
export function pullIn(ctx: TrafficCtx, slot: TrafficCar, env: DriveEnv, station: Station) {
  const stopOff = station.off + PUMP_IN_M;
  if (!roadsideFree(env.ents, station.s, stopOff)) return false;
  if (isBoundFor(env.ents, slot, station.s)) return false;
  slot.broke = { stopOff, v: slot.vAl, off: slot.off, stopped: false, at: station.s,
    wait: PUMP_S[0] + ctx.rnd() * (PUMP_S[1] - PUMP_S[0]), out: false };
  return true;
}

/**
 * A car just put back ahead by a roadside station, now and then (AT_PUMP_SHARE) put at its pumps,
 * stopped.
 * @param ctx the traffic
 * @param slot the car
 * @param ents everyone on the road
 * @returns put there
 */
export function mayPlaceAtPump(ctx: TrafficCtx, slot: TrafficCar, ents: TrafficEnt[]): boolean {
  const station = stationsOf(ctx).find((each) => Math.abs(each.s - slot.s) < CHOOSE_M[1]);
  // (never an electric car: the dice still roll)
  if (!station || ctx.rnd() >= AT_PUMP_SHARE || bitsOf(String(slot.car.spec.id)).electric)
    return false;
  const stopOff = station.off + PUMP_IN_M;
  if (!roadsideFree(ents, station.s, stopOff) || isBoundFor(ents, slot, station.s)) return false;
  const pose = roadPose(ctx.level!, station.s, stopOff);
  reset(slot.car, pose.x, pose.y, pose.h);
  setSpeed(slot, 0);
  Object.assign(slot, { lane: 0, laneT: 0, laneOff: stopOff, s: station.s, off: stopOff,
    kOff: stopOff, stationAt: station.s, broke: { stopOff, v: 0, off: stopOff, stopped: true,
      at: station.s, wait: PUMP_S[0] + ctx.rnd() * (PUMP_S[1] - PUMP_S[0]), out: false } });
  return true;
}

/**
 * Whether the nearside lane is clear for a car pulling out: no one in it from CLEAR_BEHIND_M
 * behind to CLEAR_AHEAD_M ahead, nor coming up too fast to follow it as it joins.
 * @param slot the car
 * @param env the step's road
 * @returns clear
 */
const laneFree = (slot: TrafficCar, env: DriveEnv) => !env.ents.some((ent) => {
  if (ent.car === slot.car || Math.abs(ent.off - env.centres[0]) >= CLEAR_ACROSS_M) return false;
  const gap = ent.s - slot.s;
  if (gap > -CLEAR_BEHIND_M) return gap < CLEAR_AHEAD_M;
  // (where it will be, from where this car joins, by then)
  const then = gap + ent.v * JOIN_S - TAPER_M;
  return then < CLEAR_AHEAD_M && then > -(JOIN_GAP_M + Math.max(0, ent.v - JOIN_MS) * CLOSING_S);
});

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
 * A fuel stop's offset and speed for the step: in - slowing to IN_MS by the forecourt, eased across
 * it, braking to the pump; at the pump - waiting, then out once the lane is clear; out - pulling
 * away, eased back across into the nearside lane, done there.
 * @param ctx the traffic
 * @param slot the car (its broke: the stop)
 * @param env the step's road
 * @returns true when it is back in the lane (the stop over)
 */
function stepStop(ctx: TrafficCtx, slot: TrafficCar, env: DriveEnv): boolean {
  const stop = slot.broke!, toGo = stop.at! - slot.s, lane = env.centres[0];
  const slip = slipAhead(ctx, stop);
  if (stop.out && slip) return stepSlip(slot, env, slip);
  if (stop.out) {
    const share = eased((-toGo - ACROSS_M) / (TAPER_M - ACROSS_M));
    stop.off = stop.stopOff + (lane - stop.stopOff) * share;
    stop.v = Math.min(slot.vWant, stop.v + AWAY_MS2 * env.dt);
    return share >= 1;
  }
  if (stop.stopped) {
    // (its engine is off; the timer wakes it once the lane is clear - with a slip road out at once:
    // it looks as it joins - then 1 s to start)
    stop.v = 0;
    // (parked at the end of this step, once: until then it waits)
    if (isStanding(slot.car) && tickStanding(slot.car, env.dt, !!slip || laneFree(slot, env))
      === 'driving') {
      stop.out = true;
      stop.stopped = false;
    }
    return false;
  }
  stop.off = lane + (stop.stopOff - lane) * eased((TAPER_M - toGo) / (TAPER_M - ACROSS_M));
  const cap = toGo > TAPER_M ? Math.sqrt(IN_MS * IN_MS + 2 * SLOW_MS2 * (toGo - TAPER_M))
    : Math.min(IN_MS, Math.sqrt(2 * STOP_MS2 * Math.max(0, toGo)));
  stop.v = Math.min(stop.v, cap);
  stop.stopped = toGo < 1.5 && slot.vAl < 0.5;
  return false;
}

/**
 * A car stopping for fuel, this step: its stop's offset and speed (stepStop), driven or carried
 * along them on its road reaching the forecourt; its left indicator on going in, its right going
 * out, none at the pump (parked, no brake lights, no hazards: it is not broken). Back in the lane,
 * it is traffic again.
 * @param ctx the traffic
 * @param slot the car
 * @param env the step's road
 * @param speed its speed, m/s
 */
export function driveFuelStop(ctx: TrafficCtx, slot: TrafficCar, env: DriveEnv, speed: number) {
  const stop = slot.broke!, done = stepStop(ctx, slot, env);
  slot.laneOff = stop.off;
  slot.laneT = slot.lane;
  slot.bias = 0;
  const forecourt = { ...env, minOff: Math.min(env.minOff, stop.stopOff) };
  if (!slot.phys) {
    // (carried: on the stop's own eased line - the carried drift is a lane change's, too slow)
    slot.kOff = stop.off;
    carryKinematic(ctx, slot, forecourt, stop.v, 0);
  } else drivePhysics(ctx, slot, forecourt, speed, stop.v, 0,
    stop.stopped ? standingInput(slot.car) : undefined);
  const car = slot.car;
  // (the wait, less the start's own second: the car pulls out when it did before)
  if (stop.stopped && !isStanding(car))
    parkCar(car, { timer: Math.max(0, (stop.wait ?? 0) - START_S) }, 'fuel');
  car.indicator = stop.stopped ? 0 : (stop.out ? 1 : -1) * handOf(ctx);
  car.hazard = slot.wreck;
  if (stop.stopped) car.brakeLight = 0;
  if (!done) return;
  slot.broke = null;
  slot.laneOff = env.centres[0];
  slot.vWant = slot.quick ? slot.vWant : cruise(ctx, 0, env.laneCount);
  car.indicator = 0;
}
