// ai/trafficYield.ts - TRAFFIC MOVING OVER (owner 11-11: "Can traffic move over for
// police", "Can flashing a traffic AI encourage them but not guarantee them to move over") and ROAD
// RAGE ("flashing the same car multiple times ... they are angry"). A car of our way
// with a chasing police car closing up behind it in its lane moves over - into the lane on its
// left through its own lane change (ai/trafficLane.ts chooseLane: signalling, clear for the whole
// move), or in the nearside lane to the hard shoulder's edge, its left indicator on - and keeps
// out of the lane to its right meanwhile. You flashing your lights (on and off quickly: the police
// heat's flash, ai/policeHeat.ts flashed) at the car ahead of you in your lane within FLASH_REACH_M
// asks it the same: FLASH_CHANCE it does, for YIELD_S (a car that cannot - no lane, a car
// alongside - does not). The same car flashed RAGE_FLASHES times inside RAGE_WINDOW_S instead gets
// ANGRY: it drives at you as a chasing police car does, without the lights (ai/trafficPolice.ts
// makeAngry), its headlights flashing back.
import { FIX } from '../core/fixes.ts';
import { makeAngry } from './trafficPolice.ts';
import { CROSS_T, geo } from './trafficCtx.ts';
import type { TrafficCtx } from './trafficCtx.ts';
import type { DriveEnv } from './trafficLane.ts';
import type { AiCar, TrafficCar, TrafficEnt } from './types.ts';

// m behind a car a chasing police car is seen coming up in its lane
const YIELD_BEHIND_M = 90;
// m across within which a car behind is in its lane
const SAME_LANE_M = 2.6;
// s a car flashed (and moving over) keeps doing so
const YIELD_S = 8;
// the share of its speed a car asked over keeps while it waits for room on its left (it drops in
// behind the car alongside - MEASURED, _police.mjs PART=traffic4: at its own speed it waited by
// the nearside lane's cars the whole time, 1 flashed car in 16 moved over)
const YIELD_SLOW_SHARE = 0.85;
// m it edges out of the nearside lane toward the hard shoulder, and the least hard shoulder that
// has room for it (a road without one: it cannot)
const EDGE_M = 1.6, EDGE_SHOULDER_M = 2;
// m/s it closes the edge at (a gentle move over)
const EDGE_RATE_MS = 0.8;
// m ahead of you the car you flash may be, and across from your line it is in your lane
const FLASH_REACH_M = 60, FLASH_LANE_M = 1.8;
// the chance a flashed car moves over (asked, not told: half do)
const FLASH_CHANCE = 0.5;
// flashes of the same car inside RAGE_WINDOW_S (s) that make its driver angry
const RAGE_FLASHES = 3, RAGE_WINDOW_S = 20;
// ?moveover: s of closing speed a driver notices an emergency vehicle at (and the most, m); the
// share of its speed a car keeps tucking in, easing off for a gap, and the share it speeds up to;
// the most it waits for a gap (s) before it only eases off; the least between its choices (s);
// the s from the car ahead a speed-up must keep; a quick driver's weight on its speed-up time
const NOTICE_S = 7, NOTICE_MAX_M = 260, TUCK_KEEPS = 0.9, EASE_KEEPS = 0.8, SPEEDUP_SHARE = 1.15;
const GAP_WAIT_MAX_S = 14, RECHOOSE_S = 0.5, SPEEDUP_SAFE_S = 3, SPEEDUP_QUICK = 0.6;
// ?moveover: m a car tucks toward its nearside (without a hard shoulder; the other way's), the
// room it leaves to its lane limit, and the share of the notice distance a slightly drunk, a very
// drunk and a hesitant driver react at (one asleep: none)
const TUCK_M = 0.8, TUCK_LEAVE_M = 0.1;
const ATTENTION_SLIGHT = 0.5, ATTENTION_VERY = 0.3, ATTENTION_WOBBLE = 0.6;

