// ai/wideLine.ts - THE WIDE LINE (?wideline): each corner of the racing line solved again for the
// quickest time the speed plan gives it, inside the road's limits, so the line goes out-in-out
// across the usable width.
//
// WHY the old line did not (line.ts smoothLine: a fixed 6 x 300 steps of 0.05 on the squared
// second difference): the energy's slow modes - a whole corner's out-in-out shape - move ~1 % of
// the way to the solution in those steps. A converged minimum of the squared curvature was SLOWER
// on the speed plan than the old line (it spreads curvature along the corner), and so was
// the smallest PEAK curvature (it raises the curvature of the approach to buy the apex's): the
// plan's time is neither, so each window is descended on the plan's own time (a corner speed from
// the radius, a backward braking pass, the sum of length over speed) with a reference car's grip
// and braking - tools/scratch/fd-pdiff.mjs. Windows hold their ends on the base line.
import type { LineCtx } from "./lineLimits.ts";
import { centreStep } from "./centreStep.ts";

/** The grip across the road (line.ts gripMap): 1 m lateral columns from -reach. */
export interface GripMap {
  lat: number[];
  grip: number[][];
  best: number[];
}
// descent steps a window gets at most; the first step's size (m), halved until the time falls
const ITERATIONS = 40, FIRST_STEP_M = 0.4;
// the norms the curvature is solved to first (4 evens it, 64 is near its peak), and the steps each
const PNORMS = [8, 64], NORM_ITERATIONS = 90;
// the reference car the line is timed for: corner grip (m/s2: 0.88 of 1.0 g, ai K_CORNER), braking
// (m/s2: K_BRAKE 0.70 of 0.9 g, the field's median), the plan's R_TIGHT (m) and top speed (m/s)
const CORNER_ACCEL = 8.6, BRAKE_DECEL = 6.2, TIGHT_M = 2, TOP_SPEED = 70;
// m of runway either side of a corner the window gets, the radius (m) under which the base line is
// in a corner (line.ts CORNER_R), and the gap (m) between corners that are merged into one window
const RUNWAY_M = 45, CORNER_R_M = 70, MERGE_GAP_M = 30;
// the points at each end of a window held on the base line (no step where it joins), and the
// smallest window
const HELD_POINTS = 8;
// m: the smallest offset change that counts as moved
const MOVE_EPS = 1e-3;
// the cost a metre-squared off the preferred offset has, where the ground there is worse than the
// best across the road
const GRIP_PULL = 0.05;

/** One window's data, the centre's points as flat arrays. */
interface Window {
  size: number;
  nx: Float64Array;
  ny: Float64Array;
  cx: Float64Array;
  cy: Float64Array;
  low: Float64Array;
  high: Float64Array;
  span: number;
  pull: Float64Array;
  target: Float64Array;
  speeds: Float64Array;
  lengths: Float64Array;
  cornerV: Float64Array;
  // 1/m: the curvature scale of the norm solve (the base line's tightest here)
  scale: number;
  // m: the arc the plan reads the heading change over (2 x span x spacing)
  arc: number;
}

/**
 * The heading of the line from a window point to the next, rad.
 * @param win the window
 * @param off the offsets, m
 * @param k the point
 * @returns rad
 */
function headingAt(win: Window, off: Float64Array, k: number): number {
  const { cx, cy, nx, ny } = win;
  return Math.atan2(cy[k + 1] + ny[k + 1] * off[k + 1] - cy[k] - ny[k] * off[k],
    cx[k + 1] + nx[k + 1] * off[k + 1] - cx[k] - nx[k] * off[k]);
}

/**
 * The curvature of the line at a window point as the speed plan reads it (line.ts finishPath): the
 * heading change from `span` points before to `span` after, over that arc.
 * @param win the window
 * @param off the offsets, m
 * @param k the point
 * @returns the curvature, 1/m
 */
function curvatureAt(win: Window, off: Float64Array, k: number): number {
  const turn = headingAt(win, off, k + win.span) - headingAt(win, off, k - win.span);
  return Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))) / win.arc;
}

/**
 * A corner speed from the line's radius at a window point.
 * @param win the window
 * @param off the offsets, m
 * @param k the point
 * @returns m/s
 */
function cornerSpeedAt(win: Window, off: Float64Array, k: number): number {
  const radius = Math.min(1e5, 1 / Math.max(1e-5, curvatureAt(win, off, k)));
  return Math.min(TOP_SPEED, Math.sqrt(CORNER_ACCEL * radius * radius / (radius + TIGHT_M)));
}

