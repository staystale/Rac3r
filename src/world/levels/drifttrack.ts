import { SURFACES } from "../surfaces.ts";
import { createSubtrack, autoKerbs } from "../subtrack.ts";
import { alongTrack } from "../trackalong.ts";
import type { Point, Sector, Zone, Prop, Paint, Board, Level } from "../types.ts";
import type { DriftEvent } from "../driftevent.ts";
import { EBISOO_MISTAKES, EBISOO_PROFILE } from "./driftprofile.ts";
import { driftArmco, driftLayoutPoints, driftMarks } from "./driftmarks.ts";
import type { DriftMarkSpec, DriftPiece } from "./driftmarks.ts";
// =============================================================================================
// EBISOO MINIMART - the DRIFT TRACK (docs/specs/drift.md): a twisty tarmac drift course in
// the style of a Japanese touge-and-circuit drift venue (Ebisu Minami): a long fast entry
// straight, a sweeping right (T1) into a linked S-section down the east side (two bends the
// other way), a hairpin at the south-east end, linked bends back along the middle, a second
// S-section on the west side and a last right onto the start straight. Clockwise, 12 m of
// tarmac, ~1.3 km. Parody of Ebisu Minami (the naming rule: a pun on the real name).
// CONTENTS: the road (apexes: the shape is these numbers), kerbs on every tight bend (autoKerbs),
// an armco run on the OUTSIDE of every bend, clipping zones (a ring of paint and a cone cluster
// on the inside of each bend's apex = the points a drift event scores, level.drift.zones), a
// start gantry, grandstand, pylons and a paddock apron.
// INTENDED FAILURE: the fast entry into T1 (carrying speed into the first bend), the hairpin (the
// angle runs out) and the linked changes of direction (a late flick spins).
// =============================================================================================
// m: the road's width
export const EBISOO_WIDTH = 12;
// THE LAYOUT AS DATA: half a lap as segments - a straight (m) or an arc (radius m, turn deg: + is a
// right-hander, - a left) - driven twice, the second time turned half round: any half lap that
// turns 180 deg in all closes into a loop (point-symmetric: the entry straight is the back
// straight too). Move a corner by changing its numbers.
export const EBISOO_HALF: DriftPiece[] = [
  ['straight', 140], ['arc', 40, 60], ['arc', 28, -70], ['arc', 28, 80], ['arc', 26, -60],
  ['arc', 26, 75], ['arc', 22, 95],
];
// the whole layout scaled (real drift venues run tighter than the racing circuits: x 1.3 puts the
// hairpin at R 34 m and the lap at ~1.1 km)
export const EBISOO_SCALE = 1;
// m: the spacing of the road's points, and how far into the first straight the line is drawn
const POINT_STEP_M = 3, START_INTO_STRAIGHT_M = 80;

export const EBISOO_APEXES: Point[] = driftLayoutPoints(EBISOO_HALF, 2, EBISOO_SCALE,
  POINT_STEP_M, START_INTO_STRAIGHT_M);
// the drift angle the event asks of a driver of full skill, rad (MEASURED to be holdable on the
// course's bends: docs/specs/drift.md)
export const EBISOO_ANGLE = 0.5;

const SECTORS: Sector[] = [{ startDist: 0, endDist: 1e9, surface: SURFACES.racetarmac }];
// the kerbs and bends read off the road's own curvature
const KERB_OPTS = { maxR: 60, exitR: 0, width: 2.0, minTurn: 25, mergeGap: 25 };
const BARE = createSubtrack(EBISOO_APEXES, EBISOO_WIDTH, SECTORS, [], true);
const CORNERS = autoKerbs(BARE, KERB_OPTS);
export const EBISOO_SUBTRACK = createSubtrack(EBISOO_APEXES, EBISOO_WIDTH, SECTORS, CORNERS, true);

