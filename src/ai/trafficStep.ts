// ai/trafficStep.ts: one physics step of the highway traffic: everyone in road coordinates,
// recycling the cars that are out of view, the physics / kinematic choice, and driving each car.
import { roadFrame, roadSpan } from "../highway.ts";
import { stepBridgeCars } from "./trafficBridge.ts";
import { rolling } from "../roll.ts";
import { tooInjured } from "../damage.ts";
import type { Tractor } from "../physics/trailer.ts";
import { stepRigs, trailerHurt } from "./trafficRig.ts";
import { FIX } from "../core/fixes.ts";
import type { AiCar, TrafficCar, TrafficEnt, TrafficVehicle } from "./types.ts";
import {
  HARD_BEHIND, PHYS_NEAR, RECYCLE_AHEAD, RECYCLE_BEHIND, geo,
} from "./trafficCtx.ts";
import type { TrafficCtx, VisFn } from "./trafficCtx.ts";
import { driveOne } from "./trafficDrive.ts";
import {
  cruise, dirOf, fresh, lanesOf, mendBroken, rebuildCars, setSpeed, spot,
} from "./trafficSpawn.ts";
import { applyKind, dealKind, kindSpeed } from "./trafficKinds.ts";
import type { Kind } from "./trafficKinds.ts";
import { mayPlaceBroken } from "./trafficBreak.ts";
import type { DriveEnv } from "./trafficLane.ts";
import { holdsOncoming } from "./trafficReset.ts";
import { POLICE_PHYS_M, mayWait, stepAngry, stepPolice } from "./trafficPolice.ts";
import { SIGHT_M } from "./policeHeat.ts";
import { mayPlaceAtPump } from "./trafficFuel.ts";
import { findLead } from "./trafficLane.ts";
import { hasLeft, isOffOnTrip, mayJoin } from "./trafficTrips.ts";

/** The inputs of a step: you, the AI cars and the renderer's screen test. */
export interface StepArgs {
  player: AiCar;
  others?: AiCar[];
  visible?: VisFn;
  held?: boolean;   // the race not started yet (a single carriageway's other way waits)
  // ?hwlorries: a rig's trailer's real step (game/rigstep.ts, as the player's)
  stepRig?: (car: Tractor, brake: number, dt: number) => void;
}

/** Everyone in road coordinates: s along, off sideways (+ = right), v along the road. */
function collectEnts(ctx: TrafficCtx, args: StepArgs) {
  const level = ctx.level!, playerQ = level._hw.q!, player = args.player;
  const ents: TrafficEnt[] = [];
  for (const slot of ctx.list) {
    if (slot.parked) continue;
    const frame = roadFrame(level, slot.car.x, slot.car.y, slot.s);
    if (!frame) continue;
    slot.s = frame.s;
    slot.off = frame.off;
    // (vAl: its speed its own way; an entry's v: along the road, the other way's negative)
    const dir = dirOf(slot);
    slot.vAl = dir * (slot.car.vx * frame.dx + slot.car.vy * frame.dy);
    ents.push({ car: slot.car, s: slot.s, off: slot.off, v: dir * slot.vAl, t: slot });
    // (?hwlorries: a rig's trailer is in the road too - cars behind see its tail, not its cab)
    const trailer = FIX.hwlorries && slot.rig
      ? (slot.car as { trailer?: TrafficVehicle }).trailer : null;
    const tFrame = trailer ? roadFrame(level, trailer.x, trailer.y, slot.s) : null;
    if (trailer && tFrame) {
      ents.push({ car: trailer, s: tFrame.s, off: tFrame.off, v: dir * slot.vAl, t: slot });
    }
  }
  ents.push({
    car: player, s: playerQ.s, off: playerQ.off,
    v: player.vx * playerQ.dx + player.vy * playerQ.dy, you: true,
  });
  for (const other of args.others || []) {
    const frame = roadFrame(level, other.x, other.y, other._hwS);
    if (!frame) continue;
    other._hwS = frame.s;
    ents.push({
      car: other, s: frame.s, off: frame.off,
      v: other.vx * frame.dx + other.vy * frame.dy, you: true,
    });
  }
  return ents;
}

/**
 * Whether a live car leaves: out of view and far behind / ahead or stopped long, or - seen or
 * not - about to fall off the road window.
 * @param slot the car
 * @param relS its road distance from you, m
 * @param seen on screen
 * @param span the road window
 * @returns away (out of view), forced (must go)
 */
