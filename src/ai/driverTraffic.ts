// ai/driverTraffic.ts: the circuit driver's reading of traffic and obstacles: cars ahead,
// alongside and behind, and loose objects on the road. Functions take the driver context.
import { debugValue, envValue } from "../core/debug.ts";
import { FIX } from "../core/fixes.ts";
import { GRAVITY } from "../cars.ts";
import { OBST_CLEAR, carGrip, profileOf } from "./line.ts";
import type { AiCar, CarsAcc, CarsEnv, DriveCtx } from "./types.ts";
import type { Drv, AiPath } from "./driverCtx.ts";
import {
  OBJECT_MORE, clearOf, matchSpeed, reachOf, readBraking, readGain, swerveCap,
} from "./dodge.ts";
import { blockOn, boxedLane, gapLine, seeCar } from "./gapPick.ts";
import {
  isTrafficSeen, movingOver, noteOption, notePick, sideOption, type OptionMine,
} from "./wallShoulder.ts";
import { traceBoxed } from "./boxedTrace.ts";
import { hazardStep, hazardLook, hazardSlow } from "./hazards.ts";
import { startFan } from "./startFan.ts";
import { carsInView } from "./sight.ts";
import { boxedCap } from "./hairpinFollow.ts";
import { holdBehind, type FollowHold } from "./liftFirst.ts";
import { capRoom, withinCap } from "./driverOncoming.ts";
import type { SeenCar } from "./gapPick.ts";

// MEASURED (aidrivecheck, HB on/off, Realish + Real, hatch + 4x4): Slidden / Knobhill / Castle Kum
// within 0.1 s, Sweaty Lamb +0.2..+0.7 s, 6 pulls per 2 min at Slidden, 4 at Sweaty Lamb — it is
// FLAVOUR (the user's "drift and stuff"), not pace. A heading-error trigger fired ~never. m past
// the usual edge allowed to get round a car / a slow or stopped one
const WIDE = +(debugValue("WIDE") ?? 0.8), WIDE_SLOW = 2.5;
// m more room alongside a car while easing from the grid lane onto the line
const START_GAP = 1.3;
// m/s under the leading car's speed a car giving way to it drops to (alongsideCar)
const YIELD_V = 0.5;

/**
 * An obstacle off the road is not in the way - unless it is a standing post (a car off
 * the road steers round a lamp post too).
 * @param obstacle the obstacle
 * @param offCentre its m off the road's middle
 * @param edge m from the middle the road runs to
 * @returns true to pass it by
 */
const offRoadSkip = (obstacle: { fixed?: boolean }, offCentre: number, edge: number) =>
  !obstacle.fixed && Math.abs(offCentre) > edge;

/** Steps round a loose obstacle (cone, tyre) in the way; the dodge target, or null. */
export function obstacleStep(drv: Drv, car: AiCar, ctx: DriveCtx, path: AiPath, nearIdx: number,
    idx: (pos: number) => number, speed: number, prec: number, lineOff: number,
    myLat: number, latLim: number, latT: number, dt: number) {
  const { line, main, state } = drv;
  const pts = path.pts, cosH = Math.cos(car.heading), sinH = Math.sin(car.heading);
  let dodge: number | null = null;
  const onLine = path === main ? lineOff : 0;
  // ---- OBSTACLES (requirement: AI need to see tyres and cones as obstacles — although optional
  // ones haha — but try and avoid them on rally stages / tracks): ctx.obstacles = loose objects
  // near this car ({ x, y, r }, main.ts). One in my path ahead, on the road ->
  // step round it on the side with room; no room -> drive through (optional). Cars come first:
  // only when no car is in the way. A more
  // precise driver sees it further ahead.
  if (ctx.obstacles) {
    const reach = 6 + speed * (0.6 + 0.6 * prec + OBJECT_MORE); let best = null;
    for (const obstacle of ctx.obstacles) {
      const relX = obstacle.x - car.x, relY = obstacle.y - car.y,
          fwd = relX * cosH + relY * sinH;
      if (fwd < 2 || fwd > reach) continue;
      const lat = -relX * sinH + relY * cosH; if (Math.abs(lat) > 8) continue;
      const pos = idx(nearIdx + Math.round(fwd / path.sp)), pathPt = pts[pos], obstLat = (
          obstacle.x - pathPt.x) * -Math.sin(pathPt.h) + (obstacle.y - pathPt.y) * Math.cos(
          pathPt.h);
      // off the road: not in the way (a standing post is, to a car off the road too)
      if (offRoadSkip(obstacle, onLine + obstLat, path === main ? line.hw + 0.5 : 6)) continue;
      if (Math.abs(obstLat - myLat) < obstacle.r + OBST_CLEAR && (
          !best || fwd < best.f)) best = {
        f: fwd, oc: obstLat, r: obstacle.r
      };
    }
    if (best) {
      const clearance = best.r + OBST_CLEAR + 0.2;
      const cands = [best.oc + clearance, best.oc - clearance].filter(
          (cand) => Math.abs(onLine + cand) <= latLim).sort(
          (first, second) => Math.abs(first - myLat) - Math.abs(second - myLat));
      if (cands.length) {
        dodge = cands[0] - latT;
        state.obst = (state.obst || 0) + dt;
      }
    }
  }
  return dodge;
}

/** The path index nearest to a car, searched from 16 m behind to just past it. */
export function closestPathIdx(drv: Drv, env: CarsEnv, other: AiCar, fwd: number) {
  const { path, nearIdx, idx } = env, pts = path.pts;
  let closeIdx = nearIdx, closeDist2 = Infinity;
  const span = Math.round((Math.max(0, fwd) + 12) / path.sp);
  for (let offset = -Math.round(16 / path.sp); offset <= span; offset += 1) {
    const slot = idx(nearIdx + offset), dist2 = (pts[slot].x - other.x) ** 2 + (
        pts[slot].y - other.y) ** 2;
    if (dist2 < closeDist2) {
      closeDist2 = dist2;
      closeIdx = slot;
    }
  }
  return closeIdx;
}

