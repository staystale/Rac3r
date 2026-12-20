// ai/gateBlind.ts - A DRIVER KNOWS ONLY THE GATE IN FRONT OF IT (?gateblind; owner 12-20: "the AI
// does not know which direction the next gate is until they pass the current one. This alone should
// create enough variation"). One rule for every event steered by open-ground gates (Level.dakar):
// - a driver knows the gate ahead and no other. It picks a point inside that gate (its own: the
//   same seed / skill numbers its corner habits use, cornerLine.ts dealt) and its line runs
//   straight from where it is to that point;
// - passing a gate it learns the next one, picks a point in it and turns toward it from wherever
//   it is, at the speed and heading it has: the turn is what the car can do (the steering law's
//   own cap, the profile's own speed read of where it will be), the terrain / obstacle
//   avoidance and the traffic steps are the circuit driver's own;
// - after the last gate it knows the finish line, and nothing past the finish.
// The racing line is only the frame the driver's target is measured in (m off the line's point);
// the route's bends between the gates are never read for the line. The laid tracks
// (game/stagetracks.ts) take the same picks (a pick is the driver's seed and the gate, not a
// random draw) through gateLean, so the marks match where the cars drive.
import { FIX } from '../core/fixes.ts';
import { dealt } from './cornerLine.ts';
import { K_CORNER, carGrip } from './line.ts';
import { GRAVITY } from '../cars.ts';
import { groundAt } from '../world/wear.ts';
import { slopeAt } from '../world/terrain.ts';
import type { Level } from '../world/types.ts';
import type { AiCar, RacingLine, Traits } from './types.ts';

// m of a gate's half width kept clear of its end poles: a car's half width and the room to be seen
// to go through
const POLE_CLEAR_M = 8;
// the share of the gate's room a driver of skill 1 / skill 0 may pick across: the skilled aim at
// the door (the red poles, 9 m either side of the route's middle: dakar.ts DOOR_HALF_M), the weak
// anywhere between the end poles
const AIM_SKILLED = 0.32, AIM_WEAK = 1;
// the look-ahead of the target along the chord: m, and s of speed (the front axle's own look is
// 2 m + 0.15 s: driverSteps.ts steerAim; this reads a little farther so a chord that leaves the
// route's heading is steered toward, not lagged behind)
const LOOK_BASE_M = 6, LOOK_S = 0.5;
// the chord is read no steeper than this against the line's normal (a chord along the normal
// would never cross it)
const MIN_CROSS = 0.25;
// m a car moves between two thinks only when it has been put back: it learns where it is and picks
// again
const JUMP_M = 20;
// m a laid track's kink at a gate is smoothed over (the turn the car makes through it: about 1.5 s
// at 20 m/s)
const KINK_SMOOTH_M = 30;
// the turn a driver of skill 1 / skill 0 is ready for at the next gate, rad: it does not know the
// gate beyond, so it crosses at a speed from which a turn this big still fits in the gate's room
// (the radius that turns this much inside the room is room / (1 - cos turn))
const TURN_SKILLED_RAD = 0.8, TURN_WEAK_RAD = 1.2;
// OPEN GROUND is anything past the route's own width (the cleared dirt): there a driver drives at a
// speed it can stop from inside what it sees - SIGHT_M ahead - after its reaction time (the sight
// rule's REACT_TOP / REACT_WEAK s: ai/sight.ts), and a bit past the edge counts as the road
const SIGHT_M = 40, REACT_TOP_S = 0.25, REACT_WEAK_S = 0.6, ROAD_MARGIN_M = 2;
// m more than the room an obstacle needs, kept to pass it
const OWN_CLEAR_M = 0.2;
// the salt that tells the gate picks from the corner habits, and the one for whether it notices
// the ground
const PICK_SALT = 1000, NOTICE_SALT = 3000;
// the ground a driver goes round if it can: a surface that ploughs at least this (sand 1.9, snow 1,
// bush 0.8, deep mud), read every SOFT_STEP_M along the line it means to drive
const SOFT_PLOUGH = 0.6, SOFT_STEP_M = 6;
// a slope steeper than this (rise over run, ~14 deg) is a hill or a pit wall, and costs this many
// soft places (it is worse to meet)
const STEEP_SLOPE = 0.25, STEEP_COST = 3;
// the points across the gate it weighs, a share of the gate's room apart, and the share of the
// ground a driver of skill 0 fails to notice (cornerLine.ts NOTICE_WEAK)
const ALTERNATIVES = 8, ALTERNATIVE_STEP = 0.25, NOTICE_WEAK = 0.5;

