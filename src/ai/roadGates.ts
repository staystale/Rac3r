// ai/roadGates.ts - WHERE A ROAMING CAR GIVES WAY: on a route, the stop lines before a
// roundabout (read from the level's closed lanes: its centre and radius) and before a road it
// joins from a side road (a junction where its own road ends), and what makes each one busy. A car
// holds at a line while anyone (any car, the player too) is coming round the circle toward the
// entry, or coming along the road it is about to join.
import { FIX } from '../core/fixes.ts';
import type { Lane, Level, Point } from '../world/types.ts';
import type { DrivePoint } from './types.ts';
import type { RoadGraph } from './roadGraph.ts';
import { isRuleBusy } from './roadRules.ts';
import type { WaitOrder } from './roadRules.ts';

// m: a gate's stop line before the entry; a point is at a roundabout within the circle's radius
// plus this; the largest and smallest closed lane taken for a roundabout, m radius
const STOP_LINE_M = 9, ENTRY_MARGIN_M = 4, MAX_ROUND_M = 25, MIN_ROUND_M = 3;
// closed lanes with fewer points than this are not a roundabout
const MIN_LOOP_POINTS = 12;
// m upstream round a circle that a car coming round matters; s it must be clear for; m either side
// of the circle's middle line a car counts as on it; m/s a car on it is "moving"; m a standing car
// upstream still counts
const UP_ARC_M = 50, GAP_S = 4.5, ON_CIRCLE_M = 6, MOVING_MPS = 0.5, STANDING_ARC_M = 14;
// m: a side road's junction is watched this far along the road it joins; s: the gap in time
const JOIN_LOOK_M = 26, JOIN_GAP_S = 3, JOIN_STAND_M = 7;
// the cosine of the angle off the junction within which a standing car points at it (queued)
const QUEUED_COS = 0.7;
// (?tcrules) m either side of the circle's left lane (its radius + the keep-left offset) a car
// counts as on it, and the cosine of the angle off the circle's way within which it is going
// round; the cars on the arms near a small roundabout are not on its circle
const LANE_BAND_M = 3, ROUND_COS = 0.6, LANE_OFF_M = 2;

/** A line of traffic through a conflict point: the way its cars go, m of road half width. */
export interface Stream { dx: number; dy: number; halfW: number }

/** A junction rule (?tcrules, ai/roadRules.ts): the conflict point, the streams to give way to. */
export interface JunctionRule { px: number; py: number; streams: Stream[] }

/** A place a car may have to wait before: a roundabout's entry or a side road's joining. */
export interface Gate {
  // the route's points: the stop line, and the entry
  stopIdx: number;
  entryIdx: number;
  centreX: number;
  centreY: number;
  // the circle's radius, m (0 for a junction)
  radiusM: number;
  // +1 when the circle runs the way an angle (atan2) grows, -1 the other way; 0: a junction
  sense: number;
  // ?tcrules: the junction's rule, read from the graph (a gate with a rule has sense 0)
  rule?: JunctionRule;
}

/** A roundabout of a level: a closed lane's centre and mean radius. */
interface Round { x: number; y: number; radiusM: number }

/** What the gates read of a car. */
export interface GateCar {
  x: number; y: number; vx: number; vy: number; engineOff?: boolean; heading?: number;
}

const ROUNDS = new WeakMap<Level, Round[]>();

// m: a closed lane's last point is its first within this (?tcrules: the loops round a centre on
// y = 0 end a hair off their start, 1e-15 m, and were read as open roads)
const CLOSE_M = 1e-6;

/**
 * Whether a lane's points end where they began (exactly; with ?tcrules within CLOSE_M).
 * @param pts the lane's points
 * @returns true when closed
 */
export function isClosedLane(pts: Point[]): boolean {
  const first = pts[0], last = pts[pts.length - 1];
  if (!FIX.tcrules) return first[0] === last[0] && first[1] === last[1];
  return Math.abs(first[0] - last[0]) < CLOSE_M && Math.abs(first[1] - last[1]) < CLOSE_M;
}

/**
 * The roundabout a lane is: a small closed lane's centre and mean radius, or null.
 * @param lane the lane
 * @returns the roundabout, or null for any other lane
 */
