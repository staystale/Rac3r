import { autoKerbs, createSubtrack } from "../subtrack.ts";
import { venueBuild, venueLevel } from "../venue.ts";
import { querySubtrack } from "../tyrewall.ts";
import { distToLine } from "../venuegeo.ts";
import { driftArmco, driftMarks } from "./driftmarks.ts";
import type { DriftMarkSpec } from "./driftmarks.ts";
import type { Barrier, Lane, Level, Point, Subtrack } from "../types.ts";
import type { VenueSpec } from "../venue.ts";
import type { DriftEvent } from "../driftevent.ts";

/** What makes a venue's layout a drift track: its judged section and how its bends are read. */
export interface VenueDrift {
  spec: VenueSpec;
  layout: string;
  id: string;
  name: string;
  // the judged section's first and last point in the venue's real metres
  sectionFrom: Point;
  sectionTo: Point;
  // m of lap before the section's first point still scored (a bend's run-in)
  leadM: number;
  // the bends read off the road's curvature (world/subtrack.ts autoKerbs)
  kerbOpts: { maxR: number; exitR: number; width: number; minTurn: number; mergeGap: number };
}

// m: how far an armco keeps off a lane's edge
const LANE_CLEAR_M = 1;
// the angle the event asks of a driver of full skill, rad (Ebisoo's, MEASURED holdable)
const DRIFT_ANGLE = 0.5;

/**
 * The bends of the judged section, read off the lap's road.
 * @param sub the lap's road
 * @param drift the track's facts
 * @returns the bends inside the section
 */
function sectionCorners(sub: Subtrack, drift: VenueDrift) {
  const scale = venueBuild(drift.spec).scale;
  const lapAt = (spot: Point) => querySubtrack(sub, spot[0] * scale, spot[1] * scale).trackDist;
  const first = lapAt(drift.sectionFrom), last = lapAt(drift.sectionTo);
  // (a section that runs over the lap's line: its bends are those past the first point or
  // before the last)
  const inside = (dist: number) => first <= last ? dist >= first - drift.leadM && dist <= last
    : dist >= first - drift.leadM || dist <= last;
  const bare = createSubtrack(sub.pts.map((point): [number, number] => [point.x, point.y]),
    sub.width, sub.sectors, [], true);
  return autoKerbs(bare, drift.kerbOpts).filter((corner) => inside(corner.startDist));
}

/**
 * Armco runs cut where they would cross a lane (a closed-off branch of the venue): the points
 * on a lane, and a metre round it, are dropped and the run is split there.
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
 * A venue layout's level with a drift event's ask, rings, cones and armco laid on it (the way
 * Slidden Hill Drift is laid on Slidden Hill): the judged section's bends are scored.
 * @param drift the track's facts
 * @returns the level
 */
export function venueDriftLevel(drift: VenueDrift): Level {
  const level = venueLevel(drift.spec, drift.layout, drift.id, drift.name);
  const sub = level.subtrack!, width = sub.width;
  const corners = sectionCorners(sub, drift);
  const clipM = width / 2 - 2.4;
  const spec: DriftMarkSpec = { width, armcoOutM: 4.5, armcoRunM: 18, clipM,
    coneOutM: width / 2 + 0.9, outerAtM: -14, outerLateralM: width / 2 - 0.6, outerRadiusM: 2,
    zoneLenM: 30 };
  const marks = driftMarks(sub, corners, spec);
  const event: DriftEvent = { angle: DRIFT_ANGLE, clipLateral: clipM,
    markLateral: spec.coneOutM - 1.2, zones: marks.zones };
  return { ...level, paint: [...level.paint, ...marks.paint],
    cones: [...(level.cones || []), ...marks.cones],
    barriers: [...(level.barriers || []), ...cutAtLanes(driftArmco(sub, corners, spec),
      level.lanes || [])], drift: event };
}
