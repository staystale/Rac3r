import { SURFACES } from "../surfaces.ts";
import type { SurfaceId } from "../surfaces.ts";
import { OBJ_X, laneObjects } from "./lab-lanes.ts";
import type { KindBlocks } from "./lab-lanes.ts";
import type { LiquidArea, LiquidLevel } from "../levelliquids.ts";
import type { Board, Cone, Cover, Paint, Patch, Rect, Surface, Zone } from "../types.ts";

// =============================================================================================
// THE SURFACE BOWLING ALLEY, GROWN (?testgrounds2): 25 lanes side by side with no gap, driven WEST
// -> EAST, each pure (boxed: no blend, no inclusions): a lane for EVERY surface in SURFACES (20),
// the dried SALT LAKE's crust (the dakar-6 'playa' look over salt), standing WATER (a scenery water
// cover: the game's own puddle), and the tanker liquids OIL, FUEL and MILK (wear cells the game's
// spills make: their own grip, look and splash). At the east end of each lane a labelled row of
// COLLIDABLE things: every kind of the loose-object tables (cones, tyres, stacks, bales, animals,
// cars, debris, parts, stones, plants), nothing that is only decoration. Intended failure: none -
// a test ground. tools/testgroundscheck.mjs fails on a surface, liquid or kind with no lane.
// =============================================================================================
// m: lanes touch (pitch = height), so the ground reads as one strip of lanes
const LANE_PITCH_M = 14, LANE_Y0 = 296, LANE_X0 = -245, LANE_X1 = 245;
// m: a board names a kind this far north of its lane line (inside the lane's top edge)
const KIND_LABEL_M = 6;
// the lane's look beyond its surface
type LiquidId = 'oil' | 'fuel' | 'milk';
interface AlleySpec {
  id: string;
  surface: SurfaceId;
  kinds: string[];
  liquid?: LiquidId;
  water?: boolean;
  playa?: boolean;
}
const spec = (name: string, kinds: string[], extra: Partial<AlleySpec> = {},
  surface: SurfaceId = name as SurfaceId): AlleySpec => ({ id: name, surface, kinds, ...extra });
// hard -> loose -> cold. A lane's first kinds are the lab's own; the rest are the other loose
// kinds, spread so every lane has a few; the lanes that are about the ground's look or liquid
// carry a block of cones (they show the grip as they scatter).
export const ALLEY_SPECS: AlleySpec[] = [
  spec('lab', ['cone', 'panel', 'mirror']), spec('racetarmac', ['tyrestack', 'spoiler', 'wing']),
  spec('tarmac', ['banger', 'bonnet', 'boot']), spec('concrete', ['caravan', 'wishbone']),
  spec('broken', ['podium', 'strut', 'shaft']), spec('kerb', ['rod', 'engine', 'container']),
  spec('wet', ['tyre', 'pipe']),
  spec('water', ['cone'], { water: true }, 'tarmac'),
  spec('oil', ['cone'], { liquid: 'oil' }, 'tarmac'),
  spec('fuel', ['cone'], { liquid: 'fuel' }, 'tarmac'),
  spec('milk', ['cone'], { liquid: 'milk' }, 'tarmac'),
  spec('dirt', ['bale', 'log']), spec('salt', ['palletstack', 'fencepost']),
  spec('saltlake', ['cone'], { playa: true }, 'salt'),
  spec('gravel', ['pallet', 'stone', 'stonemid', 'stonebig']),
  spec('sand', ['sandbag', 'cactus', 'barrelcactus']), spec('grassShort', ['box', 'mesh']),
  spec('grass', ['cow', 'crate', 'woodrail', 'woodpost']),
  spec('grassLong', ['sheep', 'bin', 'woodchip']), spec('bush', ['tumbleweed', 'skull']),
  spec('mud', ['barrel']), spec('thickMud', ['exhaust', 'bumper']),
  spec('packedSnow', ['chevron', 'flag']), spec('snow', ['tarp', 'cushion']),
  spec('ice', ['tapepost']),
];
export const ALLEY_LANES = ALLEY_SPECS.map((lane, index) =>
  ({ ...lane, y: LANE_Y0 + index * LANE_PITCH_M }));
const BOUNDS: Rect = { x0: -260, x1: 260, y0: 270,
  y1: LANE_Y0 + ALLEY_SPECS.length * LANE_PITCH_M };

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

// a lane about a liquid, water or the salt lake is the ground it lies on, named for what it is (the
// panel's label; the ground's own numbers are unchanged)
const LANE_LABELS: Record<string, string> = { water: 'WATER', oil: 'OIL', fuel: 'FUEL',
  milk: 'MILK', saltlake: 'SALT LAKE' };
