// ai/driverLane.ts: the circuit driver's place on the path, its mistakes, its lateral lane
// (line share, grid lane), the push of a battle and its racecraft. Functions take the
// driver context.
import { lateralOf } from './rejoin.ts';
import { querySubtrack } from "../world/tyrewall.ts";
import { K_BRAKE, nearestIdx, planBrakeOf, profileOf } from "./line.ts";
import { inTrackUnderpass, underSpan } from "../world/trackunder.ts";
import type { AiCar, CarsAcc, CircuitState, LinePoint, PathPoint } from "./types.ts";
import type { SeenCar } from "./gapPick.ts";
import type { Drv, AiPath } from "./driverCtx.ts";
import { cornerNudge } from "./cornerLine.ts";
import { gateBlindShape, isGateBlind } from "./gateBlind.ts";
import { backOf, carePush, diveBackOf, gapTestOn, laneFree } from "./firstcorner.ts";
import { MIST_GROW, SPIN_THROTTLE_S, spinChance } from "./driverSlide.ts";

// extra braking grip planned while ATTACKING (late braking into the corner)
const ATK_KB = 0.12;
// m behind the car attacked from which an attack is committed (no longer dropped for a closed
// lane), and the s before it looks for another gap
const ATK_ALONG_M = 4, ATK_RETRY_S = 0.4;
const ALONG_GAP = 2.7;       // m kept from a car alongside by an attack or a cover move
const ATK_ROOM = 0.3;        // m more than that an attack aims beside the car
// MEASURED (aifieldsuite Realish, 24 races): before start-contacts 765, contact 231 s, resets 14,
// passes 118; 6 s / 0.8 m: 564, 258 s, 17, 219; 9 s / 1.3 m (kept): 492, 212 s, 9, 192 (off-road
// +12 %)
// s to ease from the grid lane onto the line (START_GAP, m more room alongside then, is in
// driverTraffic.ts)
const START_BLEND = 9;

/**
 * Whether the start holds me this think (driverDrive.ts noteHeld stamps it).
 * @param state my state
 * @param state.t s
 * @param state.heldT s, the last think the start held me
 * @returns held now
 */
const heldNow = (state: { t: number; heldT?: number }) => state.heldT === state.t;

/**
 * Whether my start phase begins now: my first move over 2 m/s on the main line, not while held.
 * @param state my state (goT: when it began; t, heldT)
 * @param state.goT s, undefined before
 * @param state.t s
 * @param state.heldT s
 * @param speed my m/s
 * @param onMain on the main line
 * @returns it begins
 */
const startsNow = (state: { goT?: number; t: number; heldT?: number }, speed: number,
  onMain: boolean) => state.goT == null && speed > 2 && onMain && !heldNow(state);
// NEVER WAIT (requirement: patience they should never really wait imo, just try harder and go
// faster): seconds of being held up before a pass is tried were 0.3-1.5 s (by aggression), now
// 0.15-0.6; the chance to commit to one per
// corner 30-90 % -> 60-100 %; and sat behind
// a car it PUSHES HARDER, up to HARDER faster the longer it is held.
const HARDER = 0.03, HARDER_T = 4;
// ?firstcorner: the backing off over which a driver starts no attack (ai/firstcorner.ts)
const NO_DIVE_BACK = 0.3;

/** Finds the car place on its path (and counts laps) from where it was last time. */
export function advance(drv: Drv, car: AiCar) {
  const { main, state } = drv;
  const path = state.path, pts = path.pts, size = path.n;
  // (! : drive finds its place before it calls advance)
  let bestIdx = state.i!, bestDist2 = Infinity;
  for (let offset = -4; offset <= 30; offset++) {
    let i = state.i! + offset;
    if (path.closed) i = (i + size) % size;
    else if (i < 0 || i >= size) continue;
    const dist2 = (pts[i].x - car.x) ** 2 + (pts[i].y - car.y) ** 2;
    if (dist2 < bestDist2) {
      bestDist2 = dist2;
      bestIdx = i;
    }
  }
  if (path === main && state.i! > size * 0.8 && bestIdx < size * 0.2) state.lap++;
  state.i = bestIdx; state.lastDist = Math.sqrt(bestDist2);
  // off the end of a branch: back onto the line where it merged
  // (! : a branch always has rejoin)
  if (path !== main && bestIdx >= size - 2) {
    state.path = main;
    state.i = path.rejoin!;
    advance(drv, car);
  }
}

