// world/levels/nitrousarmco.ts - NITROUS NOOK'S BARRIERS TIDIED (?nnarmco; owner 11-23 "messy
// Armco"). The venue's edge (world/venueedge.ts, shared by every venue) leaves three things here,
// found by tools/venueaudit.mjs: a fence that steps back on itself by the jump's stand, Armco
// ends that reach into the joker lane at its mouths, and an 8 m piece of Armco between two catch
// fences by the jump's crossing. Tidied on this level only, after it is built: a fold's point
// taken out, an end trimmed back until it clears every lane, an Armco run shorter than
// RUN_MIN_M given the kind of the fence it sits in (none: left out).
import type { Barrier, Lane, Point } from '../types.ts';

// m: an Armco run shorter than this is a stub (the audit's own limit)
const RUN_MIN_M = 24;
// m past a lane's edge a barrier's end must stop (the audit's: an end within the lane's half
// width and 4 m is "at a road"), and a little more
const END_CLEAR_M = 4.5;
// a barrier keeps at least this many points
const MIN_POINTS = 2;

/**
 * The distance from a point to a polyline.
 * @param pts the line
 * @param x the point, m
 * @param y the point, m
 * @returns m
 */
function distToLine(pts: Point[], x: number, y: number): number {
  let best = Infinity;
  for (let i = 0; i + 1 < pts.length; i++) {
    const [startX, startY] = pts[i], dx = pts[i + 1][0] - startX, dy = pts[i + 1][1] - startY;
    const along = Math.max(0, Math.min(1, ((x - startX) * dx + (y - startY) * dy)
      / (dx * dx + dy * dy || 1)));
    best = Math.min(best, Math.hypot(x - startX - dx * along, y - startY - dy * along));
  }
  return best;
}

/**
 * A line with every point where it steps back on itself taken out.
 * @param pts the line
 * @returns the line without folds
 */
function withoutFolds(pts: Point[]): Point[] {
  const out = pts.slice();
  for (let idx = 1; idx + 1 < out.length;) {
    const [prevX, prevY] = out[idx - 1], [hereX, hereY] = out[idx], [nextX, nextY] = out[idx + 1];
    const isBack = (hereX - prevX) * (nextX - hereX) + (hereY - prevY) * (nextY - hereY) < 0;
    if (isBack && out.length > MIN_POINTS + 1) {
      out.splice(idx, 1);
      idx = Math.max(1, idx - 1);
    } else {
      idx++;
    }
  }
  return out;
}

/**
 * A line with each end trimmed back until it is clear of every lane it does not run along (its
 * middle that near a lane: the lane's own barrier, its ends left alone), no shorter than
 * MIN_POINTS.
 * @param pts the line
 * @param lanes the level's lanes other than the race road
 * @returns the trimmed line
 */
function clearOfLanes(pts: Point[], lanes: Lane[]): Point[] {
  const [midX, midY] = pts[Math.floor(pts.length / 2)];
  const reach = (lane: Lane) => lane.width / 2 + END_CLEAR_M;
  const crossed = lanes.filter((lane) => distToLine(lane.pts, midX, midY) >= reach(lane));
  const isClear = ([x, y]: Point) => crossed.every((lane) => distToLine(lane.pts, x, y)
    >= reach(lane));
  let from = 0, until = pts.length - 1;
  while (until - from + 1 > MIN_POINTS && !isClear(pts[from])) from++;
  while (until - from + 1 > MIN_POINTS && !isClear(pts[until])) until--;
  return pts.slice(from, until + 1);
}

const lineLength = (pts: Point[]): number => pts.slice(1).reduce((sum, point, i) =>
  sum + Math.hypot(point[0] - pts[i][0], point[1] - pts[i][1]), 0);
const touches = (first: Point, second: Point): boolean =>
  Math.hypot(first[0] - second[0], first[1] - second[1]) < 0.5;

/**
 * The Armco pieces in a run shorter than RUN_MIN_M given their neighbour's kind (a fence they
 * join at an end), or left out when they join nothing or are a spur off a fork.
 * @param bars the barriers
 * @returns the barriers
 */
function withoutStubs(bars: Barrier[]): Barrier[] {
  const ends = (bar: Barrier) => [bar.pts[0], bar.pts[bar.pts.length - 1]];
  const meet = (first: Barrier, second: Barrier) => ends(first).some((end) =>
    ends(second).some((other) => touches(end, other)));
  // each Armco piece's run: the pieces joined to it end to end, gathered
  const runOf = (start: Barrier): Barrier[] => {
    const run = [start];
    for (let idx = 0; idx < run.length; idx++) {
      for (const other of bars) {
        if (other.kind === 'armco' && !run.includes(other) && meet(run[idx], other))
          run.push(other);
      }
    }
    return run;
  };
  const kindOf = new Map<Barrier, Barrier['kind'] | null>();
  // a spur: a short piece with one end free, its other at a joint two other pieces already share
  // (a fork in the line) - left out
  for (const bar of bars) {
    if (bar.kind !== 'armco' || lineLength(bar.pts) >= RUN_MIN_M) continue;
    const atEach = ends(bar).map((end) => bars.filter((other) => other !== bar
      && ends(other).some((otherEnd) => touches(end, otherEnd))).length);
    if (Math.min(...atEach) === 0 && Math.max(...atEach) >= 2) kindOf.set(bar, null);
  }
  for (const bar of bars) {
    if (bar.kind !== 'armco' || kindOf.has(bar)) continue;
    const run = runOf(bar);
    if (run.reduce((sum, piece) => sum + lineLength(piece.pts), 0) >= RUN_MIN_M) continue;
    const fence = bars.find((other) => other.kind !== 'armco' && run.some((piece) =>
      meet(piece, other)));
    for (const piece of run) kindOf.set(piece, fence ? fence.kind : null);
  }
  return bars.flatMap((bar) => {
    if (!kindOf.has(bar)) return [bar];
    const kind = kindOf.get(bar);
    return kind ? [{ ...bar, kind }] : [];
  });
}

/**
 * Nitrous Nook's barriers tidied: folds out, ends clear of the lanes, no Armco stub.
 * @param barriers the level's barriers as the venue built them
 * @param lanes the level's lanes (the joker's among them)
 * @returns the tidied barriers (new objects where changed)
 */
export function tidyNitrousBarriers(barriers: Barrier[], lanes: Lane[]): Barrier[] {
  const others = lanes.filter((lane) => lane.surface.id !== 'racetarmac');
  const shaped = barriers.map((bar) => {
    if (bar.kind !== 'armco' && bar.kind !== 'catchfence') return bar;
    const pts = clearOfLanes(withoutFolds(bar.pts), others);
    return pts.length === bar.pts.length ? bar : { ...bar, pts };
  });
  return withoutStubs(shaped);
}
