// ai/roadGraph.ts - THE ROAD GRAPH OF A LEVEL (docs/specs/tctraffic.md): the level's
// own roads (its lanes and its ring) cut into nodes about NODE_M apart and joined at the junctions
// where two roads meet, as a directed graph a car can be routed over. Nothing is placed by hand:
// a lane's points are its centre line; a closed lane is a roundabout (driven the way its points
// run, clockwise on the screen), the ring is driven the way it runs, a lane marked oneWay one
// way, any other lane both ways. A junction is where a node of one road lies within JOIN_M of a
// node of another. Only the roads a car can go round and come back on are kept (the largest
// strongly connected part, dead-end spurs cut off): a lot's own road and a stub are left to the
// parking machine, which reaches them from the graph's edge. Made once per level and kept.
import type { Level } from '../world/types.ts';
import { isClosedLane, roundOf } from './roadGates.ts';
import type { Point } from '../world/types.ts';

// m: the nodes of a road lie at most this far apart; two nodes of different roads this near are a
// junction; a road's centre line is shifted this far at most to the left for a car to keep left
const NODE_M = 4, JOIN_M = 4.5, LANE_MAX_M = 2;
// m: the room a car keeps between its side and the road's edge, with its half width
const EDGE_ROOM_M = 1.6;

/** A way out of a node. */
export interface RoadEdge {
  to: number;
  len: number;
  // 1 when it is a junction's link between two roads (not along a road)
  link: boolean;
}

/** A node of the graph. */
export interface RoadNode {
  x: number;
  y: number;
  // m a car keeps to the left of this point of the road
  off: number;
  // the road it is on (an index into the graph's roads)
  road: number;
  out: RoadEdge[];
}

/** One road the graph is made of. */
export interface RoadInfo {
  width: number;
  isRing: boolean;
  isLoop: boolean;
  isOneWay: boolean;
  // a roundabout (a small closed lane)
  isRound: boolean;
  // m a car keeps to the left of this road's middle, when the level says so (Learners.keepLeftM)
  keepM?: number;
}

/** The road graph of a level. */
export interface RoadGraph {
  nodes: RoadNode[];
  roads: RoadInfo[];
  // m of road in the graph (each way counted once for a two-way road)
  totalM: number;
}

/** One road's resampled centre line before it is made into nodes. */
interface Centre { pts: Point[]; info: RoadInfo }

const GRAPHS = new WeakMap<Level, RoadGraph>();
// the same, with the dead-end spurs kept (to read which side of a road a car is on: roadside.ts)
const WHOLE_GRAPHS = new WeakMap<Level, RoadGraph>();

/**
 * A polyline made even: points closer than half NODE_M to the last kept one are dropped (the
 * ring has a point every 1.5 m), then it is cut so no two points are more than NODE_M apart.
 * @param pts the polyline
 * @returns the points
 */
function subdivide(pts: Point[]): Point[] {
  const out: Point[] = [pts[0]];
  let kept = pts[0];
  const spaced = pts.filter((point, i) => {
    if (i === 0) return false;
    const isLast = i === pts.length - 1;
    if (!isLast && Math.hypot(point[0] - kept[0], point[1] - kept[1]) < NODE_M / 2) return false;
    kept = point;
    return true;
  });
  for (let i = 0; i < spaced.length; i++) {
    const from = i ? spaced[i - 1] : pts[0], end = spaced[i];
    const parts = Math.max(1, Math.ceil(Math.hypot(end[0] - from[0], end[1] - from[1]) / NODE_M));
    for (let part = 1; part <= parts; part++) {
      out.push([from[0] + ((end[0] - from[0]) * part) / parts,
        from[1] + ((end[1] - from[1]) * part) / parts]);
    }
  }
  return out;
}

/**
 * The offset a car keeps to the left of a road's middle: up to LANE_MAX_M, less on a narrow road.
 * @param width the road's width, m
 * @returns m
 */
const keepLeftM = (width: number): number => Math.max(0, Math.min(LANE_MAX_M,
  width / 2 - EDGE_ROOM_M));

/**
 * The roads of a level as centre lines: its lanes, and its ring.
 * @param level the level
 * @returns the roads
 */
