// world/levels/climbends.ts - ?climbends: A HILL CLIMB'S ROAD ON PAST ITS ENDS, INSIDE ITS MAP
// (owner 11-29: "just extend the road slightly not the whole map"; the lane plan (b) approved).
// The map stays as it was - its box, ground and scenery all built from the road with its old ends
// - and only the drivable road runs on: from each old end (the stop zone's, the run-up's) straight
// on, then bending like a lane (radius LANE_MIN_R_M at the tightest) wherever that keeps the most
// room ahead - LANE_EDGE_M off the map's edge, LANE_CLEAR_M off the course and the other end (an
// end that starts nearer never comes nearer than it starts) - until there is no room left or the
// end is CLIMB_ENDS_M long. (MEASURED: each old end points at the map's edge with only the map's
// margin past it - 120 m Shelsley and Prescot, 150 m Spikes Peak; at 120 m radius and 40 m off the
// edge the ends grew only ~90 m; at 80 m and 25 m: tools/scratch/_climbends.mjs.) Scenery on the
// new road's verge (the road's half width + the trees' own TREES_FROM_M) is left out; nothing is
// added.
import { FIX } from '../../core/fixes.ts';
import type { Point, Prop } from '../types.ts';

// m between the lane's points (the old ends' own spacing), its tightest radius, how far ahead
// each bend is judged, and the bends tried (from hard left to hard right)
const LANE_STEP_M = 2, LANE_MIN_R_M = 80, LANE_LOOK_M = 140, LANE_TURNS = 9;
// m the lane keeps off the map's edge, and off the course (out of sight of the timed run) and the
// other end; m of its own road behind it that it may come near (the bend it is in)
const LANE_EDGE_M = 25, LANE_CLEAR_M = 150, LANE_SELF_FROM_M = 400;
// the most a bend's curvature changes in one step, as a share of the tightest (a lane eases into
// a bend, as the course's own fitted curves)
const LANE_EASE = 0.06;
// m: the side of the distance grid's cells (the course and the other end, looked up per step)
const LANE_CELL_M = 10;
// m of the course and the other end kept for the clearance (one point in this many m)
const LANE_SAMPLE_M = 10;

/** A map's box, m. */
export interface MapBox { x0: number; x1: number; y0: number; y1: number }

/** The distance grid: the nearest kept point's distance from each cell's middle, m. */
interface ClearGrid { box: MapBox; cols: number; rows: number; dist: Float32Array; clearM: number }

/**
 * Every LANE_SAMPLE_M-th m of some lines' points (a road's points: LANE_STEP_M apart).
 * @param lines the lines
 * @returns the kept points
 */
function sampleLines(lines: Point[][]): Point[] {
  const every = Math.max(1, Math.round(LANE_SAMPLE_M / LANE_STEP_M)), out: Point[] = [];
  for (const line of lines) for (let i = 0; i < line.length; i += every) out.push(line[i]);
  return out;
}

/**
 * The distance grid over the map: each cell's distance to the nearest of the points (made once
 * per end, at the level's build).
 * @param box the map's box
 * @param points the points kept clear of
 * @returns the grid
 */
function clearGridOf(box: MapBox, points: Point[]): ClearGrid {
  const cols = Math.ceil((box.x1 - box.x0) / LANE_CELL_M), rows = Math.ceil((box.y1 - box.y0)
    / LANE_CELL_M), dist = new Float32Array(cols * rows);
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = box.x0 + (col + 0.5) * LANE_CELL_M, y = box.y0 + (row + 0.5) * LANE_CELL_M;
      let best = Infinity;
      for (const point of points) best = Math.min(best, (point[0] - x) ** 2 + (point[1] - y) ** 2);
      dist[row * cols + col] = Math.sqrt(best);
    }
  }
  return { box, cols, rows, dist, clearM: LANE_CLEAR_M };
}

/**
 * A place's distance from the kept points by the grid (its cell's middle's, less half the cell's
 * diagonal: never nearer than it says), m.
 * @param grid the distance grid
 * @param x m
 * @param y m
 * @returns m
 */