function leaving(slot: TrafficCar, relS: number, seen: boolean,
  span: { s0: number; s1: number }, youV: number) {
  // (one stopped at the roadside ahead - broken down, a police car waiting - waits there for you)
  const waits = (!!slot.broke || slot.police?.mode === 'wait') && relS > 0;
  return {
    away: !seen && ((relS < -RECYCLE_BEHIND && !catchingUp(slot, youV) && !chasing(slot, relS))
      || relS > RECYCLE_AHEAD
      || pullingAway(slot, relS, youV) || (!FIX.trafficgone && slot.deadT > 6 && !waits)
      || hasLeft(slot)),
    forced: relS < -HARD_BEHIND || slot.s < span.s0 + 30 || slot.s > span.s1 - 30,
  };
}

// m/s faster than you a car of your way behind you must be going to
// count as catching you up
const CATCH_MS = 1;

/**
 * Whether a car of your way behind you is catching you up - kept,
 * out of sight, until it comes past (MEASURED, tools/scratch/_trafficsides.mjs, you held at 90
 * km/h for 90 s: with every one out of sight behind put back at once, the faster drivers put back
 * behind went again the next step - 0 cars overtook you on a two-way road, 1 on the motorway).
 * @param slot the car
 * @param youV your speed along the road, m/s
 * @returns catching you up
 */
const catchingUp = (slot: TrafficCar, youV: number) => dirOf(slot) > 0
  && slot.vAl > youV + CATCH_MS;

/**
 * Whether a police car chasing you is still in it: kept, out of sight behind, until it
 * has lost you (ai/policeHeat.ts SIGHT_M).
 * @param slot the car
 * @param relS its road distance from you, m
 * @returns chasing
 */
const chasing = (slot: TrafficCar, relS: number) => slot.police?.mode === 'chase'
  && relS > -SIGHT_M;

// m ahead of you past which a car of your way pulling away (out of
// sight) is put back: past where one is put back ahead (ai/trafficSpawn.ts OWN_AHEAD, to 300 m)
const PULL_AWAY_M = 400;

/**
 * Whether a car of your way is out ahead past PULL_AWAY_M pulling
 * away from you - you will not see it again, so it is put back where you will (MEASURED, tools/
 * scratch/_trafficsides.mjs, you at ~100 km/h on the motorway for 120 s: kept until 520 m ahead,
 * the quicker drivers that came past were rarely dealt again - 2 of 11 at the end, 1 came past).
 * @param slot the car
 * @param relS its road distance from you, m
 * @param youV your speed along the road, m/s
 * @returns pulling away
 */
const pullingAway = (slot: TrafficCar, relS: number, youV: number) => dirOf(slot) > 0
  && relS > PULL_AWAY_M && slot.vAl > youV + CATCH_MS;

// m/s faster than you a car put back behind you goes at the least
// (it comes past)
const PASS_MS = 3;

/**
 * Where a recycled car comes back: the other way's always ahead; yours dealt its driver (ai/
 * trafficKinds.ts), from behind when it is faster than you, else ahead.
 * @param ctx the traffic
 * @param dir its way (+1 yours)
 * @param youV your speed along the road, m/s
 * @returns ahead / behind, and its driver
 */
function putBack(ctx: TrafficCtx, dir: number, youV: number) {
  // (the other way's are dealt the police now and then)
  if (dir < 0) return { from: 'ahead', kind: dealKind(ctx, dir) };
  const kind = dealKind(ctx, dir);
  return { from: kindSpeed(kind) > youV + CATCH_MS ? 'behind' : 'ahead', kind };
}

/**
 * A car just put back made its driver (ai/trafficKinds.ts), or (cruising, ahead) now and then
 * one stopped at the roadside - a police car ahead now and then waiting there; its road
 * entry (the last) follows it.
 * @param ctx the traffic
 * @param slot the car
 * @param back how it comes back (putBack)
 * @param ents everyone on the road
 */
function dealPutBack(ctx: TrafficCtx, slot: TrafficCar,
  back: { from: string; kind: Kind }, ents: TrafficEnt[], youV = 0, vis: VisFn | null = null) {
  applyKind(ctx, slot, back.kind);
  if (joinsFromRamp(ctx, slot, back, ents, vis)) return;
  // (one put back behind you comes past)
  if (back.from === 'behind' && dirOf(slot) > 0 && slot.vWant < youV + PASS_MS) {
    slot.vWant = youV + PASS_MS;
    slot.quick = true;
    setSpeed(slot, slot.vWant);
  }
  if (back.kind === 'cruise' && back.from === 'ahead' && dirOf(slot) > 0
    && !mayPlaceBroken(ctx, slot, ents)) mayPlaceAtPump(ctx, slot, ents);
  if (back.kind === 'police' && back.from === 'ahead' && dirOf(slot) > 0) mayWait(ctx, slot, ents);
  const ent = ents[ents.length - 1];
  ent.off = slot.off;
  ent.v = dirOf(slot) * slot.vAl;
}

