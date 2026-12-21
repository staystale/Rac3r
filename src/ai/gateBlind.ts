// ai/gateBlind.ts - A DRIVER KNOWS ONLY THE GATE IN FRONT OF IT (?gateblind; owner 12-20: "the AI
// does not know which direction the next gate is until they pass the current one. This alone should
// create enough variation"). One rule for every event steered by open-ground gates (Level.dakar):
// - a driver knows the gate ahead and no other. It picks a point inside that gate (its own: the
//   same seed / skill numbers its corner habits use, cornerLine.ts dealt) and its line runs
//   along a smooth curve from where it is: it eases off the line it was on, is at its point in the
//   gate, with a slow wander of its own on the way (no straight spokes, no kink at a gate);
// - passing a gate it learns the next one, picks a point in it and eases toward it from wherever
//   its line is, so the target never jumps at a gate: the turn is what the car can do (the
//   steering law's own cap, the profile's own speed read of where it will be), the terrain /
//   obstacle avoidance and the traffic steps are the circuit driver's own;
// - after the last gate it knows the finish line, and nothing past the finish.
// The racing line is only the frame the driver's target is measured in (m off the line's point);
// the route's bends between the gates are never read for the line. The laid tracks
// (game/stagetracks.ts) take the same picks (a pick is the driver's seed and the gate, not a
// random draw) through gateLean, so the marks match where the cars drive.
import { FIX } from '../core/fixes.ts';
import { dealt } from './cornerLine.ts';
import { K_CORNER, carGrip } from './line.ts';
import { reactionBy, readReach } from './ownRead.ts';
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
// m a car moves between two thinks only when it has been put back: it learns where it is and picks
// again
const JUMP_M = 20;
// THE CURVE between two gates: m off the line from where it was to its pick, on a smoothstep (no
// slope at either end: no kink at a gate). It starts easing a seeded share of the span after the
// gate (0 .. EASE_START_MAX) and is on its pick a seeded share before the next (EASE_END_MIN ..
// 1), so no two drivers swing at the same place
const EASE_START_MAX = 0.35, EASE_END_MIN = 0.65, EASE_SALT = 5000;
// THE WANDER on the way (a bulge that is nothing at either gate): m at skill 0 / skill 1, two
// slow waves of this length (m) with a seeded phase and length each (MY numbers: a few m over a
// few hundred, the way a hand drifts)
const WANDER_WEAK_M = 2.6, WANDER_SKILLED_M = 1.0, WANDER_LONG_M = 260, WANDER_SHORT_M = 110;
const WANDER_SALT = 7000;
// the turn a driver of skill 1 / skill 0 is ready for at the next gate, rad: it does not know the
// gate beyond, so it crosses at a speed from which a turn this big still fits in the gate's room
// (the radius that turns this much inside the room is room / (1 - cos turn))
const TURN_SKILLED_RAD = 0.8, TURN_WEAK_RAD = 1.2;
// OPEN GROUND is anything past the route's own width (the cleared dirt): there a driver drives at a
// speed it can stop from inside what it sees - ownRead.ts readReach ahead, by skill - after its
// reaction time (the sight rule's REACT_TOP / REACT_WEAK s: ai/sight.ts), and a bit past the edge
// counts as the road
const REACT_TOP_S = 0.25, REACT_WEAK_S = 0.6, ROAD_MARGIN_M = 2;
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

/** A stretch of a driver's own line between two gates: where it starts (a line point's distance,
 * and its m off the line there), where it ends (the gate's distance, m off the line), and the
 * shares of the stretch it eases over. */
export interface Span { fromDist: number; fromLean: number; toDist: number; toLean: number;
  easeFrom: number; easeTo: number }

/** A driver's slow wander: m off its line at a line distance (a bulge, see leanOn). */
type Wander = (dist: number) => number;

/**
 * A driver's own slow wander, two seeded waves of different lengths.
 * @param traits the driver's traits (seed, skill)
 * @returns m off its line at a distance along the route
 */
function wanderOf(traits: Traits): Wander {
  const skill = Math.max(0, Math.min(1, traits.skill));
  const size = WANDER_WEAK_M + (WANDER_SKILLED_M - WANDER_WEAK_M) * skill;
  const lengthLong = WANDER_LONG_M * (1 + 0.3 * dealt(traits.seed, WANDER_SALT + 1));
  const lengthShort = WANDER_SHORT_M * (1 + 0.3 * dealt(traits.seed, WANDER_SALT + 2));
  const phaseLong = Math.PI * dealt(traits.seed, WANDER_SALT + 3);
  const phaseShort = Math.PI * dealt(traits.seed, WANDER_SALT + 4);
  return (dist) => size * (0.65 * Math.sin(dist / lengthLong * 2 * Math.PI + phaseLong)
    + 0.35 * Math.sin(dist / lengthShort * 2 * Math.PI + phaseShort));
}