function centresOf(level: Level): Centre[] {
  const out: Centre[] = [];
  for (const lane of level.lanes ?? []) {
    if (lane.pts.length < 2) continue;
    const isLoop = lane.pts.length > 3 && isClosedLane(lane.pts);
    // (a roundabout is driven the way its points run, clockwise on the screen)
    const isRound = !!roundOf(lane);
    out.push({ pts: subdivide(lane.pts), info: { width: lane.width, isRing: false, isLoop,
      isOneWay: !!lane.oneWay || isRound, isRound } });
  }
  const sub = level.subtrack;
  if (sub) {
    const pts = sub.pts.map((point): Point => [point.x, point.y]);
    pts.push(pts[0]);
    out.push({ pts: subdivide(pts), info: { width: sub.width, isRing: true, isLoop: true,
      isOneWay: true, isRound: false, keepM: level.learners?.keepLeftM } });
  }
  return out;
}

/**
 * Adds a road's nodes and the edges along it.
 * @param nodes the graph's nodes (added to)
 * @param centre the road
 * @param road its index
 * @returns the index of its first node and how many it made
 */
function addRoad(nodes: RoadNode[], centre: Centre, road: number):
  { first: number; count: number } {
  const info = centre.info, first = nodes.length;
  // (a closed road's last point is its first: not made twice)
  const count = centre.pts.length - (info.isLoop ? 1 : 0);
  // (the left lane of a roundabout too, the outer one of a clockwise circle)
  const off = info.keepM ?? keepLeftM(info.width);
  for (let i = 0; i < count; i++) {
    nodes.push({ x: centre.pts[i][0], y: centre.pts[i][1], off, road, out: [] });
  }
  for (let i = 0; i < count; i++) {
    const next = i + 1 < count ? i + 1 : info.isLoop ? 0 : -1;
    if (next < 0) continue;
    const here = nodes[first + i], there = nodes[first + next];
    const len = Math.hypot(there.x - here.x, there.y - here.y);
    here.out.push({ to: first + next, len, link: false });
    if (!info.isOneWay) there.out.push({ to: first + i, len, link: false });
  }
  return { first, count };
}

/**
 * Joins the roads. An open road meets another by its two END nodes (the nearest node of the other
 * road within JOIN_M), so a side road joins a road by one pair of links and a car cannot turn
 * about by hopping on and off at a junction; two closed roads (the ring and a roundabout on it)
 * meet along their whole length.
 * @param nodes the nodes
 * @param spans each road's first node and count
 * @param isClosed whether each road is a closed loop
 */
function joinRoads(nodes: RoadNode[], spans: { first: number; count: number }[],
  isClosed: boolean[]) {
  const linked = new Set<number>();
  const link = (from: number, target: number) => {
    const key = from * nodes.length + target;
    if (linked.has(key)) return;
    linked.add(key);
    const here = nodes[from], there = nodes[target];
    const len = Math.max(0.5, Math.hypot(there.x - here.x, there.y - here.y));
    here.out.push({ to: target, len, link: true });
  };
  for (let roadA = 0; roadA < spans.length; roadA++) {
    for (let roadB = 0; roadB < spans.length; roadB++) {
      if (roadA === roadB) continue;
      const meets = isClosed[roadA] && isClosed[roadB] ? [...Array(spans[roadA].count).keys()]
        : isClosed[roadA] ? [] : [0, spans[roadA].count - 1];
      for (const i of meets) {
        const from = spans[roadA].first + i;
        let best = -1, bestDist = JOIN_M;
        for (let j = 0; j < spans[roadB].count; j++) {
          const dist = Math.hypot(nodes[from].x - nodes[spans[roadB].first + j].x,
            nodes[from].y - nodes[spans[roadB].first + j].y);
          if (dist < bestDist) { bestDist = dist; best = spans[roadB].first + j; }
        }
        if (best >= 0) { link(from, best); link(best, from); }
      }
    }
  }
}

/**
 * Keeps only the nodes in the largest strongly connected part (a car can go from any to any), by
 * Tarjan's walk, and drops the rest.
 * @param nodes the nodes
 * @returns for each node, whether it stays
 */
function largestLoopPart(nodes: RoadNode[]): boolean[] {
  const count = nodes.length;
  const index = new Int32Array(count).fill(-1), low = new Int32Array(count);
  const onStack = new Uint8Array(count), stack: number[] = [];
  const comp = new Int32Array(count).fill(-1);
  let counter = 0, comps = 0;
  const visit = (root: number) => {
    const work: { node: number; edge: number }[] = [{ node: root, edge: 0 }];
    index[root] = low[root] = counter++;
    stack.push(root); onStack[root] = 1;
    while (work.length) {
      const top = work[work.length - 1], node = nodes[top.node];
      if (top.edge < node.out.length) {
        const next = node.out[top.edge++].to;
        if (index[next] < 0) {
          index[next] = low[next] = counter++;
          stack.push(next); onStack[next] = 1;
          work.push({ node: next, edge: 0 });
        } else if (onStack[next]) low[top.node] = Math.min(low[top.node], index[next]);
        continue;
      }
      work.pop();
      if (work.length) {
        const parent = work[work.length - 1].node;
        low[parent] = Math.min(low[parent], low[top.node]);
      }
      if (low[top.node] !== index[top.node]) continue;
      for (;;) {
        const member = stack.pop()!;
        onStack[member] = 0;
        comp[member] = comps;
        if (member === top.node) break;
      }
      comps++;
    }
  };
  for (let i = 0; i < count; i++) if (index[i] < 0) visit(i);
  const sizes = new Int32Array(comps);
  for (let i = 0; i < count; i++) sizes[comp[i]]++;
  let big = 0;
  for (let part = 1; part < comps; part++) if (sizes[part] > sizes[big]) big = part;
  return Array.from(comp, (part) => part === big);
}