/**
 * Whether a vehicle is one the others make way for: a police car chasing with its blues on (not an
 * angry driver, not one parked or cruising). Ambulances and fire engines answering a call plug in
 * here.
 * @param slot the vehicle, if it is a traffic car
 * @returns others make way for it
 */
export function isMakeWayVehicle(slot: TrafficCar | undefined): boolean {
  const police = slot?.police;
  return !!police && police.mode === 'chase' && !police.angry && !!slot!.car.blues;
}

/**
 * The share of the notice distance a driver reacts at: 1 for a sober one, less for a drunk or a
 * hesitant one (late), 0 for one asleep at the wheel (never).
 * @param slot the car
 * @returns 0..1
 */
export function attentionOf(slot: TrafficCar): number {
  const quirk = slot.quirk;
  if (!quirk) return 1;
  if (quirk.kind === 'wobble') return ATTENTION_WOBBLE;
  if (quirk.level === 'asleep') return 0;
  return quirk.level === 'very' ? ATTENTION_VERY : ATTENTION_SLIGHT;
}

/**
 * The distance a driver notices an emergency vehicle at: today a fixed YIELD_BEHIND_M; with
 * ?moveover it grows with the closing speed (NOTICE_S of it, to NOTICE_MAX_M) and shrinks for a
 * driver who is not paying attention.
 * @param slot the car
 * @param closingMs the closing speed, m/s
 * @returns m
 */
function noticeReach(slot: TrafficCar, closingMs: number): number {
  if (!FIX.moveover) return YIELD_BEHIND_M;
  const reach = Math.min(NOTICE_MAX_M, Math.max(YIELD_BEHIND_M, closingMs * NOTICE_S));
  return reach * attentionOf(slot);
}

/**
 * Whether a vehicle others make way for is closing up behind a car in its lane.
 * @param slot the car
 * @param env the step's road
 * @returns one is
 */
function policeBehind(slot: TrafficCar, env: DriveEnv): boolean {
  for (const ent of env.ents) {
    if (!isMakeWayVehicle(ent.t)) continue;
    const behind = slot.s - ent.s;
    if (behind > 0 && behind < noticeReach(slot, ent.v - slot.vAl)
      && Math.abs(ent.off - slot.off) < SAME_LANE_M && ent.v > slot.vAl) return true;
  }
  return false;
}

/**
 * Whether a car is moving over now: our way's, flashed lately or a chasing police
 * car behind it.
 * @param slot the car
 * @param env the step's road
 * @returns it is
 */
export function isYielding(slot: TrafficCar, env: DriveEnv): boolean {
  if ((slot.dir ?? 1) < 0 || slot.police || slot.broke) return false;
  return (slot.yieldT ?? 0) > 0 || policeBehind(slot, env);
}

/**
 * The lane a car moving over goes to: the one on its left when it is clear (null: the nearside
 * lane - it edges over instead - or no room yet: it waits, and goes nowhere to its right).
 * @param slot the car
 * @param isClear whether a lane is clear for the whole move (ai/trafficLane.ts laneClear)
 * @returns the lane, or null
 */
export function yieldLane(slot: TrafficCar,
  isClear: (laneNo: number) => boolean): number | null {
  return slot.lane > 0 && isClear(slot.lane - 1) ? slot.lane - 1 : null;
}

/**
 * A car moving over in the nearside lane edges toward the hard shoulder (where there is one wide
 * enough), its left indicator on (ai/trafficDrive.ts); its edge (slot.edge: m off its line,
 * ai/trafficPhys.ts) eased back once it is done. Its road for the step: the edge reached.
 * @param slot the car
 * @param env the step's road
 * @param shoulder the road's hard shoulder, m
 * @param isYieldingNow it is moving over now
 * @returns the road it drives on (env, its nearside widened while it edges over)
 */
