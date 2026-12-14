// ai/parkRoute.ts - THE WAY TO A CAR PARK (?tcpark): one flood over the level's own ground, from
// the ring road outwards, read once per level. A cell is drivable where the ground is not the
// level's base ground (a road, a lane, a made tarmac area) and no solid stands within a car's
// reach of it. Every drivable cell keeps the next cell back toward the ring, so the way from the
// ring to any place on a road, and the way back, is a walk down that chain. The level supplies
// only its ground, its solids and its ring; nothing here names a place.
import { zoneAt } from '../world/zones.ts';
import { querySubtrack } from '../world/tyrewall.ts';
import type { Level, Solid } from '../world/types.ts';

// m: the cell's side; the car's reach round a solid a cell must clear; the margin off the road's
// edge a cell must keep (the five cells' probe); how far the nearest drivable cell is looked for
const CELL_M = 2, SOLID_CLEAR_M = 1.5, EDGE_PROBE_M = 1.2, SEEK_M = 8;
// the extra cost of a cell that is near the road's edge (a longer way keeps to the middle)
const EDGE_COST = 2.5, EDGE_NEAR_M = 2.6;
// m between the points the way is handed on as
const STEP_M = 6;

/** The flood: for every cell, its cost from the ring and the cell next toward the ring. */
export interface RouteField {
  x0: number; y0: number; cols: number; rows: number;
  cost: Float32Array;
  toward: Int32Array;
  // 1 where a car can drive; 2 on the ring itself
  kind: Uint8Array;
}

const FIELDS = new WeakMap<Level, RouteField>();
const NEIGHBOURS: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1],
  [-1, 1], [-1, -1]];

/**
 * Whether a solid (an oriented box) lies within reach of a point.
 * @param solid the solid
 * @param x world x
 * @param y world y
 * @returns true when near
 */
function nearSolid(solid: Solid, x: number, y: number): boolean {
  const reach = (solid.r ?? 0) + SOLID_CLEAR_M;
  if (Math.abs(x - solid.x) > reach || Math.abs(y - solid.y) > reach) return false;
  const cos = Math.cos(solid.rot), sin = Math.sin(solid.rot);
  const along = (x - solid.x) * cos + (y - solid.y) * sin;
  const across = -(x - solid.x) * sin + (y - solid.y) * cos;
  return Math.abs(along) < solid.w / 2 + SOLID_CLEAR_M
    && Math.abs(across) < solid.h / 2 + SOLID_CLEAR_M;
}

/**
 * Whether the ground at a point is a road (not the level's base ground).
 * @param level the level
 * @param x world x
 * @param y world y
 * @returns true on a road
 */
const onRoad = (level: Level, x: number, y: number) => zoneAt(x, y) !== level.base;

/**
 * The kind of a cell: 0 not drivable, 1 drivable, 2 on the ring.
 * @param level the level
 * @param x world x of the cell's middle
 * @param y world y of the cell's middle
 * @param near whether to also demand room round the cell (the margin off the edge)
 * @returns the kind
 */
function kindAt(level: Level, x: number, y: number, near: number): number {
  const sub = level.subtrack;
  if (sub && querySubtrack(sub, x, y).dist <= sub.width / 2) return 2;
  if (!onRoad(level, x, y)) return 0;
  for (const [dx, dy] of NEIGHBOURS) {
    if (!onRoad(level, x + dx * near, y + dy * near)) return 0;
  }
  return 1;
}

/**
 * Makes the flood (a Dijkstra over the cells, the ring's cells its sources).
 * @param level the level
 * @returns the field
 */
function makeField(level: Level): RouteField {
  const b = level.bounds!;
  const cols = Math.ceil((b.x1 - b.x0) / CELL_M), rows = Math.ceil((b.y1 - b.y0) / CELL_M);
  const cells = cols * rows;
  const field: RouteField = { x0: b.x0, y0: b.y0, cols, rows, cost: new Float32Array(cells)
    .fill(Infinity), toward: new Int32Array(cells).fill(-1), kind: new Uint8Array(cells) };
  const edge = new Uint8Array(cells);
  for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
    const x = b.x0 + (col + 0.5) * CELL_M, y = b.y0 + (row + 0.5) * CELL_M, at = row * cols + col;
    field.kind[at] = kindAt(level, x, y, EDGE_PROBE_M);
    if (field.kind[at] === 1) edge[at] = kindAt(level, x, y, EDGE_NEAR_M) === 1 ? 0 : 1;
  }
  for (const solid of level.solids ?? []) blockSolid(field, solid);
  flood(field, edge);
  return field;
}

/**
 * Takes the cells near a solid out of the drivable ones.
 * @param field the field
 * @param solid the solid
 */
function blockSolid(field: RouteField, solid: Solid) {
  const reach = (solid.r ?? 0) + SOLID_CLEAR_M;
  const col0 = Math.max(0, Math.floor((solid.x - reach - field.x0) / CELL_M));
  const col1 = Math.min(field.cols - 1, Math.floor((solid.x + reach - field.x0) / CELL_M));
  const row0 = Math.max(0, Math.floor((solid.y - reach - field.y0) / CELL_M));
  const row1 = Math.min(field.rows - 1, Math.floor((solid.y + reach - field.y0) / CELL_M));
  for (let row = row0; row <= row1; row++) for (let col = col0; col <= col1; col++) {
    const at = row * field.cols + col;
    if (field.kind[at] !== 1) continue;
    if (nearSolid(solid, field.x0 + (col + 0.5) * CELL_M, field.y0 + (row + 0.5) * CELL_M)) {
      field.kind[at] = 0;
    }
  }
}

