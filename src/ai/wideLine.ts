// ai/wideLine.ts - THE WIDE LINE (?wideline): the racing line's corners solved again so the line
// goes out-in-out across the usable width (ai/wideSolve.ts).
//
// WHY the old line did not (line.ts smoothLine: a fixed 6 x 300 steps of 0.05 on the squared
// second difference): the energy's slow modes - a whole corner's out-in-out shape - move ~1 % of
// the way to the solution in those steps. A converged minimum of the squared curvature was SLOWER
// on the speed plan than the old line (it spreads curvature along the corner). So each corner gets
// a window of the base line, solved inside the same limits with its ends held on the base line.
import type { LineCtx } from "./lineLimits.ts";
import { centreStep } from "./centreStep.ts";
import { solveWindow } from "./wideSolve.ts";
import type { Window } from "./wideSolve.ts";

/**
 * Whether a centreline distance is in a stage's run-out: past the finish line, before the return
 * leg. The line there only has to stop the car, so the wide solve leaves the base line (a real
 * driver is flat through the finish, and a plan braking for a tighter bend there lifted the AI
 * before the line: MEASURED, Shelsley, 2.5-3.6 m/s slower over the line).
 * @param ctx the line context
 * @param dist the centreline distance, m
 * @returns true in the run-out
 */
function pastFinish(ctx: LineCtx, dist: number): boolean {
  const finish = ctx.level.stage?.finish, ghost = ctx.sub.ghost;
  return finish !== undefined && !!ghost && dist > finish && dist <= ghost.d0;
}

/** The grip across the road (line.ts gripMap): 1 m lateral columns from -reach. */
export interface GripMap {
  lat: number[];
  grip: number[][];
  best: number[];
}
// m of runway either side of a corner the window gets, the radius (m) under which the base line is
// in a corner (line.ts CORNER_R), and the gap (m) between corners that are merged into one window
const RUNWAY_M = 45, CORNER_R_M = 70, MERGE_GAP_M = 30;
// the points a window must have free, at least, to be solved
const MIN_FREE_POINTS = 4;
// the cost a metre-squared off the preferred offset has, where the ground there is worse than the
// best across the road (s)
const GRIP_PULL = 0.05;
// m: the line's radius is read over this arc either side (line.ts finishPath)
const RADIUS_ARC_M = 4;

/** A run of points of the lap, first to last (not wrapped). */
interface Span {
  start: number;
  end: number;
}

/**
 * The turning radius of the line the offsets make, the circle through the points `span` either
 * side.
 * @param ctx the line context
 * @param offsets the offsets, m
 * @param span points either side
 * @returns m per point
 */
function radiiOf(ctx: LineCtx, offsets: Float64Array, span: number): Float64Array {
  const { centre, count } = ctx, out = new Float64Array(count);
  const pointAt = (index: number) => {
    const wrapped = (index + 2 * count) % count, point = centre[wrapped];
    return { x: point.x + point.nx * offsets[wrapped], y: point.y + point.ny * offsets[wrapped] };
  };
  for (let i = 0; i < count; i++) {
    const before = pointAt(i - span), here = pointAt(i), after = pointAt(i + span);
    const cross = Math.abs((here.x - before.x) * (after.y - here.y)
      - (here.y - before.y) * (after.x - here.x));
    out[i] = cross < 1e-9 ? 1e9 : Math.hypot(here.x - before.x, here.y - before.y)
      * Math.hypot(after.x - here.x, after.y - here.y)
      * Math.hypot(after.x - before.x, after.y - before.y) / (2 * cross);
  }
  return out;
}

/**
 * The windows round the base line's corners: runs under CORNER_R_M merged across short gaps,
 * widened by the runway, and joined where they overlap.
 * @param ctx the line context
 * @param base the base line's offsets, m
 * @param stepM m between the points
 * @returns the windows
 */
function cornerWindows(ctx: LineCtx, base: Float64Array, stepM: number): Span[] {
  const { count } = ctx, radii = radiiOf(ctx, base, Math.max(2, Math.round(RADIUS_ARC_M / stepM)));
  const runway = Math.round(RUNWAY_M / stepM), merge = Math.round(MERGE_GAP_M / stepM);
  const first = radii.findIndex((radius) => radius >= CORNER_R_M);
  const runs: Span[] = [];
  if (first < 0) return runs;
  let open: Span | null = null;
  for (let scan = 0; scan < count; scan++) {
    const index = first + scan;
    if (radii[index % count] >= CORNER_R_M) continue;
    if (open && index - open.end <= merge) open.end = index;
    else runs.push(open = { start: index, end: index });
  }
  const joined: Span[] = [];
  for (const run of runs) {
    run.start -= runway;
    run.end += runway;
    // (windows that overlap are one: each would otherwise overwrite the other)
    const previous = joined[joined.length - 1];
    if (previous && run.start <= previous.end + 1) previous.end = Math.max(previous.end, run.end);
    else joined.push(run);
  }
  return joined;
}