/** Goes round (or sits behind) a car ahead that is closing: the dodge target and gap cap. */
export function followAhead(drv: Drv, acc: CarsAcc, env: CarsEnv, fwd: number, otherLat: number,
    vAlong: number, closeIdx: number) {
  const { state } = drv;
  const { speed, lineOff, latLim, myLat, clear, gapF } = env;
  acc.conflict = true;
  // GO ROUND, DON'T QUEUE (requirement: AI still seem to almost queue and wait rather than overtake
  // and avoid blocking cars, even if it's slightly off track): the room to pass may use WIDE m past
  // the usual edge (wheels on the grass), WIDE_SLOW for a
  // car that is much slower or stopped (spun, beached); once a side is chosen it no longer
  // matches the car ahead's speed unless
  // still overlapping it close up. (Was: room inside the edge only, and it slowed to
  // follow whenever within gapF + 4 m even with a
  // side chosen. The room test also subtracted latT — wrong whenever the driver was
  // wandering.)
  const slowBlock = vAlong < Math.min(0.7 * speed, speed - 4) || vAlong < 6;
  const wide = latLim + (slowBlock ? WIDE_SLOW : WIDE);
  // round it on the ROAD if there is room there - past the edge only when there is none
  // (MEASURED 11-04: on the highway every 90 km/h car was a "slow block" to a 200 km/h racer and
  // the racers went round on the verge with the lanes clear - off the road, wrecks)
  const both = [otherLat + clear, otherLat - clear];
  const onRoad = both.filter((cand) => Math.abs(lineOff + cand) <= latLim);
  // (past the edge only round a car stopped or crawling - offTrackOk)
  // (the endless road: an oncoming car close - no side in the other way's lane: driverOncoming.ts)
  const keepMax = state.keepMax ?? Infinity;
  const cands = (onRoad.length || !offTrackOk(vAlong, speed) ? onRoad : both.filter(
      (cand) => Math.abs(lineOff + cand) <= wide))
      .filter((cand) => withinCap(lineOff + cand, keepMax, state.roadHand))
      .sort((first, second) => Math.abs(first - myLat) - Math.abs(second - myLat));
  if (cands.length && fwd > 3) goRound(drv, acc, env, { side: cands[0], fwd, vAlong, wide });
  if (!cands.length || (fwd < gapF && Math.abs(otherLat - myLat) < 1.6)) {
    const cap = followCapOf(drv, env, fwd, vAlong, closeIdx);
    capFor(acc, cap, heldWhy(cands.length, onRoad.length),
      holdBehind(fwd - gapF, vAlong, env.dec));
  }
}

/**
 * Why a car is followed, not gone round: close behind it with a side chosen, no side but one my
 * own side of the road rules out, or no room on the road (read only: _whyheld.mjs).
 * @param sides the sides left to go round by
 * @param onRoad the sides with room on the road
 * @returns the reason
 */
const heldWhy = (sides: number, onRoad: number) => (sides ? 'close'
  : onRoad ? 'keep-side' : 'no-room');

/**
 * Going round a car ahead by a side: the dodge to it, and - no time to swerve at this speed -
 * brake until there is (ai/dodge.ts); past the usual edge, the room to.
 * @param drv the driver context
 * @param acc the cars' read so far
 * @param env the cars' environment, sized to the car
 * @param way the side (m off my path), m it is ahead, its m/s along my way, the room past the edge
 * @param way.side m
 * @param way.fwd m
 * @param way.vAlong m/s
 * @param way.wide m
 */
function goRound(drv: Drv, acc: CarsAcc, env: CarsEnv, way: { side: number; fwd: number;
  vAlong: number; wide: number }) {
  const { state } = drv, { car, speed, lineOff, latT, latLim, myLat } = env;
  acc.dodgeT = way.side - latT;
  const room = way.fwd - (env.along ?? 2) - car.spec.len / 2;
  const cap = swerveCap(Math.abs(way.side - myLat), room, speed, way.vAlong);
  if (cap < Infinity) { capFor(acc, cap, 'swerve'); acc.urgent = true; }
  if (Math.abs(lineOff + way.side) > latLim) {
    state.wide = way.wide;
    state.wideUntil = state.t + 1.2;
  }
}

/**
 * Notes why a follow cap is set, if it is the lowest yet (read only: tools/scratch/_whyheld.mjs).
 * @param acc the cars' read so far
 * @param cap m/s
 * @param why the reason
 * @param hold the car held behind (the lift first: ai/liftFirst.ts), if a car ahead set it
 */
function whyFor(acc: CarsAcc, cap: number, why: string, hold?: FollowHold) {
  if (cap < acc.followCap) { acc.why = why; acc.hold = hold; }
}

/**
 * A follow cap kept if it is the lowest yet, its reason noted (whyFor).
 * @param acc the cars' read so far
 * @param cap m/s
 * @param why the reason
 * @param hold the car held behind, if a car ahead set it
 */
function capFor(acc: CarsAcc, cap: number, why: string, hold?: FollowHold) {
  whyFor(acc, cap, why, hold);
  acc.followCap = Math.min(acc.followCap, cap);
}

/**
 * The speed to follow a car ahead at, with no way round it.
 * @param drv the driver context
 * @param env the cars' environment, sized to the car ahead
 * @param fwd m it is ahead
 * @param vAlong its m/s along my way
 * @param closeIdx its point on my path
 * @returns m/s
 */
