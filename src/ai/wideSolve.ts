// ai/wideSolve.ts - THE WIDE LINE'S SOLVER (?wideline): one window of the racing line, its lateral
// offsets moved inside the limits to the quickest time the speed plan gives it. The plan is
// reproduced here (a corner speed from the radius, a backward braking pass, the sum of length over
// speed) with a reference car's grip and braking. A p-norm solve of the curvature starts it near
// the smallest peak radius; it is kept only where the plan times it quicker than the base line
// (MEASURED, tools/scratch/fd-pdiff.mjs: the peak alone was slower on stages, the time descent
// alone found 0.1-0.4 % where the two together found 0.7-1.5 % on the circuits).

// descent steps a window gets at most, and the first step's size (m), halved until the time falls
const ITERATIONS = 40, FIRST_STEP_M = 0.4;
// the norms the curvature is solved to first (4 evens it, 64 is near its peak), and steps each
const NORMS = [8, 64], NORM_ITERATIONS = 90;
// the reference car the line is timed for: corner grip (m/s2: 0.88 of 1.0 g, ai K_CORNER), braking
// (m/s2: K_BRAKE 0.70 of 0.9 g, the field's median), the plan's R_TIGHT (m) and top speed (m/s)
const CORNER_ACCEL = 8.6, BRAKE_DECEL = 6.2, TIGHT_M = 2, TOP_SPEED = 70;
// m: the smallest offset change that counts as moved
const MOVE_EPS = 1e-3;
// m: the offset change the gradients are taken over
const GRADIENT_STEP_M = 1e-3, NORM_GRADIENT_STEP_M = 1e-4;

/** One window's data, the centre's points as flat arrays. */
export interface Window {
  size: number;
  normalX: Float64Array;
  normalY: Float64Array;
  centreX: Float64Array;
  centreY: Float64Array;
  low: Float64Array;
  high: Float64Array;
  // points either side the radius is read over (line.ts finishPath)
  span: number;
  // the pull toward better ground: its weight, and the offset it pulls to
  pull: Float64Array;
  target: Float64Array;
  speeds: Float64Array;
  lengths: Float64Array;
  cornerSpeeds: Float64Array;
  // 1/m: the curvature scale of the norm solve (the base line's tightest here)
  scale: number;
  // m: the arc the plan reads the heading change over (2 x span x spacing)
  arc: number;
}

/**
 * A window point's world x or y on the line the offsets make.
 * @param win the window
 * @param offsets the offsets, m
 * @param index the point
 * @returns m
 */
function lineX(win: Window, offsets: Float64Array, index: number): number {
  return win.centreX[index] + win.normalX[index] * offsets[index];
}

/** A window point's world y on the line the offsets make (see lineX). */
function lineY(win: Window, offsets: Float64Array, index: number): number {
  return win.centreY[index] + win.normalY[index] * offsets[index];
}

/**
 * The heading of the line from a window point to the next, rad.
 * @param win the window
 * @param offsets the offsets, m
 * @param index the point
 * @returns rad
 */
function headingAt(win: Window, offsets: Float64Array, index: number): number {
  const next = index + 1;
  return Math.atan2(lineY(win, offsets, next) - lineY(win, offsets, index),
    lineX(win, offsets, next) - lineX(win, offsets, index));
}

/**
 * The curvature of the line at a window point as the speed plan reads it (line.ts finishPath): the
 * heading change from `span` points before to `span` after, over that arc.
 * @param win the window
 * @param offsets the offsets, m
 * @param index the point
 * @returns the curvature, 1/m
 */
function curvatureAt(win: Window, offsets: Float64Array, index: number): number {
  const turn = headingAt(win, offsets, index + win.span)
    - headingAt(win, offsets, index - win.span);
  return Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))) / win.arc;
}

/**
 * A corner speed from the line's radius at a window point.
 * @param win the window
 * @param offsets the offsets, m
 * @param index the point
 * @returns m/s
 */