function gridClear(grid: ClearGrid, x: number, y: number): number {
  const col = Math.floor((x - grid.box.x0) / LANE_CELL_M), row = Math.floor((y - grid.box.y0)
    / LANE_CELL_M);
  return grid.dist[row * grid.cols + col] - LANE_CELL_M * Math.SQRT1_2;
}

/**
 * The room at a place: how far past LANE_EDGE_M from the map's edge and past LANE_CLEAR_M from the
 * course, the other end and the lane's own older road it is, m (the least; below 0: too near).
 * @param grid the distance grid (the course and the other end)
 * @param own the lane's own road so far, sampled
 * @param x m
 * @param y m
 * @returns m of room
 */
function roomAt(grid: ClearGrid, own: Point[], x: number, y: number): number {
  const { box } = grid;
  const edge = Math.min(x - box.x0, box.x1 - x, y - box.y0, box.y1 - y) - LANE_EDGE_M;
  if (edge < 0) return edge;
  let clear = gridClear(grid, x, y);
  for (const point of own) clear = Math.min(clear, Math.hypot(point[0] - x, point[1] - y));
  return Math.min(edge, clear - grid.clearM);
}

/**
 * The least room along a bend of one curvature from a pose, LANE_LOOK_M ahead.
 * @param grid the distance grid
 * @param own the lane's own older road, sampled
 * @param pose the place and heading (radians)
 * @param pose.x m
 * @param pose.y m
 * @param pose.heading radians
 * @param curve the bend's curvature, 1/m
 * @returns m of room (the least along it)
 */
function roomAlong(grid: ClearGrid, own: Point[], pose: { x: number; y: number;
  heading: number }, curve: number): number {
  let { x, y, heading } = pose, least = Infinity;
  for (let along = 0; along < LANE_LOOK_M; along += LANE_SAMPLE_M) {
    heading += curve * LANE_SAMPLE_M;
    x += Math.cos(heading) * LANE_SAMPLE_M;
    y += Math.sin(heading) * LANE_SAMPLE_M;
    least = Math.min(least, roomAt(grid, own, x, y));
  }
  return least;
}

/**
 * The bend the lane steers for: the one with the most room ahead (within a metre of it, the
 * straightest).
 * @param grid the distance grid
 * @param own the lane's own older road, sampled
 * @param pose the place and heading
 * @param pose.x m
 * @param pose.y m
 * @param pose.heading radians
 * @returns the curvature, 1/m
 */
function bestBend(grid: ClearGrid, own: Point[], pose: { x: number; y: number;
  heading: number }): number {
  const tightest = 1 / LANE_MIN_R_M, rooms: [number, number][] = [];
  for (let turn = 0; turn < LANE_TURNS; turn++) {
    const curve = -tightest + (2 * tightest * turn) / (LANE_TURNS - 1);
    rooms.push([curve, roomAlong(grid, own, pose, curve)]);
  }
  const most = Math.max(...rooms.map((one) => one[1]));
  // (unhindered ahead: straight on)
  if (most >= LANE_LOOK_M) return 0;
  let best = rooms[0];
  for (const one of rooms) {
    const good = one[1] >= most - 1, bestGood = best[1] >= most - 1;
    if (good && (!bestGood || Math.abs(one[0]) < Math.abs(best[0]))) best = one;
  }
  return best[0];
}

/**
 * The lane on from a road's end: its points, LANE_STEP_M apart, from `from` on (heading from
 * `toward` through `from`), until there is no room or it is lengthM long.
 * @param from the road's end
 * @param toward the point before it
 * @param box the map's box
 * @param keepClear the lines it keeps LANE_CLEAR_M from (the course, the other end)
 * @param lengthM the most it runs, m
 * @returns the points (not `from` itself)
 */