export function roundOf(lane: Lane): Round | null {
  const pts = lane.pts, count = pts.length - 1;
  if (count < MIN_LOOP_POINTS || !isClosedLane(pts)) return null;
  let sumX = 0, sumY = 0;
  for (let i = 0; i < count; i++) { sumX += pts[i][0]; sumY += pts[i][1]; }
  const x = sumX / count, y = sumY / count;
  let radius = 0;
  for (let i = 0; i < count; i++) radius += Math.hypot(pts[i][0] - x, pts[i][1] - y);
  radius /= count;
  return radius >= MIN_ROUND_M && radius <= MAX_ROUND_M ? { x, y, radiusM: radius } : null;
}

/**
 * The level's roundabouts: its small closed lanes (made once, kept).
 * @param level the level
 * @returns centre and radius of each
 */
export function roundsOf(level: Level): Round[] {
  let out = ROUNDS.get(level);
  if (out) return out;
  out = [];
  for (const lane of level.lanes ?? []) {
    const round = roundOf(lane);
    if (round) out.push(round);
  }
  ROUNDS.set(level, out);
  return out;
}

/**
 * The gates at roundabouts on a route: each place it comes up to a roundabout's edge.
 * @param pts the route's points
 * @param spacingM m between them
 * @param rounds the level's roundabouts
 * @returns the gates
 */
export function roundGatesOf(pts: DrivePoint[], spacingM: number, rounds: Round[]): Gate[] {
  const gates: Gate[] = [], count = pts.length;
  for (const round of rounds) {
    const reach = round.radiusM + ENTRY_MARGIN_M;
    const away = (i: number) => Math.hypot(pts[i].x - round.x, pts[i].y - round.y) > reach;
    for (let i = 1; i < count - 1; i++) {
      if (away(i) || !away(i - 1)) continue;
      const next = pts[i + 1];
      const cross = (pts[i].x - round.x) * (next.y - pts[i].y)
        - (pts[i].y - round.y) * (next.x - pts[i].x);
      const back = Math.round(STOP_LINE_M / spacingM);
      gates.push({ stopIdx: Math.max(0, i - back), entryIdx: i, centreX: round.x,
        centreY: round.y, radiusM: round.radiusM, sense: cross >= 0 ? 1 : -1 });
    }
  }
  return gates;
}

/**
 * The gates at side roads on a route: a link from a road that ends at the junction onto a road that
 * goes on, which is not a roundabout (that has its own gate).
 * @param graph the graph
 * @param nodes the route's nodes
 * @param pts the route's points
 * @param spacingM m between them
 * @returns the gates
 */
export function joinGatesOf(graph: RoadGraph, nodes: number[], pts: DrivePoint[],
  spacingM: number): Gate[] {
  const gates: Gate[] = [];
  for (let step = 1; step < nodes.length; step++) {
    const from = graph.nodes[nodes[step - 1]], onto = graph.nodes[nodes[step]];
    const edge = from.out.find((out) => out.to === nodes[step]);
    if (!edge || !edge.link) continue;
    const info = graph.roads[onto.road];
    if (info.isRound) continue;
    const ahead = from.out.some((out) => !out.link && (step < 2 || out.to !== nodes[step - 2]));
    if (ahead) continue;
    let best = 0, bestDist = Infinity;
    for (let i = 0; i < pts.length; i++) {
      const dist = Math.hypot(pts[i].x - onto.x, pts[i].y - onto.y);
      if (dist < bestDist) { bestDist = dist; best = i; }
    }
    const back = Math.round(STOP_LINE_M / spacingM);
    gates.push({ stopIdx: Math.max(0, best - back), entryIdx: best, centreX: onto.x,
      centreY: onto.y, radiusM: 0, sense: 0 });
  }
  return gates;
}

/**
 * Whether a car is on a roundabout's lane going round it (?tcrules): near the circle's left lane
 * and, when it has a way, pointing along the circle, not into or out of an arm.
 * @param gate the gate
 * @param other the car
 * @param dx m from the circle's centre to the car
 * @param dy m from the circle's centre to the car
 * @returns true when it is on the circle
 */