/** A gate (or the finish) the line runs on to: where, its normal, its room, and its line index. */
interface Target { x: number; y: number; nx: number; ny: number; room: number; dist: number;
  idx: number }

const TARGETS = new WeakMap<RacingLine, Target[]>();

/**
 * The gates of a Dakar stage and its finish, as targets on the line, made once a line.
 * @param level the level (its gates: Level.dakar, its finish: Level.stage)
 * @param line the racing line
 * @returns the targets in order, empty when the level has no gates
 */
function targetsOf(level: Level, line: RacingLine): Target[] {
  const known = TARGETS.get(line);
  if (known) return known;
  const list: Target[] = [], gates = level.dakar?.gates ?? [], pts = line.pts;
  const indexAt = (dist: number) => {
    let slot = 0;
    while (slot < line.n - 1 && pts[slot].dist < dist) slot++;
    return slot;
  };
  for (const gate of gates) {
    list.push({ x: gate.x, y: gate.y, nx: -Math.sin(gate.heading), ny: Math.cos(gate.heading),
      room: Math.max(0, gate.half - POLE_CLEAR_M), dist: gate.dist, idx: indexAt(gate.dist) });
  }
  const finish = level.stage?.finish;
  if (gates.length && finish != null) {
    const idx = indexAt(finish), point = pts[idx];
    // (the route's middle there: the line's point less its offset)
    list.push({ x: point.x - point.nx * point.off, y: point.y - point.ny * point.off,
      nx: point.nx, ny: point.ny, room: 0, dist: finish, idx });
  }
  TARGETS.set(line, list);
  return list;
}

/**
 * What a straight run costs in bad ground: a place of soft ground (sand, deep mud, snow) counts
 * one, a place on a steep slope more.
 * @param start where the run starts
 * @param end where it ends
 * @returns the cost
 */
function softAlong(start: { x: number; y: number }, end: { x: number; y: number }): number {
  const length = Math.hypot(end.x - start.x, end.y - start.y);
  const steps = Math.max(1, Math.round(length / SOFT_STEP_M));
  let soft = 0;
  for (let step = 1; step <= steps; step++) {
    const share = step / steps, ground = groundAt(start.x + (end.x - start.x) * share,
      start.y + (end.y - start.y) * share);
    if ((ground.surface.plough || 0) >= SOFT_PLOUGH) soft++;
    const slope = slopeAt(start.x + (end.x - start.x) * share, start.y + (end.y - start.y) * share);
    if (Math.hypot(slope.gx, slope.gy) >= STEEP_SLOPE) soft += STEEP_COST;
  }
  return soft;
}

/**
 * The point a driver picks inside a gate, m off its middle: its own by its seed and skill (the
 * same for the same driver and gate), moved to the nearest point whose run from where it is
 * crosses no soft ground when it sees the ground (a good driver always does).
 * @param traits the driver's traits (seed, skill)
 * @param target the gate
 * @param gate the gate's number
 * @param start where the run to it starts
 * @returns m along the gate's normal
 */
