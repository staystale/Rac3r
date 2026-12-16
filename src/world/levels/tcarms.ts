// world/levels/tcarms.ts - THE TEST CENTRE'S ROUNDABOUT ARMS AND THE RING'S MARKINGS (tcmarks.ts):
// on every road that runs between roundabouts (and on the ring) a centre line of single dashes, a
// hazard line (long dashes, short gaps) for the last HAZARD_M before each roundabout, and at each
// roundabout entry a give-way line: a double dashed line across the approaching lane only (the
// left of the driver; the game drives on the left). Nothing is drawn inside a roundabout.
import { dashesAlong, lengthOf, sliceAlong } from './tcgeo.ts';
import { MINI, RING_ROUNDABOUTS } from './tcroads.ts';
import type { Roundabout } from './tcroads.ts';
import type { Paint, Point, Subtrack } from '../types.ts';

/** A roundabout entry: where the give-way line crosses the road, the island it gives way to, and
 * the road's width. */
export interface Entry { at: Point; centre: Point; roadM: number }

/**
 * A road's two ends drawn in: each moved along the road, away from its end, by a length.
 * @param start one end
 * @param finish the other
 * @param startM how far the start moves toward the finish, m
 * @param finishM how far the finish moves toward the start, m
 * @returns the two points
 */
function clearOfIslands(start: Point, finish: Point, startM: number, finishM: number): Point[] {
  const span = Math.hypot(finish[0] - start[0], finish[1] - start[1]) || 1;
  const unitX = (finish[0] - start[0]) / span, unitY = (finish[1] - start[1]) / span;
  return [[start[0] + unitX * startM, start[1] + unitY * startM],
    [finish[0] - unitX * finishM, finish[1] - unitY * finishM]];
}

/** The marks of a set of roads. */
export interface Marks { paint: Paint[]; entries: Entry[] }

// m: dash and gap of a centre line (a UK road's, shortened for the screen) and of a hazard line
const CENTRE_DASH: [number, number] = [4, 8], HAZARD_DASH: [number, number] = [6, 3];
// m: the hazard line's length before an entry; how far the give-way line stands off the road
const HAZARD_M = 30, ENTRY_OFF_M = 2;
// m: a give-way dash across the lane and its gap; the two lines' spacing; the paint's widths
const GIVE_DASH_M = 0.9, GIVE_GAP_M = 0.5, GIVE_PAIR_M = 0.5;
const CENTRE_LINE_M = 0.16, GIVE_LINE_M = 0.18, MARK_TONE = 0.9;
// m: how far from a ring roundabout's middle the ring's own marks stop (its flare begins)
const RING_ZONE_EXTRA_M = 10;

/** One line of paint through points. */
export const markLine = (pts: Point[], widthM: number): Paint =>
  ({ kind: 'line', x: 0, y: 0, pts, lw: widthM, tone: MARK_TONE });

/** The half width of a roundabout's road: the mini's is 7 m wide, the others' 8. */
const roundHalfM = (round: Roundabout): number => (round === MINI ? 3.5 : 4);

/**
 * A give-way line across the lane that approaches: two dashed lines a little apart, from the
 * road's middle across to the driver's left.
 * @param spot where the road's middle is, m
 * @param headingRad the way the traffic comes (toward the roundabout), radians
 * @param laneM the lane's width, m
 * @returns the paint
 */
export function giveWayAcross(spot: Point, headingRad: number, laneM: number): Paint[] {
  const alongX = Math.cos(headingRad), alongY = Math.sin(headingRad);
  const leftX = alongY, leftY = -alongX;
  return [-1, 1].flatMap((side) => {
    const from: Point = [spot[0] + alongX * side * GIVE_PAIR_M / 2,
      spot[1] + alongY * side * GIVE_PAIR_M / 2];
    const end: Point = [from[0] + leftX * laneM, from[1] + leftY * laneM];
    return dashesAlong([from, end], GIVE_DASH_M, GIVE_GAP_M)
      .map((dash) => markLine(dash, GIVE_LINE_M));
  });
}

