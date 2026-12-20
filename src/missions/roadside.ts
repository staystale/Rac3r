// missions/roadside.ts - WHICH SIDE OF THE ROAD THE CAR IS ON, read from the road graph the
// roaming learners drive on (ai/roadGraph.ts: every road's centre line cut into directed edges; a
// car keeps to the LEFT of an edge's direction). For a place and the way it is travelling: the
// nearest road's centre line, how far to the left of it the place is, whether the road is one-way
// or a roundabout and whether the way of travel is against it, and whether a junction is near.
// Read-only; the graph is made once per level and kept (a grid of its nodes is kept beside it).
import { roadGraphOf } from '../ai/roadGraph.ts';
import { FIX } from '../core/fixes.ts';
import type { RoadGraph, RoadInfo } from '../ai/roadGraph.ts';
import type { Level } from '../world/types.ts';

// m: the grid's cell; how far from a place its roads are looked for
const CELL_M = 12, REACH_M = 12;
// a circle: this many nodes at least, its two ends no further than this, m
const MIN_CIRCLE_NODES = 12, CIRCLE_GAP_M = 1;
// m: a junction (a node where two roads are joined) keeps the keep-left rules off this far round it
const JUNCTION_ZONE_M = 14;
// the cosine of the angle off a road's way within which a car is going along it (about 70
// degrees), and under which it is going against it (about 120 degrees)
const ALONG_COS = 0.35, AGAINST_COS = -0.5;
// m past a road's half width a place still counts as on that road
const EDGE_SLACK_M = 0.5;

/** Where a place is on the roads. */
export interface RoadSide {
  // m the place is to the LEFT of the road's centre line, going the way the car travels
  left: number;
  // m: half the road's width
  halfWidthM: number;
  isOneWay: boolean;
  isRound: boolean;
  isRing: boolean;
  // the car travels against the road's one way (a one-way road or a roundabout only)
  isAgainst: boolean;
  // a junction is within JUNCTION_ZONE_M
  isAtJunction: boolean;
  // the centre line's direction (unit) the way the car travels, and a point on it
  dirX: number; dirY: number; lineX: number; lineY: number;
}

// roads: the graph's, with a roundabout whose polyline the graph left open (its first and last
// points a rounding apart, so it is a two-way road there) made the one-way circle it is; pseudo:
// those roads (their edges the way the points run only)
interface Grid { cells: Map<number, number[]>; junctions: [number, number][]; roads: RoadInfo[];
  pseudo: Set<number> }
const GRIDS = new WeakMap<RoadGraph, Grid>();

/** @returns the grid cell key of a cell */
const keyOf = (cellX: number, cellY: number): number => (cellX + 2048) * 4096 + (cellY + 2048);

/**
 * The grid of a graph's nodes (made once) and its junction nodes.
 * @param graph the road graph
 * @returns the grid
 */
function gridOf(graph: RoadGraph): Grid {
  let grid = GRIDS.get(graph);
  if (grid) return grid;
  grid = { cells: new Map(), junctions: [], roads: graph.roads, pseudo: new Set() };
  graph.nodes.forEach((node, index) => {
    const key = keyOf(Math.floor(node.x / CELL_M), Math.floor(node.y / CELL_M));
    const list = grid!.cells.get(key);
    if (list) list.push(index);
    else grid!.cells.set(key, [index]);
    if (node.out.some((edge) => edge.link)) grid!.junctions.push([node.x, node.y]);
  });
  closeCircles(graph, grid);
  GRIDS.set(graph, grid);
  return grid;
}

/**
 * Finds the open roads that are circles (a dozen nodes or more, first and last within a metre)
 * and makes them one-way roundabouts in the grid's copy of the roads.
 * @param graph the graph
 * @param grid the grid (changed)
 */
function closeCircles(graph: RoadGraph, grid: Grid): void {
  const first = new Map<number, number>(), last = new Map<number, number>();
  const count = new Map<number, number>();
  graph.nodes.forEach((node, index) => {
    if (!first.has(node.road)) first.set(node.road, index);
    last.set(node.road, index);
    count.set(node.road, (count.get(node.road) ?? 0) + 1);
  });
  grid.roads = graph.roads.map((road, index) => {
    const start = graph.nodes[first.get(index) ?? 0], end = graph.nodes[last.get(index) ?? 0];
    const isCircle = !road.isLoop && !road.isRound && (count.get(index) ?? 0) >= MIN_CIRCLE_NODES
      && Math.hypot(start.x - end.x, start.y - end.y) < CIRCLE_GAP_M;
    if (!isCircle) return road;
    grid.pseudo.add(index);
    return { ...road, isLoop: true, isRound: true, isOneWay: true };
  });
}

/** The best road edge found so far. */
interface Best { distM: number; left: number; dirX: number; dirY: number; ax: number; ay: number;
  road: number; cosine: number }

