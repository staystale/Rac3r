// ai/parkRoute.ts - THE WAY TO A CAR PARK (?tcpark): one flood over the level's own ground, from
// the ring road outwards, read once per level. A cell is drivable where the ground is not the
// level's base ground (a road, a lane, a made tarmac area) and no solid stands within a car's
// reach of it. Every drivable cell keeps the next cell back toward the ring, so the way from the
// ring to any place on a road, and the way back, is a walk down that chain. The level supplies
// only its ground, its solids and its ring; nothing here names a place.
import { zoneAt } from '../world/zones.ts';
import { querySubtrack } from '../world/tyrewall.ts';
import type { Bay } from '../world/bays.ts';
import type { Level, Solid } from '../world/types.ts';

// m: the cell's side; the car's reach round a solid a cell must clear; the margin off the road's
// edge a cell must keep (the five cells' probe); how far the nearest drivable cell is looked for
const CELL_M = 2, SOLID_CLEAR_M = 1.5, EDGE_PROBE_M = 1.2, SEEK_M = 8;
// m: the box a lamp post is taken as; the margin kept round a bay's rectangle
const LAMP_M = 0.6, BAY_MARGIN_M = 0.6;
// m: the room a car keeps between its middle and a road's edge (half its width and a margin)
const EDGE_KEEP_M = 1.7;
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

const FIELDS = new WeakMap<Level, RouteField>(), CLOSED = new WeakMap<Level, RouteField>();
const NEIGHBOURS: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1],
  [-1, 1], [-1, -1]];

const OBSTACLES = new WeakMap<Level, Solid[]>();

/**
 * What a car must keep clear of: the level's solids, its lamp posts and a box for every bay a
 * real car stands in (a loose object, not a solid). Made once per level.
 * @param level the level
 * @returns the boxes
 */
export function obstaclesOf(level: Level): Solid[] {
  let list = OBSTACLES.get(level);
  if (!list) {
    list = [...(level.solids ?? [])];
    for (const bay of level.bays ?? []) {
      if (!bay.carId) continue;
      list.push({ x: bay.x, y: bay.y, w: bay.len, h: bay.wid, rot: bay.heading, kind: 'bay',
        r: Math.hypot(bay.len, bay.wid) / 2 });
    }
    for (const lamp of level.lamps ?? []) {
      list.push({ x: lamp.x, y: lamp.y, w: LAMP_M, h: LAMP_M, rot: 0, kind: 'lamp', r: LAMP_M });
    }
    OBSTACLES.set(level, list);
  }
  return list;
}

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
 * @param closeAisles whether the one-way lots are shut to through traffic (their aisles and bays
 * are not driven along: the way out of a one-way aisle is round the lot, not back up it)
 * @returns the field
 */
function makeField(level: Level, closeAisles: boolean): RouteField {
  const box = level.bounds!;
  const cols = Math.ceil((box.x1 - box.x0) / CELL_M), rows = Math.ceil((box.y1 - box.y0) / CELL_M);
  const cells = cols * rows;
  const field: RouteField = { x0: box.x0, y0: box.y0, cols, rows, cost: new Float32Array(cells)
    .fill(Infinity), toward: new Int32Array(cells).fill(-1), kind: new Uint8Array(cells) };
  const edge = new Uint8Array(cells);
  for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
    const x = box.x0 + (col + 0.5) * CELL_M, y = box.y0 + (row + 0.5) * CELL_M;
    const cellAt = row * cols + col;
    field.kind[cellAt] = kindAt(level, x, y, EDGE_PROBE_M);
    if (field.kind[cellAt] === 1) edge[cellAt] = kindAt(level, x, y, EDGE_NEAR_M) === 1 ? 0 : 1;
  }
  for (const solid of obstaclesOf(level)) blockSolid(field, solid);
  for (const bay of level.bays ?? []) blockBay(field, bay);
  if (closeAisles) closeOneWayLots(field, level.bays ?? []);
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
    const cellAt = row * field.cols + col;
    if (field.kind[cellAt] !== 1) continue;
    if (nearSolid(solid, field.x0 + (col + 0.5) * CELL_M, field.y0 + (row + 0.5) * CELL_M)) {
      field.kind[cellAt] = 0;
    }
  }
}

