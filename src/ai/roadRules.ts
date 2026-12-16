// ai/roadRules.ts - THE UK RULES OF THE ROAD AT A JUNCTION (?tcrules, docs/specs/tctraffic.md
// section 8), read from the road graph's own data; nothing is placed by hand. At a link from one
// road onto another, a car gives way to the STREAMS that cross its path:
// - a road that ENDS at the junction (a side road, a slip road) gives way to the road it joins:
//   the traffic coming along it the way the car is going, and, when the car turns right and the
//   road has a lane the other way, that lane too;
// - a car turning RIGHT off a road that goes on and has an oncoming lane gives way to the
//   oncoming cars.
// A stream is the line of a road through the conflict point and the way its cars travel on it. A
// car conflicts when its time to the point is near the time of the car that gives way. Roundabout
// entries keep their own gate (roadGates.ts).
import type { Gate, GateCar, JunctionRule, Stream } from './roadGates.ts';
import type { RoadGraph, RoadNode } from './roadGraph.ts';
import type { DrivePoint } from './types.ts';

// m: a stream's cars further than this from the conflict point do not matter yet
const LOOK_M = 45;
// m/s: a car slower than this stands; the slowest pace a car gives way at (its time to the point
// is read at least this fast, so a car standing at its line reckons on pulling away)
const MOVING_MPS = 0.5, PULL_AWAY_MPS = 3;
// s: a car that reaches the point up to this much before, or after, the car giving way conflicts
const CLEAR_BEFORE_S = 2, CLEAR_AFTER_S = 2.2;
// m: a car already past the point by more than this is gone; a standing car this near the point
// is in the way
const PAST_M = 3, BOX_M = 4.5;
// m, m/s: a car this near the point and still going at this speed is committed and does not stop
const COMMIT_M = 5, COMMIT_MPS = 2;
// m: a stream's width is its road's half width and this
const STREAM_EDGE_M = 1;
// sine of the least turn that counts as a turn; of the least backward step of a road's other lane
const TURN_SIN = 0.25, BACK_COS = -0.3;
// the stop line is this many m before the point
const STOP_LINE_M = 9;

/** Who is waiting, for the order of arrival at a standing car in the junction. */
export interface WaitOrder {
  // s the car giving way has waited at its line
  selfWaitS: number;
  // s a car has waited at its own line (0: it is not waiting)
  waitOf: (car: GateCar) => number;
}

/**
 * A unit vector from one node to another (zero when they coincide).
 * @param from the first node
 * @param goal the second node
 * @returns x and y
 */
function unitBetween(from: RoadNode, goal: RoadNode): [number, number] {
  const dx = goal.x - from.x, dy = goal.y - from.y, size = Math.hypot(dx, dy) || 1;
  return [dx / size, dy / size];
}

/**
 * Whether a node's road has a lane the other way: an edge along the road going back against the
 * given direction.
 * @param graph the graph
 * @param node the node
 * @param dirX the direction the cars of the road we look at go (unit)
 * @param dirY the direction (unit)
 * @returns true when cars also go the other way here
 */
function hasOtherLane(graph: RoadGraph, node: RoadNode, dirX: number, dirY: number): boolean {
  return node.out.some((edge) => {
    if (edge.link) return false;
    const far = graph.nodes[edge.to];
    return ((far.x - node.x) * dirX + (far.y - node.y) * dirY) / (edge.len || 1) < BACK_COS;
  });
}

/**
 * The streams for a turn: from the way in (a unit vector) to the way out, at a link.
 * @param graph the graph
 * @param from the node the car leaves
 * @param onto the node it joins
 * @param inDir the way it comes in (unit x, y)
 * @param outDir the way it goes out on the joined road (unit x, y)
 * @param goesOn whether the road it leaves goes on past the junction
 * @returns the streams
 */
function turnStreams(graph: RoadGraph, from: RoadNode, onto: RoadNode, inDir: [number, number],
  outDir: [number, number], goesOn: boolean): Stream[] {
  const isRight = inDir[0] * outDir[1] - inDir[1] * outDir[0] > TURN_SIN;
  if (goesOn) {
    if (!isRight || !hasOtherLane(graph, from, inDir[0], inDir[1])) return [];
    return [{ dx: -inDir[0], dy: -inDir[1],
      halfW: graph.roads[from.road].width / 2 + STREAM_EDGE_M }];
  }
  const halfW = graph.roads[onto.road].width / 2 + STREAM_EDGE_M;
  const streams: Stream[] = [{ dx: outDir[0], dy: outDir[1], halfW }];
  if (isRight && hasOtherLane(graph, onto, outDir[0], outDir[1])) {
    streams.push({ dx: -outDir[0], dy: -outDir[1], halfW });
  }
  return streams;
}

/**
 * The streams a car must give way to at one junction link of its route, or none.
 * @param graph the graph
 * @param nodes the route's nodes
 * @param step the index of the node the link goes onto
 * @returns the streams (empty: no rule here)
 */