function cornerSpeedAt(win: Window, offsets: Float64Array, index: number): number {
  const radius = Math.min(1e5, 1 / Math.max(1e-5, curvatureAt(win, offsets, index)));
  return Math.min(TOP_SPEED, Math.sqrt(CORNER_ACCEL * radius * radius / (radius + TIGHT_M)));
}

/**
 * The segment from a window point to the next, m.
 * @param win the window
 * @param offsets the offsets, m
 * @param index the point
 * @returns m
 */
function lengthAt(win: Window, offsets: Float64Array, index: number): number {
  const next = index + 1;
  return Math.hypot(lineX(win, offsets, next) - lineX(win, offsets, index),
    lineY(win, offsets, next) - lineY(win, offsets, index));
}

/**
 * The time the speed plan gives the window's line: a corner speed from each point's radius, a
 * backward braking pass, then the sum of segment length over speed. Leaves the corner speeds,
 * lengths and planned speeds in the window.
 * @param win the window
 * @param offsets the offsets, m
 * @returns s
 */
function planWindow(win: Window, offsets: Float64Array): number {
  const { size, span, cornerSpeeds, lengths, speeds } = win, last = size - span - 2;
  for (let i = span; i <= last; i++) cornerSpeeds[i] = cornerSpeedAt(win, offsets, i);
  for (let i = 0; i < span; i++) cornerSpeeds[i] = cornerSpeeds[span];
  for (let i = last + 1; i < size; i++) cornerSpeeds[i] = cornerSpeeds[last];
  for (let i = 0; i < size - 1; i++) lengths[i] = lengthAt(win, offsets, i);
  speeds[size - 1] = cornerSpeeds[size - 1];
  for (let i = size - 2; i >= 0; i--) {
    speeds[i] = Math.min(cornerSpeeds[i],
      Math.sqrt(speeds[i + 1] ** 2 + 2 * BRAKE_DECEL * lengths[i]));
  }
  let seconds = 0;
  for (let i = 0; i < size - 1; i++) seconds += lengths[i] / speeds[i];
  return seconds;
}

/**
 * How the window's plan time changes when one point's offset is what `offsets` now has (the plan
 * as planWindow left it, with that offset moved): only the corner speeds of the points that read
 * the point, its two segments, and the braking pass back from them, until it meets the old plan.
 * @param win the window (planned for the offsets before the move)
 * @param offsets the offsets with the point moved, m
 * @param moved the point moved (not within 2 x span + 2 of an end)
 * @returns s
 */