/**
 * Takes the cells of a bay (and a margin round it) out of the drivable ones: a road runs along the
 * aisles, never over the bays; a car meets only its own bay, by the plan into it.
 * @param field the field
 * @param bay the bay
 */
function blockBay(field: RouteField, bay: Bay) {
  const reach = Math.hypot(bay.len, bay.wid) / 2 + BAY_MARGIN_M;
  const col0 = Math.max(0, Math.floor((bay.x - reach - field.x0) / CELL_M));
  const col1 = Math.min(field.cols - 1, Math.floor((bay.x + reach - field.x0) / CELL_M));
  const row0 = Math.max(0, Math.floor((bay.y - reach - field.y0) / CELL_M));
  const row1 = Math.min(field.rows - 1, Math.floor((bay.y + reach - field.y0) / CELL_M));
  const cos = Math.cos(bay.heading), sin = Math.sin(bay.heading);
  for (let row = row0; row <= row1; row++) for (let col = col0; col <= col1; col++) {
    const cellAt = row * field.cols + col;
    if (field.kind[cellAt] !== 1) continue;
    const dx = field.x0 + (col + 0.5) * CELL_M - bay.x;
    const dy = field.y0 + (row + 0.5) * CELL_M - bay.y;
    if (Math.abs(dx * cos + dy * sin) < bay.len / 2 + BAY_MARGIN_M
      && Math.abs(-dx * sin + dy * cos) < bay.wid / 2 + BAY_MARGIN_M) field.kind[cellAt] = 0;
  }
}

/**
 * Shuts the cells inside every one-way lot (the box round its bays): the aisles are driven the
 * way the level says, not along in the other direction.
 * @param field the field
 * @param bays the level's bays
 */
