// world/reachfield.ts - THE WALLS' REACH FIELD (perf, the owner's "the AI doesn't need
// to worry about barriers as such" - applied to every car, being exact): a grid over the level,
// 2 m cells, each holding a distance no wall can be closer than from anywhere in the cell - the
// barriers (their segments less their half thickness), the solids (trees' trunks, posts, boxes),
// the lamp posts and the obstacles (stands, pit walls) as circles round their boxes. A car whose
// whole reach (its corners or open wheels, plus this step's travel and a margin) is short of that
// distance cannot touch any of them, so world/crossings.ts clampWorld skips their clamps; every
// clamp it skips would have returned the car untouched. MEASURED (tools/scratch/_wallreach.mjs):
// a racing field is more than 4 m from any barrier 92 % of the time at Moanaco, 98 % at Thruston.
// Built once a level (lazily, on the first car); a barrier that dents or tears (its segments built
// again) is stamped in again, each cell keeping the nearer distance. Not on the endless road (its
// walls stream in and out) and not while any barrier has no segments yet.
import { LEVEL } from "./state.ts";
import { BARRIER_HALF, prepBarriersOf } from "./barriers.ts";
import { solidBox } from "./treetrunks.ts";
import { activeLamps } from "./lamps.ts";
import { onBarrierRefiled } from "./barriergrid.ts";
import type { Barrier, Level, Solid } from "./types.ts";

// m: the cell; the farthest distance kept (a cell farther from every wall holds this); the
// distance's step in the store (decimetres in a byte: 25.5 m at most)
const CELL_M = 2, CAP_M = 25, STORE_STEP_M = 0.1;
// m: the cell's half diagonal (the most a point in it can be nearer a wall than its middle)
const CELL_SLACK_M = CELL_M * Math.SQRT1_2;
// m: margin on a car's reach (a lamp post's lean, rounding)
const MARGIN_M = 0.5;
// the walls stamped between two places the building can stop at
const STEP_WALLS = 16;

interface Field { level: Level; x0: number; y0: number; cols: number; rows: number;
  store: Uint8Array | null; barriers: number; solids: number }
let field: Field | null = null;

/** The box the level's walls span, m (null: none). */
function spanOf(level: Level): [number, number, number, number] | null {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  const take = (x: number, y: number, radius: number) => {
    minX = Math.min(minX, x - radius); maxX = Math.max(maxX, x + radius);
    minY = Math.min(minY, y - radius); maxY = Math.max(maxY, y + radius);
  };
  for (const barrier of level.barriers || []) {
    for (const seg of barrier._segs || []) {
      take(seg.minX, seg.minY, 0);
      take(seg.maxX, seg.maxY, 0);
    }
  }
  for (const solid of level.solids || []) take(solid.x, solid.y, Math.hypot(solid.w, solid.h));
  for (const box of level.obstacles || []) take(box.x, box.y, Math.hypot(box.w, box.h));
  for (const lamp of activeLamps()) take(lamp.x, lamp.y, 1);
  if (minX > maxX) return null;
  return [minX - CAP_M, minY - CAP_M, maxX + CAP_M, maxY + CAP_M];
}

/**
 * Lowers the cells within CAP_M of a shape to their distance from it.
 * @param grid the field
 * @param box the shape's box to visit round, m
 * @param distanceAt the shape's distance from a point, m
 */
function stamp(grid: Field, box: [number, number, number, number],
  distanceAt: (x: number, y: number) => number): void {
  const colFrom = Math.max(0, Math.floor((box[0] - CAP_M - grid.x0) / CELL_M));
  const colTo = Math.min(grid.cols - 1, Math.floor((box[2] + CAP_M - grid.x0) / CELL_M));
  const rowFrom = Math.max(0, Math.floor((box[1] - CAP_M - grid.y0) / CELL_M));
  const rowTo = Math.min(grid.rows - 1, Math.floor((box[3] + CAP_M - grid.y0) / CELL_M));
  const store = grid.store;
  if (!store) return;
  for (let row = rowFrom; row <= rowTo; row++) {
    for (let col = colFrom; col <= colTo; col++) {
      const cell = row * grid.cols + col;
      const dist = distanceAt(grid.x0 + (col + 0.5) * CELL_M, grid.y0 + (row + 0.5) * CELL_M)
        - CELL_SLACK_M;
      const stored = Math.max(0, Math.floor(dist / STORE_STEP_M));
      if (stored < store[cell]) store[cell] = stored;
    }
  }
}

/** A segment of a barrier into the field (its centre line less the half thickness). */
function stampSegment(grid: Field, seg: NonNullable<Barrier['_segs']>[number],
  half: number): void {
  stamp(grid, [seg.minX, seg.minY, seg.maxX, seg.maxY], (x, y) => {
    const share = seg.l2 > 0 ? Math.max(0, Math.min(1,
      ((x - seg.ax) * seg.dx + (y - seg.ay) * seg.dy) / seg.l2)) : 0;
    return Math.hypot(x - seg.ax - share * seg.dx, y - seg.ay - share * seg.dy) - half;
  });
}

/** A barrier's segments into the field. */
function stampBarrier(grid: Field, barrier: Barrier): void {
  for (const seg of barrier._segs || []) stampSegment(grid, seg, BARRIER_HALF[barrier.kind] ?? 0);
}

/** A box as the circle round it, into the field. */
function stampCircle(grid: Field, x: number, y: number, radius: number): void {
  stamp(grid, [x - radius, y - radius, x + radius, y + radius],
    (atX, atY) => Math.hypot(atX - x, atY - y) - radius);
}