/**
 * The Dijkstra: a binary heap of (cost, cell), the ring's cells at cost 0.
 * @param field the field (kinds set; costs and links filled)
 * @param edge 1 where a cell is near the road's edge
 */
function flood(field: RouteField, edge: Uint8Array) {
  const { cols, rows, cost, toward, kind } = field;
  const heapCost: number[] = [], heapCell: number[] = [];
  const push = (c: number, cell: number) => {
    let i = heapCost.length;
    heapCost.push(c); heapCell.push(cell);
    while (i > 0) {
      const up = (i - 1) >> 1;
      if (heapCost[up] <= heapCost[i]) break;
      [heapCost[up], heapCost[i]] = [heapCost[i], heapCost[up]];
      [heapCell[up], heapCell[i]] = [heapCell[i], heapCell[up]];
      i = up;
    }
  };
  const pop = () => {
    const c = heapCost[0], cell = heapCell[0];
    const lastC = heapCost.pop()!, lastCell = heapCell.pop()!;
    if (heapCost.length) {
      heapCost[0] = lastC; heapCell[0] = lastCell;
      let i = 0;
      for (;;) {
        let low = i;
        for (const child of [2 * i + 1, 2 * i + 2]) {
          if (child < heapCost.length && heapCost[child] < heapCost[low]) low = child;
        }
        if (low === i) break;
        [heapCost[low], heapCost[i]] = [heapCost[i], heapCost[low]];
        [heapCell[low], heapCell[i]] = [heapCell[i], heapCell[low]];
        i = low;
      }
    }
    return [c, cell];
  };
  for (let at = 0; at < cost.length; at++) if (kind[at] === 2) { cost[at] = 0; push(0, at); }
  while (heapCost.length) {
    const [here, cell] = pop();
    if (here > cost[cell]) continue;
    const col = cell % cols, row = (cell - col) / cols;
    for (const [dx, dy] of NEIGHBOURS) {
      const nc = col + dx, nr = row + dy;
      if (nc < 0 || nr < 0 || nc >= cols || nr >= rows) continue;
      const next = nr * cols + nc;
      if (kind[next] !== 1) continue;
      const step = (dx && dy ? Math.SQRT2 : 1) * CELL_M * (1 + (edge[next] ? EDGE_COST : 0));
      if (here + step < cost[next]) {
        cost[next] = here + step;
        toward[next] = cell;
        push(cost[next], next);
      }
    }
  }
}

/**
 * The route field of a level (made on first use, kept).
 * @param level the level (its bounds, ground, solids and ring)
 * @returns the field
 */
export function routeFieldOf(level: Level): RouteField {
  let field = FIELDS.get(level);
  if (!field) { field = makeField(level); FIELDS.set(level, field); }
  return field;
}

/**
 * The cell of a point that a car can drive from: its own, or the nearest drivable one within
 * SEEK_M that the ring reaches.
 * @param field the field
 * @param x world x
 * @param y world y
 * @returns the cell, -1 when none
 */
export function cellNear(field: RouteField, x: number, y: number): number {
  const col0 = Math.floor((x - field.x0) / CELL_M), row0 = Math.floor((y - field.y0) / CELL_M);
  const span = Math.ceil(SEEK_M / CELL_M);
  let best = -1, bestDist = Infinity;
  for (let row = row0 - span; row <= row0 + span; row++) {
    for (let col = col0 - span; col <= col0 + span; col++) {
      if (col < 0 || row < 0 || col >= field.cols || row >= field.rows) continue;
      const at = row * field.cols + col;
      if (field.kind[at] !== 1 || !(field.cost[at] < Infinity)) continue;
      const dist = Math.hypot(field.x0 + (col + 0.5) * CELL_M - x,
        field.y0 + (row + 0.5) * CELL_M - y);
      if (dist < bestDist) { bestDist = dist; best = at; }
    }
  }
  return best;
}

/**
 * The m of road from the ring to a point (Infinity when none).
 * @param field the field
 * @param x world x
 * @param y world y
 * @returns m
 */
export function costFromRing(field: RouteField, x: number, y: number): number {
  const at = cellNear(field, x, y);
  return at < 0 ? Infinity : field.cost[at];
}

/**
 * The way from a point back to the ring, as points about STEP_M apart (the first the cell the
 * point is in, the last on the ring's edge).
 * @param field the field
 * @param x world x
 * @param y world y
 * @param out the list the points (x, y pairs) are added to
 * @returns the number of points added
 */
export function wayToRing(field: RouteField, x: number, y: number, out: number[]): number {
  let cell = cellNear(field, x, y), added = 0, sinceStep = STEP_M;
  let lastX = x, lastY = y;
  while (cell >= 0) {
    const col = cell % field.cols, row = (cell - col) / field.cols;
    const px = field.x0 + (col + 0.5) * CELL_M, py = field.y0 + (row + 0.5) * CELL_M;
    sinceStep += Math.hypot(px - lastX, py - lastY);
    lastX = px; lastY = py;
    const next = field.toward[cell];
    if (sinceStep >= STEP_M || next < 0) {
      out.push(px, py);
      added++;
      sinceStep = 0;
    }
    cell = next;
  }
  return added;
}