function followCapOf(drv: Drv, env: CarsEnv, fwd: number, vAlong: number, closeIdx: number) {
  const { traits } = drv, { car, path, idx, prec, prof, gapF } = env;
  let capF = vAlong + Math.max(0, fwd - gapF) * 0.7;
  // ANTICIPATION (prec): the car ahead will slow to (about) the profile where it is now,
  // so arrive gapF behind at that speed
  // instead of reacting once it brakes — the nose-to-tail hits in braking zones
  // (aifieldsuite: ~40 % of contact events)
  if (prec > 0) {
    const leadSpeed = Math.min(
        vAlong, prof[idx(closeIdx + Math.round(6 / path.sp))] * traits.pace),
        brakeDecel = 0.6 * carGrip(car.spec).brakeG * GRAVITY * (car.surface.mu || 1);
    capF = Math.min(capF, capF * (1 - prec) + prec * Math.sqrt(
        leadSpeed * leadSpeed + 2 * brakeDecel * Math.max(0, fwd - gapF)));
  }
  // no way round - keep a speed I can still match it by while it brakes
  if (env.dec) {
    const brakeDecel = 0.6 * carGrip(car.spec).brakeG * GRAVITY * (car.surface.mu || 1);
    capF = Math.min(capF, matchSpeed(vAlong, env.dec, brakeDecel, fwd - gapF));
  }
  return capF;
}

// m between two cars' middles side by side (a hatch: 0.6 m between their sides; AI tune tried 2.2
// and the contact rose: tools/scratch/_aibase.mjs, 4 seeds)
const SIDE_GAP = 2.4;

/** A car alongside (or just behind): remember its place and keep a gap from it. */
export function alongsideCar(drv: Drv, acc: CarsAcc, env: CarsEnv, fwd: number, otherLat: number,
    vAlong: number, halted = false) {
  const { latT, startK, myLat } = env;
  if (fwd > -2.5) acc.side = acc.side || Math.sign(otherLat - myLat);
  acc.alg.push(otherLat);
  const gapA = SIDE_GAP + START_GAP * startK;
  // who OWNS THE LINE (passed 11-04; owner: "if a car has the lead (half a car) over another car
  // they have the priority on racing line and the car behind even if it's side by side still
  // yields to it")
  const half = env.car.spec.len / 2, side = Math.sign(otherLat - myLat) || 1;
  if (fwd <= -half) {
    // I lead: my line - only no chopping across it (I hold where I am if my line closes on it)
    if (Math.abs(otherLat - myLat) < gapA && Math.sign(latT - myLat) === side) {
      acc.conflict = true;
      acc.dodgeT = myLat - latT;
    }
    return;
  }
  // (not to a car stopped or stranded - haltedAhead - it is no race for the line;
  // held to its speed, a car half a length short of a stopped one never got round it:
  // ai/stopDodge.ts brakes)
  const racing = !halted;
  if (racing && fwd >= half && Math.sign(latT - myLat) === side) {
    // it leads and my line is across it: give way - drop in behind it, then take the line
    capFor(acc, vAlong - YIELD_V, 'yield');
  }
  if (Math.abs(otherLat - myLat) < gapA) {
    acc.conflict = true;
    acc.dodgeT = myLat + Math.sign(myLat - otherLat || 1) * (
        gapA - Math.abs(otherLat - myLat)) - latT;
  }
}

/**
 * A car not racing - stopped or crawling against my speed (a crash, a spin).
 * @param vAlong its m/s along my way
 * @param speed my m/s
 * @returns true when it is not racing
 */
const racingNot = (vAlong: number, speed: number) => vAlong < Math.max(5, 0.5 * speed);

/**
 * Whether a car may go past the track's edge to get round this one: only a car stopped
 * or crawling (racingNot) - a racing car is passed on the track or followed until there is room.
 * MEASURED (tools/scratch/_wide.mjs, the stock car oval, 20 AI): with the track full every way
 * round went onto the grass - 4.7 % of the race off the track (6 AI: 1.2 %), most of it the
 * first bend in the first 40 s.
 * @param vAlong its m/s along my way
 * @param speed my m/s
 * @returns true when the edge may be crossed for it
 */
const offTrackOk = (vAlong: number, speed: number) => racingNot(vAlong, speed);

// m/s back down my way a car may be going and still count as stopped (rolling back), not oncoming
const STOPPED_BACK_V = -2;
// m/s/s a car ahead speeding up by this much is PULLING AWAY (a start, out of a slow corner), not
// stopped: held a stopping distance behind the car ahead on the grid, a field hesitated at the
// green (owner: "hesitant on grid starts"); from rest at full throttle a car gains 3-6 m/s/s
const PULL_AWAY = 1;
// m/s under which a car counts as stopped; and the share of the racing speed where it is (my plan
// there) under which a slow car is stranded, not racing - a car braking for a corner is at it
const STOPPED_V = 3, STRANDED_SHARE = 0.5;
// s from my own getaway (driverLane.ts goT) in which no car ahead counts as stopped - the grid
// pulling away: a car ahead still at rest read as stopped held the next row to a crawl until its
// own getaway was read (_gridstart.mjs, Knobhill RX: 7 car-s held in the first 3 s)
const GETAWAY_S = 2;

/**
 * A car ahead STOPPED (under STOPPED_V) or STRANDED (much slower than me and than
 * the racing speed where it is), and NOT pulling away.
 * @param fwd m it is ahead
 * @param vAlong its m/s along my way
 * @param speed my m/s
 * @param read how fast it speeds up along my way (m/s/s, ai/dodge.ts readGain) and my plan's
 *   speed where it is (m/s)
 * @param read.gain m/s/s
 * @param read.planV m/s
 * @returns true when it counts as stopped
 */