/**
 * Now and then a cruising car put back ahead comes down an on-ramp instead
 * (ai/trafficTrips.ts mayJoin); its road entry (the last) follows it.
 * @param ctx the traffic
 * @param slot the car
 * @param back how it comes back (putBack)
 * @param ents everyone on the road
 * @param vis the screen test (none: no joining)
 * @returns it joins
 */
function joinsFromRamp(ctx: TrafficCtx, slot: TrafficCar, back: { from: string; kind: Kind },
  ents: TrafficEnt[], vis: VisFn | null): boolean {
  if (!vis || back.kind !== 'cruise' || back.from !== 'ahead' || dirOf(slot) < 0
    || !mayJoin(ctx, slot, ents, vis)) return false;
  Object.assign(ents[ents.length - 1], { s: slot.s, off: slot.off, v: slot.vAl });
  return true;
}

// s a car stands stuck before it goes (the owner's 5-10 s; out of view one already goes after 6 s)
const STUCK_GO_S = 6;
// m bumper to bumper, and m/s, within which a car in front makes a queue
const QUEUE_GAP_M = 8, QUEUE_STILL_MS = 2;

/**
 * Counts each car's time standing TRULY stuck (slot.stuckGoT) - still (its physics'
 * deadT running: under 1 m/s), wrecked or not, and not on purpose: not broken down or at a pump,
 * not a police car (those go by their own rules), not queued (a wreck never is) behind a car close
 * in front that is itself nearly still (the head of the queue is what is stuck: once it goes the
 * queue moves on, its clock never started).
 * @param ctx the traffic
 * @param ents everyone on the road
 * @param dt the step, s
 */
function noteStuckCars(ctx: TrafficCtx, ents: TrafficEnt[], dt: number) {
  for (const slot of ctx.list) {
    if (slot.parked || !(slot.deadT > 0) || slot.broke || slot.police || isOffOnTrip(slot)) {
      slot.stuckGoT = 0;
      continue;
    }
    // (a wreck cannot drive on whatever is in front of it)
    const { lead, gap } = slot.wreck ? { lead: null, gap: Infinity } : findLead(slot, ents);
    const queued = !!lead && gap < QUEUE_GAP_M
      && Math.hypot(lead.car.vx, lead.car.vy) < QUEUE_STILL_MS;
    slot.stuckGoT = queued ? 0 : (slot.stuckGoT ?? 0) + dt;
  }
}

/**
 * Whether a car has stood stuck STUCK_GO_S (noteStuckCars): it goes, in view or not.
 * @param slot the car
 * @returns true when it goes
 */
const stoodStuck = (slot: TrafficCar) => !FIX.trafficgone && (slot.stuckGoT ?? 0) > STUCK_GO_S;

// ?trafficgone (owner 12-08: "only if really damaged and blocking the road, or stopped still for a
// long period, 5 to 15 seconds ... it should just vanish"): s a stopped car stands before it goes,
// and s a badly damaged one lying in the carriageway stands (its clock: stuckGoT)
const GONE_STILL_S = 10, GONE_WRECK_S = 3;

/**
 * Whether a stuck car is deleted (?trafficgone): out of view only, and either stopped GONE_STILL_S
 * or - badly damaged (damage.ts tooInjured, or a wreck) - stopped GONE_WRECK_S inside the
 * carriageway. A slightly damaged car that ran off the road is left as the physics has it.
 * @param ctx the traffic
 * @param slot the car
 * @param seen on screen now
 * @returns true when it goes
 */
function goneStuck(ctx: TrafficCtx, slot: TrafficCar, seen: boolean): boolean {
  if (!FIX.trafficgone || seen) return false;
  const stood = slot.stuckGoT ?? 0;
  if (stood > GONE_STILL_S) return true;
  if (stood <= GONE_WRECK_S || !(slot.wreck || tooInjured(slot.car))) return false;
  const geom = geo(ctx), shoulder = ctx.level!._cfg.shoulder;
  const low = dirOf(slot) < 0 ? geom.oppL : -geom.hw + shoulder;
  const high = dirOf(slot) < 0 ? (geom.median == null ? geom.hw : geom.hw - shoulder) : geom.ownR;
  return slot.off > low && slot.off < high;
}

/**
 * Why a live car leaves the road now, if it does: out of view or forced (put back elsewhere), stood
 * stuck (put back, in view or not), or deleted (?trafficgone). Counts the cars that go for
 * standing stuck, and those of them on screen, and the forced ones seen.
 * @param ctx the traffic
 * @param slot the car
 * @param playerS your road distance, m
 * @param vis the screen test
 * @param span the road window
 * @param youV your speed along the road, m/s
 * @returns the reason, or null when it stays
 */