export function edgeOver(slot: TrafficCar, env: DriveEnv, shoulder: number,
  isYieldingNow: boolean): DriveEnv {
  if ((slot.yieldT ?? 0) > 0) slot.yieldT = Math.max(0, slot.yieldT! - env.dt);
  const hasShoulder = shoulder >= EDGE_SHOULDER_M;
  const roomM = hasShoulder ? EDGE_M : FIX.moveover ? tuckRoom(slot, env) : 0;
  const canEdge = roomM > 0 && slot.lane === 0 && slot.laneT === 0;
  settleEdge(slot, isYieldingNow && canEdge ? -roomM : 0, env.dt);
  if (!slot.edge || !hasShoulder) return env;
  return { ...env, minOff: env.minOff + slot.edge };
}

/**
 * The edge moves toward what is wanted at the gentle rate.
 * @param slot the car
 * @param want the edge wanted, m
 * @param dt the step, s
 */
function settleEdge(slot: TrafficCar, want: number, dt: number): void {
  const now = slot.edge ?? 0, stepM = EDGE_RATE_MS * dt;
  slot.edge = now + Math.max(-stepM, Math.min(stepM, want - now));
}

/**
 * ?moveover: how far a nearside-lane car with no hard shoulder can tuck toward its nearside: up
 * to TUCK_M, never past its lane limit (a metre in from the carriageway's edge).
 * @param slot the car
 * @param env the step's road
 * @returns m
 */
function tuckRoom(slot: TrafficCar, env: DriveEnv): number {
  return Math.max(0, Math.min(TUCK_M, slot.laneOff - env.minOff - TUCK_LEAVE_M));
}

/**
 * ?moveover: whether an oncoming car (the other way's, no central reservation) has an emergency
 * vehicle coming at it, close enough to be noticed.
 * @param slot the car
 * @param env the step's road
 * @returns one is
 */
function oncomingMakeWay(slot: TrafficCar, env: DriveEnv): boolean {
  if (slot.police || slot.broke) return false;
  for (const ent of env.ents) {
    if (!isMakeWayVehicle(ent.t) || (ent.t!.dir ?? 1) < 0) continue;
    const toGo = slot.s - ent.s;
    if (toGo > 0 && toGo < noticeReach(slot, ent.v + slot.vAl)) return true;
  }
  return false;
}

/**
 * ?moveover: an oncoming car tucks toward its own nearside (high offsets) while an emergency
 * vehicle comes at it, as far as its lane allows, and eases back after.
 * @param slot the car (the other way's)
 * @param env the step's road
 */
export function tuckOncoming(slot: TrafficCar, env: DriveEnv): void {
  const roomM = slot.lane === 0 && slot.laneT === 0
    ? Math.max(0, Math.min(TUCK_M, env.maxOff - slot.laneOff - TUCK_LEAVE_M)) : 0;
  settleEdge(slot, oncomingMakeWay(slot, env) ? roomM : 0, env.dt);
}

/**
 * The car you flash: our way's nearest ahead of you in your lane within FLASH_REACH_M (not a
 * police car, not one stopped at the roadside).
 * @param ctx the traffic
 * @param you your road frame (s, off), m
 * @param you.s m along
 * @param you.off m across
 * @returns the car, or null
 */
function flashTarget(ctx: TrafficCtx, you: { s: number; off: number }): TrafficCar | null {
  let best: TrafficCar | null = null;
  for (const slot of ctx.list) {
    if (slot.parked || slot.police || slot.broke || (slot.dir ?? 1) < 0) continue;
    const ahead = slot.s - you.s;
    if (ahead <= 0 || ahead > FLASH_REACH_M || Math.abs(slot.off - you.off) > FLASH_LANE_M)
      continue;
    if (!best || ahead < best.s - you.s) best = slot;
  }
  return best;
}