function haltedAhead(fwd: number, vAlong: number, speed: number,
  read: { gain: number; planV: number }): boolean {
  if (fwd <= 0 || vAlong < STOPPED_BACK_V || read.gain >= PULL_AWAY) return false;
  // (much slower than ME - half my speed, no 5 m/s floor: a pack rolling slowly
  // together, a formation or a queue, read each other as stranded and braked in a chain)
  const slower = vAlong < STRANDED_SHARE * speed;
  return vAlong < STOPPED_V || (slower && vAlong < STRANDED_SHARE * read.planV)
    || hazardSlow(vAlong, speed, read.planV);
}
/**
 * On the grid or within GETAWAY_S of my getaway (the start); also through a rolling
 * start's formation and GETAWAY_S past its green (heldT: the last think the start held me).
 * @param state my state (my clock, goT: when I first moved off)
 * @param state.t s
 * @param state.goT s, undefined before
 * @param state.heldT s, the last think the start held me
 * @returns true at the start
 */
const gettingAway = (state: { t: number; goT?: number; heldT?: number }) => state.goT == null
  || state.t - Math.max(state.goT, state.heldT ?? -Infinity)
    < GETAWAY_S;
// (one read, reused: no allocation per car)
const haltRead = { gain: 0, planV: 0 };

/**
 * A car ahead not racing - stopped or crawling against my speed (racingNot) - kept for the
 * brake that misses it (ai/stopDodge.ts).
 * @param acc the cars' read so far (stopped)
 * @param other the car
 * @param seenAs m ahead, m off my path, its m/s along my way, my m/s
 * @param envO the cars' environment sized to it (clear, along)
 */
function noteStopped(acc: CarsAcc, other: AiCar, seenAs: { fwd: number; otherLat: number;
  vAlong: number }, envO: CarsEnv) {
  const { fwd, otherLat, vAlong } = seenAs;
  (acc.stopped ??= []).push({ car: other, fwd, lat: otherLat, v: vAlong, clear: envO.clear,
    along: envO.along ?? 0 });
}

/** Notes the nearest car ahead (lead) and the nearest faster one close behind (threat). */
export function noteLeadThreat(drv: Drv, acc: CarsAcc, env: CarsEnv, other: AiCar, fwd: number,
    otherLat: number, vAlong: number) {
  const { speed, myLat, clear } = env;
  // a stopped or crawling car is a hazard to go round, not a car to attack (MEASURED: the
  // attack committed to a side INTO a car stopped across the road, at racing pace)
  if (racingNot(vAlong, speed)) return;
  if (fwd > 2.5 && fwd < 22 && Math.abs(otherLat - myLat) < clear + 0.8 && (
      !acc.lead || fwd < acc.lead.f)) acc.lead = {
    c: other, f: fwd, oc: otherLat, vAlong
  };
  if (fwd < -3 && fwd > -16 && vAlong > speed - 1 && (!acc.threat || fwd > acc.threat.f)) {
    acc.threat = {
      c: other, f: fwd, oc: otherLat
    };
  }
}

/** The car being ATTACKED: no following gap once we are moving over (only overlap holds us). */
export function attackedCar(drv: Drv, acc: CarsAcc, env: CarsEnv, fwd: number, otherLat: number,
    vAlong: number) {
  acc.atkLat = otherLat;
  if (fwd > 2.5 && fwd < 5 && Math.abs(otherLat - env.myLat) < 1.5) capFor(acc, vAlong + 0.5,
    'attack');
  if (fwd < 4.5 && fwd > -4.5) acc.alg.push(otherLat);
}

/**
 * The cars' environment with the other car's real size across my path (not a point).
 * @param env the cars' environment
 * @param car my car
 * @param other the other car
 * @param pathH my path's heading by it
 * @returns the environment to read it with
 */
function sizedEnv(env: CarsEnv, car: AiCar, other: AiCar, pathH: number): CarsEnv {
  const reach = reachOf(other, pathH);
  return { ...env, clear: clearOf(car, reach.across), along: reach.along };
}


// s of travel a driver reads the cars ahead in, skill 0 / skill 1 (the highway driver's;
// at 240 km/h against 90 km/h traffic 0.8 .. 2.1 s hit it in 17-19 of 45 weavecheck scenarios)
const GAP_LOOK_WEAK = 2.6, GAP_LOOK_TOP = 3.8;
// m beside my line a crawling car counts as in my way
const MARGIN_WAY = 1;

/**
 * The speed a driver reads a car ahead at: my own, or one coming at me at the closing speed
 * (MEASURED, hwracecheck on Deaf Valley both ways: read at my own speed, the other way's car was
 * met 1.7 s after it was seen).
 * @param speed my m/s
 * @param vAlong its m/s along my way
 * @returns m/s
 */
const readSpeed = (speed: number, vAlong: number) => Math.max(speed, speed - vAlong);

// one car as I read it (reused: no allocation per step) - m ahead, m across, m/s along my way
const view = { fwd: 0, lat: 0, vAlong: 0 };

/**
 * Where another car is to me: by my heading (a box ahead of the car), or (on the endless
 * road: ai/driverOncoming.ts) by the road - both road frames' distance along and offset across,
 * its speed along the road - so a car round a bend is ahead, not off to the side.
 * @param car my car
 * @param other the other car
 * @param byRoad read by the road (both have road frames)
 * @param hand +1, or -1 on a right-hand road
 * @returns the view (shared: read before the next call)
 */