/** Draws the kind and severity of a mistake for the corner ahead. */
export function startMistake(drv: Drv, cIdx: number) {
  const { traits, rnd, state } = drv;
  const roll = rnd(), kind = roll < 0.4 ? 'late' : roll < 0.65 ? 'early' : roll < 0.85 ?
      'throttle' : 'lift';
  state.mist = {
    kind, sev: Math.min(1, (0.3 + 0.7 * rnd()) * (1.2 - traits.skill)), corner: cIdx, inside:
        false, t: 0
  };
  // (now and then one meant to spin - ai/driverSlide.ts)
  if (kind === 'late' || kind === 'throttle') {
    state.mist.spin = rnd() < spinChance(traits.skill);
  }
}

/** Puts a car that has no place yet on the RX start branch or the main line. */
export function placeAtStart(drv: Drv, car: AiCar) {
  const { level, line, main, branches, state } = drv;
  // the START: a car sitting on the RX start straight drives it (requirement: the traditional
  // start), else the line
  if (branches.start && querySubtrack(level.subtrack!, car.x, car.y).dist > line.hw &&
      Math.hypot(...(() => {
      const nearest = nearestIdx(branches.start.pts, car.x, car.y), point = branches.start.pts[
      nearest]; return [point.x - car.x, point.y - car.y]; })()) < 12) {
    state.path = branches.start; state.i = nearestIdx(branches.start.pts, car.x, car.y);
  } else {
    // at a crossover, a point of the road the car is on (the underpass, or the road over it)
    const sub = level.subtrack, under = !!sub && inTrackUnderpass(car as { crossing?: number });
    const keep = sub && sub.under ? (point: PathPoint) => (underSpan(sub,
      (point as LinePoint).dist) !== null) === under : undefined;
    state.path = main; state.i = nearestIdx(main.pts, car.x, car.y, keep);
  }
}

/** Applies the running mistake to the line (latT) and the speed (vMul); may arm the throttle. */
export function applyMistake(drv: Drv, mist: NonNullable<CircuitState["mist"]>, nearIdx: number) {
  const { line, count, state } = drv;
  let latT = 0, vMul = 1;
  const corner = line.corners[mist.corner], inC = line.cid[nearIdx] === mist.corner,
      pastApex = inC && ((nearIdx - corner.apex + count) % count) < count / 2;
  if (inC) mist.inside = true;
  if (mist.inside && !inC) state.mist = null;    // through the corner: done
  // brakes late: runs wide, maybe off
  // (bigger - MIST_GROW, ai/driverSlide.ts)
  else if (mist.kind === 'late' && !pastApex) vMul = 1.06 + 0.14 * mist.sev * MIST_GROW;
  // turns in early: clips the inside
  else if (mist.kind === 'early' && !pastApex) latT += corner.turn * (1 + 2 * mist.sev);
  // hesitates: just slow
  else if (mist.kind === 'lift') vMul = 1 - (0.05 + 0.1 * mist.sev);
  // too much, too soon: a slide
  else if (mist.kind === 'throttle' && pastApex && !mist.fired) {
    mist.fired = true;
    state.thrUntil = state.t + 0.3 * MIST_GROW + 0.5 * mist.sev * MIST_GROW;
  }
  armSpin(state, mist, corner.turn, pastApex);
  return { latT, vMul };
}

