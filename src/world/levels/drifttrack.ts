import { SURFACES } from "../surfaces.ts";
import { createSubtrack, autoKerbs } from "../subtrack.ts";
import { alongTrack } from "../trackalong.ts";
import type { Point, Sector, Zone, Prop, Paint, Board, Cone, Barrier, Level } from "../types.ts";
import type { DriftEvent } from "../driftevent.ts";
import { EBISOO_MISTAKES, EBISOO_PROFILE } from "./driftprofile.ts";
// =============================================================================================
// EBISOO MINIMART - the DRIFT TRACK (?drift, docs/specs/drift.md): a twisty tarmac drift course in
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
export const EBISOO_HALF: [string, number, number?][] = [
  ['straight', 140], ['arc', 40, 60], ['arc', 28, -70], ['arc', 28, 80], ['arc', 26, -60],
  ['arc', 26, 75], ['arc', 22, 95],
];
// the whole layout scaled (real drift venues run tighter than the racing circuits: x 1.3 puts the
// hairpin at R 34 m and the lap at ~1.1 km)
export const EBISOO_SCALE = 1;
// m: the spacing of the road's points, and how far into the first straight the line is drawn
const POINT_STEP_M = 3, START_INTO_STRAIGHT_M = 80;

/**
 * The road's points from the half-lap segments: exact arcs, the second half the first turned half
 * round, the start moved into the first straight.
 * @returns the closed loop's points, m
 */
function loopPoints(): Point[] {
  const pts: Point[] = [];
  let posX = 0, posY = 0, heading = 0;
  for (let rep = 0; rep < 2; rep++) {
    for (const [kind, size, turnDeg] of EBISOO_HALF) {
      const length = kind === 'straight' ? size * EBISOO_SCALE
        : Math.abs(turnDeg ?? 0) * Math.PI / 180 * size * EBISOO_SCALE;
      const count = Math.max(1, Math.round(length / POINT_STEP_M));
      const step = length / count;
      const turn = kind === 'straight' ? 0 : (turnDeg ?? 0) * Math.PI / 180 / count;
      for (let i = 0; i < count; i++) {
        pts.push([posX, posY]);
        heading += turn / 2;
        posX += Math.cos(heading) * step;
        posY += Math.sin(heading) * step;
        heading += turn / 2;
      }
    }
  }
  const skip = Math.round(START_INTO_STRAIGHT_M / POINT_STEP_M);
  // (centred on the origin: the level's floor is square about it)
  const allX = pts.map((point) => point[0]), allY = pts.map((point) => point[1]);
  const midX = (Math.min(...allX) + Math.max(...allX)) / 2;
  const midY = (Math.min(...allY) + Math.max(...allY)) / 2;
  const centred = pts.map((point): Point =>
    [+(point[0] - midX).toFixed(2), +(point[1] - midY).toFixed(2)]);
  return [...centred.slice(skip), ...centred.slice(0, skip)];
}
export const EBISOO_APEXES: Point[] = loopPoints();
// the drift angle the event asks of a driver of full skill, rad (MEASURED to be holdable on the
// course's bends: docs/specs/drift.md)
export const EBISOO_ANGLE = 0.5;

const SECTORS: Sector[] = [{ startDist: 0, endDist: 1e9, surface: SURFACES.racetarmac }];
// the kerbs and bends read off the road's own curvature
const KERB_OPTS = { maxR: 60, exitR: 0, width: 2.0, minTurn: 25, mergeGap: 25 };
const BARE = createSubtrack(EBISOO_APEXES, EBISOO_WIDTH, SECTORS, [], true);
const CORNERS = autoKerbs(BARE, KERB_OPTS);
export const EBISOO_SUBTRACK = createSubtrack(EBISOO_APEXES, EBISOO_WIDTH, SECTORS, CORNERS, true);

// m past the road's edge: the armco
const ARMCO_OUT_M = 4.5;
// the clipping ring's offset in from the road's middle (the paint, where a clip counts) and
// the cones' just past the road's inside edge (a car that clips the ring does not hit them)
export const EBISOO_CLIP_M = EBISOO_WIDTH / 2 - 2.4;
const CONE_OUT_M = EBISOO_WIDTH / 2 + 0.9;
// the OUTER clipping zones (the judges' outer line): this far before each apex, this far off the
// middle toward the bend's outside (0.6 m in from the road's edge), this wide
const OUTER_AT_M = -14, OUTER_LATERAL_M = EBISOO_WIDTH / 2 - 0.6, OUTER_R_M = 2;
// m the armco runs on past each bend's ends
const ARMCO_RUN_M = 18;

// a corner's side of the road: the outside is the side away from the bend's inside kerb
const outerSide = (side: string) => (side === 'left' ? -1 : 1);

/** The armco on the outside of every bend. */
function armcoRuns(): Barrier[] {
  const half = EBISOO_WIDTH / 2;
  return CORNERS.map((corner) => ({ kind: 'armco',
    pts: alongTrack(EBISOO_SUBTRACK, corner.startDist - ARMCO_RUN_M,
      corner.endDist + ARMCO_RUN_M, outerSide(corner.side) * (half + ARMCO_OUT_M), 3) }));
}

// the apex of each bend (its kerb's middle) as a distance along the lap
const apexOf = (corner: { startDist: number; endDist: number }) =>
  (corner.startDist + (corner.endDist < corner.startDist ? corner.endDist
    + EBISOO_SUBTRACK.totalDist : corner.endDist)) / 2 % EBISOO_SUBTRACK.totalDist;

/** The clipping zones: a ring of paint and three cones on the inside of each bend's apex. */
function clipMarks(): { paint: Paint[]; cones: Cone[]; zones: NonNullable<DriftEvent['zones']> } {
  const paint: Paint[] = [], cones: Cone[] = [], zones: NonNullable<DriftEvent['zones']> = [];
  for (const corner of CORNERS) {
    const apex = apexOf(corner), inside = -outerSide(corner.side);
    const [centre] = alongTrack(EBISOO_SUBTRACK, apex, apex, inside * EBISOO_CLIP_M, 1);
    paint.push({ kind: 'ring', x: centre[0], y: centre[1], r: 2.2, lw: 0.4, tone: 0.85 });
    for (const shift of [-2.5, 0, 2.5]) {
      const dist = (apex + shift + EBISOO_SUBTRACK.totalDist) % EBISOO_SUBTRACK.totalDist;
      const [spot] = alongTrack(EBISOO_SUBTRACK, dist, dist, inside * CONE_OUT_M, 1);
      cones.push({ x: spot[0], y: spot[1] });
    }
    zones.push({ at: apex, len: 30, clip: 3, outerAt: OUTER_AT_M, outerLateral: -OUTER_LATERAL_M,
      outerR: OUTER_R_M });
  }
  return { paint, cones, zones };
}

const MARKS = clipMarks();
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
  barriers: armcoRuns(),
  cones: MARKS.cones,
  drift: EBISOO_EVENT,
  spawn: { x: SPAWN_AT[0], y: SPAWN_AT[1], heading: HEAD },
} as Level;
