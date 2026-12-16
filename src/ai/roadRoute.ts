// ai/roadRoute.ts - A ROUTE OVER THE ROAD GRAPH: the way from a node to a node
// (Dijkstra over the graph's edges, no turning back on the road it came by, a little random cost
// on each edge so two trips between the same places differ), and that way made into a path a car
// drives: the node points moved to the left of the road, rounded, set about ROUTE_STEP_M apart,
// with the speed each point allows (the bends, planned back from the end) and the gates on it.
import { FIX } from '../core/fixes.ts';
import type { Level } from '../world/types.ts';
import { joinGatesOf, roundGatesOf, roundsOf } from './roadGates.ts';
import type { Gate } from './roadGates.ts';
import type { RoadGraph } from './roadGraph.ts';
import { ruleGatesOf } from './roadRules.ts';
import type { DrivePoint, Path } from './types.ts';

// the share of its length a road no car has passed costs (a trip leans toward undriven roads)
const UNDRIVEN_COST = 0.6;
// m: the cost of a junction's link; the share of an edge's length the random cost may add
const LINK_COST_M = 3, NOISE_SHARE = 0.35;
// m: the points of a route are this far apart; the rounding passes over the node points
const ROUTE_STEP_M = 1.5, ROUND_PASSES = 2;
// m/s2 a learner takes a bend at sideways, and slows at; the points either side a bend is read over
const BEND_ACCEL_MS2 = 2, SLOW_MS2 = 1.6, BEND_SPAN = 2;
// m: the nodes that smooth a road's keep-left offset are taken this many either side
const OFF_SPAN = 2;

/** A route as a path. */
export interface RoutePath extends Path<DrivePoint> {
  // the graph nodes it runs over, in order
  nodes: number[];
  // m/s each point allows
  vBend: Float64Array;
  gates: Gate[];
}

/**
 * A number 0..1 from two integers (a hash, the same every time).
 * @param first an integer
 * @param second an integer
 * @returns the number
 */
function noise(first: number, second: number): number {
  let hash = Math.imul(first ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(second + 0x27d4eb2f, 0xc2b2ae35);
  hash = Math.imul(hash ^ (hash >>> 15), 0x2c1b3c6d);
  return ((hash ^ (hash >>> 13)) >>> 0) / 4294967296;
}

/** A binary heap of (cost, edge id). */
class Heap {
  private costs: number[] = [];
  private ids: number[] = [];
  get size() { return this.ids.length; }
  push(cost: number, item: number) {
    let i = this.ids.length;
    this.costs.push(cost);
    this.ids.push(item);
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (this.costs[parent] <= this.costs[i]) break;
      this.swap(parent, i);
      i = parent;
    }
  }
  pop(): [number, number] {
    const top: [number, number] = [this.costs[0], this.ids[0]];
    const lastCost = this.costs.pop()!, lastId = this.ids.pop()!;
    if (this.ids.length) {
      this.costs[0] = lastCost; this.ids[0] = lastId;
      let i = 0;
      for (;;) {
        let low = i;
        for (const child of [2 * i + 1, 2 * i + 2]) {
          if (child < this.ids.length && this.costs[child] < this.costs[low]) low = child;
        }
        if (low === i) break;
        this.swap(low, i);
        i = low;
      }
    }
    return top;
  }
  private swap(first: number, second: number) {
    [this.costs[first], this.costs[second]] = [this.costs[second], this.costs[first]];
    [this.ids[first], this.ids[second]] = [this.ids[second], this.ids[first]];
  }
}

/**
 * The way from a node to a node over the graph, never turning back at once on the road it came by.
 * @param graph the graph
 * @param from the node to start at
 * @param came the node it came from (not gone back to first), or -1
 * @param goal the node to reach
 * @param seed a number that makes the random costs of this trip
 * @param passes the passes made over each node: a road no car has been on costs less to drive
 * @returns the nodes from the start to the goal, or null when there is no way
 */