/** The centre line along a polyline: normal dashes, hazard dashes over the ends at an island. */
function centreLine(pts: Point[], hazardAtStart: boolean, hazardAtEnd: boolean): Paint[] {
  const length = lengthOf(pts), hazard = Math.min(HAZARD_M, length * 0.3);
  const from = hazardAtStart ? hazard : 0, end = length - (hazardAtEnd ? hazard : 0);
  const pieces: [number, number, [number, number]][] = [[from, end, CENTRE_DASH]];
  if (hazardAtStart) pieces.push([0, hazard, HAZARD_DASH]);
  if (hazardAtEnd) pieces.push([length - hazard, length, HAZARD_DASH]);
  return pieces.flatMap(([start, finish, [dash, gap]]) =>
    dashesAlong(sliceAlong(pts, start, finish), dash, gap)
      .map((one) => markLine(one, CENTRE_LINE_M)));
}

/** A road's end: a roundabout, or a point (a junction or a dead end). */
type End = Roundabout | Point;
const isRound = (end: End): end is Roundabout => !Array.isArray(end);

/** Where a road meets an end: the give-way line's place on a roundabout's side, else the point. */
function meeting(end: End, other: Point): Point {
  if (!isRound(end)) return end;
  const gapX = other[0] - end.at[0], gapY = other[1] - end.at[1], span = Math.hypot(gapX, gapY);
  const out = end.radiusM + roundHalfM(end) + ENTRY_OFF_M;
  return [end.at[0] + gapX / span * out, end.at[1] + gapY / span * out];
}

/**
 * The marks of a straight road between two ends.
 * @param from one end (a roundabout or a point)
 * @param end the other
 * @param laneM the width of one lane of it, m
 * @param roadM the whole road's width with anything beside the lanes (parking bays), m
 * @param islandM the splitter island's length at each roundabout end (the centre line starts
 *   beyond it), m (?tcexaminer; 0 for none)
 * @returns the paint and the roundabout entries
 */
export function armMarks(from: End, end: End, laneM: number, roadM = laneM * 2,
  islandM = 0): Marks {
  const first = isRound(from) ? from.at : from, last = isRound(end) ? end.at : end;
  const start = meeting(from, last), finish = meeting(end, first);
  const startIsland = isRound(from) && from !== MINI ? islandM : 0;
  const endIsland = isRound(end) && end !== MINI ? islandM : 0;
  const paint = centreLine(clearOfIslands(start, finish, startIsland, endIsland), isRound(from),
    isRound(end));
  const entries: Entry[] = [];
  const add = (round: Roundabout, spot: Point, towardX: number, towardY: number) => {
    paint.push(...giveWayAcross(spot, Math.atan2(towardY, towardX), laneM));
    entries.push({ at: spot, centre: round.at, roadM });
  };
  if (isRound(from)) add(from, start, from.at[0] - start[0], from.at[1] - start[1]);
  if (isRound(end)) add(end, finish, end.at[0] - finish[0], end.at[1] - finish[1]);
  return { paint, entries };
}

/**
 * The ring's marks: its centre line between the roundabouts it passes (hazard dashes before each)
 * and a give-way line across its lane at each roundabout.
 * @param ring the ring's subtrack
 * @param laneM the width of one lane of it, m
 * @returns the paint and the entries
 */
export function ringMarks(ring: Subtrack, laneM: number): Marks {
  const pts = ring.pts;
  const zone = (index: number): number => RING_ROUNDABOUTS.findIndex((round) =>
    Math.hypot(pts[index].x - round.at[0], pts[index].y - round.at[1])
      < round.radiusM + RING_ZONE_EXTRA_M);
  const first = pts.findIndex((point, index) => point && zone(index) >= 0);
  const paint: Paint[] = [], entries: Entry[] = [];
  let run: Point[] = [];
  for (let step = 1; step <= pts.length; step++) {
    const index = (first + step) % pts.length, inside = zone(index);
    if (inside < 0) {
      run.push([pts[index].x, pts[index].y]);
      continue;
    }
    if (run.length > 2) {
      paint.push(...centreLine(run, false, true));
      const last = run[run.length - 1], before = run[run.length - 2];
      const heading = Math.atan2(last[1] - before[1], last[0] - before[0]);
      paint.push(...giveWayAcross(last, heading, laneM));
      entries.push({ at: last, centre: RING_ROUNDABOUTS[inside].at, roadM: laneM * 2 });
    }
    run = [];
  }
  return { paint, entries };
}