/**
 * A mistake that spins, past the apex (once, while it runs): the throttle held and the wheel held
 * turned in (ai/driverSlide.ts).
 * @param state the driver's state
 * @param mist the mistake
 * @param turn the corner's way, +1 / -1
 * @param pastApex past the corner's apex
 */
function armSpin(state: CircuitState, mist: NonNullable<CircuitState["mist"]>, turn: number,
  pastApex: boolean) {
  if (!state.mist || !mist.spin || !pastApex || mist.spun) return;
  mist.spun = true;
  state.thrUntil = Math.max(state.thrUntil, state.t + SPIN_THROTTLE_S);
  state.spinUntil = state.t + SPIN_THROTTLE_S;
  state.spinTurn = turn;
}

/** Draws a mistake per corner ~45 m out and applies the running one: line, speed, throttle. */
export function mistakeStep(drv: Drv, path: AiPath, nearIdx: number) {
  const { traits, rnd, line, main, count, state } = drv;
  let latT = 0, vMul = 1;
  if (path === main) {
    const cornerAhead = line.cid[(nearIdx + Math.round(45 / line.sp)) % count];
    if (cornerAhead >= 0 && cornerAhead !== state.mistCorner) {
      state.mistCorner = cornerAhead;
      state.mist = null;
      if (rnd() < traits.mistake * (state.pushing ? 1.6 : 1)) startMistake(drv, cornerAhead);
    }
    const mist = state.mist;
    if (mist) ({ latT, vMul } = applyMistake(drv, mist, nearIdx));
  }
  return { latT, vMul, thrForce: state.t < state.thrUntil };
}

/**
 * The grid lane's offset while the car eases onto the line from the start.
 * @param state the driver's state (gridLat: its offset when it set off)
 * @param applies true on the racing line with a grid lane to keep
 * @param startK 1 at the start .. 0 once it is on the line
 * @returns m off the line
 */
function gridOffset(state: Drv["state"], applies: boolean, startK: number): number {
  return applies && startK > 0 && state.gridLat != null ? state.gridLat * startK : 0;
}

/** Shapes the lateral target: racing-line share and the grid lane at the start. */
export function laneStep(drv: Drv, car: AiCar, path: AiPath, nearIdx: number, speed: number,
    latIn: number) {
  const { traits, main, state } = drv;
  const pts = path.pts;
  let latT = latIn;
  // ---- the line: less of its width for lower skill (lineQ)
  // (! : the racing line has off at every point)
  const lineOff = path === main ? pts[nearIdx].off! : 0;
  latT += -lineOff * (1 - traits.lineQ);
  // (no scripted wander, R2 passed 11-04: a driver's deviation comes from its mistakes and its
  // moves; traits.wander is the highway driver's sway only)
  // THE START (requirement: they aim for the racing line a bit too hard at the start of races and
  // it causes crashes — increase crash awareness a tiny bit, more willing to overtake / avoid,
  // without slowing down): from the moment it moves off, the car KEEPS ITS GRID LANE (its offset
  // from the line when it set off) and eases onto the line over START_BLEND s; in that
  // phase cars alongside get more room (START_GAP) and a car ahead is gone round rather than
  // followed.
  // (not while the start holds me - a rolling start's formation moves, and the start phase was
  // spent before the green: tools/scratch/_rollgreen.mjs)
  if (startsNow(state, speed, path === main)) {
    state.goT = state.t;
    const here = pts[nearIdx];
    state.gridLat = (car.x - here.x) * -Math.sin(here.h) + (car.y - here.y) * Math.cos(here.h);
  }
  const startK = state.goT == null ? 1 : Math.max(0, 1 - (state.t - state.goT) / START_BLEND);
  // (a line with lanes - the driver keeps its LANE, no blend onto the middle; while it is
  // going round a car the lane holds (a lane taken from where it was mid-move ran away with it:
  // weavecheck 0 -> 4 hits), and once the move is over it takes the lane it is nearest, the move
  // folded into it so the target does not jump; the place across where the move ended is kept,
  // anywhere between the outer lanes' middles, easing to a lane's middle: laneHeld)
  const blind = isGateBlind(drv.level, path === main);
  const lanes = path === main ? drv.line.lanes : undefined;
  if (lanes) {
    if (state.laneLat == null) {
      state.laneLat = laneHeld(lanes, lateralOf(car, path, nearIdx));
    } else if (state.gapBase == null) {
      const target = state.laneLat + state.dodge, lane = laneHeld(lanes, target);
      state.dodge = target - lane;
      state.laneLat = lane;
    }
    latT += state.laneLat;
  } else latT += gridOffset(state, path === main && !blind, startK);
  // its own line through this corner (ai/cornerLine.ts)
  const corner = path === main ? cornerNudge(drv, car, nearIdx) : null;
  // (Dakar: and the straight run at the gate it knows: ai/gateBlind.ts)
  const shape = blind ? gateBlindShape(drv, car, nearIdx, speed, corner) : corner;
  if (blind) state.ownShape = shape;
  if (shape) latT += shape.here;
  return { latT, lineOff, startK, shape };
}

