// world/dressgrid.ts - WHAT STANDS WHERE, for the sponsor dressing (world/trackdressing.ts): a
// hash grid of points with a radius (a solid prop's box sampled every metre or so, a loose
// object, a barrier, a road's centre line with half its width), and the test that a board's whole
// footprint stands clear of every one of them. Built once per level, never per frame.
import type { Cone, Level, Point, Prop, Solid } from './types.ts';

// m: the grid's cell, and how far apart a box or a line is sampled
const CELL_M = 8, SAMPLE_M = 1.2;
// the cell number of a point: x and y cells packed in one number (a level is far inside +-4000 m)
const CELL_SPAN = 1024, CELL_BIAS = 512;
// m: a loose object's radius when it has none of its own; a prop with no size, its canopy share
const LOOSE_M = 0.5, BALE_M = 0.8, CANOPY_K = 0.4, PROP_M = 1;
// m: the stands of a span prop (a gantry, a footbridge) are boxes this deep
const SPAN_DEEP_M = 2;

/** A grid of points with a radius: x, y, radius repeated in each cell's list. */
export type BlockGrid = Map<number, number[]>;

/**
 * The cell of a point.
 * @param x world x, m
 * @param y world y, m
 * @returns the cell number
 */
function cellOf(x: number, y: number): number {
  return (Math.floor(x / CELL_M) + CELL_BIAS) * CELL_SPAN + Math.floor(y / CELL_M) + CELL_BIAS;
}

/**
 * Puts a point with a radius in the grid.
 * @param grid the grid
 * @param x world x, m
 * @param y world y, m
 * @param radius m
 */
export function addBlock(grid: BlockGrid, x: number, y: number, radius: number): void {
  const key = cellOf(x, y);
  const list = grid.get(key);
  if (list) list.push(x, y, radius);
  else grid.set(key, [x, y, radius]);
}

/**
 * Samples a rotated rectangle every SAMPLE_M into the grid.
 * @param grid the grid
 * @param box centre x, y, width (along its heading), height, heading in radians
 * @param radius the radius of each sample, m
 */
export function addRect(grid: BlockGrid,
  box: { x: number; y: number; w: number; h: number; rot: number }, radius: number): void {
  const cosRot = Math.cos(box.rot), sinRot = Math.sin(box.rot);
  const alongSteps = Math.max(1, Math.ceil(box.w / SAMPLE_M));
  const acrossSteps = Math.max(1, Math.ceil(box.h / SAMPLE_M));
  for (let along = 0; along <= alongSteps; along++) {
    for (let across = 0; across <= acrossSteps; across++) {
      const localX = (along / alongSteps - 0.5) * box.w;
      const localY = (across / acrossSteps - 0.5) * box.h;
      addBlock(grid, box.x + cosRot * localX - sinRot * localY,
        box.y + sinRot * localX + cosRot * localY, radius);
    }
  }
}

/**
 * Samples a polyline every SAMPLE_M into the grid.
 * @param grid the grid
 * @param points the line
 * @param radius the radius of each sample, m
 */
export function addLine(grid: BlockGrid, points: Point[], radius: number): void {
  for (let index = 0; index + 1 < points.length; index++) {
    const [fromX, fromY] = points[index], [toX, toY] = points[index + 1];
    const steps = Math.max(1, Math.ceil(Math.hypot(toX - fromX, toY - fromY) / SAMPLE_M));
    for (let step = 0; step < steps; step++) {
      const blend = step / steps;
      addBlock(grid, fromX + (toX - fromX) * blend, fromY + (toY - fromY) * blend, radius);
    }
  }
  const last = points[points.length - 1];
  if (last) addBlock(grid, last[0], last[1], radius);
}

/**
 * Puts a prop in the grid: a prop with a length and breadth as its rectangle, a span prop (a
 * gantry) as a box across, any other as its canopy or a metre.
 * @param grid the grid
 * @param prop the prop
 */