/**
 * Where the ground across the road is much worse than the best, the offset to pull toward: the
 * nearest column with at least 0.9 of the best (NaN where the base line is on good ground).
 * @param map the grip across the road
 * @param point the point
 * @param offset the base line's offset there, m
 * @param reach the lateral range of the columns, m
 * @returns the offset to pull toward, or NaN
 */
function betterGround(map: GripMap, point: number, offset: number, reach: number): number {
  const { lat, grip, best } = map;
  const column = Math.max(0, Math.min(lat.length - 1, Math.round(offset + reach)));
  if (grip[point][column] >= 0.9 * best[point]) return NaN;
  let bestColumn = -1, bestGap = Infinity;
  for (let each = 0; each < lat.length; each++) {
    if (grip[point][each] >= 0.9 * best[point] && Math.abs(each - column) < bestGap) {
      bestGap = Math.abs(each - column);
      bestColumn = each;
    }
  }
  return bestColumn >= 0 ? lat[bestColumn] : NaN;
}

/** What a window is made from: the line's context, grip, limits and base offsets. */
interface WindowSource {
  ctx: LineCtx;
  map: GripMap;
  low: Float64Array;
  high: Float64Array;
  base: Float64Array;
}

/**
 * The window's data for a span of the lap.
 * @param source the line's data
 * @param span the window's first and last points
 * @returns the window, its start offsets and the lap index of a window point
 */
function windowOf(source: WindowSource, span: Span) {
  const { ctx, map, low, high, base } = source, { centre, count } = ctx;
  const size = span.end - span.start + 1, spacing = centreStep(ctx.sub, count);
  const lapIndex = (index: number) => (span.start + index + 2 * count) % count;
  const readSpan = Math.max(2, Math.round(RADIUS_ARC_M / Math.max(0.5, spacing)));
  const win: Window = {
    size, normalX: new Float64Array(size), normalY: new Float64Array(size),
    centreX: new Float64Array(size), centreY: new Float64Array(size),
    low: new Float64Array(size), high: new Float64Array(size), span: readSpan,
    pull: new Float64Array(size), target: new Float64Array(size),
    speeds: new Float64Array(size), lengths: new Float64Array(size),
    cornerSpeeds: new Float64Array(size), scale: 1, arc: Math.max(spacing, 2 * readSpan * spacing),
  };
  // (the points near each end are held: the plan's radius there reads points past the window)
  const held = 2 * readSpan + 2, offsets = new Float64Array(size);
  for (let i = 0; i < size; i++) {
    const lap = lapIndex(i), point = centre[lap],
      isHeld = i < held || i >= size - held || pastFinish(ctx, point.dist);
    win.normalX[i] = point.nx;
    win.normalY[i] = point.ny;
    win.centreX[i] = point.x;
    win.centreY[i] = point.y;
    offsets[i] = base[lap];
    win.low[i] = isHeld ? base[lap] : Math.min(low[lap], base[lap]);
    win.high[i] = isHeld ? base[lap] : Math.max(high[lap], base[lap]);
    const better = betterGround(map, lap, base[lap], ctx.reach);
    if (Number.isFinite(better)) {
      win.pull[i] = GRIP_PULL;
      win.target[i] = better;
    }
  }
  return { win, offsets, lapIndex, free: size - 2 * held };
}

/**
 * The wide line: the base line, with each corner's window solved again inside the limits, the
 * window's ends held on the base line.
 * @param ctx the line context
 * @param map the grip across the road
 * @param low the lower limits per point, m
 * @param high the upper limits per point, m
 * @param base the base line's offsets, m
 * @yields after each pass of a corner's solving
 * @returns the offsets
 */
export function* openCorners(ctx: LineCtx, map: GripMap, low: Float64Array, high: Float64Array,
  base: Float64Array): Generator<undefined, Float64Array> {
  const out = base.slice(), source: WindowSource = { ctx, map, low, high, base };
  for (const span of cornerWindows(ctx, base, centreStep(ctx.sub, ctx.count))) {
    if (span.end - span.start + 1 >= ctx.count - 8) continue;
    const { win, offsets, lapIndex, free } = windowOf(source, span);
    if (free < MIN_FREE_POINTS) continue;
    yield* solveWindow(win, offsets);
    for (let i = 0; i < win.size; i++) out[lapIndex(i)] = offsets[i];
  }
  return out;
}
