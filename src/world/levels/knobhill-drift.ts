import { autoKerbs, createSubtrack } from "../subtrack.ts";
import { venueBuild, venueLap, venueLevel } from "../venue.ts";
import { querySubtrack } from "../tyrewall.ts";
import { KNOBHILL_SPEC } from "./knobhill-venue.ts";
import { driftArmco, driftMarks } from "./driftmarks.ts";
import type { DriftMarkSpec } from "./driftmarks.ts";
import { distToLine } from "../venuegeo.ts";
import type { Barrier, Lane, Level, Point, Subtrack } from "../types.ts";
import type { DriftEvent } from "../driftevent.ts";
// =============================================================================================
// KNOBHILL THE HILL - a parody of Knockhill's drift layout (the British drift championship's
// round there): the SAME ROAD, ground, hills, stands and scenery as Knobhill Circuit
// (knobhill-venue.ts, the venue's own data, not traced again), driven as a drift event. The
// lap is the circuit's, from the pit straight's crest; the JUDGED SECTION is the real one's
// (READ, Drifted's round report: the launch over the blind crest into Duffus Dip's apex, the
// rear clip after it, the right-hander Scotsman, on the throttle toward the end of the section):
// Duffus Dip, Leslie's and Scotsman each with a clipping ring, three cones on the inside and an
// outer zone. The rest of the lap (Butcher's to the hairpin) is the run-back and scores nothing.
// INTENDED FAILURE: Duffus Dip drops away after a crest (speed carries the car wide to the outer
// armco), Leslie's is a gentle bend where the angle runs out, Scotsman needs a late
// transition from Leslie's.
// =============================================================================================
// m: the road's width (the venue's)
const DRIFT_ID = 'knobhill-drift';
export const KNOBHILL_DRIFT_NAME = 'Knobhill The Hill';
// the real judged section in the venue's own real metres: Duffus Dip's first point to Scotsman's
// last (venues/knobhill.ts), where the zones are kept
const SECTION_FROM: Point = [197.5, -255.7];
const SECTION_TO: Point = [415.2, -102.7];
// m of lap before the section's first point still scored (a bend's run-in)
const SECTION_LEAD_M = 10;
// the bends read off the road's own curvature, as Slidden Hill Drift's, down to a 20 deg turn
// (Leslie's is a gentle bend)
// m: how far an armco keeps off a lane's edge
const LANE_CLEAR_M = 1;
const KERB_OPTS = { maxR: 70, exitR: 0, width: 2.0, minTurn: 20, mergeGap: 12 };

/**
 * The bends of the judged section, read off the lap's road.
 * @param sub the lap's road
 * @param scale game m per real m
 * @returns the bends inside the section
 */
function sectionCorners(sub: Subtrack, scale: number) {
  const lapAt = (spot: Point) => querySubtrack(sub, spot[0] * scale, spot[1] * scale).trackDist;
  const from = lapAt(SECTION_FROM) - SECTION_LEAD_M, to = lapAt(SECTION_TO);
  const bare = createSubtrack(sub.pts.map((point): [number, number] => [point.x, point.y]),
    sub.width, sub.sectors, [], true);
  return autoKerbs(bare, KERB_OPTS).filter((corner) =>
    corner.startDist >= from && corner.startDist <= to);
}

/**
 * Armco runs cut where they would cross a lane (the closed-off rallycross branch at Leslie's):
 * the points on a lane, and a metre round it, are dropped and the run is split there.
 * @param runs the armco runs
 * @param lanes the level's lanes
 * @returns the runs with no point on a lane
 */
function cutAtLanes(runs: Barrier[], lanes: Lane[]): Barrier[] {
  const onLane = ([x, y]: Point) => lanes.some((lane) =>
    distToLine(lane.pts, x, y) < lane.width / 2 + LANE_CLEAR_M);
  const out: Barrier[] = [];
  for (const run of runs) {
    let piece: Point[] = [];
    for (const point of run.pts) {
      if (onLane(point)) {
        if (piece.length > 1) out.push({ ...run, pts: piece });
        piece = [];
      } else piece.push(point);
    }
    if (piece.length > 1) out.push({ ...run, pts: piece });
  }
  return out;
}

/**
 * Knobhill Circuit's level with the drift event's ask, rings, cones and armco laid on it.
 * @returns the level
 */
function buildDrift(): Level {
  const level = venueLevel(KNOBHILL_SPEC, 'circuit', DRIFT_ID, KNOBHILL_DRIFT_NAME);
  const sub = level.subtrack!;
  const corners = sectionCorners(sub, venueBuild(KNOBHILL_SPEC).scale);
  const width = sub.width;
  const clipM = width / 2 - 2.4;
  const spec: DriftMarkSpec = { width, armcoOutM: 4.5, armcoRunM: 18, clipM,
    coneOutM: width / 2 + 0.9, outerAtM: -14, outerLateralM: width / 2 - 0.6, outerRadiusM: 2,
    zoneLenM: 30 };
  const marks = driftMarks(sub, corners, spec);
  const event: DriftEvent = { angle: 0.5, clipLateral: clipM, markLateral: spec.coneOutM - 1.2,
    zones: marks.zones };
  return { ...level, paint: [...level.paint, ...marks.paint],
    cones: [...(level.cones || []), ...marks.cones],
    barriers: [...level.barriers, ...cutAtLanes(driftArmco(sub, corners, spec), level.lanes || [])], drift: event };
}

export const KH_DRIFT_LEVELS: Level[] = [
  ({ id: DRIFT_ID, name: KNOBHILL_DRIFT_NAME, venue: 'Knobhill',
    _lap: () => venueLap(KNOBHILL_SPEC, 'circuit'), _build: buildDrift } as Level),
];