/**
 * The segment from a window point to the next, m.
 * @param win the window
 * @param off the offsets, m
 * @param k the point
 * @returns m
 */
function lengthAt(win: Window, off: Float64Array, k: number): number {
  const { cx, cy, nx, ny } = win;
  return Math.hypot(cx[k + 1] + nx[k + 1] * off[k + 1] - cx[k] - nx[k] * off[k],
    cy[k + 1] + ny[k + 1] * off[k + 1] - cy[k] - ny[k] * off[k]);
}

/**
 * The time the speed plan gives the window's line: a corner speed from each point's radius, a
 * backward braking pass, then the sum of segment length over speed. Leaves the corner speeds,
 * lengths and planned speeds in the window.
 * @param win the window
 * @param off the offsets, m
 * @returns s
 */
function planWindow(win: Window, off: Float64Array): number {
  const { size, span, cornerV, lengths, speeds } = win, last = size - span - 2;
  for (let k = span; k <= last; k++) cornerV[k] = cornerSpeedAt(win, off, k);
  for (let k = 0; k < span; k++) cornerV[k] = cornerV[span];
  for (let k = last + 1; k < size; k++) cornerV[k] = cornerV[last];
  for (let k = 0; k < size - 1; k++) lengths[k] = lengthAt(win, off, k);
  speeds[size - 1] = cornerV[size - 1];
  for (let k = size - 2; k >= 0; k--)
    speeds[k] = Math.min(cornerV[k], Math.sqrt(speeds[k + 1] ** 2 + 2 * BRAKE_DECEL * lengths[k]));
  let seconds = 0;
  for (let k = 0; k < size - 1; k++) seconds += lengths[k] / speeds[k];
  return seconds;
}

/**
 * How the window's plan time changes when point k's offset is what `off` now has (the plan as
 * planWindow left it, with that offset moved): only the corner speeds of the points that read the
 * point, its two segments, and the braking pass back from them, until it meets the old plan.
 * @param win the window (planned for the offsets before the move)
 * @param off the offsets with point k moved, m
 * @param k the point moved (not within 2 x span + 2 of an end)
 * @returns s
 */
function timeChange(win: Window, off: Float64Array, k: number): number {
  const { span, cornerV, lengths, speeds } = win;
  const from = k - span - 1, to = k + span;
  let next = speeds[to + 1], change = 0;
  for (let i = to; i >= 0; i--) {
    const corner = i >= from ? cornerSpeedAt(win, off, i) : cornerV[i];
    const length = i === k || i === k - 1 ? lengthAt(win, off, i) : lengths[i];
    const speed = Math.min(corner, Math.sqrt(next * next + 2 * BRAKE_DECEL * length));
    change += length / speed - lengths[i] / speeds[i];
    if (i < from && length === lengths[i] && Math.abs(speed - speeds[i]) < 1e-9) break;
    next = speed;
  }
  return change;
}

/**
 * The pull toward better ground, at the offsets.
 * @param win the window
 * @param off the offsets, m
 * @returns the cost
 */
function pullCost(win: Window, off: Float64Array): number {
  let sum = 0;
  for (let k = 0; k < win.size; k++) sum += win.pull[k] * (off[k] - win.target[k]) ** 2;
  return sum;
}

/**
 * One projected-gradient pass: the gradient of the plan time by a small change of each free
 * offset, a step along it kept inside the limits, halved until the cost falls.
 * @param win the window
 * @param off the offsets (changed)
 * @param first the first step's size, m
 * @returns the step that fell (m), or 0 when none did
 */
function descend(win: Window, off: Float64Array, first: number): number {
  const { size, low, high, pull, target } = win, grad = new Float64Array(size);
  const delta = 1e-3, before = planWindow(win, off) + pullCost(win, off);
  for (let k = 0; k < size; k++) {
    if (high[k] - low[k] < MOVE_EPS) continue;
    const keep = off[k];
    off[k] = keep + delta;
    grad[k] = timeChange(win, off, k) / delta + 2 * pull[k] * (keep - target[k]);
    off[k] = keep;
  }
  let norm = 0;
  for (let k = 0; k < size; k++) norm = Math.max(norm, Math.abs(grad[k]));
  if (norm < 1e-12) return 0;
  const trial = new Float64Array(size);
  for (let step = first, tries = 0; tries < 8; step *= 0.5, tries++) {
    for (let k = 0; k < size; k++)
      trial[k] = Math.max(low[k], Math.min(high[k], off[k] - step * grad[k] / norm));
    if (planWindow(win, trial) + pullCost(win, trial) < before) {
      off.set(trial);
      return step;
    }
  }
  return 0;
}