/**
 * the lane centre nearest a place across the road.
 * @param lanes the lane centres, m off the line
 * @param lat the place, m off the line
 * @returns the lane centre
 */
function nearestLane(lanes: number[], lat: number): number {
  let best = lanes[0];
  for (const lane of lanes) if (Math.abs(lane - lat) < Math.abs(best - lat)) best = lane;
  return best;
}

// m a think a place between lanes eases toward the nearest lane's middle once no
// car is in the way (~0.6 m/s at 30 thinks a second: a drift back, not a snap)
const FLOW_SETTLE_M = 0.02;

/**
 * A place across kept where the last move left it, between the outer lanes'
 * middles, easing toward the nearest lane's middle by FLOW_SETTLE_M a think (it is only asked
 * while no car is in the way).
 * @param lanes the lane centres, m off the line
 * @param lat the place, m off the line
 * @returns the place, m off the line
 */
function laneHeld(lanes: number[], lat: number): number {
  const held = Math.max(Math.min(...lanes), Math.min(Math.max(...lanes), lat));
  const lane = nearestLane(lanes, held);
  return held + Math.max(-FLOW_SETTLE_M, Math.min(FLOW_SETTLE_M, lane - held));
}

/** Flags a battle (car within 25 m); returns the push factor on the pace. */
export function battleStep(drv: Drv, car: AiCar, others: AiCar[]) {
  const { traits, state } = drv;
  // BATTLING (requirement: scrabbling for victory): a car within 25 m -> push a little harder, and
  // err a little more
  state.pushing = others.some((other) => Math.hypot(other.x - car.x, other.y - car.y) < 25);
  return carePush(backOf(state), (state.pushing ? 1 + 0.02 * traits.aggression : 1) * (
      state.atk ? 1 + 0.02 * traits.aggression : 1) * (
      1 + HARDER * Math.min(1, (state.behindT || 0) / HARDER_T)));
}

/**
 * Where an attack aims, m off the track's middle: by the far edge on its side (latLim - 1 m);
 * BESIDE the car attacked (ALONG_GAP + ATK_ROOM m from it), no wider than that edge.
 * MEASURED _wide.mjs (the stock car oval, its line on the inside): a pass round the outside went
 * to the wall, 10-11 m off the line.
 * @param side the attack's side
 * @param latLim the usual room each side of the middle, m
 * @param lineOff the line's m off the middle here
 * @param atkLat the car attacked, m off my path (unseen: undefined)
 * @returns m off the middle
 */
function attackAim(side: number, latLim: number, lineOff: number, atkLat: number | undefined) {
  const edge = side * (latLim - 1.0);
  if (atkLat == null) return edge;
  const beside = lineOff + atkLat + side * (ALONG_GAP + ATK_ROOM);
  return side > 0 ? Math.min(edge, beside) : Math.max(edge, beside);
}