/**
 * Looks at one directed edge of the graph against the place.
 * @param graph the graph
 * @param nodeIndex the edge's first node
 * @param place the place, m, and the unit way it travels
 * @param bests the nearest edge going along the way of travel, and the nearest of any way
 */
function lookAtEdges(graph: RoadGraph, grid: Grid, nodeIndex: number,
  place: { x: number; y: number; dirX: number; dirY: number }, bests: { along: Best | null;
    any: Best | null; round: Best | null }): void {
  const here = graph.nodes[nodeIndex];
  for (const edge of here.out) {
    if (edge.link || (grid.pseudo.has(here.road) && edge.to < nodeIndex)) continue;
    const there = graph.nodes[edge.to];
    const lenM = Math.hypot(there.x - here.x, there.y - here.y);
    if (lenM < 0.01) continue;
    const dirX = (there.x - here.x) / lenM, dirY = (there.y - here.y) / lenM;
    const offX = place.x - here.x, offY = place.y - here.y;
    const reach = Math.max(0, Math.min(lenM, offX * dirX + offY * dirY));
    const distM = Math.hypot(offX - dirX * reach, offY - dirY * reach);
    const candidate: Best = { distM, left: offX * dirY - offY * dirX, dirX, dirY, ax: here.x,
      ay: here.y, road: here.road, cosine: dirX * place.dirX + dirY * place.dirY };
    if (!bests.any || distM < bests.any.distM) bests.any = candidate;
    if (grid.roads[here.road].isRound && (!bests.round || distM < bests.round.distM)) {
      bests.round = candidate;
    }
    if (candidate.cosine > ALONG_COS && (!bests.along || distM < bests.along.distM)) {
      bests.along = candidate;
    }
  }
}

/**
 * The edge a place is on: a roundabout's own when it is on one (whatever else runs through it:
 * the ring), else the nearest road's, going the way of travel on a two-way road.
 * @param roads the roads
 * @param bests the edges found
 * @returns the edge, or null
 */
function pickEdge(roads: RoadInfo[], bests: { along: Best | null; any: Best | null;
  round: Best | null }): Best | null {
  const round = bests.round;
  const onRound = round && round.distM <= roads[round.road].width / 2 + EDGE_SLACK_M;
  const nearest = onRound ? round : bests.any;
  if (!nearest) return null;
  const info = roads[nearest.road];
  return info.isOneWay || info.isRound ? nearest : bests.along ?? nearest;
}

/**
 * Where a place is on the roads, going a way.
 * @param level the level (its road graph)
 * @param x the place, m
 * @param y the place, m
 * @param dirX the unit way the car travels
 * @param dirY the unit way the car travels
 * @returns the place on the nearest road, or null when no road is near
 */
export function roadSideAt(level: Level, x: number, y: number, dirX: number,
  dirY: number): RoadSide | null {
  // (?tclayout4: the spurs too: the start road and the hammerheads have no turning loop now)
  const graph = roadGraphOf(level, FIX.tclayout4);
  if (!graph.nodes.length) return null;
  const grid = gridOf(graph), place = { x, y, dirX, dirY };
  const bests: { along: Best | null; any: Best | null; round: Best | null } = { along: null,
    any: null, round: null };
  const cellX = Math.floor(x / CELL_M), cellY = Math.floor(y / CELL_M);
  const span = Math.ceil(REACH_M / CELL_M);
  for (let gridX = cellX - span; gridX <= cellX + span; gridX++) {
    for (let gridY = cellY - span; gridY <= cellY + span; gridY++) {
      for (const index of grid.cells.get(keyOf(gridX, gridY)) ?? []) {
        lookAtEdges(graph, grid, index, place, bests);
      }
    }
  }
  const pick = pickEdge(grid.roads, bests);
  if (!pick) return null;
  const road = grid.roads[pick.road], halfWidthM = road.width / 2;
  if (pick.distM > halfWidthM + EDGE_SLACK_M) return null;
  const isAtJunction = grid.junctions.some(([nodeX, nodeY]) => Math.hypot(nodeX - x, nodeY - y)
    < JUNCTION_ZONE_M);
  return { left: pick.left, halfWidthM, isOneWay: road.isOneWay, isRound: road.isRound,
    isRing: road.isRing, isAgainst: (road.isOneWay || road.isRound) && pick.cosine < AGAINST_COS,
    isAtJunction, dirX: pick.dirX, dirY: pick.dirY, lineX: pick.ax, lineY: pick.ay };
}

/**
 * How far to the left of the road's centre line (at the place that gave `side`) another place is,
 * going the same way.
 * @param side a place on the road
 * @param x the other place, m
 * @param y the other place, m
 * @returns m to the left (negative: to the right)
 */
export const leftOfLine = (side: RoadSide, x: number, y: number): number =>
  (x - side.lineX) * side.dirY - (y - side.lineY) * side.dirX;
