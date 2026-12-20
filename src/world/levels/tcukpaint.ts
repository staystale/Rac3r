// world/levels/tcukpaint.ts - THE TEST CENTRE'S EXTRA UK ROAD PAINT (?tcexaminer; tcmarks.ts):
// lane ARROWS on the approach of every side road to a T-junction (left and right, as the lane
// allows), the GIVE-WAY TRIANGLE (its point toward the driver) before each give-way line and each
// roundabout entry, and a painted SPLITTER ISLAND in the middle of every two-way road that comes
// to a roundabout, with a KEEP-LEFT BOLLARD at its nose. The same plain white line paint as the
// rest of the level (tcarms.ts markLine), real sizes, nothing across the lane's own width.
import { markLine } from './tcarms.ts';
import type { Entry } from './tcarms.ts';
import { FIX } from '../../core/fixes.ts';
import type { Cone, Paint, Point } from '../types.ts';

// m: the paint's widths: an arrow's stem, a triangle's and an island's outline
const STEM_M = 0.2, TRIANGLE_LINE_M = 0.15, ISLAND_LINE_M = 0.15;
// m: an arrow's stem before its branches, a branch's length, and the head's length and half width
const STEM_LEN_M = 1.5, BRANCH_LEN_M = 1.5, HEAD_LEN_M = 0.9, HEAD_HALF_M = 0.45;
// radians: a turn's branch leaves the stem this far off straight on (40 degrees)
const TURN_RAD = 0.7;
// the strokes a head is filled with, and how far they overlap
const HEAD_STROKES = 6;
// m: an arrow's tail is this far before the junction's line; the triangle's before its line
const ARROW_BACK_M = 13, TRIANGLE_BACK_M = 7;
// m: the triangle's length and its base's width
const TRIANGLE_LEN_M = 2.4, TRIANGLE_WIDE_M = 1.6;
// m: the lane's middle off the road's, at most (the keep-left side the learners drive)
const LANE_OFF_M = 2;
// m: an island starts this far beyond the give-way line and is this long; its nose's half width
export const ISLAND_START_M = 1, ISLAND_LEN_M = 13;
const ISLAND_HALF_M = 0.7;

/** The way of a unit along a heading and its left (the game drives on the left). */
const alongOf = (heading: number): Point => [Math.cos(heading), Math.sin(heading)];

/** A point `along` m on from a start and `left` m to the left of the way, going `heading`. */
function pointAt(start: Point, heading: number, along: number, left: number): Point {
  const unit = alongOf(heading);
  return [start[0] + unit[0] * along + unit[1] * left, start[1] + unit[1] * along - unit[0] * left];
}

/**
 * A solid arrow head: strokes across, each shorter than the one behind it.
 * @param tip the point of it
 * @param heading the way it points, radians
 * @returns the paint
 */
function arrowHead(tip: Point, heading: number): Paint[] {
  const out: Paint[] = [];
  const stroke = HEAD_LEN_M / HEAD_STROKES;
  for (let i = 0; i < HEAD_STROKES; i++) {
    const back = HEAD_LEN_M - (i + 0.5) * stroke, half = HEAD_HALF_M * (1 - back / HEAD_LEN_M);
    const mid = pointAt(tip, heading, -back, 0);
    out.push(markLine([pointAt(mid, heading, 0, -half), pointAt(mid, heading, 0, half)],
      stroke * 1.3));
  }
  return out;
}

/**
 * A lane arrow: a stem, then one branch for each way the lane allows (0 ahead, -1 left, 1 right).
 * @param tail where the stem starts (the lane's middle), m
 * @param heading the way the traffic goes, radians
 * @param ways the branches
 * @returns the paint
 */
export function laneArrow(tail: Point, heading: number, ways: number[]): Paint[] {
  const fork = pointAt(tail, heading, STEM_LEN_M, 0), out: Paint[] = [];
  out.push(markLine([tail, fork], STEM_M));
  for (const way of ways) {
    const branchHeading = heading + way * TURN_RAD;
    const tip = pointAt(fork, branchHeading, BRANCH_LEN_M, 0);
    out.push(markLine([fork, pointAt(tip, branchHeading, -HEAD_LEN_M * 0.5, 0)], STEM_M));
    out.push(...arrowHead(tip, branchHeading));
  }
  return out;
}

/**
 * The give-way triangle before a line: its point toward the driver.
 * @param line where the give-way line crosses the lane's side of the road's middle, m
 * @param heading the way the traffic comes, radians
 * @param laneOffM the lane's middle to the left of the road's, m
 * @returns the paint
 */
export function giveWayTriangle(line: Point, heading: number, laneOffM: number): Paint {
  const base = pointAt(line, heading, -TRIANGLE_BACK_M, laneOffM);
  const apex = pointAt(base, heading, -TRIANGLE_LEN_M, 0);
  return markLine([apex, pointAt(base, heading, 0, TRIANGLE_WIDE_M / 2),
    pointAt(base, heading, 0, -TRIANGLE_WIDE_M / 2), apex], TRIANGLE_LINE_M);
}

/** A T-junction's approach line (tcmarks.ts JUNCTION_LINES). */
export interface Approach { at: Point; headingRad: number; laneM: number; stop: boolean }

/**
 * Arrows on every side road's approach, a triangle before each give-way line.
 * @param approaches the T-junctions' lines
 * @returns the paint
 */
export function approachPaint(approaches: Approach[]): Paint[] {
  return approaches.flatMap((one) => {
    const laneOff = Math.min(LANE_OFF_M, one.laneM / 2 + 0.2);
    const tail = pointAt(one.at, one.headingRad, -ARROW_BACK_M, laneOff);
    // (?tclayout4: the UK has no arrow at a plain side road's junction: arrows only where the
    // lanes split, and there is none here)
    const out = FIX.tclayout4 ? [] : laneArrow(tail, one.headingRad, [-1, 1]);
    if (!one.stop) out.push(giveWayTriangle(one.at, one.headingRad, laneOff));
    return out;
  });
}

/**
 * The splitter island and its bollard on each two-way road that comes to a roundabout, and the
 * give-way triangle before the entry's line.
 * @param entries the roundabout entries of the roads between roundabouts
 * @returns the paint and the keep-left bollards
 */
export function entryPaint(entries: Entry[]): { paint: Paint[]; cones: Cone[] } {
  const paint: Paint[] = [], cones: Cone[] = [];
  for (const entry of entries) {
    const away = Math.atan2(entry.at[1] - entry.centre[1], entry.at[0] - entry.centre[0]);
    const comes = away + Math.PI;
    paint.push(giveWayTriangle(entry.at, comes, Math.min(LANE_OFF_M, entry.roadM / 4)));
    const nose = pointAt(entry.at, away, ISLAND_START_M, 0);
    const tail = pointAt(nose, away, ISLAND_LEN_M, 0);
    const side = pointAt(nose, away, 0, ISLAND_HALF_M);
    paint.push(markLine([side, tail, pointAt(nose, away, 0, -ISLAND_HALF_M), side],
      ISLAND_LINE_M));
    const post = pointAt(nose, away, 0.5, 0);
    cones.push({ x: post[0], y: post[1], kind: 'tapepost', face: 'keepleft' });
  }
  return { paint, cones };
}