/**
 * Where a driver's own line is on a stretch: m off the racing line at a distance. A smoothstep
 * from where it was to its pick (no slope at the ends), and its wander in between.
 * @param span the stretch
 * @param wander the driver's wander
 * @param dist the distance along the route, m
 * @returns m off the line (+ left)
 */
export function leanOn(span: Span, wander: Wander, dist: number): number {
  const length = Math.max(1, span.toDist - span.fromDist);
  const share = Math.max(0, Math.min(1, (dist - span.fromDist) / length));
  const raw = (share - span.easeFrom) / Math.max(0.05, span.easeTo - span.easeFrom);
  const eased = Math.max(0, Math.min(1, raw));
  const smooth = eased * eased * (3 - 2 * eased);
  return span.fromLean + (span.toLean - span.fromLean) * smooth
    + wander(dist) * Math.sin(Math.PI * share);
}

/**
 * m off a racing-line point (+ left of its heading) of a point in the world.
 * @param point the line point (x, y and its heading h)
 * @param x world x, m
 * @param y world y, m
 * @returns m
 */
function offPoint(point: { x: number; y: number; h: number }, x: number, y: number): number {
  return (x - point.x) * -Math.sin(point.h) + (y - point.y) * Math.cos(point.h);
}

/** Where a stretch of a driver's line starts: its place on the line (index, distance, lean). */
interface From { idx: number; dist: number; lean: number }

/**
 * The eased stretch from a start to a pick in a gate, the shares it eases over its own (seeded).
 * @param traits the driver's traits
 * @param target the gate
 * @param gate the gate's number
 * @param from where the stretch starts
 * @param toLean m off the line at the gate
 * @returns the stretch
 */
function spanTo(traits: Traits, target: Target, gate: number, from: From, toLean: number): Span {
  const early = (dealt(traits.seed, EASE_SALT + gate) + 1) / 2;
  const late = (dealt(traits.seed, EASE_SALT + 500 + gate) + 1) / 2;
  return { fromDist: from.dist, fromLean: from.lean, toDist: target.dist, toLean,
    easeFrom: early * EASE_START_MAX, easeTo: 1 - late * (1 - EASE_END_MIN) };
}

/**
 * What a run along a stretch costs in bad ground: a place of soft ground (sand, deep mud, snow)
 * counts one, a place on a steep slope more.
 * @param line the racing line
 * @param span the stretch
 * @param idxTo the line index of the gate
 * @param from where it starts
 * @returns the cost
 */
function softAlong(line: RacingLine, span: Span, from: From, idxTo: number): number {
  const pts = line.pts, step = Math.max(1, Math.round(SOFT_STEP_M / line.sp));
  const none = () => 0;
  let soft = 0;
  for (let idx = from.idx + step; idx <= idxTo; idx += step) {
    const point = pts[idx], lean = leanOn(span, none, point.dist);
    const x = point.x - Math.sin(point.h) * lean, y = point.y + Math.cos(point.h) * lean;
    if ((groundAt(x, y).surface.plough || 0) >= SOFT_PLOUGH) soft++;
    const slope = slopeAt(x, y);
    if (Math.hypot(slope.gx, slope.gy) >= STEEP_SLOPE) soft += STEEP_COST;
  }
  return soft;
}

/**
 * The point a driver picks inside a gate, m off its middle: its own by its seed and skill (the
 * same for the same driver and gate), moved to the nearest point whose run from where it is
 * crosses no soft ground when it sees the ground (a good driver always does).
 * @param traits the driver's traits (seed, skill)
 * @param line the racing line
 * @param gate the gate's number and its target
 * @param gate.target the gate
 * @param gate.number the gate's number
 * @param from where the run to it starts
 * @returns the stretch to the pick
 */
function pickSpan(traits: Traits, line: RacingLine, gate: { target: Target; number: number },
  from: From): Span {
  const { target, number } = gate, point = line.pts[target.idx];
  const skill = Math.max(0, Math.min(1, traits.skill));
  const share = AIM_SKILLED + (AIM_WEAK - AIM_SKILLED) * (1 - skill);
  const own = target.room * share * dealt(traits.seed, PICK_SALT + number);
  const leanOf = (lat: number) => offPoint(point, target.x + target.nx * lat,
    target.y + target.ny * lat);
  const sees = (dealt(traits.seed, NOTICE_SALT + number) + 1) / 2 < 1 - NOTICE_WEAK * (1 - skill);
  let best = spanTo(traits, target, number, from, leanOf(own));
  if (!sees || target.room <= 0) return best;
  let bestSoft = Infinity;
  for (let alt = 0; alt <= ALTERNATIVES; alt++) {
    const side = alt % 2 ? 1 : -1, shift = Math.ceil(alt / 2) * ALTERNATIVE_STEP * target.room;
    const lat = Math.max(-target.room, Math.min(target.room, own + side * shift));
    const span = spanTo(traits, target, number, from, leanOf(lat));
    const soft = softAlong(line, span, from, target.idx);
    if (soft < bestSoft) {
      bestSoft = soft;
      best = span;
    }
    if (soft === 0) break;
  }
  return best;
}