function whyLeaves(ctx: TrafficCtx, slot: TrafficCar, playerS: number, vis: VisFn,
  span: { s0: number; s1: number }, youV: number): 'away' | 'forced' | 'stuck' | 'deleted' | null {
  const relS = slot.s - playerS, seen = isSeen(slot, vis);
  const { away, forced } = leaving(slot, relS, seen, span, youV);
  const deleted = goneStuck(ctx, slot, seen);
  if (!away && !forced && !stoodStuck(slot) && !deleted) return null;
  if (forced && seen) ctx.visHits++;
  if (!away && !forced) {
    ctx.stuckOut = (ctx.stuckOut ?? 0) + 1;
    if (seen) ctx.stuckSeen = (ctx.stuckSeen ?? 0) + 1;
  }
  return away ? 'away' : forced ? 'forced' : deleted ? 'deleted' : 'stuck';
}

// m behind its cab a rig's trailer's middle is (for its road distance)
const TAIL_M = 12;

/**
 * Whether a car is on screen: its own place, and (?hwlorries) a rig's trailer's - a rig goes
 * with its tail out of view too.
 * @param slot the car
 * @param vis the screen test
 * @returns true when seen
 */
function isSeen(slot: TrafficCar, vis: VisFn): boolean {
  if (vis(slot.car.x, slot.car.y, slot.s)) return true;
  const trailer = FIX.hwlorries && slot.rig
    ? (slot.car as { trailer?: TrafficVehicle }).trailer : null;
  return !!trailer && vis(trailer.x, trailer.y, slot.s - dirOf(slot) * TAIL_M);
}

/** RECYCLE (out of view only) + place the parked slots; true if the live cars changed. */
function recycle(ctx: TrafficCtx, ents: TrafficEnt[], playerS: number, vis: VisFn,
  held = false, youV = 0) {
  const span = roadSpan(ctx.level!);
  // (a single carriageway's other way joins only once the race has started)
  const waits = (dir: number) => dir < 0 && held && holdsOncoming(ctx);
  let changed = false;
  const drop = (slot: TrafficCar) => {
    for (let i = ents.length - 1; i >= 0; i--) if (ents[i].t === slot) ents.splice(i, 1);
  };
  const join = (slot: TrafficCar, place: { s: number; lane: number }, dir: number) => {
    fresh(ctx, slot, place.s, place.lane, cruise(ctx, place.lane, lanesOf(ctx, dir).length), dir);
    ents.push({ car: slot.car, s: slot.s, off: slot.off, v: dir * slot.vAl, t: slot });
    changed = true;
  };
  for (const slot of ctx.list) {
    const dir = dirOf(slot);
    if (slot.parked) {
      if (waits(dir)) continue;
      const place = spot(ctx, ents, playerS, 'ahead', vis, dir);
      if (place) {
        join(slot, place, dir);
        dealPutBack(ctx, slot, { from: 'ahead', kind: dealKind(ctx, dir) }, ents, 0, vis);
        ctx.placed++;
      }
      continue;
    }
    const verdict = whyLeaves(ctx, slot, playerS, vis, span, youV);
    if (!verdict) continue;
    drop(slot);
    // (?trafficgone: a deleted car vanishes - its slot is parked, the spawner places a new car
    // off screen ahead as the density needs, not this one back)
    if (verdict === 'deleted') {
      slot.parked = true;
      ctx.gone = (ctx.gone ?? 0) + 1;
      changed = true;
      continue;
    }
    // (the other way's traffic always comes from ahead; yours dealt its driver, from behind when
    // it is faster than you; now and then one stopped ahead)
    const back = putBack(ctx, dir, youV);
    const place = spot(ctx, ents, playerS, back.from, vis, dir);
    if (place) {
      join(slot, place, dir);
      dealPutBack(ctx, slot, back, ents, youV, vis);
      ctx.recycled++;
    } else {
      slot.parked = true;
      changed = true;
    }
  }
  return changed;
}

/**
 * Physics or kinematic (LOD, driveOne): within PHYS_NEAR of a real car, wrecked or
 * tumbling = physics. Being IN VIEW does not need it — a kinematic car on its lane line
 * looks the same; only something that can TOUCH it needs real physics. A police car out of its
 * lane (waiting at the roadside, chasing) within POLICE_PHYS_M of you is one too: carried, it
 * would be put onto its lane line in view.
 */