function closeOneWayLots(field: RouteField, bays: Bay[]) {
  const boxes = new Map<string, number[]>();
  for (const bay of bays) {
    if (bay.flowRad === undefined) continue;
    const reach = Math.max(bay.len, bay.wid) / 2;
    const box = boxes.get(bay.lot) ?? [Infinity, Infinity, -Infinity, -Infinity];
    box[0] = Math.min(box[0], bay.x - reach);
    box[1] = Math.min(box[1], bay.y - reach);
    box[2] = Math.max(box[2], bay.x + reach);
    box[3] = Math.max(box[3], bay.y + reach);
    boxes.set(bay.lot, box);
  }
  for (const [left, top, right, bottom] of boxes.values()) {
    for (let row = 0; row < field.rows; row++) for (let col = 0; col < field.cols; col++) {
      const x = field.x0 + (col + 0.5) * CELL_M, y = field.y0 + (row + 0.5) * CELL_M;
      if (x > left && x < right && y > top && y < bottom) field.kind[row * field.cols + col] = 0;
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
  const push = (priority: number, cell: number) => {
    let i = heapCost.length;
    heapCost.push(priority); heapCell.push(cell);
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (heapCost[parent] <= heapCost[i]) break;
      [heapCost[parent], heapCost[i]] = [heapCost[i], heapCost[parent]];
      [heapCell[parent], heapCell[i]] = [heapCell[i], heapCell[parent]];
      i = parent;
    }
  };
  const pop = () => {
    const first = heapCost[0], cell = heapCell[0];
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
    return [first, cell];
  };
  for (let cellAt = 0; cellAt < cost.length; cellAt++) {
    if (kind[cellAt] !== 2) continue;
    cost[cellAt] = 0;
    push(0, cellAt);
  }
  while (heapCost.length) {
    const [here, cell] = pop();
    if (here > cost[cell]) continue;
    const col = cell % cols, row = (cell - col) / cols;
    for (const [dx, dy] of NEIGHBOURS) {
      const nextCol = col + dx, nextRow = row + dy;
      if (nextCol < 0 || nextRow < 0 || nextCol >= cols || nextRow >= rows) continue;
      const next = nextRow * cols + nextCol;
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
export function routeFieldOf(level: Level, closeAisles = false): RouteField {
  const kept = closeAisles ? CLOSED : FIELDS;
  let field = kept.get(level);
  if (!field) { field = makeField(level, closeAisles); kept.set(level, field); }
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
      const cellAt = row * field.cols + col;
      if (field.kind[cellAt] !== 1 || !(field.cost[cellAt] < Infinity)) continue;
      const dist = Math.hypot(field.x0 + (col + 0.5) * CELL_M - x,
        field.y0 + (row + 0.5) * CELL_M - y);
      if (dist < bestDist) { bestDist = dist; best = cellAt; }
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
  const cellAt = cellNear(field, x, y);
  return cellAt < 0 ? Infinity : field.cost[cellAt];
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
    const midX = field.x0 + (col + 0.5) * CELL_M, midY = field.y0 + (row + 0.5) * CELL_M;
    sinceStep += Math.hypot(midX - lastX, midY - lastY);
    lastX = midX; lastY = midY;
    const next = field.toward[cell];
    if (sinceStep >= STEP_M || next < 0) {
      out.push(midX, midY);
      added++;
      sinceStep = 0;
    }
    cell = next;
  }
  return added;
}

/**
 * Whether a point is on a road with no obstacle within a car's half width of it.
 * @param level the level
 * @param x world x
 * @param y world y
 * @returns true when free
 */
export function isFreeRoad(level: Level, x: number, y: number): boolean {
  return onRoad(level, x, y) && !obstaclesOf(level).some((solid) => nearSolid(solid, x, y));
}

// m: how far either side of a point the road's edges are looked for, and the step of the look
const SCAN_M = 5, SCAN_STEP_M = 0.25;

/**
 * The road's edges across a point, m left of the point along its left normal: the contiguous
 * stretch of road that holds the point.
 * @param level the level
 * @param x world x
 * @param y world y
 * @param normal the left normal (x, y)
 * @param normal.x x
 * @param normal.y y
 * @returns the lowest and highest m across (both 0 when the point is off the road)
 */
function roadAcross(level: Level, x: number, y: number, normal: { x: number; y: number }) {
  let low = 0, high = 0;
  for (let step = SCAN_STEP_M; step <= SCAN_M; step += SCAN_STEP_M) {
    if (!onRoad(level, x + normal.x * step, y + normal.y * step)) break;
    high = step;
  }
  for (let step = SCAN_STEP_M; step <= SCAN_M; step += SCAN_STEP_M) {
    if (!onRoad(level, x - normal.x * step, y - normal.y * step)) break;
    low = -step;
  }
  return { low, high };
}

/**
 * A way along roads, moved onto the middle of the road and to the left of it by up to offsetM
 * (keeping left; never closer than a car's half width and a margin to the edge, nor into an
 * obstacle). The two ends stay where they were.
 * @param level the level
 * @param pts x, y pairs in the order they are driven
 * @param offsetM m left of the road's middle
 * @returns the moved pairs
 */
export function keepLeftOnRoad(level: Level, pts: number[], offsetM: number): number[] {
  const out = pts.slice(), count = pts.length / 2;
  const middle: number[] = pts.slice();
  for (let i = 1; i < count - 1; i++) {
    const dx = pts[2 * i + 2] - pts[2 * i - 2], dy = pts[2 * i + 3] - pts[2 * i - 1];
    const size = Math.hypot(dx, dy) || 1, normal = { x: dy / size, y: -dx / size };
    const edges = roadAcross(level, pts[2 * i], pts[2 * i + 1], normal);
    if (edges.high - edges.low < 2) continue;
    const half = (edges.high - edges.low) / 2, centre = (edges.high + edges.low) / 2;
    const shift = centre + Math.max(0, Math.min(offsetM, half - EDGE_KEEP_M));
    const movedX = pts[2 * i] + normal.x * shift, movedY = pts[2 * i + 1] + normal.y * shift;
    if (!isFreeRoad(level, movedX, movedY)) continue;
    middle[2 * i] = movedX;
    middle[2 * i + 1] = movedY;
  }
  // (a light smoothing along the way: the cells' steps are not a bend)
  for (let i = 1; i < count - 1; i++) {
    out[2 * i] = 0.25 * middle[2 * i - 2] + 0.5 * middle[2 * i] + 0.25 * middle[2 * i + 2];
    out[2 * i + 1] = 0.25 * middle[2 * i - 1] + 0.5 * middle[2 * i + 1]
      + 0.25 * middle[2 * i + 3];
  }
  return out;
}
