// world/levels/climbcurves.ts - A HILL CLIMB'S ROAD FITTED AS CURVES (?climbcurves; owner 11-23:
// both hill climbs have "segmented corners, not smooth like other tracks"). The traced line (and
// ?spikesmooth's Catmull-Rom through it) passes exactly through every traced point, so a corner
// keeps every wobble of the trace: short straights with kinks between. Here the line is FITTED:
// resampled every FIT_STEP_M, then smoothed by neighbour averaging (Taubin's pairs of passes,
// which do not shrink a bend as plain averaging does), no point ever moved more than MAX_SHIFT_M
// from where it was traced (the road stays where the map has it), the two ends held; then
// OUT_PARTS Catmull-Rom points between each two so a hairpin draws round (a straight-line
// resample kept each 2 m point's whole turn: a 4.8 m hairpin read as 2.7 m at 1 m). Each point
// keeps the rise of the traced point it came from (by road distance along the trace).
import type { Point } from '../types.ts';

// m between the points the fit works on; points handed back between each two
const FIT_STEP_M = 2, OUT_PARTS = 2;
// m: the most any point may move from the traced line (a tenth of a 7.5 m road)
const MAX_SHIFT_M = 0.75;
// the smoothing: pairs of passes, each a step toward the neighbours' middle (SHRINK) and one
// back out (GROW: a little more, so a bend keeps its size)
const PASS_PAIRS = 100, SHRINK = 0.5, GROW = -0.53;

/** A fitted road: its points, their rises, and the largest move any point made, m. */
export interface FittedRoad { road: Point[]; rises: number[]; maxShiftM: number }

/**
 * A line resampled every stepM along it, with a value carried along by distance.
 * @param pts the line
 * @param values one value a point
 * @param stepM m between the new points
 * @returns the points and their values (the last point always kept)
 */
function resample(pts: Point[], values: number[], stepM: number):
  { pts: Point[]; values: number[] } {
  const outPts: Point[] = [pts[0]], outValues = [values[0]];
  let carried = 0;
  for (let i = 1; i < pts.length; i++) {
    const [startX, startY] = pts[i - 1], dx = pts[i][0] - startX, dy = pts[i][1] - startY;
    const seg = Math.hypot(dx, dy);
    let along = stepM - carried;
    for (; along < seg; along += stepM) {
      const share = along / seg;
      outPts.push([startX + dx * share, startY + dy * share]);
      outValues.push(values[i - 1] + (values[i] - values[i - 1]) * share);
    }
    carried = seg - (along - stepM);
  }
  // (the end itself; a sample a sliver before it dropped - a near-zero last segment)
  const last = outPts[outPts.length - 1], end = pts[pts.length - 1];
  if (outPts.length > 1 && Math.hypot(end[0] - last[0], end[1] - last[1]) < stepM * 0.3) {
    outPts.pop();
    outValues.pop();
  }
  outPts.push(end);
  outValues.push(values[values.length - 1]);
  return { pts: outPts, values: outValues };
}

/**
 * One smoothing pass: each inner point moved `weight` of the way to its neighbours' middle, then
 * held within MAX_SHIFT_M of where it was traced.
 * @param pts the points (changed in place)
 * @param traced where each was traced
 * @param weight the share of the way (below 0: away)
 */
function smoothPass(pts: Point[], traced: Point[], weight: number) {
  const moved = pts.map((point, i) => {
    if (i === 0 || i === pts.length - 1) return point;
    const midX = (pts[i - 1][0] + pts[i + 1][0]) / 2, midY = (pts[i - 1][1] + pts[i + 1][1]) / 2;
    return [point[0] + (midX - point[0]) * weight, point[1] + (midY - point[1]) * weight] as Point;
  });
  moved.forEach((point, i) => {
    const shiftX = point[0] - traced[i][0], shiftY = point[1] - traced[i][1];
    const shift = Math.hypot(shiftX, shiftY), scale = shift > MAX_SHIFT_M ? MAX_SHIFT_M / shift : 1;
    pts[i] = [traced[i][0] + shiftX * scale, traced[i][1] + shiftY * scale];
  });
}

/**
 * OUT_PARTS Catmull-Rom points between each two of a line's points (through them), a value
 * carried along between each two.
 * @param pts the line
 * @param values one value a point
 * @returns the points and their values
 */
function curveThrough(pts: Point[], values: number[]): { road: Point[]; rises: number[] } {
  const last = pts.length - 1, road: Point[] = [pts[0]], rises = [values[0]];
  for (let i = 0; i < last; i++) {
    const before = pts[Math.max(0, i - 1)], from = pts[i], next = pts[i + 1];
    const after = pts[Math.min(last, i + 2)];
    for (let part = 1; part <= OUT_PARTS; part++) {
      const share = part / OUT_PARTS, square = share * share, cube = square * share;
      const along = (axis: number) => 0.5 * (2 * from[axis] + (next[axis] - before[axis]) * share
        + (2 * before[axis] - 5 * from[axis] + 4 * next[axis] - after[axis]) * square
        + (3 * from[axis] - before[axis] - 3 * next[axis] + after[axis]) * cube);
      road.push([along(0), along(1)]);
      rises.push(values[i] + (values[i + 1] - values[i]) * share);
    }
  }
  return { road, rises };
}

/**
 * A hill climb's road fitted as smooth curves within MAX_SHIFT_M of its trace.
 * @param road the traced road's points, m
 * @param rises its rise at each, m
 * @returns the fitted road (a point every FIT_STEP_M / OUT_PARTS), its rises, the largest shift
 */
export function fitClimbRoad(road: Point[], rises: number[]): FittedRoad {
  const base = resample(road, rises, FIT_STEP_M), traced = base.pts;
  const pts = traced.map((point) => [point[0], point[1]] as Point);
  for (let pair = 0; pair < PASS_PAIRS; pair++) {
    smoothPass(pts, traced, SHRINK);
    smoothPass(pts, traced, GROW);
  }
  const maxShiftM = Math.max(...pts.map((point, i) => Math.hypot(point[0] - traced[i][0],
    point[1] - traced[i][1])));
  return { ...curveThrough(pts, base.values), maxShiftM };
}
