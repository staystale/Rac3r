import { SURFACES } from "../surfaces.ts";
import type { SurfaceId } from "../surfaces.ts";
import { OBJ_X, laneObjects } from "./lab-lanes.ts";
import type { KindBlocks } from "./lab-lanes.ts";
import { yardLayout, yardWalls } from "./testgrounds-yard.ts";
import type { Board, Cone, Level, Paint, Rect, Zone } from "../types.ts";

// =============================================================================================
// THE SURFACE BOWLING ALLEY, GROWN (?testgrounds2): a lane for EVERY surface in SURFACES (20),
// 11 m wide, driven WEST -> EAST, pure (boxed: no blend, no inclusions); at the east end of each
// lane a labelled row of the kinds of loose object to drive into (every kind of the loose-object
// tables; the lab's first 21 sit in the lanes they always did). South of the lanes the PROP YARD
// (testgrounds-yard.ts): every solid prop, lamp and barrier kind, each with its name above it.
// Intended failure: none - a test ground. tools/testgroundscheck.mjs fails on a surface or kind
// with no lane or spot.
// =============================================================================================
const BOUNDS: Rect = { x0: -260, x1: 260, y0: 270, y1: 772 };
const LANE_Y0 = 296, LANE_PITCH = 14, LANE_H = 11, LANE_X0 = -245, LANE_X1 = 245;
// m: a board names a kind this far north of its lane line (in the gap between two lanes)
const KIND_LABEL_M = 7;
// [surface, object kinds at the end]: hard -> loose -> cold. A lane's first kinds are the lab's
// own; the rest are the other loose kinds, spread so every lane has a few.
export const ALLEY_LANES = ([
  ['lab', ['cone', 'panel', 'mirror']], ['racetarmac', ['tyrestack', 'spoiler', 'wing']],
  ['tarmac', ['banger', 'bonnet', 'boot']], ['concrete', ['caravan', 'wishbone']],
  ['broken', ['podium', 'strut', 'shaft']], ['kerb', ['rod', 'engine', 'container']],
  ['wet', ['tyre', 'pipe']], ['dirt', ['bale', 'log']], ['salt', ['palletstack', 'fencepost']],
  ['gravel', ['pallet', 'stone', 'stonemid', 'stonebig']],
  ['sand', ['sandbag', 'cactus', 'barrelcactus']], ['grassShort', ['box', 'mesh']],
  ['grass', ['cow', 'crate', 'woodrail', 'woodpost']],
  ['grassLong', ['sheep', 'bin', 'woodchip']], ['bush', ['tumbleweed', 'skull']],
  ['mud', ['barrel']], ['thickMud', ['exhaust', 'bumper']],
  ['packedSnow', ['chevron', 'flag']], ['snow', ['tarp', 'cushion']], ['ice', ['tapepost']],
] satisfies [SurfaceId, string[]][]).map(([surfaceId, kinds], i) =>
  ({ id: surfaceId, kinds, y: LANE_Y0 + i * LANE_PITCH }));

// m along the lane a kind's block takes before the next kind starts (DEFAULT_SLOT_M when absent)
const SLOT_M: Record<string, number> = { cone: 14, tyrestack: 6, banger: 18, caravan: 24,
  podium: 10, container: 16, chevron: 6, flag: 5, tapepost: 12, cow: 10, sheep: 10, tyre: 10 };
const DEFAULT_SLOT_M = 10;
// [columns, rows] of the block of a kind that is not drawn by lab-lanes.ts's own cases
const BLOCKS: KindBlocks = { container: [1, 1], engine: [2, 2], log: [1, 4], pipe: [1, 4],
  palletstack: [2, 2], cactus: [2, 2], barrelcactus: [2, 2], stonebig: [2, 2] };

/**
 * Where each kind of a lane starts: the first at OBJ_X, each next one after the one before.
 * @param kinds the lane's kinds
 * @return x of each kind's block, m
 */
function startsOf(kinds: string[]): number[] {
  const starts: number[] = [];
  let next = OBJ_X;
  for (const kind of kinds) {
    starts.push(next);
    next += SLOT_M[kind] ?? DEFAULT_SLOT_M;
  }
  return starts;
}

const LANE_ZONES: Zone[] = ALLEY_LANES.map((lane) => ({
  x: (LANE_X0 + LANE_X1) / 2, y: lane.y, w: LANE_X1 - LANE_X0, h: LANE_H,
  surface: SURFACES[lane.id], boxed: true, ext: true, lane: lane.id,
}));
const LANE_OBJECTS: Cone[] = ALLEY_LANES.flatMap((lane, i) =>
  laneObjects(lane.kinds, lane.y, i, { startXs: startsOf(lane.kinds), blocks: BLOCKS }));
const PAINT: Paint[] = [{
  kind: 'box', x: (LANE_X0 + LANE_X1) / 2,
  y: (ALLEY_LANES[0].y + ALLEY_LANES[ALLEY_LANES.length - 1].y) / 2,
  w: LANE_X1 - LANE_X0 + 8, h: ALLEY_LANES.length * LANE_PITCH + 6, tone: 0.8,
}];

/**
 * The boards: the title, each lane's surface at its start, and each kind's name above its block.
 * @return the boards
 */
function laneBoards(): Board[] {
  const boards: Board[] = [
    { x: -15, y: 282, label: 'SURFACE BOWLING ALLEY  -  drive EAST: every surface, every object' },
  ];
  for (const lane of ALLEY_LANES) {
    boards.push({ x: LANE_X0 + 18, y: lane.y, label: SURFACES[lane.id].label + '  >' });
    startsOf(lane.kinds).forEach((startX, i) => {
      const kind = lane.kinds[i];
      boards.push({ x: startX + 4, y: lane.y - KIND_LABEL_M, label: kind.toUpperCase() });
    });
  }
  return boards;
}

/**
 * The grown alley level.
 * @return the level
 */
export function buildAlley2(): Level {
  const yard = yardLayout(), walls = yardWalls();
  return {
    id: 'bowling-alley', name: 'Surface Bowling Alley',
    coneCount: true,
    base: SURFACES.lab,
    bounds: BOUNDS,
    zones: LANE_ZONES,
    bumps: [],
    covers: [],
    paint: PAINT,
    boards: [...laneBoards(), ...yard.boards, ...walls.boards],
    props: yard.props,
    lamps: yard.lamps,
    barriers: walls.barriers,
    seams: true,
    cones: LANE_OBJECTS,
    spawn: { x: LANE_X0 + 6, y: ALLEY_LANES[0].y, heading: 0 },
  };
}