// the marks' numbers: the armco 4.5 m past the road's edge, the clipping ring in from the middle
// and the cones just past the road's inside edge (a car that clips the ring does not hit them),
// the OUTER clipping zone 14 m before each apex 0.6 m in from the road's edge
export const EBISOO_CLIP_M = EBISOO_WIDTH / 2 - 2.4;
const CONE_OUT_M = EBISOO_WIDTH / 2 + 0.9;
const MARK_SPEC: DriftMarkSpec = { width: EBISOO_WIDTH, armcoOutM: 4.5, armcoRunM: 18,
  clipM: EBISOO_CLIP_M, coneOutM: CONE_OUT_M, outerAtM: -14, outerLateralM: EBISOO_WIDTH / 2 - 0.6,
  outerRadiusM: 2, zoneLenM: 30 };

const MARKS = driftMarks(EBISOO_SUBTRACK, CORNERS, MARK_SPEC);
const START = alongTrack(EBISOO_SUBTRACK, 0, 0, 0, 1)[0];
const HEAD = EBISOO_SUBTRACK.pts[0].heading;

// (a car whose middle is past the road's edge by the cones' offset less its half width is on them)
export const EBISOO_EVENT: DriftEvent = { angle: EBISOO_ANGLE, clipLateral: EBISOO_CLIP_M,
  markLateral: CONE_OUT_M - 1.2, zones: MARKS.zones,
  profile: EBISOO_PROFILE, mistakes: EBISOO_MISTAKES };

const PROPS: Prop[] = [
  { kind: 'gantry', x: START[0], y: START[1], wid: 16, rot: Math.PI / 2 },
  { kind: 'grandstand', x: START[0] + 30, y: START[1] - 30, w: 56, h: 8, rot: 0 },
  { kind: 'pylon', x: START[0] - 40, y: START[1] - 12 },
  { kind: 'pylon', x: START[0] + 90, y: START[1] - 12 },
];
const PAINT: Paint[] = [
  { kind: 'chequered', x: START[0], y: START[1], len: 1.6, wid: 12, rot: HEAD },
  ...MARKS.paint,
];
const BOARDS: Board[] = [{ x: START[0], y: START[1] + 10, label: 'FINISH' }];
// the paddock apron beside the start straight
const ZONES: Zone[] = [
  { x: START[0] + 30, y: START[1] - 16, w: 200, h: 8, surface: SURFACES.tarmac },
];

const BACK_M = 10;
const SPAWN_AT = alongTrack(EBISOO_SUBTRACK, EBISOO_SUBTRACK.totalDist - BACK_M,
  EBISOO_SUBTRACK.totalDist - BACK_M, 0, 1)[0];

// the floor: the road's box and this margin all round, m
const FLOOR_MARGIN_M = 100;
const ROAD_X = EBISOO_APEXES.map((point) => point[0]);
const ROAD_Y = EBISOO_APEXES.map((point) => point[1]);
const BOUNDS = { x0: Math.min(...ROAD_X) - FLOOR_MARGIN_M, x1: Math.max(...ROAD_X) + FLOOR_MARGIN_M,
  y0: Math.min(...ROAD_Y) - FLOOR_MARGIN_M, y1: Math.max(...ROAD_Y) + FLOOR_MARGIN_M };

export const EBISOO_NAME = 'Ebisoo Minimart';
export const EBISOO_LEVEL: Level = {
  id: 'ebisoo', name: EBISOO_NAME,
  base: SURFACES.grassShort,
  bounds: BOUNDS,
  subtrack: EBISOO_SUBTRACK,
  zones: ZONES, bumps: [], paint: PAINT, boards: BOARDS, props: PROPS,
  seams: false,
  barriers: driftArmco(EBISOO_SUBTRACK, CORNERS, MARK_SPEC),
  cones: MARKS.cones,
  drift: EBISOO_EVENT,
  spawn: { x: SPAWN_AT[0], y: SPAWN_AT[1], heading: HEAD },
} as Level;