function addProp(grid: BlockGrid, prop: Prop): void {
  const rot = prop.rot || 0;
  if (prop.w && prop.h) addRect(grid, { x: prop.x, y: prop.y, w: prop.w, h: prop.h, rot }, 0);
  else if (prop.kind === 'gantry' || prop.kind === 'footbridge') {
    addRect(grid, { x: prop.x, y: prop.y, w: SPAN_DEEP_M, h: prop.wid || 26, rot }, 0);
  } else addBlock(grid, prop.x, prop.y, prop.s ? prop.s * CANOPY_K : PROP_M);
}

/**
 * Puts the raced road and the level's lanes in a grid, each with half its width and a margin.
 * @param grid the grid
 * @param level the level
 * @param marginM m kept clear past the edges
 */
export function addRoads(grid: BlockGrid, level: Level, marginM: number): void {
  for (const lane of level.lanes || []) addLine(grid, lane.pts, lane.width / 2 + marginM);
  const sub = level.subtrack;
  if (!sub) return;
  addLine(grid, sub.pts.map((point) => [point.x, point.y] as Point), sub.width / 2 + marginM);
}

/**
 * The grid of everything a board must keep clear of: the level's solids, props and loose
 * objects, its barriers, its lanes and the raced road with a margin.
 * @param level the level
 * @param roadMarginM m kept clear past the raced road's and the lanes' edges
 * @returns the grid
 */
export function buildBlockGrid(level: Level, roadMarginM: number): BlockGrid {
  const grid: BlockGrid = new Map();
  for (const solid of (level.solids || []) as Solid[]) addRect(grid, solid, 0);
  for (const box of level.dressKeepOut || []) addRect(grid, { ...box, rot: 0 }, 0);
  for (const prop of level.props || []) addProp(grid, prop);
  for (const cone of (level.cones || []) as Cone[]) {
    addBlock(grid, cone.x, cone.y, cone.kind === 'bale' ? BALE_M : LOOSE_M);
  }
  for (const barrier of level.barriers || []) addLine(grid, barrier.pts, 0);
  addRoads(grid, level, roadMarginM);
  return grid;
}

/**
 * Whether any point of the grid lies within a distance of a point.
 * @param grid the grid
 * @param x world x, m
 * @param y world y, m
 * @param reachM m
 * @returns true when one does (a point's own radius counts)
 */
export function isBlockedNear(grid: BlockGrid, x: number, y: number, reachM: number): boolean {
  const left = Math.floor((x - reachM) / CELL_M), right = Math.floor((x + reachM) / CELL_M);
  const above = Math.floor((y - reachM) / CELL_M), below = Math.floor((y + reachM) / CELL_M);
  for (let cellX = left - 1; cellX <= right + 1; cellX++) {
    for (let cellY = above - 1; cellY <= below + 1; cellY++) {
      const list = grid.get((cellX + CELL_BIAS) * CELL_SPAN + cellY + CELL_BIAS);
      if (!list) continue;
      for (let slot = 0; slot < list.length; slot += 3) {
        if (Math.hypot(list[slot] - x, list[slot + 1] - y) < reachM + list[slot + 2]) return true;
      }
    }
  }
  return false;
}

/** A board's footprint: centre, heading (its long side runs along it), half sizes, m. */
export interface Footprint {
  x: number; y: number; rot: number; halfLong: number; halfShort: number;
}

/**
 * Whether a whole footprint, with a margin, stands clear of everything in the grid: every metre
 * of its two long edges and its middle is tested, not only its centre.
 * @param grid the grid
 * @param foot the footprint
 * @param marginM m kept clear all round
 * @returns true when clear
 */
export function isFootprintClear(grid: BlockGrid, foot: Footprint, marginM: number): boolean {
  const cosRot = Math.cos(foot.rot), sinRot = Math.sin(foot.rot);
  const steps = Math.max(1, Math.ceil(foot.halfLong * 2 / SAMPLE_M));
  for (let step = 0; step <= steps; step++) {
    const along = (step / steps * 2 - 1) * foot.halfLong;
    for (const across of [-foot.halfShort, 0, foot.halfShort]) {
      const pointX = foot.x + cosRot * along - sinRot * across;
      const pointY = foot.y + sinRot * along + cosRot * across;
      if (isBlockedNear(grid, pointX, pointY, marginM)) return false;
    }
  }
  return true;
}