/**
 * The window's curvature to the power p, scaled by the base line's tightest, summed over the
 * points from..to.
 * @param win the window
 * @param off the offsets, m
 * @param power the norm
 * @param from the first point
 * @param to the point after the last
 * @returns the sum
 */
function normOver(win: Window, off: Float64Array, power: number, from: number, to: number) {
  let sum = 0;
  const last = Math.min(win.size - win.span - 1, to);
  for (let k = Math.max(win.span, from); k < last; k++)
    sum += (curvatureAt(win, off, k) * win.scale) ** power;
  return sum;
}

/**
 * One projected-gradient pass on the p-norm of the curvature (the gradient by a small change of
 * each free offset, which moves the curvature of the points within the span only).
 * @param win the window
 * @param off the offsets (changed)
 * @param power the norm
 * @returns whether the cost fell
 */
function descendNorm(win: Window, off: Float64Array, power: number): boolean {
  const { size, low, high, span } = win, grad = new Float64Array(size), delta = 1e-4;
  const before = normOver(win, off, power, 0, size);
  for (let k = 0; k < size; k++) {
    if (high[k] - low[k] < MOVE_EPS) continue;
    const keep = off[k], near = normOver(win, off, power, k - span - 1, k + span + 2);
    off[k] = keep + delta;
    grad[k] = (normOver(win, off, power, k - span - 1, k + span + 2) - near) / delta;
    off[k] = keep;
  }
  let norm = 0;
  for (let k = 0; k < size; k++) norm = Math.max(norm, Math.abs(grad[k]));
  if (norm < 1e-12) return false;
  const trial = new Float64Array(size);
  for (let step = 0.5, tries = 0; tries < 10; step *= 0.5, tries++) {
    for (let k = 0; k < size; k++)
      trial[k] = Math.max(low[k], Math.min(high[k], off[k] - step * grad[k] / norm));
    if (normOver(win, trial, power, 0, size) < before) {
      off.set(trial);
      return true;
    }
  }
  return false;
}

/**
 * The tightest curvature in the window.
 * @param win the window
 * @param off the offsets, m
 * @returns 1/m
 */
function peakCurvature(win: Window, off: Float64Array): number {
  let peak = 0;
  for (let k = win.span; k < win.size - win.span - 1; k++)
    peak = Math.max(peak, curvatureAt(win, off, k));
  return peak;
}

/**
 * Descends one window on its plan time.
 * @param win the window
 * @param off the offsets, m (changed)
 */
function solveWindow(win: Window, off: Float64Array) {
  const base = off.slice(), baseTime = planWindow(win, off);
  win.scale = 1 / Math.max(1e-6, peakCurvature(win, off));
  for (const power of PNORMS)
    for (let iter = 0; iter < NORM_ITERATIONS && descendNorm(win, off, power); iter++);
  // (the peak solve is kept only where the speed plan times it quicker than the base line)
  if (planWindow(win, off) >= baseTime) off.set(base);
  let step = FIRST_STEP_M;
  for (let iter = 0; iter < ITERATIONS && step > MOVE_EPS; iter++) {
    const moved = descend(win, off, step);
    step = moved > 0 ? Math.min(FIRST_STEP_M, moved * 2) : step / 4;
  }
}

/**
 * The turning radius of the line the offsets make, the circle through the points `span` either
 * side.
 * @param ctx the line context
 * @param off the offsets, m
 * @param span points either side
 * @returns m per point
 */
function radiiOf(ctx: LineCtx, off: Float64Array, span: number): Float64Array {
  const { centre, count } = ctx, out = new Float64Array(count);
  const at = (i: number) => {
    const j = (i + 2 * count) % count, point = centre[j];
    return [point.x + point.nx * off[j], point.y + point.ny * off[j]];
  };
  for (let i = 0; i < count; i++) {
    const [ax, ay] = at(i - span), [bx, by] = at(i), [ex, ey] = at(i + span);
    const cross = Math.abs((bx - ax) * (ey - by) - (by - ay) * (ex - bx));
    out[i] = cross < 1e-9 ? 1e9 : Math.hypot(bx - ax, by - ay) * Math.hypot(ex - bx, ey - by)
      * Math.hypot(ex - ax, ey - ay) / (2 * cross);
  }
  return out;
}

/**
 * The windows (point indexes, not wrapped) round the base line's corners.
 * @param ctx the line context
 * @param base the base line's offsets, m
 * @param stepM m between the points
 * @returns the windows' first and last points
 */