/**
 * (?gaptest) An attack needs a free lane (ai/firstcorner.ts laneFree); a car gives up an attack
 * whose lane closes before it is alongside, and slots in behind.
 * @param drv the driver
 * @param car my car
 * @param cars the cars read (seen, lead)
 * @param lead the car attacked, or null
 * @param lineOff the line's place, m
 * @param latLim the room each side, m
 * @returns whether a side is free, or undefined with the test off
 */
function gapLane(drv: Drv, car: AiCar, cars: CarsAcc, lead: CarsAcc["lead"], lineOff: number,
  latLim: number): ((side: number) => boolean) | undefined {
  const { state } = drv;
  if (!lead || !gapTestOn(state)) return undefined;
  const laneOk = (side: number) => laneFree(drv, car, cars.seen as SeenCar[] | undefined, lead,
    attackAim(side, latLim, lineOff, lead.oc) - lineOff);
  if (state.atk && lead.c === state.atk.car && lead.f > ATK_ALONG_M && !laneOk(state.atk.side)) {
    state.atk = null;
    state.atkWait = state.t + ATK_RETRY_S;
  }
  return laneOk;
}

/** RACECRAFT on the main line: attack, tow pass, giving room, cover; the target it sets. */
export function racecraftStep(drv: Drv, car: AiCar, path: AiPath, nearIdx: number,
    idx: (pos: number) => number, speed: number, dt: number, lineOff: number, latLim: number,
    latT: number, myLat: number, cars: CarsAcc, vMulIn: number, dodgeIn: number,
    conflictIn: boolean, profIn: ReturnType<typeof profileOf>) {
  const { main, state, attack, moves } = drv;
  const { lead, threat, side, alg } = cars, pts = path.pts, spec = car.spec;
  let vMul = vMulIn, dodgeT = dodgeIn, conflict = conflictIn, prof = profIn;
  const nxt = attack.scanCorners(lead, nearIdx, dt);
  const { cur, nextCorner, nextDist } = nxt;
  attack.endAttack(car, nearIdx, cur);
  const laneOk = gapLane(drv, car, cars, lead, lineOff, latLim);
  // (?firstcorner: no dive for a gap while backing off - ai/firstcorner.ts)
  if (diveBackOf(state) <= NO_DIVE_BACK) {
    attack.startAttack(lead, nxt, speed, lineOff, latLim, laneOk);
  }
  moves.towPass(car, lead, nxt, lineOff, latLim,
      pts[idx(nearIdx + Math.round(80 / path.sp))].turn);
  vMul = moves.yieldRoom(side, nxt, vMul);
  moves.coverStep(threat, nxt, nearIdx);
  if (state.atk) {
    conflict = true;
    dodgeT = attackAim(state.atk.side, latLim, lineOff, cars.atkLat) - lineOff - latT;
    prof = profileOf(path, spec, main, (planBrakeOf(path, drv.traits) ?? K_BRAKE) + ATK_KB,
      drv.traits.paceK, drv.traits.tipShare);
  }
  else if (state.cover) {
    conflict = true;
    dodgeT = state.cover.side * 0.6 * latLim - lineOff - latT;
  }
  // never squeeze a car that is ALONGSIDE: the racecraft target keeps ALONG_GAP from it
  // (attacks ignored it: side contact 41 -> 110 events on one Thruston run, MEASURED)
  if (state.atk || state.cover) {
    let target = latT + dodgeT;
    for (const alongOther of alg) if (
        Math.abs(target - alongOther) < ALONG_GAP) target = alongOther + Math.sign(
        myLat - alongOther || 1) * ALONG_GAP;
    dodgeT = target - latT;
  }
  state.cc = cur >= 0 ? cur : nextDist < 80 ? nextCorner : -1;
  return { vMul, dodgeT, conflict, prof };
}
