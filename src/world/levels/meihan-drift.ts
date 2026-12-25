import { SURFACES } from "../surfaces.ts";
import { createSubtrack, autoKerbs } from "../subtrack.ts";
import { alongTrack } from "../trackalong.ts";
import { driftArmco, driftLayoutPoints, driftMarks } from "./driftmarks.ts";
import type { DriftMarkSpec, DriftPiece } from "./driftmarks.ts";
import { trackKit } from "./kit.ts";
import type { Point, Sector, Zone, Prop, Paint, Board, Barrier, Level } from "../types.ts";
import type { DriftEvent } from "../driftevent.ts";
// =============================================================================================
// MAYHEM SPORTSLAND - a SHORT JAPANESE DRIFT COURSE at full size, a parody of Meihan Sportsland
// (Nara), the Kansai grassroots drift circuit: a straight to turn in on, a long wall-ride into the
// first corner, a long left-hand sweeper held through, a flick right-left, a hairpin and a
// sweeping last bend back onto the straight. Counter-clockwise (the bends are left-handers).
// LAYOUT SOURCE: OpenStreetMap has no way for the venue (searched by name and by sport in the
// Nara region), so the road is laid by hand as data in Ebisoo Minimart's style (straights and
// arcs) from the published description of the venue's drift course: the first corner and the long
// left sweeper held through it are the venue's; the lengths, radii and the rest of the corners
// are EST, so this is a drift course in its spirit, not a survey.
// CONTENTS: the road (the pieces below: the shape is these numbers), kerbs on every tight bend,
// armco on the outside of every bend and a concrete wall on the outside of the first corner (the
// wall-ride), a clipping ring and three cones on the inside of every apex (level.drift.zones),
// the start gantry, grandstand, paddock apron, floodlights, crowds on the banks and marshals.
// INTENDED FAILURE: carrying the entry speed into the wall at the first corner, a sweeper that
// closes if the angle is lost, and the flick right-left that spins on a late change of direction.
// =============================================================================================
// m: the road's width
export const MAYHEM_WIDTH = 12;
// THE LAYOUT AS DATA: one full lap, counter-clockwise: a straight (m) or an arc (radius m, turn
// deg: + is a right-hander, - a left). The first and the fourth straight are SOLVED so the loop
// closes (tools/scratch/n25-close.mjs); change another number and run it again.
export const MAYHEM_PIECES: DriftPiece[] = [
  ['straight', 178.57], ['arc', 42, -90], ['arc', 65, -90], ['straight', 45], ['arc', 32, 48],
  ['arc', 30, -82], ['straight', 102.21], ['arc', 30, -95], ['arc', 58, -50],
];
// m: the spacing of the road's points, and how far into the first straight the line is drawn
const POINT_STEP_M = 3, START_INTO_STRAIGHT_M = 100;
export const MAYHEM_APEXES: Point[] = driftLayoutPoints(MAYHEM_PIECES, 1, 1, POINT_STEP_M,
  START_INTO_STRAIGHT_M);
// the drift angle the event asks of a driver of full skill, rad (Ebisoo's, MEASURED holdable:
// docs/specs/drift.md)
export const MAYHEM_ANGLE = 0.5;

const SECTORS: Sector[] = [{ startDist: 0, endDist: 1e9, surface: SURFACES.racetarmac }];
const KERB_OPTS = { maxR: 70, exitR: 0, width: 2.0, minTurn: 25, mergeGap: 25 };
const BARE = createSubtrack(MAYHEM_APEXES, MAYHEM_WIDTH, SECTORS, [], true);
const CORNERS = autoKerbs(BARE, KERB_OPTS);
export const MAYHEM_SUBTRACK = createSubtrack(MAYHEM_APEXES, MAYHEM_WIDTH, SECTORS, CORNERS,
  true);

// the marks (Ebisoo's numbers: a ring in 2.4 m from the edge, cones just past the inside edge,
// the outer zone 14 m before the apex)
const CLIP_M = MAYHEM_WIDTH / 2 - 2.4;
const MARK_SPEC: DriftMarkSpec = { width: MAYHEM_WIDTH, armcoOutM: 4.5, armcoRunM: 18,
  clipM: CLIP_M, coneOutM: MAYHEM_WIDTH / 2 + 0.9, outerAtM: -14,
  outerLateralM: MAYHEM_WIDTH / 2 - 0.6, outerRadiusM: 2, zoneLenM: 30 };