/** What a driver holds between two gates: the gate it heads for, where it was last (to know a
 * put-back) and its line to the gate. */
export interface GateAim { next: number; last: { x: number; y: number }; span: Span;
  wander: Wander }

/** The driver's own line the steps read: m off the line here and at a line point. */
export interface GateShape { here: number; nudgeAt: (pos: number) => number;
  gate?: { dist: number; speed: number }; reactionS?: number;
  // the speed the rock or standing thing in its way allows now (ai/ownRead.ts rockSpeed, set by
  // driverObstacle.ts obstacleStep), m/s
  readCap?: number;
  // m it sees ahead on open ground (ownRead.ts readReach), by skill
  sightM?: number }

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
  return reactionBy(traits, REACT_TOP_S, REACT_WEAK_S);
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
 * before, picks its point and eases toward it from where its line is (a put-back: from where it
 * is), by the curve of leanOn.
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
    // (it has just passed a gate, or is placed back: it learns this one and picks its point; its
    // line goes on from where the last one ended, or from where it is when it is put back)
    const own = !!aim && !jumped && aim.next === next - 1;
    const from = { idx: nearIdx, dist: pts[nearIdx].dist,
      lean: own ? aim!.span.toLean : offPoint(pts[nearIdx], car.x, car.y) };
    aim = state.gate = { next, last: { x: car.x, y: car.y },
      span: pickSpan(traits, line, { target: targets[next], number: next }, from),
      wander: aim && own ? aim.wander : wanderOf(traits) };
  }
  aim.last.x = car.x;
  aim.last.y = car.y;
  const target = targets[next], count = line.n, last = target.idx;
  const lookIdx = Math.max(nearIdx, Math.min(last, nearIdx + Math.round((LOOK_BASE_M
    + LOOK_S * speed) / line.sp)));
  const held = aim;
  const ownLean = (pos: number) => leanOn(held.span, held.wander,
    pts[Math.min(Math.max(pos, 0), Math.min(last, count - 1))].dist);
  const here = ownLean(lookIdx);
  const lean = (pos: number) => ownLean(pos) + (base ? base.nudgeAt(pos) : 0);
  return { here: here + (base ? base.here : 0), nudgeAt: lean,
    gate: { dist: Math.max(0, pts[last].dist - pts[nearIdx].dist),
      speed: gateSpeed(car, traits, target.room, pts[nearIdx].mu) },
    reactionS: isOpenGround(level, pts[nearIdx], car, here) ? reactionOf(traits) : undefined,
    sightM: readReach(traits) };
}

/**
 * A driver's line through a stage as m off the racing line at every line point, for the laid
 * tracks: the same picks and the same curve as the live driver (each stretch starts where the
 * last one ended, the line itself for the first).
 * @param level the level
 * @param line the racing line the tracks are walked along
 * @param traits the driver's traits
 * @returns m off the line at a line point (+ left)
 */
export function gateLeanOf(level: Level, line: RacingLine,
  traits: Traits): (index: number) => number {
  const targets = targetsOf(level, line), pts = line.pts, lean = new Float64Array(line.n);
  const wander = wanderOf(traits);
  let from: From = { idx: 0, dist: pts[0].dist, lean: 0 };
  targets.forEach((target, gate) => {
    const span = pickSpan(traits, line, { target, number: gate }, from);
    for (let idx = from.idx; idx <= target.idx; idx++) {
      lean[idx] = leanOn(span, wander, pts[idx].dist);
    }
    from = { idx: target.idx + 1, dist: pts[Math.min(line.n - 1, target.idx + 1)].dist,
      lean: span.toLean };
  });
  return (index) => lean[index];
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
  const gated = Math.min(targetSpeed, shape.readCap ?? Infinity, Math.sqrt(gate.speed * gate.speed
    + 2 * brakeDecel * gate.dist));
  if (shape.reactionS === undefined) return gated;
  // (the speed it can stop from inside its sight: v^2 / 2a + v t = SIGHT)
  const react = shape.reactionS;
  const sighted = brakeDecel * (Math.sqrt(react * react + 2 * (shape.sightM ?? 40) / brakeDecel)
    - react);
  return Math.min(gated, sighted);
}

/** An obstacle in the way: how far ahead (m), its place across the road there and across the
 * car's heading (m, + left), its radius (m). */
export interface ObstacleHit { f: number; oc: number; lat: number; r: number; pos?: number;
  ground?: boolean }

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