function viewOf(car: AiCar, other: AiCar, byRoad: boolean, hand = 1) {
  if (byRoad) {
    view.fwd = other._hwf!.s - car._hwf!.s;
    // (the road frame's offsets turned into mine: a right-hand road's the mirror)
    view.lat = hand * (other._hwf!.off - car._hwf!.off);
    view.vAlong = other._hwf!.v;
    return view;
  }
  const cosH = Math.cos(car.heading), sinH = Math.sin(car.heading);
  const relX = other.x - car.x, relY = other.y - car.y;
  view.fwd = relX * cosH + relY * sinH;
  view.lat = -relX * sinH + relY * cosH;
  view.vAlong = other.vx * cosH + other.vy * sinH;
  return view;
}

/**
 * A car's place across MY path, m: off the path at its own point - or, a car ahead not racing
 * where it stands across the road held to my point (off the line there + the
 * line's place across the road there - the line's here). A car going round one steers to a place
 * across the ROAD (driverSteps.ts offRoad), and a stopped car stays where it is on the road while
 * the line runs across it: read off the line at its point, a way round planned 3.5 m off the line
 * HERE ended on it where the line crossed the road (tools/scratch/_stopcar.mjs, Thruston).
 * @param env the cars' environment (my path, my point, my m/s)
 * @param other the car
 * @param closeIdx its point on my path
 * @param halted a car stopped or stranded ahead (haltedAhead)
 * @returns m off my path
 */
function placeAcross(env: CarsEnv, other: AiCar, closeIdx: number, halted: boolean): number {
  const pts = env.path.pts, point = pts[closeIdx];
  const lat = (other.x - point.x) * -Math.sin(point.h) + (other.y - point.y) * Math.cos(point.h);
  if (!halted) return lat;
  return lat + (point.off ?? 0) - (pts[env.nearIdx].off ?? 0);
}

// m/s under which a car counts as stopped for its place in my line's terms (a much
// slower one still moving on is not where my line is now when I reach it - read so, MEASURED
// tools/scratch/_passscene.mjs, a car 15 m/s slower on a line sweeping across the road was gone
// round toward where it was going, and followed: 5.4 -> 9.3 s to pass)
const STILL_V = 3;

// GO ROUND WIDER (passed 11-22): m wider the gap picker reads a stopped or much slower car (its
// line past it further off); m between its place held to my point and its place in my line's terms
// from which both are read
const PASS_WIDE_M = 1, LINE_TERMS_M = 0.5;

/**
 * A car into the gap picker's view. GO ROUND EARLIER (passed 11-22): a stopped car is read where
 * it stands across the road held to my point (placeAcross) AND in my line's terms at its own point
 * - where my line is when I reach it (a line sweeping across the road read a car on it 8 m off to
 * the side, MEASURED tools/scratch/_passscene.mjs). GO ROUND WIDER: a stopped or much slower car
 * read PASS_WIDE_M wider.
 * @param seen the cars seen
 * @param env the cars' environment (my path)
 * @param sight the car, m ahead, m off my path, m/s along my way, its path point, how fast it
 *   slows (m/s2) and whether it is stopped or much slower
 * @param sight.other the car
 * @param sight.fwd m
 * @param sight.lat m
 * @param sight.vAlong m/s
 * @param sight.closeIdx its point on my path
 * @param sight.dec m/s2
 * @param sight.halted stopped or much slower
 * @param sight.near a traffic car moving over to the near side
 * @param sight.traffic a traffic car
 */
function pushSeen(seen: SeenCar[], env: CarsEnv, sight: { other: AiCar; fwd: number; lat: number;
  vAlong: number; closeIdx: number; dec?: number; halted: boolean; near?: boolean;
  traffic?: boolean }) {
  const { other, fwd, lat, vAlong, closeIdx, dec, halted } = sight;
  const one: SeenCar = { ...seeCar(other, fwd, lat, vAlong, env.path.pts[closeIdx].h), dec };
  // (a traffic car moving over to the near side - never undertaken on it)
  if (sight.near) one.near = true;
  if (sight.traffic) one.traffic = true;
  if (halted) one.across += PASS_WIDE_M;
  seen.push(one);
  if (!halted || Math.hypot(other.vx, other.vy) > STILL_V) return;
  const lineLat = placeAcross(env, other, closeIdx, false);
  if (Math.abs(lineLat - lat) > LINE_TERMS_M) seen.push({ ...one, lat: lineLat });
}

/**
 * The room past the usual edge for going round: none with no car in my way, WIDE_SLOW round one
 * crawling, else WIDE.
 * @param inWay the cars in my way that may be gone round off the road
 * @returns m
 */
const wideFor = (inWay: SeenCar[]) => (!inWay.length ? 0
  : inWay.some((other) => other.v < CREEP_UNDER_V) ? WIDE_SLOW : WIDE);

/**
 * The highway start (ai/startFan.ts): in a highway start phase, false - no pick, the formation
 * lane held - or the pick's room cut to my column's side; true to pick.
 * @param drv the driver
 * @param seen the cars seen
 * @param pick the gap picker's input (its room cut in place)
 * @param startK the start phase left
 * @returns true to pick
 */
function fanned(drv: Drv, seen: SeenCar[], pick: { lat: number; speed: number; look: number;
  half: number; len: number; lo: number; hi: number }, startK: number): boolean {
  const fan = startFan(drv, seen, { ...pick, myLat: pick.lat, startK });
  if (fan === 'hold') {
    drv.state.gapBase = null;
    return false;
  }
  if (fan) Object.assign(pick, fan);
  return true;
}

/** The s of travel the gap spotter reads the cars ahead in, by skill. */
function gapLook(skill: number) {
  return GAP_LOOK_WEAK + (GAP_LOOK_TOP - GAP_LOOK_WEAK) * Math.max(0, Math.min(1, skill));
}