/**
 * A driver flashed (you your lights; a flickering headlight too - yours or a
 * racer's: game/flashes.ts): the car ahead of it in its lane (if any) is asked to move over
 * (FLASH_CHANCE) - or, flashed RAGE_FLASHES times inside RAGE_WINDOW_S by that driver, gets
 * angry at it.
 * @param ctx the traffic
 * @param player the driver that flashed (you, or a racer)
 * @param you its road frame (s, off), m
 * @param you.s m along
 * @param you.off m across
 * @param clock the sim clock, s
 * @returns what it did: 'angry', 'yield', 'ignored', or null (no car)
 */
export function noteFlash(ctx: TrafficCtx, player: AiCar, you: { s: number; off: number },
  clock: number): string | null {
  const slot = flashTarget(ctx, you);
  if (!slot) return null;
  // (each driver's own count - a racer's flicker and yours do not add up)
  const byDriver = (slot.flashBy ||= new Map());
  if (!byDriver.has(player)) byDriver.set(player, []);
  const times = byDriver.get(player)!;
  times.push(clock);
  while (times.length && times[0] < clock - RAGE_WINDOW_S) times.shift();
  if (times.length >= RAGE_FLASHES) {
    times.length = 0;
    makeAngry(ctx, slot, player);
    return 'angry';
  }
  if (ctx.rnd() < FLASH_CHANCE) {
    slot.yieldT = YIELD_S;
    return 'yield';
  }
  return 'ignored';
}

/**
 * The share of its speed a car keeps: one asked over, its left lane not taken yet, eases off to
 * drop in behind whoever is alongside there (1: any other car).
 * @param slot the car
 * @returns 0..1
 */
export const yieldSlowing = (slot: TrafficCar): number => ((slot.yieldT ?? 0) > 0
  && slot.lane > 0 && slot.laneT === slot.lane ? YIELD_SLOW_SHARE : 1);

/** What a car does to its speed for an emergency vehicle: its cruise raised, or the share kept. */
export interface WayPace { boost: number; ease: number }
const NO_PACE: WayPace = { boost: 1, ease: 1 };
const TUCK_PACE: WayPace = { boost: 1, ease: TUCK_KEEPS };

/**
 * Whether a car in the lane to the right of a left lane's car blocks that move at its speed
 * (the ai/trafficLane.ts laneClear window: 14 m ahead plus 3 s of closing, behind 12 m plus
 * CROSS_T of the other's closing).
 * @param slot the car
 * @param ent another
 * @param laneNo the lane it wants
 * @param env the step's road
 * @returns it blocks
 */
function blocksLane(slot: TrafficCar, ent: TrafficEnt, laneNo: number, env: DriveEnv): boolean {
  if (ent.car === slot.car
    || (Math.abs(ent.off - env.centres[laneNo]) > 2.4 && ent.t?.laneT !== laneNo)) return false;
  const ahead = ent.s - slot.s, rel = slot.vAl - ent.v;
  return ahead < 14 + Math.max(0, rel) * 3 && ahead > -(12 + Math.max(0, -rel) * CROSS_T);
}

/**
 * Seconds until easing off drops a car back clear of one on its left: the car there ahead of it by
 * its window (Infinity: it never gets there).
 * @param slot the car
 * @param ahead m the other is ahead
 * @param otherV the other's speed, m/s
 * @returns s
 */
function easeTime(slot: TrafficCar, ahead: number, otherV: number): number {
  const slowV = slot.vAl * EASE_KEEPS, need = 14 + Math.max(0, slowV - otherV) * 3;
  return otherV - slowV > 0.3 ? Math.max(0, need - ahead) / (otherV - slowV) : Infinity;
}

/**
 * Seconds until speeding up takes a car clear past one on its left.
 * @param ahead m the other is ahead
 * @param otherV the other's speed, m/s
 * @param fastV the speed it would reach, m/s
 * @returns s
 */
function speedTime(ahead: number, otherV: number, fastV: number): number {
  const need = 12 + Math.max(0, otherV - fastV) * CROSS_T;
  return fastV - otherV > 0.3 ? Math.max(0, ahead + need) / (fastV - otherV) : Infinity;
}