export function laneOn(from: Point, toward: Point, box: MapBox, keepClear: Point[][],
  lengthM: number): Point[] {
  const grid = clearGridOf(box, sampleLines(keepClear)), out: Point[] = [], own: Point[] = [];
  // (an end that starts nearer the course than LANE_CLEAR_M - Spikes Peak's, 60 m past the finish
  // - never comes nearer than it starts)
  grid.clearM = Math.min(LANE_CLEAR_M, gridClear(grid, from[0], from[1]) - 1);
  const pose = { x: from[0], y: from[1], heading: Math.atan2(from[1] - toward[1],
    from[0] - toward[0]) };
  const ease = LANE_EASE / LANE_MIN_R_M, every = Math.round(LANE_SAMPLE_M / LANE_STEP_M),
    behind = Math.round(LANE_SELF_FROM_M / LANE_STEP_M);
  let curve = 0;
  for (let along = LANE_STEP_M; along <= lengthM; along += LANE_STEP_M) {
    const want = bestBend(grid, own, pose);
    curve += Math.max(-ease, Math.min(ease, want - curve));
    pose.heading += curve * LANE_STEP_M;
    const x = pose.x + Math.cos(pose.heading) * LANE_STEP_M,
      y = pose.y + Math.sin(pose.heading) * LANE_STEP_M;
    if (roomAt(grid, own, x, y) < 0) break;
    pose.x = x;
    pose.y = y;
    out.push([x, y]);
    // (its own road kept clear of, once it is LANE_SELF_FROM_M behind)
    const old = out.length - behind;
    if (old >= 0 && old % every === 0) own.push(out[old]);
  }
  return out;
}

/**
 * Scenery left out on the new road's verge: each prop within `verge` m of a new point.
 * @param props the scenery (built from the road with its old ends)
 * @param lanes the new roads' points
 * @param verge m from the road's middle
 * @returns the props kept
 */
export function clearOfLanes<T extends Prop>(props: T[], lanes: Point[][], verge: number): T[] {
  // (the new points by cells of the verge's size: a prop looks in its own and the 8 round it)
  const cells = new Map<string, Point[]>(), keyOf = (col: number, row: number) => col + ',' + row;
  for (const point of lanes.flat()) {
    const key = keyOf(Math.floor(point[0] / verge), Math.floor(point[1] / verge));
    const list = cells.get(key);
    if (list) list.push(point); else cells.set(key, [point]);
  }
  if (!cells.size) return props;
  const verge2 = verge * verge;
  return props.filter((prop) => {
    const col = Math.floor(prop.x / verge), row = Math.floor(prop.y / verge);
    for (let colStep = -1; colStep <= 1; colStep++) {
      for (let rowStep = -1; rowStep <= 1; rowStep++) {
        const near = cells.get(keyOf(col + colStep, row + rowStep)) || [];
        if (near.some((point) => (point[0] - prop.x) ** 2 + (point[1] - prop.y) ** 2 < verge2))
          return false;
      }
    }
    return true;
  });
}

/**
 * A hill climb's two ends: the old straight stop zone and run-up, each run on by a lane
 * (?climbends; without it, the old ends as they are).
 * @param road the course's points
 * @param oldStop the old stop zone (from the finish on)
 * @param oldRunUp the old run-up (to the start line)
 * @param box the map's box (from the road with its old ends)
 * @param lengthM the most an end runs, the old part included, m
 * @returns the stop zone, the run-up, and the new lanes alone
 */
export function climbEnds(road: Point[], oldStop: Point[], oldRunUp: Point[], box: MapBox,
  lengthM: number): { stop: Point[]; runUp: Point[]; lanes: Point[][] } {
  if (!FIX.climbends) return { stop: oldStop, runUp: oldRunUp, lanes: [] };
  const stopCount = oldStop.length, runCount = oldRunUp.length;
  const stopLane = laneOn(oldStop[stopCount - 1], oldStop[stopCount - 2], box, [road, oldRunUp],
    lengthM - stopCount * LANE_STEP_M);
  const runLane = laneOn(oldRunUp[0], oldRunUp[1], box, [road, oldStop, stopLane],
    lengthM - runCount * LANE_STEP_M).reverse();
  return { stop: [...oldStop, ...stopLane], runUp: [...runLane, ...oldRunUp],
    lanes: [stopLane, runLane] };
}

/**
 * A box round some points, m out.
 * @param points the points
 * @param marginM m round them
 * @returns the box
 */
export function boxRound(points: Point[], marginM: number): MapBox {
  const allX = points.map((point) => point[0]), allY = points.map((point) => point[1]);
  return { x0: Math.min(...allX) - marginM, x1: Math.max(...allX) + marginM,
    y0: Math.min(...allY) - marginM, y1: Math.max(...allY) + marginM };
}