// ?ghostdodge (owner 12-15, AI RACE EACH OTHER): m/s I must be closing on a car ahead going my way
// before it is clearly slower; s of travel a swerve round it needs; m ahead (my own length of
// room and a gap) a car near my speed is raced - followed in its wake - not read as in my way
const CLEAR_V = +(envValue("DGCV") ?? 3), SWERVE_S = +(envValue("DGSW") ?? 1.3);
const RACE_NEAR_M = +(envValue("DGNEAR") ?? 10);

/**
 * ?ghostdodge: whether a car ahead is in my way yet. A car stopped or crawling always is (the
 * stopped-car and crawling-queue dodges). One I am closing on clearly (CLEAR_V and more, with how
 * hard it brakes read in) is from the distance a swerve round it plus my braking to its speed
 * takes - physics, not a fixed 45-70 m. One going about my speed is raced: out of my way until it
 * is RACE_NEAR_M ahead, then the usual following; the racing logic passes it, not a swerve.
 * @param car my car
 * @param speed my m/s
 * @param seenAs m ahead, its m/s along my way, how fast it slows (m/s/s), stopped or stranded
 * @param seenAs.fwd m
 * @param seenAs.vAlong m/s
 * @param seenAs.dec m/s/s
 * @param seenAs.halted stopped or stranded
 * @returns true when it is in my way
 */
function inMyWay(car: AiCar, speed: number, seenAs: { fwd: number; vAlong: number; dec: number;
  halted: boolean }): boolean {
  const { fwd, vAlong, dec, halted } = seenAs;
  if (fwd <= RACE_NEAR_M || halted || racingNot(vAlong, speed)) return true;
  const closing = speed - vAlong + Math.max(0, dec) * 0.5;
  if (closing <= CLEAR_V) return false;
  const brakeDecel = 0.6 * carGrip(car.spec).brakeG * GRAVITY * (car.surface.mu || 1);
  return fwd < 8 + closing * SWERVE_S + closing * closing / (2 * Math.max(1, brakeDecel));
}

/** Reads the cars around: who leads, who threatens, who is alongside; the dodge and gap cap. */
export function carsStep(drv: Drv, car: AiCar, others: AiCar[], path: AiPath, nearIdx: number,
    idx: (pos: number) => number, speed: number, prec: number, prof: ReturnType<typeof profileOf>,
    lineOff: number, latT: number, startK: number, latLim: number, myLat: number) {
  const { traits, state } = drv;
  const clear = 2.3 - 0.4 * traits.aggression, gapF = (
      6.5 - 2.5 * traits.aggression) * (1.15 - 0.35 * prec);
  const env: CarsEnv = {
    car, path, nearIdx, idx, speed, prec, prof, lineOff, latT, startK, latLim, myLat, clear, gapF
  };
  const byRoad = !!state.roadRead && !!car._hwf;
  // the s ahead it reads the cars in, by skill (was 1.1 for everyone; ai/dodge.ts)
  // (the gap spotter's reading, the highway driver's 2.6 .. 3.8 s - ai/gapPick.ts)
  const look = gapLook(traits.skill);
  const acc: CarsAcc = {
    dodgeT: 0, followCap: Infinity, conflict: false, lead: null, threat: null, side: 0, alg: []
  };
  const seen: SeenCar[] = [];
  // (only the cars it can see, each seen for its reaction time - ai/sight.ts)
  for (const other of carsInView(state, traits.skill, car, others)) {
    const { fwd, lat, vAlong } = viewOf(car, other, byRoad && !!other._hwf, state.roadHand);
    // (cars to 60 m behind too - the gap picker's mirror; ahead, read as far in time
    // as a car going my way - one coming at me at the closing speed)
    if (fwd < -60 || fwd > 8 + readSpeed(speed, vAlong) * look * hazardLook(vAlong, speed)
      || Math.abs(lat) > 8) continue;
    // its lateral place relative to MY path
    const closeIdx = closestPathIdx(drv, env, other, fwd);
    const point = path.pts[closeIdx];
    const dec = readBraking(state.seenV ??= new WeakMap(), other, vAlong, state.t, traits.skill);
    // (a car stopped or stranded ahead - not one pulling away)
    haltRead.gain = readGain(state.seenV, other);
    haltRead.planV = prof[closeIdx];
    const halted = !gettingAway(state) && haltedAhead(fwd, vAlong, speed,
      haltRead);
    const otherLat = placeAcross(env, other, closeIdx, halted);
    const envO = sizedEnv(env, car, other, point.h);
    envO.dec = dec;
    // (not the car I am attacking: the attack is passing it - going round it as traffic undid the
    // pass, MEASURED circuit fields 118 -> 83 passes)
    const attacked = state.atk && other === state.atk.car;
    // (?ghostdodge: a car going about my speed, not yet close, is raced - not read as in my way)
    if (FIX.ghostdodge && !attacked && !inMyWay(car, speed, { fwd, vAlong, dec, halted })) {
      noteLeadThreat(drv, acc, env, other, fwd, otherLat, vAlong);
      continue;
    }
    if (!attacked) {
      pushSeen(seen, env, { other, fwd, lat: otherLat, vAlong, closeIdx, dec: envO.dec, halted,
        near: movingOver(other, state.roadHand ?? 1), traffic: isTrafficSeen(other) });
    }
    noteLeadThreat(drv, acc, env, other, fwd, otherLat, vAlong);
    if (halted) noteStopped(acc, other, { fwd, otherLat, vAlong }, envO);
    reactTo(drv, acc, [env, envO], { fwd, otherLat, vAlong, closeIdx, attacked: !!attacked,
      halted });
  }
  // (going round a stopped car on my side - ai/hazards.ts)
  hazardStep(car, acc, seen, { myLat, latT });
  gapStep(drv, car, acc, seen, { myLat, latT, lineOff, latLim, speed, look, startK, nearIdx });
  // (read only: where I am past the lanes)
  noteOption(drv, path === drv.main, { pos: car, lineOff, nearIdx });
  acc.seen = seen;
  return acc;
}