/** A solid (a tree as its trunk), into the field. */
function stampSolid(grid: Field, solid: Solid): void {
  const box = solidBox(solid);
  stampCircle(grid, box.x, box.y, Math.hypot(box.w, box.h) / 2);
}

/**
 * Stamps every wall of the level into a new field, a wall a step.
 * @param level the level
 * @param span the box the walls span, m
 * @yields nothing: a place to stop at
 * @returns the field
 */
function* fieldSteps(level: Level,
  span: [number, number, number, number]): Generator<void, Field> {
  const barriers = level.barriers || [], solids = level.solids || [];
  const cols = Math.ceil((span[2] - span[0]) / CELL_M);
  const rows = Math.ceil((span[3] - span[1]) / CELL_M);
  const grid: Field = { level, x0: span[0], y0: span[1], cols, rows,
    store: new Uint8Array(cols * rows).fill(Math.round(CAP_M / STORE_STEP_M)),
    barriers: barriers.length, solids: solids.length };
  for (const barrier of barriers) {
    let count = 0;
    for (const seg of barrier._segs || []) {
      stampSegment(grid, seg, BARRIER_HALF[barrier.kind] ?? 0);
      if (++count % STEP_WALLS === 0) yield;
    }
    yield;
  }
  let stamped = 0;
  for (const solid of solids) {
    stampSolid(grid, solid);
    if (++stamped % STEP_WALLS === 0) yield;
  }
  for (const box of level.obstacles || []) {
    stampCircle(grid, box.x, box.y, Math.hypot(box.w, box.h) / 2);
  }
  for (const lamp of activeLamps()) {
    const post = lamp.solid;
    if (post) stampCircle(grid, post.x, post.y, Math.hypot(post.w, post.h) / 2);
    else stampCircle(grid, lamp.x, lamp.y, 0.5);
  }
  return grid;
}

/**
 * The field for the level now, built if it is not (and may be); its store null when the level has
 * no walls.
 * @param mayBuild false: a field not built (or out of date) is not built here - null
 * @returns the field, or null (the endless road; a barrier without its segments yet)
 */
function fieldNow(mayBuild: boolean): Field | null {
  const level = LEVEL;
  if (!level || level.endless) return null;
  const barriers = level.barriers || [], solids = level.solids || [];
  if (field && field.level === level && field.barriers === barriers.length
    && field.solids === solids.length && !level.solidsDirty) return field;
  if (!mayBuild) return null;
  // (a barrier's segments are built on its first clamp: until then, no field - asked again)
  if (barriers.some((barrier) => BARRIER_HALF[barrier.kind] && !barrier._segs)) return null;
  const span = spanOf(level);
  field = span ? drain(fieldSteps(level, span)) : { level, x0: 0, y0: 0, cols: 0, rows: 0,
    store: null, barriers: barriers.length, solids: solids.length };
  return field;
}

/**
 * Builds the field now (behind the loading screen): the barriers' segments as the first
 * clamp would make them, then the field. What the first step of the race would have built, early.
 */
export function warmReachField(): void {
  if (!LEVEL || LEVEL.endless) return;
  prepBarriersOf(LEVEL);
  fieldNow(true);
}

/**
 * Builds the field a slice at a time (the Story fly, while it comes to the level): the same field
 * as warmReachField's. A wall that changes meanwhile, or a car that asks first, has it built whole.
 * @returns works till a time (performance.now ms); true when the field is there
 */
export function reachFieldSteps(): (until: number) => boolean {
  const level = LEVEL;
  if (!level || level.endless) return () => true;
  let steps: Generator<void, Field> | null = null;
  return (until) => {
    if (LEVEL !== level || field?.level === level) return true;
    if (!steps) {
      prepBarriersOf(level);
      const span = spanOf(level);
      if (span) steps = fieldSteps(level, span);
      else fieldNow(true);
      return !span;
    }
    while (performance.now() < until) {
      const { done, value } = steps.next();
      if (!done) continue;
      // (a field with a wall missing is not kept: the first car builds it)
      if (value.barriers === (level.barriers || []).length
        && value.solids === (level.solids || []).length) field = value;
      return true;
    }
    return false;
  };
}

/** Runs the steps to their end. */
function drain(steps: Generator<void, Field>): Field {
  let step = steps.next();
  while (!step.done) step = steps.next();
  return step.value;
}

/**
 * A barrier's segments were built again (a dent, a tear): its new segments stamped in too (each
 * cell keeps the nearer of the old and the new), so the field stays a distance no wall is nearer
 * than wherever the rail has moved.
 * @param barrier the barrier
 */
function reachBarrierChanged(barrier: Barrier): void {
  if (field && field.level === LEVEL) stampBarrier(field, barrier);
}
onBarrierRefiled(reachBarrierChanged);

/**
 * Whether no wall can be within a car's reach this step: its reach (corners or open wheels, m),
 * its travel this step and the margin, short of the field's distance where it is.
 * @param x the car's x, m
 * @param y the car's y, m
 * @param reach the car's reach from its middle, m
 * @param travel its speed x the step, m
 * @param mayBuild false: no field built here (a loose object's question, mid-crash: the build is
 *   ~60 ms on the laptop) - false when none is built yet
 * @returns true when the wall clamps would leave it untouched
 */
export function outOfWallReach(x: number, y: number, reach: number, travel: number,
  mayBuild = true): boolean {
  const grid = fieldNow(mayBuild);
  if (!grid || !grid.store) return false;
  const col = Math.floor((x - grid.x0) / CELL_M), row = Math.floor((y - grid.y0) / CELL_M);
  if (col < 0 || row < 0 || col >= grid.cols || row >= grid.rows) return false;
  return grid.store[row * grid.cols + col] * STORE_STEP_M > reach + travel + MARGIN_M;
}