const MARKS = driftMarks(MAYHEM_SUBTRACK, CORNERS, MARK_SPEC);

// the WALL-RIDE: the first corner's outside is a concrete wall this far past the road's edge, m
const WALL_OUT_M = 3.5;
/** The armco on every bend, the first bend's a concrete wall (the wall-ride). */
function barriers(): Barrier[] {
  const runs = driftArmco(MAYHEM_SUBTRACK, CORNERS, MARK_SPEC);
  const first = CORNERS.findIndex((corner) => corner.startDist > 0);
  const corner = CORNERS[first];
  const half = MAYHEM_WIDTH / 2;
  runs[first] = { kind: 'jersey', pts: alongTrack(MAYHEM_SUBTRACK, corner.startDist - 10,
    corner.endDist + 10, (corner.side === 'left' ? -1 : 1) * (half + WALL_OUT_M), 3) };
  return runs;
}

const START = alongTrack(MAYHEM_SUBTRACK, 0, 0, 0, 1)[0];
const HEAD = MAYHEM_SUBTRACK.pts[0].heading;
export const MAYHEM_EVENT: DriftEvent = { angle: MAYHEM_ANGLE, clipLateral: CLIP_M,
  markLateral: MARK_SPEC.coneOutM - 1.2, zones: MARKS.zones };

const KIT = trackKit(MAYHEM_SUBTRACK, 1996);
// m past the lap's own length: the dressing along the lap is placed by distance and offset
const TOTAL = MAYHEM_SUBTRACK.totalDist;
const PROPS: Prop[] = [
  { kind: 'gantry', x: START[0], y: START[1], wid: 16, rot: Math.PI / 2 },
  { kind: 'grandstand', x: START[0] + 30, y: START[1] + 30, w: 56, h: 8, rot: 0 },
  { kind: 'pylon', x: START[0] - 40, y: START[1] + 12 },
  { kind: 'pylon', x: START[0] + 90, y: START[1] + 12 },
  KIT.prop(TOTAL - 60, 22, { kind: 'board', label: 'MAYHEM SPORTSLAND' }),
  KIT.prop(260, 20, { kind: 'board', label: 'KUM TYRES' }),
  ...CORNERS.map((corner) => KIT.prop((corner.startDist + corner.endDist) / 2,
    (corner.side === 'left' ? -1 : 1) * 17, { kind: 'marshal' })),
].filter((prop) => prop.kind === 'gantry' || prop.kind === 'grandstand'
  || KIT.clear(prop.x, prop.y, 3));
const PAINT: Paint[] = [
  { kind: 'chequered', x: START[0], y: START[1], len: 1.6, wid: MAYHEM_WIDTH, rot: HEAD },
  ...MARKS.paint,
];
const BOARDS: Board[] = [{ x: START[0], y: START[1] - 10, label: 'FINISH' }];
// the paddock apron beside the start straight (the outside of a counter-clockwise lap)
const ZONES: Zone[] = [
  { x: START[0] + 30, y: START[1] + 16, w: 200, h: 8, surface: SURFACES.tarmac },
];

const BACK_M = 10;
const SPAWN_AT = alongTrack(MAYHEM_SUBTRACK, TOTAL - BACK_M, TOTAL - BACK_M, 0, 1)[0];

// the floor: the road's box and this margin all round, m
const FLOOR_MARGIN_M = 100;
const ROAD_X = MAYHEM_APEXES.map((point) => point[0]);
const ROAD_Y = MAYHEM_APEXES.map((point) => point[1]);
const BOUNDS = { x0: Math.min(...ROAD_X) - FLOOR_MARGIN_M, x1: Math.max(...ROAD_X) + FLOOR_MARGIN_M,
  y0: Math.min(...ROAD_Y) - FLOOR_MARGIN_M, y1: Math.max(...ROAD_Y) + FLOOR_MARGIN_M };

export const MAYHEM_NAME = 'Mayhem Sportsland';
export const MAYHEM_LEVEL: Level = {
  id: 'mayhem-drift', name: MAYHEM_NAME,
  base: SURFACES.grassShort,
  bounds: BOUNDS,
  subtrack: MAYHEM_SUBTRACK,
  zones: ZONES, bumps: [], paint: PAINT, boards: BOARDS, props: PROPS,
  seams: false,
  barriers: barriers(),
  cones: MARKS.cones,
  drift: MAYHEM_EVENT,
  spawn: { x: SPAWN_AT[0], y: SPAWN_AT[1], heading: HEAD },
} as Level;
