import { solidsFromProps } from "../barriers.ts";
import { SURFACES } from "../surfaces.ts";
import { createSubtrack, autoKerbs } from "../subtrack.ts";
import { alongTrack } from "../trackalong.ts";
import { driftArmco, driftMarks } from "./driftmarks.ts";
import type { DriftMarkSpec } from "./driftmarks.ts";
import { SH_SUBTRACK, SH_START, SH_PADDOCK, SH_PROPS, SH_TYREWALL, SH_STARTWALL, SH_BUMPS }
  from "./slidden-hill.ts";
import type { Sector, Paint, Board, Prop, Level } from "../types.ts";
import type { DriftEvent } from "../driftevent.ts";
// =============================================================================================
// SLIDDEN HILL DRIFT - a parody of Lydden Hill's drift days (the British drift championship runs
// on the venue's tarmac): the SAME ROAD, hill, banks, tyre walls, paddock and scenery as Slidden
// Hill (slidden-hill.ts), driven as a drift event: the whole lap on tarmac (the Chessons gravel
// and the gravel run are tarmac here, no joker), the lap run from Paddock Hill round Chessons,
// Devil's Elbow, North Bend and Hairy Hill. The bends the drift event scores are read off the
// road's own curvature (autoKerbs, as Ebisoo Minimart's), each with a clipping ring and three
// cones on the inside and an outer zone.
// INTENDED FAILURE: the wide, fast Paddock Hill and Chessons bends need speed for the angle (a
// slow entry closes the slide), Devil's Elbow almost doubles back (the angle runs out), and the
// downhill of Hairy Hill carries the speed past the clip.
// =============================================================================================
// m: the road's width (Slidden Hill's)
const WIDTH_M = SH_SUBTRACK.width;
const SECTORS: Sector[] = [{ startDist: 0, endDist: 1e9, surface: SURFACES.racetarmac }];
const POINTS = SH_SUBTRACK.pts.map((point): [number, number] => [point.x, point.y]);
// the bends read off the road's own curvature, as Ebisoo Minimart's, the weak ones (under 40 deg
// of turn: the kinks before Paddock Hill and the last bend) left unscored
const KERB_OPTS = { maxR: 60, exitR: 0, width: 2.0, minTurn: 40, mergeGap: 25 };
const BARE = createSubtrack(POINTS, WIDTH_M, SECTORS, [], true);
const CORNERS = autoKerbs(BARE, KERB_OPTS);
export const SLIDDEN_DRIFT_SUBTRACK = createSubtrack(POINTS, WIDTH_M, SECTORS, CORNERS, true);

// the marks: Ebisoo's numbers on this road's width
const CLIP_M = WIDTH_M / 2 - 2.4;
const MARK_SPEC: DriftMarkSpec = { width: WIDTH_M, armcoOutM: 4.5, armcoRunM: 18,
  clipM: CLIP_M, coneOutM: WIDTH_M / 2 + 0.9, outerAtM: -14, outerLateralM: WIDTH_M / 2 - 0.6,
  outerRadiusM: 2, zoneLenM: 30 };
const MARKS = driftMarks(SLIDDEN_DRIFT_SUBTRACK, CORNERS, MARK_SPEC);
// the angle the event asks of a driver of full skill, rad (Ebisoo's, MEASURED holdable)
const ANGLE = 0.5;
export const SLIDDEN_DRIFT_EVENT: DriftEvent = { angle: ANGLE, clipLateral: CLIP_M,
  markLateral: MARK_SPEC.coneOutM - 1.2, zones: MARKS.zones };

const START = alongTrack(SLIDDEN_DRIFT_SUBTRACK, 0, 0, 0, 1)[0];
const HEAD = SLIDDEN_DRIFT_SUBTRACK.pts[0].heading;
// Slidden Hill's own scenery; its start-lane gantry is replaced by one over the lap's line
const PROPS: Prop[] = [
  ...SH_PROPS.filter((prop) => prop.kind !== 'gantry'),
  { kind: 'gantry', x: START[0], y: START[1], wid: 18, rot: HEAD + Math.PI / 2 },
];
const PAINT: Paint[] = [
  { kind: 'chequered', x: START[0], y: START[1], len: 1.6, wid: WIDTH_M, rot: HEAD },
  ...MARKS.paint,
];
const BOARDS: Board[] = [];
const BACK_M = 10;
const SPAWN_AT = alongTrack(SLIDDEN_DRIFT_SUBTRACK, SLIDDEN_DRIFT_SUBTRACK.totalDist - BACK_M,
  SLIDDEN_DRIFT_SUBTRACK.totalDist - BACK_M, 0, 1)[0];

export const SLIDDEN_DRIFT_NAME = 'Slidden Hill Drift';
export const SLIDDEN_DRIFT_LEVEL: Level = {
  id: 'slidden-drift', name: SLIDDEN_DRIFT_NAME,
  base: SURFACES.grass,
  subtrack: SLIDDEN_DRIFT_SUBTRACK,
  camber: { maxDeg: 2, refR: 60, crown: 0.02, edge: 6, sections: [] },
  zones: [],
  bumps: SH_BUMPS,
  paint: PAINT, boards: BOARDS, seams: false,
  lanes: [SH_START, SH_PADDOCK],
  props: PROPS,
  solids: solidsFromProps(PROPS),
  cones: [...SH_TYREWALL, ...SH_STARTWALL, ...MARKS.cones],
  barriers: driftArmco(SLIDDEN_DRIFT_SUBTRACK, CORNERS, MARK_SPEC),
  drift: SLIDDEN_DRIFT_EVENT,
  spawn: { x: SPAWN_AT[0], y: SPAWN_AT[1], heading: HEAD },
} as Level;