// m/s back down my way a car must be going to count as oncoming (driverOncoming.ts's)
const ONCOMING_V = -2;

/**
 * An oncoming car in the other way's lane while one keeps me to my side
 * (driverOncoming.ts keepMax) is passed, not followed - followed, its speed (coming at me) made
 * the cap below 0: on the single lane the field braked to a stop at the green for the oncoming
 * traffic (tools/scratch/_rollstop.mjs, the twisty road, seed 2: targets down to -17 m/s).
 * @param drv the driver context (state.keepMax)
 * @param env the cars' environment (lineOff)
 * @param otherLat its m off my path
 * @param vAlong its m/s along my way
 * @returns true to pass it by
 */
function passingOncoming(drv: Drv, env: CarsEnv, otherLat: number, vAlong: number): boolean {
  const keepMax = drv.state.keepMax ?? Infinity;
  return vAlong < ONCOMING_V && Number.isFinite(keepMax)
    && !withinCap(env.lineOff + otherLat, keepMax, drv.state.roadHand);
}

/**
 * How I take one car I see: attacking it, following it, alongside it, or defending from it.
 * @param drv the driver context
 * @param acc the cars' read so far
 * @param envs the cars' environment, and it sized to the car (following reads its size)
 * @param seenAs where it is (m ahead, m off my path), its m/s along my way, its path point, and
 *   whether I am attacking it
 */
function reactTo(drv: Drv, acc: CarsAcc, envs: [CarsEnv, CarsEnv], seenAs: { fwd: number;
  otherLat: number;
  vAlong: number; closeIdx: number; attacked: boolean; halted: boolean }) {
  const { traits } = drv, [env, envO] = envs, { speed, myLat, latT } = env;
  const { fwd, otherLat, vAlong, closeIdx, attacked, halted } = seenAs;
  if (attacked) { attackedCar(drv, acc, env, fwd, otherLat, vAlong); return; }
  if (fwd > 2.5) {
    // FOLLOWING only while closing, with a short gap: it rubs and bumps in braking zones
    // (aifieldcheck: ~6 s of contact per 3 laps of 6 cars at Realish). USER (after
    // testing it): "contact is ok … it felt ok before, put it back" — a strict speed-based gap
    // (zero contact, but a procession: 1 position change in 3 laps) was tried and REVERTED.
    if (speed - vAlong > -0.5 && Math.abs(otherLat - myLat) < envO.clear
      && !passingOncoming(drv, env, otherLat, vAlong)) {
      followAhead(drv, acc, envO, fwd, otherLat, vAlong, closeIdx);
    }
  } else if (fwd > -4) {
    alongsideCar(drv, acc, env, fwd, otherLat, vAlong, halted);
  } else if (!acc.conflict && traits.defence > 0.5 && vAlong > speed + 0.5 && fwd > -14) {
    acc.dodgeT = Math.max(-1.2, Math.min(1.2, (otherLat - latT) * 0.5)) * traits.defence;
  }
}

/**
 * The near side's option (ai/wallShoulder.ts) - on the line's own path, not in a
 * start.
 * @param drv the driver
 * @param seen the cars seen (its end and cars moving over onto it added)
 * @param mine where I am and what I read (its inner edge set here)
 * @param room the room before it (m off my path) and the start phase left
 * @param room.lo m
 * @param room.hi m
 * @param room.startK the start phase left
 * @returns the option (or null) and how far off the road's middle it reaches (m, 0 without)
 */
function optionFor(drv: Drv, seen: SeenCar[], mine: OptionMine,
  room: { lo: number; hi: number; startK: number }) {
  if (drv.state.path !== drv.main || room.startK > 0) return { option: null, reach: 0 };
  const nearLo = (drv.state.roadHand ?? 1) > 0;
  const option = sideOption(drv, seen, { ...mine, inner: nearLo ? room.lo : room.hi,
    far: nearLo ? room.hi : room.lo });
  return { option, reach: option ? Math.abs(mine.lineOff + option.to) : 0 };
}

/**
 * GAP SPOTTING (ai/gapPick.ts) - when a car is in the way of my line, the best line through
 * all the cars I see, not round the one I saw last.
 * @param drv the driver context
 * @param car my car
 * @param acc the cars' read so far (its dodge is set)
 * @param seen the cars seen, my path's frame
 * @param mine my place, target, the line's offset, the room, m/s and the s I read ahead
 */