/**
 * Takes the nodes not kept out and renumbers the rest; then cuts the dead-end spurs (a node whose
 * every way out goes to one and the same node) until none is left.
 * @param nodes the nodes
 * @param keep which nodes stay
 * @returns the nodes that are left, numbered again
 */
function cutSpurs(nodes: RoadNode[], keep: boolean[]): RoadNode[] {
  const alive = keep.slice();
  // (the ways in count too: a one-way road's node has one way out and is no dead end)
  const near: Set<number>[] = nodes.map(() => new Set<number>());
  nodes.forEach((node, i) => node.out.forEach((edge) => {
    near[i].add(edge.to);
    near[edge.to].add(i);
  }));
  for (let changed = true; changed;) {
    changed = false;
    nodes.forEach((node, i) => {
      if (!alive[i]) return;
      const count = [...near[i]].filter((other) => alive[other]).length;
      if (count <= 1) { alive[i] = false; changed = true; }
    });
  }
  const renumber = new Int32Array(nodes.length).fill(-1);
  const kept: RoadNode[] = [];
  nodes.forEach((node, i) => { if (alive[i]) { renumber[i] = kept.length; kept.push(node); } });
  for (const node of kept) {
    node.out = node.out.filter((edge) => renumber[edge.to] >= 0)
      .map((edge) => ({ ...edge, to: renumber[edge.to] }));
  }
  return kept;
}

/**
 * Takes the nodes kept and renumbers them, spurs and all.
 * @param nodes the nodes
 * @param keep which nodes stay
 * @returns the nodes that are left, numbered again
 */
function keepOnly(nodes: RoadNode[], keep: boolean[]): RoadNode[] {
  const renumber = new Int32Array(nodes.length).fill(-1);
  const kept: RoadNode[] = [];
  nodes.forEach((node, i) => { if (keep[i]) { renumber[i] = kept.length; kept.push(node); } });
  for (const node of kept) {
    node.out = node.out.filter((edge) => renumber[edge.to] >= 0)
      .map((edge) => ({ ...edge, to: renumber[edge.to] }));
  }
  return kept;
}

/**
 * The road graph of a level (made on first use, kept; empty for a level with no roads).
 * @param level the level (its lanes and its ring)
 * @param whole keep the dead-end spurs too (the learners never drive them: they cannot turn
 * round; a judge of the side of the road still wants them)
 * @returns the graph
 */
export function roadGraphOf(level: Level, whole = false): RoadGraph {
  const cache = whole ? WHOLE_GRAPHS : GRAPHS;
  let graph = cache.get(level);
  if (graph) return graph;
  const centres = centresOf(level), nodes: RoadNode[] = [];
  const spans = centres.map((centre, road) => addRoad(nodes, centre, road));
  joinRoads(nodes, spans, centres.map((centre) => centre.info.isLoop));
  const kept = whole ? keepOnly(nodes, largestLoopPart(nodes))
    : cutSpurs(nodes, largestLoopPart(nodes));
  let totalM = 0;
  for (const node of kept) for (const edge of node.out) if (!edge.link) totalM += edge.len / 2;
  graph = { nodes: kept, roads: centres.map((centre) => centre.info), totalM };
  cache.set(level, graph);
  return graph;
}

/**
 * The node nearest a place.
 * @param graph the graph
 * @param x world x
 * @param y world y
 * @returns the index (-1 for an empty graph)
 */
export function nearestNode(graph: RoadGraph, x: number, y: number): number {
  let best = -1, bestDist = Infinity;
  for (let i = 0; i < graph.nodes.length; i++) {
    const dist = (graph.nodes[i].x - x) ** 2 + (graph.nodes[i].y - y) ** 2;
    if (dist < bestDist) { bestDist = dist; best = i; }
  }
  return best;
}