function cornerWindows(ctx: LineCtx, base: Float64Array, stepM: number) {
  const { count } = ctx, radii = radiiOf(ctx, base, Math.max(2, Math.round(4 / stepM)));
  const runway = Math.round(RUNWAY_M / stepM), merge = Math.round(MERGE_GAP_M / stepM);
  const spans: { start: number; end: number }[] = [];
  const first = radii.findIndex((radius) => radius >= CORNER_R_M);
  if (first < 0) return spans;
  let open: { start: number; end: number } | null = null;
  for (let scan = 0; scan < count; scan++) {
    const i = first + scan;
    if (radii[i % count] >= CORNER_R_M) continue;
    if (open && i - open.end <= merge) open.end = i;
    else spans.push(open = { start: i, end: i });
  }
  const joined: { start: number; end: number }[] = [];
  for (const span of spans) {
    span.start -= runway;
    span.end += runway;
    // (windows that overlap are one: each would otherwise overwrite the other)
    const last = joined[joined.length - 1];
    if (last && span.start <= last.end + HELD_POINTS) last.end = Math.max(last.end, span.end);
    else joined.push(span);
  }
  return joined.filter((span) => span.end - span.start + 1 < count - 2 * HELD_POINTS - 4);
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
  const col = Math.max(0, Math.min(lat.length - 1, Math.round(offset + reach)));
  if (grip[point][col] >= 0.9 * best[point]) return NaN;
  let bestCol = -1, bestGap = Infinity;
  for (let each = 0; each < lat.length; each++) {
    if (grip[point][each] >= 0.9 * best[point] && Math.abs(each - col) < bestGap) {
      bestGap = Math.abs(each - col);
      bestCol = each;
    }
  }
  return bestCol >= 0 ? lat[bestCol] : NaN;
}

/**
 * The window's data for a span of the lap.
 * @param ctx the line context
 * @param map the grip across the road
 * @param limits the lower and upper limits per point, m
 * @param base the base line's offsets, m
 * @param span the window's first and last points
 * @returns the window, its start offsets and the lap index of a window point
 */
function windowOf(ctx: LineCtx, map: GripMap, limits: [Float64Array, Float64Array],
  base: Float64Array, span: { start: number; end: number }) {
  const { centre, count } = ctx, size = span.end - span.start + 1;
  const spacing = centreStep(ctx.sub, count);
  const at = (k: number) => (span.start + k + 2 * count) % count;
  const win: Window = {
    size, nx: new Float64Array(size), ny: new Float64Array(size), cx: new Float64Array(size),
    cy: new Float64Array(size), low: new Float64Array(size), high: new Float64Array(size),
    span: Math.max(2, Math.round(4 / Math.max(0.5, spacing))),
    pull: new Float64Array(size), target: new Float64Array(size), speeds: new Float64Array(size), lengths: new Float64Array(size),
    cornerV: new Float64Array(size), scale: 1, arc: 0,
  };
  win.arc = Math.max(spacing, 2 * win.span * spacing);
  const holdPoints = 2 * win.span + 2, off = new Float64Array(size);
  for (let k = 0; k < size; k++) {
    const j = at(k), point = centre[j], held = k < holdPoints || k >= size - holdPoints;
    win.nx[k] = point.nx;
    win.ny[k] = point.ny;
    win.cx[k] = point.x;
    win.cy[k] = point.y;
    off[k] = base[j];
    win.low[k] = held ? base[j] : Math.min(limits[0][j], base[j]);
    win.high[k] = held ? base[j] : Math.max(limits[1][j], base[j]);
    const better = betterGround(map, j, base[j], ctx.reach);
    if (Number.isFinite(better)) {
      win.pull[k] = GRIP_PULL;
      win.target[k] = better;
    }
  }
  return { win, off, at };
}

/**
 * The wide line: the base line, with each corner's window solved again to the peak curvature
 * inside the limits, the window's ends held on the base line.
 * @param ctx the line context
 * @param map the grip across the road
 * @param low the lower limits per point, m
 * @param high the upper limits per point, m
 * @param base the base line's offsets, m
 * @returns the offsets
 */
export function openCorners(ctx: LineCtx, map: GripMap, low: Float64Array, high: Float64Array,
  base: Float64Array): Float64Array {
  const out = base.slice(), stepM = centreStep(ctx.sub, ctx.count);
  for (const span of cornerWindows(ctx, base, stepM)) {
    const { win, off, at } = windowOf(ctx, map, [low, high], base, span);
    solveWindow(win, off);
    for (let k = 0; k < win.size; k++) out[at(k)] = off[k];
  }
  return out;
}