function gapStep(drv: Drv, car: AiCar, acc: CarsAcc, seen: SeenCar[], mine: { myLat: number;
  latT: number; lineOff: number; latLim: number; speed: number; look: number; startK: number;
  nearIdx: number }) {
  const { state } = drv, { myLat, latT, lineOff, latLim, speed, look } = mine;
  const half = car.spec.wid / 2, len = car.spec.len;
  // picking while any car is ahead within reading distance - not only while one is on my line
  // (once the swerve began the car was off it, and the pick let go back into it, MEASURED)
  const ahead = seen.some((other) => other.fwd > 0
    && other.fwd < readSpeed(speed, other.v) * look + 8);
  if (!ahead) { state.gapBase = null; return; }
  if (!blockOn(seen, myLat, half, len) && state.gapBase == null) return;
  // (the room past the edge only with a car stopped or crawling IN MY WAY - offTrackOk;
  // "anywhere ahead" let the whole field onto the grass after a first-bend crash, MEASURED)
  const inWay = seen.filter((other) => other.fwd > 0 && other.fwd < speed * look + 8
    && Math.abs(other.lat - myLat) < other.across + half + MARGIN_WAY
    && offTrackOk(other.v, speed));
  // (round a car crawling in a queue, as far off the road as round a stopped one - owner 11-10:
  // "They can go off track too if needed")
  const room = latLim + wideFor(inWay);
  // (never into the other way's lane while an oncoming car keeps me to my side -
  // ai/driverOncoming.ts; the line picked there was clamped back and the dodge went short)
  const onMain = drv.state.path === drv.main, lanes = onMain ? drv.line.lanes : undefined;
  const { lo, hi } = capRoom(room, state.keepMax ?? Infinity, lineOff, state.roadHand);
  // (the near side past the lanes - the shoulder, a slip, the verge - as options,
  // not in a start: ai/wallShoulder.ts)
  const { option, reach } = optionFor(drv, seen, { myLat, half, len, speed, look, lineOff,
    nearIdx: mine.nearIdx, inner: lo, far: hi, pos: car }, { lo, hi, startK: mine.startK });
  const pick = { lat: myLat, base: state.gapBase ?? myLat, half, len, speed, look, lo, hi,
    edge: latLim, centre: lineOff, lanes, option,
    // (a line with lanes: scored at the speed I want - ai/gapPick.ts flowReach)
    wantV: state.vPlan,
  };
  // (a highway start phase holds its formation lane, or fans to its column's side)
  if (!fanned(drv, seen, pick, mine.startK)) return;
  // (a line with lanes, boxed on the line picked - no way past - the queue keeps a lane's middle,
  // ai/gapPick.ts boxedLane)
  const line = boxedLane(seen, gapLine(seen, pick), pick);
  notePick(state, option, line);
  state.gapBase = line;
  acc.dodgeT = line - latT;
  acc.conflict = true;
  // (across to it before the car in my way now - else slower until I can be;
  // MEASURED, tools/scratch/_ploughtrace.mjs, a 20-car start at Brands: 13 of 21 hard hits by a
  // car that had picked its way round 1-3 m across and kept wanting 80-116 km/h)
  roundIt(acc, seen, { line, myLat, half, len, speed });
  // BOXED IN: a car still on the best line - arrive behind it at its speed (ai/hairpinFollow.ts)
  const block = blockOn(seen, line, half, len);
  // (the boxed trace, read only - tools/scratch/_boxed.mjs sets __AI_WHY)
  traceBoxed(state, seen, { ...pick, line, myLat }, block);
  if (block && !block.side) {
    const boxed = boxedCap(drv, car, block, mine.nearIdx);
    capFor(acc, boxed.cap, 'boxed', boxed.hold);
  }
  if (Math.abs(lineOff + line) > latLim) {
    state.wide = Math.max(room, reach);
    state.wideUntil = state.t + 1.2;
  }
}

// m/s from which a way round a car caps the speed to what gets across in time; the
// m/s a car in a slow queue may close on the one ahead to get out to a clear line, and the
// queue's speed (the one ahead's) it does that under
const SWERVE_MIN_V = 8, CREEP_V = 2, CREEP_UNDER_V = 8;

/**
 * Going round the car in my way now, to the line picked: at speed, no faster than gets
 * me across before I reach it (MEASURED, tools/scratch/_ploughtrace.mjs, a 20-car start at Brands:
 * 13 of 21 hard hits by a car that had picked its way round 1-3 m across and kept wanting 80-116
 * km/h); in a slow queue, a little faster than it - a car held to the speed of one at walking
 * pace cannot steer out (MEASURED, _startflow.mjs at Spa: the stuck cars had a clear line picked
 * and crept at the leader's 4 km/h, turning without getting across).
 * @param acc the cars' read (followCap, urgent)
 * @param seen the cars seen
 * @param mine the line picked, where I am, my half width, length and m/s
 * @param mine.line m off my path
 * @param mine.myLat m off my path
 * @param mine.half m
 * @param mine.len m
 * @param mine.speed m/s
 */
function roundIt(acc: CarsAcc, seen: SeenCar[], mine: { line: number; myLat: number; half: number;
  len: number; speed: number }) {
  const { line, myLat, half, len, speed } = mine, now = blockOn(seen, myLat, half, len);
  if (!now || now.side || Math.abs(line - myLat) <= 0.3) return;
  if (speed > SWERVE_MIN_V) {
    const cap = swerveCap(Math.abs(line - myLat), now.gap, speed, now.v);
    if (cap < Infinity) { capFor(acc, cap, 'swerve-gap'); acc.urgent = true; }
  } else if (now.v < CREEP_UNDER_V && !blockOn(seen, line, half, len))
    acc.followCap = Math.max(acc.followCap, Math.max(0, now.v) + CREEP_V);
}

/** OBSTACLES: the way round a loose object, when no car is in the way. */
export function obstacleAvoid(drv: Drv, car: AiCar, ctx: DriveCtx, path: AiPath, nearIdx: number,
    idx: (pos: number) => number, speed: number, prec: number, lineOff: number, myLat: number,
    latLim: number, latT: number, dt: number, cars: { dodgeT: number, conflict: boolean }) {
  let { dodgeT, conflict } = cars;
  // ---- OBSTACLES (requirement: AI need to see tyres and cones as obstacles — although optional
  // ones haha — but try and avoid them on rally stages / tracks): ctx.obstacles = loose objects
  // near this car ({ x, y, r }, main.ts). One in my path ahead, on the road ->
  // step round it on the side with room; no room -> drive through (optional). Cars come first:
  // only when no car is in the way. A more
  // precise driver sees it further ahead.
  if (!conflict) {
    const around = obstacleStep(drv, car, ctx, path, nearIdx, idx, speed, prec, lineOff, myLat,
        latLim, latT, dt);
    if (around !== null) {
      conflict = true;
      dodgeT = around;
    }
  }
  return { dodgeT, conflict };
}