const groundOf = (lane: { id: string; surface: SurfaceId }): Surface =>
  LANE_LABELS[lane.id] ? { ...SURFACES[lane.surface], label: LANE_LABELS[lane.id] }
    : SURFACES[lane.surface];
const LANE_ZONES: Zone[] = ALLEY_LANES.map((lane) => ({
  x: (LANE_X0 + LANE_X1) / 2, y: lane.y, w: LANE_X1 - LANE_X0, h: LANE_PITCH_M,
  surface: groundOf(lane), boxed: true, ext: true, lane: lane.id,
}));
const LANE_OBJECTS: Cone[] = ALLEY_LANES.flatMap((lane, i) =>
  laneObjects(lane.kinds, lane.y, i, { startXs: startsOf(lane.kinds), blocks: BLOCKS }));
const PAINT: Paint[] = [{
  kind: 'box', x: (LANE_X0 + LANE_X1) / 2,
  y: (ALLEY_LANES[0].y + ALLEY_LANES[ALLEY_LANES.length - 1].y) / 2,
  w: LANE_X1 - LANE_X0 + 8, h: ALLEY_LANES.length * LANE_PITCH_M + 6, tone: 0.8,
}];

// standing water: the game's scenery water (a cover with water set: puddles.ts), the lane's size
const WATER_COVERS: Cover[] = ALLEY_LANES.filter((lane) => lane.water).map((lane) => ({
  x: (LANE_X0 + LANE_X1) / 2, y: lane.y, w: LANE_X1 - LANE_X0, h: LANE_PITCH_M, cover: 'wet',
  shape: 'rect', water: true,
}));
// oil, fuel and milk lie the length of their lane (laid as wear cells at each start:
// world/levelliquids.ts)
const LIQUIDS: LiquidArea[] = ALLEY_LANES.filter((lane) => lane.liquid).map((lane) => ({
  x: (LANE_X0 + LANE_X1) / 2, y: lane.y, w: LANE_X1 - LANE_X0, h: LANE_PITCH_M,
  kind: lane.liquid!,
}));

// the salt lake's crust: overlapping ellipses of the 'playa' look (render/ground/art.ts) over the
// lane's salt, as dakarplaya.ts lays them on dakar-6; kept inside the lane so its neighbours'
// looks stay theirs. m: the ellipses' width, height and step
const PLAYA_W_M = 26, PLAYA_H_M = 12, PLAYA_STEP_M = 11;
const PLAYA_PATCHES: Patch[] = ALLEY_LANES.filter((lane) => lane.playa).flatMap((lane) => {
  const patches: Patch[] = [];
  for (let x = LANE_X0 + PLAYA_W_M / 2; x <= LANE_X1 - PLAYA_W_M / 2; x += PLAYA_STEP_M) {
    patches.push({ x, y: lane.y, w: PLAYA_W_M, h: PLAYA_H_M, surface: SURFACES.salt,
      art: 'playa' });
  }
  return patches;
});

/**
 * The boards: the title, each lane's name at its start, and each kind's name above its block.
 * @return the boards
 */
function laneBoards(): Board[] {
  const boards: Board[] = [
    { x: -15, y: 282, label: 'SURFACE BOWLING ALLEY  -  drive EAST: every surface, every object' },
  ];
  for (const lane of ALLEY_LANES) {
    const name = groundOf(lane).label!;
    boards.push({ x: LANE_X0 + 18, y: lane.y, label: name + '  >' });
    startsOf(lane.kinds).forEach((startX, i) => {
      boards.push({ x: startX + 4, y: lane.y - KIND_LABEL_M, label: lane.kinds[i].toUpperCase() });
    });
  }
  return boards;
}

/**
 * The grown alley level.
 * @return the level
 */
export function buildAlley2(): LiquidLevel {
  return {
    id: 'bowling-alley', name: 'Surface Bowling Alley',
    coneCount: true,
    base: SURFACES.lab,
    bounds: BOUNDS,
    zones: LANE_ZONES,
    bumps: [],
    covers: WATER_COVERS,
    liquids: LIQUIDS,
    patches: PLAYA_PATCHES,
    paint: PAINT,
    boards: laneBoards(),
    props: [],
    seams: true,
    cones: LANE_OBJECTS,
    spawn: { x: LANE_X0 + 6, y: ALLEY_LANES[0].y, heading: 0 },
  };
}