function isRoundingLane(gate: Gate, other: GateCar, dx: number, dy: number): boolean {
  const dist = Math.hypot(dx, dy);
  if (Math.abs(dist - gate.radiusM - Math.min(LANE_OFF_M, gate.radiusM * 0.35)) > LANE_BAND_M) {
    return false;
  }
  const speed = Math.hypot(other.vx, other.vy);
  const way = speed > MOVING_MPS ? Math.atan2(other.vy, other.vx) : other.heading;
  if (way === undefined) return true;
  const tangent = gate.sense * (-Math.cos(way) * dy + Math.sin(way) * dx) / (dist || 1);
  return tangent > ROUND_COS;
}

/**
 * Whether anyone is on a roundabout's circle coming round to a gate's entry (moving the way the
 * circle runs and near enough in time, or standing on it close upstream).
 * @param gate the gate
 * @param entry the route's point at the entry
 * @param self the car asking
 * @param cars everyone
 * @returns true when the entry is not clear
 */
function isRoundBusy(gate: Gate, entry: DrivePoint, self: GateCar, cars: GateCar[]): boolean {
  const entryAngle = Math.atan2(entry.y - gate.centreY, entry.x - gate.centreX);
  for (const other of cars) {
    if (other === self) continue;
    const dx = other.x - gate.centreX, dy = other.y - gate.centreY;
    if (FIX.tcrules ? !isRoundingLane(gate, other, dx, dy)
      : Math.abs(Math.hypot(dx, dy) - gate.radiusM) > ON_CIRCLE_M) continue;
    const angle = Math.atan2(dy, dx), full = 2 * Math.PI;
    const arcUp = ((((entryAngle - angle) * gate.sense) % full) + full) % full * gate.radiusM;
    if (arcUp > UP_ARC_M) continue;
    const along = gate.sense * (-other.vx * Math.sin(angle) + other.vy * Math.cos(angle));
    if (along < -MOVING_MPS) continue;
    if (arcUp <= Math.max(STANDING_ARC_M, along * GAP_S)) return true;
  }
  return false;
}

/**
 * Whether a standing car is queued for the junction: pointing at it, so waiting its turn behind the
 * car at the line (?tcbusy: it does not hold that car there, and the car at the line holding it).
 * @param other the standing car
 * @param dx m from it to the junction
 * @param dy m from it to the junction
 * @param dist m from it to the junction
 * @returns true when it points at the junction
 */
const isQueuedFor = (other: GateCar, dx: number, dy: number, dist: number): boolean =>
  other.heading !== undefined
  && Math.cos(other.heading) * dx + Math.sin(other.heading) * dy > QUEUED_COS * dist;

/**
 * Whether anyone is coming up to a side road's junction along the road it joins (moving toward
 * it and near in time) or standing at it.
 * @param gate the gate
 * @param self the car asking
 * @param cars everyone
 * @returns true when it is not clear
 */
function isJoinBusy(gate: Gate, self: GateCar, cars: GateCar[], isQueueIgnored: boolean):
  boolean {
  for (const other of cars) {
    // (a parked car, engine off, is no traffic: it never holds a side road's joining)
    if (other === self || other.engineOff) continue;
    const dx = gate.centreX - other.x, dy = gate.centreY - other.y, dist = Math.hypot(dx, dy);
    if (dist > JOIN_LOOK_M) continue;
    const speed = Math.hypot(other.vx, other.vy);
    if (speed < MOVING_MPS) {
      if (dist < JOIN_STAND_M && !(isQueueIgnored && isQueuedFor(other, dx, dy, dist))) return true;
      continue;
    }
    const toward = (other.vx * dx + other.vy * dy) / (speed * Math.max(dist, 1e-6));
    if (toward > 0.5 && dist <= Math.max(JOIN_STAND_M, speed * JOIN_GAP_S)) return true;
  }
  return false;
}

/**
 * Whether a gate's entry is busy for a car.
 * @param gate the gate
 * @param entry the route's point at the entry
 * @param self the car asking
 * @param cars everyone
 * @param isQueueIgnored true when a standing car pointing at a side road's junction is no hold
 * @param order who waits at their lines (?tcrules: the order of arrival)
 * @returns true when it must wait
 */
export function isGateBusy(gate: Gate, entry: DrivePoint, self: GateCar,
  cars: GateCar[], isQueueIgnored = false, order?: WaitOrder): boolean {
  if (gate.rule) return isRuleBusy(gate.rule, self, cars, order);
  return gate.sense === 0 ? isJoinBusy(gate, self, cars, isQueueIgnored)
    : isRoundBusy(gate, entry, self, cars);
}