function assignPhys(ctx: TrafficCtx, ents: TrafficEnt[], playerS: number) {
  const reals = ents.filter((ent) => ent.you), median = geo(ctx).median;
  // (a real car the far side of the central reservation's barrier cannot touch it)
  const sameSide = (off: number, other: number) => median == null
    || Math.sign(off - median) === Math.sign(other - median);
  for (const slot of ctx.list) {
    if (slot.parked) continue;
    slot.phys = slot.wreck || rolling(slot.car) || (FIX.hwlorries && trailerHurt(slot))
      || slot.car.dmg && slot.car.dmg.some((part) => part > 0.02)
      || reals.some((ent) => (
        Math.abs(ent.s - slot.s) < PHYS_NEAR && Math.abs(ent.off - slot.off) < 14
        && sameSide(ent.off, slot.off)
      ))
      || (!!slot.police && slot.police.mode !== 'cruise'
        && Math.abs(slot.s - playerS) < POLICE_PHYS_M);
  }
}

/**
 * What each way's cars drive on: its lanes and the offsets they keep inside - ours from inside
 * the hard shoulder to our carriageway's edge, the other way's beyond our side to
 * inside its own hard shoulder.
 * @param ctx the traffic
 * @param dt the step, s
 * @param ents everyone on the road
 * @returns our way's and the other way's
 */
function driveEnvs(ctx: TrafficCtx, dt: number, ents: TrafficEnt[]): [DriveEnv, DriveEnv] {
  const geom = geo(ctx), shoulder = ctx.level!._cfg.shoulder;
  const farEdge = geom.median == null ? geom.hw : geom.hw - shoulder;
  return [
    { dt, ents, centres: geom.own, laneCount: geom.own.length,
      minOff: -geom.hw + shoulder + 1.0, maxOff: geom.ownR - 1.0 },
    { dt, ents, centres: geom.oncoming, laneCount: geom.oncoming.length,
      minOff: geom.oppL + 1.0, maxOff: farEdge - 1.0 },
  ];
}

/**
 * Your speed along the road (the cars behind catching you up stay).
 * @param ents everyone on the road
 * @param player your car
 * @returns m/s
 */
const speedOf = (ents: TrafficEnt[], player: AiCar) => ents.find((ent) => ent.car === player)?.v
  ?? 0;

/**
 * One broken car never stops the game: a car whose numbers went bad is mended (put back where
 * it was, as the player's is - trafficSpawn.ts mendBroken), else leaves the road.
 * @param ctx the traffic
 * @returns true when one left
 */
function parkBrokenCars(ctx: TrafficCtx): boolean {
  let changed = false;
  for (const slot of ctx.list)
    if (!slot.parked && !Number.isFinite(slot.car.x + slot.car.y + slot.car.vx + slot.car.vy)) {
      if (mendBroken(ctx, slot)) continue;
      slot.parked = true;
      changed = true;
    }
  return changed;
}

/**
 * One physics step. player = your car; others = the AI cars; vis(x, y, s) = on screen right
 * now (main.ts: the renderer's view).
 */
export function stepTraffic(ctx: TrafficCtx, dt: number, args: StepArgs) {
  const level = ctx.level;
  if (!ctx.list.length || !level || !level._hw || !level._hw.q) return;
  // (a car that went bad since the last step - another car's crash - is mended before
  // anything reads it: driving it threw every step, the drive below never reached the check after
  // it, and the highway's picture froze)
  if (parkBrokenCars(ctx)) rebuildCars(ctx);
  const playerS = level._hw.q.s;
  const vis = args.visible || ((x, y, dist) => dist - playerS > -90 && dist - playerS < 270);
  const ents = collectEnts(ctx, args);
  noteStuckCars(ctx, ents, dt);
  if (recycle(ctx, ents, playerS, vis, args.held, speedOf(ents, args.player))) {
    rebuildCars(ctx);
  }
  // (the police's orders - a chase, its chasers sent - before the cars are driven)
  stepPolice(ctx, dt, args.player, ents, vis);
  // (the angry drivers after you)
  stepAngry(ctx, dt, args.player);
  assignPhys(ctx, ents, playerS);
  const [env, otherEnv] = driveEnvs(ctx, dt, ents);
  for (const slot of ctx.list)
    if (!slot.parked) driveOne(ctx, slot, dirOf(slot) < 0 ? otherEnv : env);
  // (?hwlorries: the rigs' trailers)
  if (FIX.hwlorries) stepRigs(ctx, dt, args.stepRig);
  if (parkBrokenCars(ctx)) rebuildCars(ctx);
  // (the bridges' own cars)
  stepBridgeCars(ctx, dt, args.player);
}