function timeChange(win: Window, offsets: Float64Array, moved: number): number {
  const { span, cornerSpeeds, lengths, speeds } = win;
  const from = moved - span - 1, upto = moved + span;
  let next = speeds[upto + 1], change = 0;
  for (let i = upto; i >= 0; i--) {
    const corner = i >= from ? cornerSpeedAt(win, offsets, i) : cornerSpeeds[i];
    const length = i === moved || i === moved - 1 ? lengthAt(win, offsets, i) : lengths[i];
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
 * @param offsets the offsets, m
 * @returns the cost
 */
function pullCost(win: Window, offsets: Float64Array): number {
  let sum = 0;
  for (let i = 0; i < win.size; i++) sum += win.pull[i] * (offsets[i] - win.target[i]) ** 2;
  return sum;
}

/**
 * One projected-gradient pass on the plan time: the gradient by a small change of each free
 * offset, a step along it kept inside the limits, halved until the cost falls.
 * @param win the window
 * @param offsets the offsets (changed)
 * @param first the first step's size, m
 * @returns the step that fell (m), or 0 when none did
 */
function descendTime(win: Window, offsets: Float64Array, first: number): number {
  const { size, low, high, pull, target } = win, grad = new Float64Array(size);
  const before = planWindow(win, offsets) + pullCost(win, offsets);
  for (let i = 0; i < size; i++) {
    if (high[i] - low[i] < MOVE_EPS) continue;
    const keep = offsets[i];
    offsets[i] = keep + GRADIENT_STEP_M;
    grad[i] = timeChange(win, offsets, i) / GRADIENT_STEP_M + 2 * pull[i] * (keep - target[i]);
    offsets[i] = keep;
  }
  let norm = 0;
  for (let i = 0; i < size; i++) norm = Math.max(norm, Math.abs(grad[i]));
  if (norm < 1e-12) return 0;
  const trial = new Float64Array(size);
  for (let step = first, tries = 0; tries < 8; step *= 0.5, tries++) {
    for (let i = 0; i < size; i++)
      trial[i] = Math.max(low[i], Math.min(high[i], offsets[i] - step * grad[i] / norm));
    if (planWindow(win, trial) + pullCost(win, trial) < before) {
      offsets.set(trial);
      return step;
    }
  }
  return 0;
}

/**
 * The window's curvature to the power p, scaled by the base line's tightest, summed over the
 * points from..to.
 * @param win the window
 * @param offsets the offsets, m
 * @param power the norm
 * @param from the first point
 * @param end the point after the last
 * @returns the sum
 */
function normOver(win: Window, offsets: Float64Array, power: number, from: number, end: number) {
  let sum = 0;
  const last = Math.min(win.size - win.span - 1, end);
  for (let i = Math.max(win.span, from); i < last; i++)
    sum += (curvatureAt(win, offsets, i) * win.scale) ** power;
  return sum;
}

/**
 * One projected-gradient pass on the p-norm of the curvature (the gradient by a small change of
 * each free offset, which moves the curvature of the points within the span only).
 * @param win the window
 * @param offsets the offsets (changed)
 * @param power the norm
 * @returns whether the cost fell
 */
function descendNorm(win: Window, offsets: Float64Array, power: number): boolean {
  const { size, low, high, span } = win, grad = new Float64Array(size);
  const before = normOver(win, offsets, power, 0, size);
  for (let i = 0; i < size; i++) {
    if (high[i] - low[i] < MOVE_EPS) continue;
    const keep = offsets[i], near = normOver(win, offsets, power, i - span - 1, i + span + 2);
    offsets[i] = keep + NORM_GRADIENT_STEP_M;
    grad[i] = (normOver(win, offsets, power, i - span - 1, i + span + 2) - near)
      / NORM_GRADIENT_STEP_M;
    offsets[i] = keep;
  }
  let norm = 0;
  for (let i = 0; i < size; i++) norm = Math.max(norm, Math.abs(grad[i]));
  if (norm < 1e-12) return false;
  const trial = new Float64Array(size);
  for (let step = 0.5, tries = 0; tries < 10; step *= 0.5, tries++) {
    for (let i = 0; i < size; i++)
      trial[i] = Math.max(low[i], Math.min(high[i], offsets[i] - step * grad[i] / norm));
    if (normOver(win, trial, power, 0, size) < before) {
      offsets.set(trial);
      return true;
    }
  }
  return false;
}

/**
 * The tightest curvature in the window.
 * @param win the window
 * @param offsets the offsets, m
 * @returns 1/m
 */
function peakCurvature(win: Window, offsets: Float64Array): number {
  let peak = 0;
  for (let i = win.span; i < win.size - win.span - 1; i++)
    peak = Math.max(peak, curvatureAt(win, offsets, i));
  return peak;
}

/**
 * Solves one window: the curvature's p-norm (kept only if the plan times it quicker than the
 * start), then the plan time itself.
 * @param win the window
 * @param offsets the offsets, m (changed)
 * @yields after each pass
 */
export function* solveWindow(win: Window, offsets: Float64Array): Generator<undefined, void> {
  const start = offsets.slice(), startTime = planWindow(win, offsets);
  win.scale = 1 / Math.max(1e-6, peakCurvature(win, offsets));
  for (const power of NORMS)
    for (let iter = 0; iter < NORM_ITERATIONS && descendNorm(win, offsets, power); iter++) yield;
  if (planWindow(win, offsets) >= startTime) offsets.set(start);
  let step = FIRST_STEP_M;
  for (let iter = 0; iter < ITERATIONS && step > MOVE_EPS; iter++) {
    const moved = descendTime(win, offsets, step);
    step = moved > 0 ? Math.min(FIRST_STEP_M, moved * 2) : step / 4;
    yield;
  }
}