function pickOf(traits: Traits, target: Target, gate: number,
  start: { x: number; y: number }): number {
  const skill = Math.max(0, Math.min(1, traits.skill));
  const share = AIM_SKILLED + (AIM_WEAK - AIM_SKILLED) * (1 - skill);
  const own = target.room * share * dealt(traits.seed, PICK_SALT + gate);
  const sees = (dealt(traits.seed, NOTICE_SALT + gate) + 1) / 2 < 1 - NOTICE_WEAK * (1 - skill);
  if (!sees || target.room <= 0) return own;
  let best = own, bestSoft = Infinity;
  for (let alt = 0; alt <= ALTERNATIVES; alt++) {
    const side = alt % 2 ? 1 : -1, shift = Math.ceil(alt / 2) * ALTERNATIVE_STEP * target.room;
    const lat = Math.max(-target.room, Math.min(target.room, own + side * shift));
    const soft = softAlong(start, { x: target.x + target.nx * lat, y: target.y + target.ny * lat });
    if (soft < bestSoft) {
      bestSoft = soft;
      best = lat;
    }
    if (soft === 0) break;
  }
  return best;
}

/**
 * Where a straight line from a point to another crosses the normal of a line point: m off that
 * point.
 * @param from the line's start
 * @param to the line's end
 * @param point the line point (x, y and its heading h)
 * @param fallback m returned when the line runs along the normal
 * @returns m off the point (+ left of the point's heading)
 */
function chordAt(start: { x: number; y: number }, end: { x: number; y: number },
  point: { x: number; y: number; h: number }, fallback: number): number {
  const dirX = end.x - start.x, dirY = end.y - start.y, len = Math.hypot(dirX, dirY);
  const normalX = -Math.sin(point.h), normalY = Math.cos(point.h);
  const denom = normalX * dirY - normalY * dirX;
  if (len < 1e-6 || Math.abs(denom) < MIN_CROSS * len) return fallback;
  return ((start.x - point.x) * dirY - (start.y - point.y) * dirX) / denom;
}

/** What a driver holds between two gates: the gate it heads for, and its line to it. */
export interface GateAim { next: number; last: { x: number; y: number };
  start: { x: number; y: number }; end: { x: number; y: number } }

/** The driver's own line the steps read: m off the line here and at a line point. */
export interface GateShape { here: number; nudgeAt: (pos: number) => number;
  gate?: { dist: number; speed: number }; reactionS?: number }

/**
 * The first gate (or the finish) still ahead of a line point.
 * @param targets the targets
 * @param dist the route's distance at the car, m
 * @returns its number (the count: none ahead)
 */
function firstAhead(targets: Target[], dist: number): number {
  let gate = 0;
  while (gate < targets.length && targets[gate].dist <= dist) gate++;
  return gate;
}

/**
 * The s a driver takes to react to what it sees, by skill.
 * @param traits the driver's traits (skill)
 * @returns s
 */
function reactionOf(traits: Traits): number {
  const skill = Math.max(0, Math.min(1, traits.skill));
  return REACT_TOP_S + (REACT_WEAK_S - REACT_TOP_S) * (1 - skill);
}

/**
 * Whether a driver is on, or aims for, ground past the route's own width.
 * @param level the level (its route's width)
 * @param point the line point it is at (its x, y, h, off)
 * @param car the car
 * @param aimed m off the line it aims for
 * @returns true on open ground
 */
function isOpenGround(level: Level, point: { x: number; y: number; h: number; off: number },
  car: AiCar, aimed: number): boolean {
  const road = (level.subtrack ? level.subtrack.width / 2 : 0) + ROAD_MARGIN_M;
  const here = (car.x - point.x) * -Math.sin(point.h) + (car.y - point.y) * Math.cos(point.h);
  return Math.max(Math.abs(point.off + aimed), Math.abs(point.off + here)) > road;
}

/**
 * The speed a driver crosses a gate at: the most from which the turn it is ready for fits in the
 * gate's room, at the grip it has there.
 * @param car the car
 * @param traits the driver's traits (skill)
 * @param room m, the gate's room either side of the line
 * @param grip the ground's grip at the line
 * @returns m/s
 */