/**
 * Whether a car may sensibly speed up: a car, a quick or ordinary driver paying attention (not a
 * lorry, a tow, a drunk or hesitant one) and the car ahead not met within SPEEDUP_SAFE_S.
 * @param slot the car
 * @param lead the car ahead, or null
 * @param gap m to it
 * @param fastV the speed it would reach, m/s
 * @param timeS s the speed-up takes
 * @returns it may
 */
function mayHurry(slot: TrafficCar, lead: TrafficEnt | null, gap: number, fastV: number,
  timeS: number): boolean {
  if (slot.rig || slot.tow || attentionOf(slot) < 1 || !Number.isFinite(timeS)) return false;
  const closeV = lead ? fastV - lead.v : 0;
  return !lead || closeV <= 0 || gap / closeV > timeS + SPEEDUP_SAFE_S;
}

/**
 * The way a car with no gap on its left gets one for an emergency vehicle behind: 1 speeds up
 * (past the car alongside), -1 eases off (behind it), whichever is sooner - a quick driver leans
 * to the speed-up; 0 when there is nothing in the way.
 * @param slot the car
 * @param env the step's road
 * @param lead the car ahead, or null
 * @param gap m to it
 * @returns -1, 0 or 1
 */
function gapPlan(slot: TrafficCar, env: DriveEnv, lead: TrafficEnt | null, gap: number): number {
  const fastV = slot.vAl * SPEEDUP_SHARE;
  let easeS = 0, speedS = 0, blocked = false;
  for (const ent of env.ents) {
    if (!blocksLane(slot, ent, slot.lane - 1, env)) continue;
    blocked = true;
    easeS = Math.max(easeS, easeTime(slot, ent.s - slot.s, ent.v));
    speedS = Math.max(speedS, speedTime(ent.s - slot.s, ent.v, fastV));
  }
  if (!blocked) return 0;
  if (!mayHurry(slot, lead, gap, fastV, speedS)) speedS = Infinity;
  if (Math.min(easeS, speedS) > GAP_WAIT_MAX_S) return -1;
  return speedS * (slot.quick ? SPEEDUP_QUICK : 1) < easeS ? 1 : -1;
}

/**
 * ?moveover: the speed a car in the emergency vehicle's lane takes: in a lane with a left lane it
 * speeds up or eases off for a gap there (chosen every RECHOOSE_S, held between); in the nearside
 * lane without a hard shoulder it slows a little as it tucks in; an oncoming car on a two-way road
 * slows a little as the emergency vehicle comes at it.
 * @param ctx the traffic
 * @param slot the car
 * @param env the step's road
 * @param lead the car ahead, or null
 * @param gap m to it
 * @returns the cruise boost and the share of its speed it keeps
 */
export function wayPace(ctx: TrafficCtx, slot: TrafficCar, env: DriveEnv,
  lead: TrafficEnt | null, gap: number): WayPace {
  if ((slot.dir ?? 1) < 0) {
    return geo(ctx).median == null && oncomingMakeWay(slot, env) ? TUCK_PACE : NO_PACE;
  }
  if (slot.police || slot.broke || slot.laneT !== slot.lane || !policeBehind(slot, env)) {
    slot.wayMode = 0;
    return NO_PACE;
  }
  if (slot.lane === 0) return ctx.level!._cfg.shoulder < EDGE_SHOULDER_M ? TUCK_PACE : NO_PACE;
  if ((slot.wayT = (slot.wayT ?? 0) - env.dt) <= 0) {
    slot.wayT = RECHOOSE_S;
    slot.wayMode = gapPlan(slot, env, lead, gap);
  }
  if (slot.wayMode === 1) {
    return { boost: Math.max(1, slot.vAl * SPEEDUP_SHARE / Math.max(1, slot.vWant)), ease: 1 };
  }
  return slot.wayMode === -1 ? { boost: 1, ease: EASE_KEEPS } : NO_PACE;
}