export function findRoute(graph: RoadGraph, from: number, came: number, goal: number,
  seed: number, passes?: Uint16Array): number[] | null {
  if (from === goal) return null;
  const nodes = graph.nodes, base: number[] = [];
  let total = 0;
  for (const node of nodes) { base.push(total); total += node.out.length; }
  const cost = new Float64Array(total).fill(Infinity), back = new Int32Array(total).fill(-1);
  const edgeFrom = new Int32Array(total);
  const heap = new Heap();
  const price = (node: number, slot: number) => {
    const edge = nodes[node].out[slot];
    const random = noise(base[node] + slot, seed);
    const fresh = passes && passes[edge.to] === 0 ? UNDRIVEN_COST : 1;
    return edge.len * fresh * (1 + NOISE_SHARE * random) + (edge.link ? LINK_COST_M : 0);
  };
  nodes[from].out.forEach((edge, slot) => {
    if (edge.to === came) return;
    cost[base[from] + slot] = price(from, slot);
    edgeFrom[base[from] + slot] = from;
    heap.push(cost[base[from] + slot], base[from] + slot);
  });
  while (heap.size) {
    const [here, edgeId] = heap.pop();
    if (here > cost[edgeId]) continue;
    const start = edgeFrom[edgeId], node = nodes[start].out[edgeId - base[start]].to;
    if (node === goal) return routeOf(nodes, edgeFrom, back, base, edgeId, from);
    nodes[node].out.forEach((edge, slot) => {
      if (edge.to === start) return;
      const next = base[node] + slot, step = here + price(node, slot);
      if (step >= cost[next]) return;
      cost[next] = step;
      back[next] = edgeId;
      edgeFrom[next] = node;
      heap.push(step, next);
    });
  }
  return null;
}

/**
 * The node list of a search's result, walked back from the last edge.
 * @param nodes the graph's nodes
 * @param edgeFrom the node each edge leaves
 * @param back the edge before each edge
 * @param base the first edge of each node
 * @param last the last edge
 * @param from the start node
 * @returns the nodes in driving order
 */
function routeOf(nodes: RoadGraph['nodes'], edgeFrom: Int32Array, back: Int32Array,
  base: number[], last: number, from: number): number[] {
  const out: number[] = [];
  for (let edgeId = last; edgeId >= 0; edgeId = back[edgeId]) {
    out.push(nodes[edgeFrom[edgeId]].out[edgeId - base[edgeFrom[edgeId]]].to);
  }
  out.push(from);
  return out.reverse();
}

/**
 * The points of a route's nodes moved to the left of the road (its keep-left offset, smoothed over
 * the nodes about it) and rounded.
 * @param graph the graph
 * @param route the nodes
 * @returns x, y pairs
 */
function leftPoints(graph: RoadGraph, route: number[]): number[][] {
  const count = route.length, pts: number[][] = [];
  for (let i = 0; i < count; i++) {
    const node = graph.nodes[route[i]];
    const before = graph.nodes[route[Math.max(0, i - 1)]];
    const after = graph.nodes[route[Math.min(count - 1, i + 1)]];
    const dx = after.x - before.x, dy = after.y - before.y, size = Math.hypot(dx, dy) || 1;
    let off = 0, used = 0;
    for (let near = Math.max(0, i - OFF_SPAN); near <= Math.min(count - 1, i + OFF_SPAN); near++) {
      off += graph.nodes[route[near]].off; used++;
    }
    off /= used;
    pts.push([node.x + (dy / size) * off, node.y - (dx / size) * off]);
  }
  return pts;
}

/**
 * Corner cutting: each segment replaced by two points a quarter and three quarters along it, the
 * two ends kept.
 * @param pts the points
 * @returns the rounded points
 */
function chaikin(pts: number[][]): number[][] {
  const out: number[][] = [pts[0]];
  for (let i = 0; i + 1 < pts.length; i++) {
    const first = pts[i], second = pts[i + 1];
    out.push([0.75 * first[0] + 0.25 * second[0], 0.75 * first[1] + 0.25 * second[1]]);
    out.push([0.25 * first[0] + 0.75 * second[0], 0.25 * first[1] + 0.75 * second[1]]);
  }
  out.push(pts[pts.length - 1]);
  return out;
}

/**
 * Points ROUTE_STEP_M apart along a polyline (by the distance along it), with headings.
 * @param line the polyline's points
 * @returns the path points
 */