function gateSpeed(car: AiCar, traits: Traits, room: number, grip: number): number {
  const skill = Math.max(0, Math.min(1, traits.skill));
  const turn = TURN_SKILLED_RAD + (TURN_WEAK_RAD - TURN_SKILLED_RAD) * (1 - skill);
  const radius = Math.max(1, room) / (1 - Math.cos(turn));
  return Math.sqrt(K_CORNER * grip * carGrip(car.spec).gripG * GRAVITY * radius);
}

/**
 * The driver's own line between the gates, once a think: it learns the next gate on passing the one
 * before, picks its point and runs straight to it from where it is.
 * @param drv the driver (its level, line, traits and state.gate)
 * @param drv.level the level
 * @param drv.main the racing line
 * @param drv.traits its traits
 * @param drv.state its state (gate: the aim)
 * @param drv.state.gate the aim it holds
 * @param car the car
 * @param nearIdx its place on the racing line
 * @param speed its speed, m/s
 * @param base its own line through the corner (cornerLine.ts), added to
 * @returns its line, or the base when no gate is ahead
 */
export function gateBlindShape(drv: { level: Level; main: RacingLine; traits: Traits;
  state: { gate?: GateAim | null } }, car: AiCar, nearIdx: number, speed: number,
  base: GateShape | null): GateShape | null {
  const { level, main: line, traits, state } = drv, targets = targetsOf(level, line);
  const pts = line.pts, next = firstAhead(targets, pts[nearIdx].dist);
  if (next >= targets.length) {
    state.gate = null;
    return base;
  }
  let aim = state.gate;
  const jumped = !!aim && Math.hypot(car.x - aim.last.x, car.y - aim.last.y) > JUMP_M;
  if (!aim || aim.next !== next || jumped) {
    // (it has just passed a gate, or is placed back: it learns this one and picks its point)
    const target = targets[next], lat = pickOf(traits, target, next, car);
    aim = state.gate = { next, last: { x: car.x, y: car.y }, start: { x: car.x, y: car.y },
      end: { x: target.x + target.nx * lat, y: target.y + target.ny * lat } };
  }
  aim.last.x = car.x;
  aim.last.y = car.y;
  const target = targets[next], count = line.n, last = target.idx;
  const lookIdx = Math.max(nearIdx, Math.min(last, nearIdx + Math.round((LOOK_BASE_M
    + LOOK_S * speed) / line.sp)));
  const held = aim;
  const chordLat = (pos: number) => chordAt(held.start, held.end, pts[Math.min(Math.max(pos, 0),
    Math.min(last, count - 1))], 0);
  const here = chordLat(lookIdx);
  return { here: here + (base ? base.here : 0),
    nudgeAt: (pos) => chordLat(pos) + (base ? base.nudgeAt(pos) : 0),
    gate: { dist: Math.max(0, pts[last].dist - pts[nearIdx].dist),
      speed: gateSpeed(car, traits, target.room, pts[nearIdx].mu) },
    reactionS: isOpenGround(level, pts[nearIdx], car, here) ? reactionOf(traits) : undefined };
}

/**
 * A driver's chord line through a stage as m off the racing line at every line point, for the laid
 * tracks: the same picks, each chord running from the point picked in the gate before (the start
 * line for the first), its kinks at the gates smoothed over KINK_SMOOTH_M.
 * @param level the level
 * @param line the racing line the tracks are walked along
 * @param traits the driver's traits
 * @returns m off the line at a line point (+ left)
 */