function streamsAt(graph: RoadGraph, nodes: number[], step: number): Stream[] {
  if (step < 2 || step + 1 >= nodes.length) return [];
  const from = graph.nodes[nodes[step - 1]], onto = graph.nodes[nodes[step]];
  const pred = graph.nodes[nodes[step - 2]], next = graph.nodes[nodes[step + 1]];
  const edge = from.out.find((out) => out.to === nodes[step]);
  const before = pred.out.find((out) => out.to === nodes[step - 1]);
  const after = onto.out.find((out) => out.to === nodes[step + 1]);
  if (!edge || !edge.link || !before || before.link || !after || after.link) return [];
  if (graph.roads[onto.road].isRound || graph.roads[from.road].isRound) return [];
  const goesOn = from.out.some((out) => !out.link && out.to !== nodes[step - 2]);
  return turnStreams(graph, from, onto, unitBetween(pred, from), unitBetween(onto, next), goesOn);
}

/**
 * The gates of the junction rules on a route.
 * @param graph the graph
 * @param nodes the route's nodes
 * @param pts the route's points
 * @param spacingM m between them
 * @returns the gates (a rule on each: busy when a stream's car is near in time)
 */
export function ruleGatesOf(graph: RoadGraph, nodes: number[], pts: DrivePoint[],
  spacingM: number): Gate[] {
  const gates: Gate[] = [];
  for (let step = 2; step + 1 < nodes.length; step++) {
    const streams = streamsAt(graph, nodes, step);
    if (!streams.length) continue;
    const onto = graph.nodes[nodes[step]];
    let best = 0, bestDist = Infinity;
    for (let i = 0; i < pts.length; i++) {
      const dist = Math.hypot(pts[i].x - onto.x, pts[i].y - onto.y);
      if (dist < bestDist) { bestDist = dist; best = i; }
    }
    const rule: JunctionRule = { px: onto.x, py: onto.y, streams };
    const back = Math.round(STOP_LINE_M / spacingM);
    gates.push({ stopIdx: Math.max(0, best - back), entryIdx: best, centreX: onto.x,
      centreY: onto.y, radiusM: 0, sense: 0, rule });
  }
  return gates;
}

/**
 * Whether a standing car in the junction holds the car giving way: it does unless it has waited
 * at its own line for less time (the car that came first goes first, so two cars that each
 * wait for the other are sorted by their arrival).
 * @param other the standing car
 * @param order who waits
 * @returns true when it holds
 */
function holdsByOrder(other: GateCar, order?: WaitOrder): boolean {
  if (!order) return true;
  const theirs = order.waitOf(other);
  return !(theirs > 0 && theirs < order.selfWaitS);
}

/**
 * Whether one car is in conflict with a stream: moving along it and reaching the point near the
 * time the car giving way does, or standing in the junction.
 * @param rule the junction rule
 * @param stream the stream
 * @param other the other car
 * @param timeMeS s the car giving way takes to the point
 * @param order who waits
 * @returns true when it conflicts
 */
function conflicts(rule: JunctionRule, stream: Stream, other: GateCar, timeMeS: number,
  order?: WaitOrder): boolean {
  const offX = other.x - rule.px, offY = other.y - rule.py;
  if (Math.abs(offX * stream.dy - offY * stream.dx) > stream.halfW) return false;
  const speed = Math.hypot(other.vx, other.vy);
  if (speed < MOVING_MPS) return Math.hypot(offX, offY) < BOX_M && holdsByOrder(other, order);
  const along = offX * stream.dx + offY * stream.dy;
  const rate = other.vx * stream.dx + other.vy * stream.dy;
  if (rate < MOVING_MPS || along > PAST_M) return false;
  const time = Math.max(0, -along) / rate;
  return time > timeMeS - CLEAR_BEFORE_S && time < timeMeS + CLEAR_AFTER_S;
}

/**
 * Whether a junction rule is busy for a car: any other car conflicts with a stream, unless the
 * car is already committed to crossing.
 * @param rule the junction rule
 * @param self the car giving way
 * @param cars everyone
 * @param order who waits (for the order of arrival)
 * @returns true when it must wait
 */
export function isRuleBusy(rule: JunctionRule, self: GateCar, cars: GateCar[],
  order?: WaitOrder): boolean {
  const speed = Math.hypot(self.vx, self.vy);
  const dist = Math.hypot(self.x - rule.px, self.y - rule.py);
  if (dist < COMMIT_M && speed > COMMIT_MPS) return false;
  const timeMeS = dist / Math.max(speed, PULL_AWAY_MPS);
  for (const other of cars) {
    // (a parked car, engine off, is no traffic)
    if (other === self || other.engineOff) continue;
    if (Math.hypot(other.x - rule.px, other.y - rule.py) > LOOK_M) continue;
    for (const stream of rule.streams) {
      if (conflicts(rule, stream, other, timeMeS, order)) return true;
    }
  }
  return false;
}