function evenPoints(line: number[][]): DrivePoint[] {
  const along: number[] = [0];
  for (let i = 1; i < line.length; i++) {
    along.push(along[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  }
  const length = along[along.length - 1], out: DrivePoint[] = [];
  const count = Math.max(2, Math.round(length / ROUTE_STEP_M) + 1);
  let seg = 1;
  for (let index = 0; index < count; index++) {
    const dist = (length * index) / (count - 1);
    while (seg < line.length - 1 && along[seg] < dist) seg++;
    const span = along[seg] - along[seg - 1];
    const share = span > 1e-9 ? (dist - along[seg - 1]) / span : 0;
    const from = line[seg - 1], end = line[seg];
    out.push({ x: from[0] + (end[0] - from[0]) * share, y: from[1] + (end[1] - from[1]) * share,
      h: 0, R: 0, turn: 0, mu: 1 });
  }
  for (let i = 0; i < out.length; i++) {
    const isLast = i + 1 >= out.length;
    const next = out[isLast ? i : i + 1], prev = out[isLast ? i - 1 : i];
    out[i].h = Math.atan2(next.y - prev.y, next.x - prev.x);
  }
  return out;
}

/**
 * The speed each point allows: the bends' (sideways acceleration), planned backwards from the end
 * so the car has slowed by then.
 * @param pts the points (headings set)
 * @param topMps the cruise ceiling, m/s
 * @param endMps the speed the route's end is reached at, m/s
 * @returns m/s per point
 */
function bendSpeeds(pts: DrivePoint[], topMps: number, endMps: number): Float64Array {
  const count = pts.length, speeds = new Float64Array(count);
  for (let i = 0; i < count; i++) {
    const before = pts[Math.max(0, i - BEND_SPAN)].h;
    const after = pts[Math.min(count - 1, i + BEND_SPAN)].h;
    const turn = Math.abs(Math.atan2(Math.sin(after - before), Math.cos(after - before)));
    const bend = turn / Math.max(1e-6, 2 * BEND_SPAN * ROUTE_STEP_M);
    speeds[i] = Math.min(topMps, bend > 1e-4 ? Math.sqrt(BEND_ACCEL_MS2 / bend) : topMps);
  }
  speeds[count - 1] = Math.min(speeds[count - 1], endMps);
  for (let i = count - 2; i >= 0; i--) {
    speeds[i] = Math.min(speeds[i], Math.sqrt(speeds[i + 1] ** 2 + 2 * SLOW_MS2 * ROUTE_STEP_M));
  }
  return speeds;
}

/**
 * The gates of a route's junctions: the side-road joinings of old; with ?tcrules the junction
 * rules (ai/roadRules.ts), the old joining gate kept only where no rule is made.
 * @param graph the graph
 * @param nodes the route's nodes
 * @param pts the route's points
 * @returns the gates
 */
function junctionGatesOf(graph: RoadGraph, nodes: number[], pts: DrivePoint[]): Gate[] {
  const joins = joinGatesOf(graph, nodes, pts, ROUTE_STEP_M);
  if (!FIX.tcrules) return joins;
  const ruled = ruleGatesOf(graph, nodes, pts, ROUTE_STEP_M);
  const rest = joins.filter((join) => !ruled.some((rule) =>
    Math.hypot(rule.centreX - join.centreX, rule.centreY - join.centreY) < 1));
  return [...ruled, ...rest];
}

/**
 * Makes a node route into a path.
 * @param graph the graph
 * @param level the level (its roundabouts)
 * @param nodes the route's nodes (two or more)
 * @param topMps the cruise ceiling, m/s
 * @param endMps the speed the end is reached at, m/s
 * @returns the path
 */
export function buildRoute(graph: RoadGraph, level: Level, nodes: number[], topMps: number,
  endMps: number): RoutePath {
  let line = leftPoints(graph, nodes);
  for (let pass = 0; pass < ROUND_PASSES; pass++) line = chaikin(line);
  const pts = evenPoints(line);
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    total += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
  }
  const gates = [...roundGatesOf(pts, ROUTE_STEP_M, roundsOf(level)),
    ...junctionGatesOf(graph, nodes, pts)];
  return { pts, n: pts.length, closed: false, total, sp: ROUTE_STEP_M, prof: {}, nodes,
    vBend: bendSpeeds(pts, topMps, endMps), gates };
}