export function gateLeanOf(level: Level, line: RacingLine,
  traits: Traits): (index: number) => number {
  const targets = targetsOf(level, line), pts = line.pts, lean = new Float64Array(line.n);
  let start = { x: pts[0].x - pts[0].nx * pts[0].off, y: pts[0].y - pts[0].ny * pts[0].off };
  let startIdx = 0;
  targets.forEach((target, gate) => {
    const lat = pickOf(traits, target, gate, start);
    const end = { x: target.x + target.nx * lat, y: target.y + target.ny * lat };
    for (let idx = startIdx; idx <= target.idx; idx++) lean[idx] = chordAt(start, end, pts[idx], 0);
    start = end;
    startIdx = target.idx + 1;
  });
  // (past the last target, the lean fades out over the smoothing span: the stop zone)
  const radius = Math.max(1, Math.round(KINK_SMOOTH_M / line.sp));
  const smooth = new Float64Array(line.n), stop = startIdx;
  for (let idx = 0; idx < line.n; idx++) {
    if (idx >= stop) continue;
    let sum = 0, weight = 0;
    for (let off = -radius; off <= radius; off++) {
      const slot = idx + off;
      if (slot < 0 || slot >= stop) continue;
      sum += lean[slot];
      weight++;
    }
    smooth[idx] = sum / weight;
  }
  return (index) => smooth[index];
}

/**
 * The half width of open ground a driver's target may use on a stage with gates: a gate's own.
 * @param level the level
 * @param halfWidth m, the route's half width
 * @returns m
 */
export function openHalfWidth(level: Level, halfWidth: number): number {
  const gates = level.dakar?.gates;
  return gates && gates.length ? Math.max(halfWidth, gates[0].half) : halfWidth;
}

/**
 * Whether a driver runs the gate-blind rule: the switch, on the racing line, on a stage with gates.
 * @param level the level
 * @param onMain true on the racing line's path
 * @returns true when it applies
 */
export function isGateBlind(level: Level, onMain: boolean): boolean {
  return FIX.gateblind && onMain && !!level.dakar;
}

/**
 * The target speed held down to what the gate ahead can be crossed at, braked to as for a bend.
 * @param shape the driver's own line (its gate, when gate-blind)
 * @param targetSpeed the speed asked for so far, m/s
 * @param brakeDecel the braking the driver plans on, m/s2
 * @returns m/s
 */
export function gateSpeedCap(shape: GateShape | null | undefined, targetSpeed: number,
  brakeDecel: number): number {
  const gate = shape && shape.gate;
  if (!shape || !gate) return targetSpeed;
  const gated = Math.min(targetSpeed, Math.sqrt(gate.speed * gate.speed
    + 2 * brakeDecel * gate.dist));
  if (shape.reactionS === undefined) return gated;
  // (the speed it can stop from inside its sight: v^2 / 2a + v t = SIGHT)
  const react = shape.reactionS;
  const sighted = brakeDecel * (Math.sqrt(react * react + 2 * SIGHT_M / brakeDecel) - react);
  return Math.min(gated, sighted);
}

/** An obstacle in the way: how far ahead (m), its place across the road there and across the
 * car's heading (m, + left), its radius (m). */
export interface ObstacleHit { f: number; oc: number; lat: number; r: number }

/**
 * The nearer of the obstacle in the way so far and this one, when this one is in the way: the car's
 * own frame (its heading), as a driver on open ground sees it.
 * @param best the nearest in the way so far
 * @param hit this obstacle
 * @param clear m the car's half width and its room, kept clear
 * @returns the nearer
 */
export function ownHit(best: ObstacleHit | null, hit: ObstacleHit, clear: number):
  ObstacleHit | null {
  const isInWay = Math.abs(hit.lat) < hit.r + clear;
  return isInWay && (!best || hit.f < best.f) ? hit : best;
}

/**
 * How far across to go to pass an obstacle in the way: on the side it is least on, by its radius
 * and the room kept.
 * @param hit the obstacle
 * @param clear m the car's half width and its room, kept clear
 * @returns m to go across the car's heading (+ left)
 */
export function ownStep(hit: ObstacleHit, clear: number): number {
  const room = hit.r + clear + OWN_CLEAR_M;
  return hit.lat > 0 ? hit.lat - room : hit.lat + room;
}
