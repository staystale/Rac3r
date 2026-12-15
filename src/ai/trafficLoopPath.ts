// ai/trafficLoopPath.ts - A LEARNER LOOP AS A PATH (ai/trafficLoop.ts): the level's loop points
// (Level.learners) made into a closed path with headings and a speed limit at every point (the
// bends, planned back so a car has slowed by the time it gets there), and the give-way gates read
// from the level's roundabouts (its closed lane loops): where a car must stop before a roundabout
// and which way the circle runs.
import type { LearnerLoop } from '../world/learners.ts';
import type { Level } from '../world/types.ts';
import type { DrivePoint, Path } from './types.ts';

// m/s2 a learner takes a bend at sideways, and slows at planning for one
const BEND_ACCEL_MS2 = 2, SLOW_MS2 = 1.6;
// the points either side a bend is read over
const BEND_SPAN = 2;
// m: a gate's stop line before the circle's edge; m: a path is at a roundabout within the
// circle's radius plus this; the largest and smallest closed lane taken for one, m radius
const STOP_LINE_M = 9, ENTRY_MARGIN_M = 4, MAX_ROUND_M = 25, MIN_ROUND_M = 3;
// closed lanes with fewer points than this are not a roundabout
const MIN_LOOP_POINTS = 12;

/** A roundabout the path enters: where to stop, and the circle. */
export interface Gate {
  stopIdx: number;
  entryIdx: number;
  centreX: number;
  centreY: number;
  radiusM: number;
  // +1 when the circle runs the way an angle (atan2) grows, -1 the other way
  sense: number;
}

/** A learner loop as a path. */
export interface LoopPath extends Path<DrivePoint> {
  // m/s the bends allow at each point
  vBend: Float64Array;
  gates: Gate[];
  parks: boolean;
}

/** A roundabout of a level: a closed lane's centre and mean radius. */
interface Round { x: number; y: number; radiusM: number }

/**
 * The level's roundabouts: its small closed lanes.
 * @param level the level
 * @returns centre and radius of each
 */
export function roundsOf(level: Level): Round[] {
  const out: Round[] = [];
  for (const lane of level.lanes ?? []) {
    const pts = lane.pts, count = pts.length - 1;
    const first = pts[0], last = pts[count];
    if (count < MIN_LOOP_POINTS || first[0] !== last[0] || first[1] !== last[1]) continue;
    let sumX = 0, sumY = 0;
    for (let i = 0; i < count; i++) { sumX += pts[i][0]; sumY += pts[i][1]; }
    const x = sumX / count, y = sumY / count;
    let radius = 0;
    for (let i = 0; i < count; i++) radius += Math.hypot(pts[i][0] - x, pts[i][1] - y);
    radius /= count;
    if (radius >= MIN_ROUND_M && radius <= MAX_ROUND_M) out.push({ x, y, radiusM: radius });
  }
  return out;
}

/**
 * The gates of a path: each roundabout whose edge it comes up to.
 * @param pts the path's points
 * @param spacingM m between them
 * @param rounds the level's roundabouts
 * @returns the gates
 */
function gatesOf(pts: DrivePoint[], spacingM: number, rounds: Round[]): Gate[] {
  const gates: Gate[] = [], count = pts.length;
  for (const round of rounds) {
    const reach = round.radiusM + ENTRY_MARGIN_M;
    const away = (i: number) => Math.hypot(pts[i].x - round.x, pts[i].y - round.y) > reach;
    for (let i = 0; i < count; i++) {
      const prev = (i + count - 1) % count;
      if (away(i) || !away(prev)) continue;
      const next = pts[(i + 1) % count];
      const cross = (pts[i].x - round.x) * (next.y - pts[i].y)
        - (pts[i].y - round.y) * (next.x - pts[i].x);
      const back = Math.round(STOP_LINE_M / spacingM);
      gates.push({ stopIdx: (i - back + count) % count, entryIdx: i, centreX: round.x,
        centreY: round.y, radiusM: round.radiusM, sense: cross >= 0 ? 1 : -1 });
    }
  }
  return gates;
}

/**
 * The speed each point allows: the bends' (sideways acceleration), planned backwards so the car
 * has slowed by then, round the loop twice so the wrap is planned too.
 * @param pts the points (headings set)
 * @param spacingM m between them
 * @param topMps the cruise ceiling, m/s
 * @returns m/s per point
 */
function bendSpeeds(pts: DrivePoint[], spacingM: number, topMps: number): Float64Array {
  const count = pts.length, speeds = new Float64Array(count);
  for (let i = 0; i < count; i++) {
    const before = pts[(i + count - BEND_SPAN) % count].h, after = pts[(i + BEND_SPAN) % count].h;
    const turn = Math.abs(Math.atan2(Math.sin(after - before), Math.cos(after - before)));
    const bend = turn / Math.max(1e-6, 2 * BEND_SPAN * spacingM);
    speeds[i] = Math.min(topMps, bend > 1e-4 ? Math.sqrt(BEND_ACCEL_MS2 / bend) : topMps);
  }
  for (let pass = 0; pass < 2; pass++) {
    for (let i = count - 1; i >= 0; i--) {
      const reach = Math.sqrt(speeds[(i + 1) % count] ** 2 + 2 * SLOW_MS2 * spacingM);
      speeds[i] = Math.min(speeds[i], reach);
    }
  }
  return speeds;
}

/**
 * Makes a loop into a path.
 * @param level the level (its roundabouts)
 * @param loop the loop's data
 * @param topMps the cruise ceiling, m/s
 * @returns the path
 */
export function buildLoopPath(level: Level, loop: LearnerLoop, topMps: number): LoopPath {
  const count = loop.pts.length;
  const pts: DrivePoint[] = loop.pts.map((point, i) => {
    const next = loop.pts[(i + 1) % count];
    const heading = Math.atan2(next[1] - point[1], next[0] - point[0]);
    return { x: point[0], y: point[1], h: heading, R: 0, turn: 0, mu: 1 };
  });
  let total = 0;
  for (let i = 0; i < count; i++) {
    const next = pts[(i + 1) % count];
    total += Math.hypot(next.x - pts[i].x, next.y - pts[i].y);
  }
  const spacingM = total / Math.max(1, count);
  return { pts, n: count, closed: true, total, sp: spacingM, prof: {},
    vBend: bendSpeeds(pts, spacingM, topMps), gates: gatesOf(pts, spacingM, roundsOf(level)),
    parks: loop.parks };
}
