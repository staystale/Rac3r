import { SURFACES } from "../surfaces.ts";
import type { SurfaceId } from "../surfaces.ts";
import { prepBumps } from "../terrain.ts";
import { ROUGH_BUSHES } from "./bushes.ts";
import { FIX } from "../../core/fixes.ts";
import { laneObjects } from "./lab-lanes.ts";
import { buildAlley2 } from "./testgrounds-alley.ts";
import { buildRough2 } from "./testgrounds-rough.ts";
import type { Rect, Zone, Cone, Bump, Paint, Board, Level } from "../types.ts";

// =============================================================================================
// THE LAB'S TWO SISTER TEST GROUNDS (requirement: add some of every object laid out nicely ready to
// test crash into, strips of all the different tarmacs with the objects at the end of the lanes,
// and an off-road test area with test hills, grass and dirt with active terrain; later: split the
// Lab into smaller maps - the four main squares "OG Lab", the surface strips with objects
// "Surface Bowling Alley", the off-road area its own level). They were the Lab's south extension;
// each is now its own level on the lab floor, at the same world coordinates:
//   y 290..526  SURFACE BOWLING ALLEY: one lane per surface (17), 11 m wide, 460 m long, driven
//               WEST -> EAST; at the east end of each, one object kind (two kinds where 21 kinds
//               meet 17 lanes) laid out to drive into. Boxed: no blend, no inclusions, so each
//               stays pure. Intended failure: none - a test ground.
//   y 548..732  THE ROUGH PATCH: grass with long grass, a mud bog, sand, gravel, a dirt loop round
//               it and a dirt straight with jumps, plus hills and hollows. Grass / dirt / mud /
//               sand carry the natural terrain (NAT_SURF) and all of it wears (the wear map).
//               Intended failure: none - a test ground.
const ALLEY_BOUNDS: Rect = { x0: -260, x1: 260, y0: 270, y1: 540 };
const ROUGH_BOUNDS: Rect = { x0: -260, x1: 260, y0: 530, y1: 740 };
const LANE_Y0 = 296, LANE_PITCH = 14, LANE_H = 11, LANE_X0 = -245, LANE_X1 = 215;
// [surface, object kinds at the end] - hard -> loose -> cold. Mixed pairs: exhaust + bumper,
// chevron + flag, cow + crate, sheep + bin (S-C: the animals FIRST, so you can hit one clean).
export const LAB_LANES = ([
  ['lab', ['cone']], ['racetarmac', ['tyrestack']], ['tarmac', ['banger']],
  ['concrete', ['caravan']], ['broken', ['podium']],
  ['wet', ['tyre']], ['dirt', ['bale']], ['gravel', ['pallet']], ['sand', ['sandbag']],
  ['grassShort', ['box']], ['grass', ['cow', 'crate']],
  ['grassLong', ['sheep', 'bin']], ['mud', ['barrel']], ['thickMud', ['exhaust', 'bumper']],
  ['packedSnow', ['chevron', 'flag']],
  ['snow', ['tarp']], ['ice', ['tapepost']],
] satisfies [SurfaceId, string[]][]).map(([surfaceId, kinds], i) =>
  ({ id: surfaceId, kinds, y: LANE_Y0 + i * LANE_PITCH }));
const LAB_LANE_ZONES: Zone[] = LAB_LANES.map((lane) => ({
  x: (LANE_X0 + LANE_X1) / 2, y: lane.y, w: LANE_X1 - LANE_X0, h: LANE_H,
  surface: SURFACES[lane.id], boxed: true, ext: true, lane: lane.id,
}));
const LAB_CRASH_OBJECTS: Cone[] = LAB_LANES.flatMap((lane, i) =>
  laneObjects(lane.kinds, lane.y, i));
// the OFF-ROAD AREA (first listed wins: the small features before the grass they sit in)
const OR_Y = 640;
const LAB_OFFROAD_ZONES: Zone[] = [
  // MUD HILLS (K12, passed 11-03: 4x4 vs 2WD in mud): the west hill (3.5 m, ~20 % at its steepest)
  // in MUD, the middle hill (2.2 m, ~16 %) in THICK MUD
  { x: -60, y: 688, w: 60, h: 60, surface: SURFACES.mud, rounded: true },
  { x: 60, y: 690, w: 48, h: 48, surface: SURFACES.thickMud, rounded: true },
  // the bog's deep middle
  { x: -20, y: OR_Y, w: 16, h: 12, surface: SURFACES.thickMud },
  // MUD BOG
  { x: -20, y: OR_Y, w: 40, h: 30, surface: SURFACES.mud },
  // DIRT STRAIGHT with the jumps
  { x: 0, y: 600, w: 200, h: 8, surface: SURFACES.dirt },
  // DIRT LOOP round the area: north,
  { x: 0, y: 558, w: 488, h: 8, surface: SURFACES.dirt },
  //   south,
  { x: 0, y: 722, w: 488, h: 8, surface: SURFACES.dirt },
  //   west,
  { x: -240, y: OR_Y, w: 8, h: 172, surface: SURFACES.dirt },
  //   east
  { x: 240, y: OR_Y, w: 8, h: 172, surface: SURFACES.dirt },
  // LONG GRASS meadow (west)
  { x: -168, y: OR_Y, w: 136, h: 140, surface: SURFACES.grassLong },
  // SAND (east; dunes from NAT_SURF whoops)
  { x: 196, y: 598, w: 64, h: 52, surface: SURFACES.sand },
  // GRAVEL
  { x: 196, y: 682, w: 64, h: 52, surface: SURFACES.gravel },
  // the rest: GRASS (rolling natural terrain)
  { x: 0, y: OR_Y, w: 496, h: 184, surface: SURFACES.grass },
].map((zone) => ({ ...zone, ext: true }));
const LAB_OFFROAD_BUMPS: Bump[] = [
  // the straight: a launch ramp ...
  { kind: 'ramp', x: -40, y: 600, rot: 0, len: 14, wid: 8, h: 1.2 },
  // ... then a table top
  { kind: 'table', x: 40, y: 600, rot: 0, len: 24, wid: 9, h: 1.0 },
  // HILLS
  { kind: 'hump', x: -60, y: 688, r: 28, h: 3.5 },
  { kind: 'hump', x: 60, y: 690, r: 22, h: 2.2 },
  // the big one
  { kind: 'hump', x: 130, y: 676, r: 30, h: 5.0 },
  { kind: 'hump', x: 112, y: 612, r: 14, h: 1.6 },
  // whoops in the grass by the loop
  ...[0, 1, 2, 3, 4].map((i) => ({ kind: 'hump', x: -110 + i * 11, y: 710, r: 4, h: 0.45 })),
  // a hollow in the long grass
  { kind: 'dip', x: -170, y: 640, r: 14, d: 1.2 },
  { kind: 'dip', x: 70, y: 632, r: 9, d: 0.7 },
  // corrugations on the loop
  { kind: 'washboard', x: -150, y: 558, rot: 0, len: 60, wid: 7, amp: 0.05, wave: 0.9 },
];
const ALLEY_PAINT: Paint[] = [
  {
    kind: 'box', x: (LANE_X0 + LANE_X1) / 2,
    y: (LAB_LANES[0].y + LAB_LANES[LAB_LANES.length - 1].y) / 2,
    w: LANE_X1 - LANE_X0 + 8, h: LAB_LANES.length * LANE_PITCH + 6, tone: 0.8,
  },
];
const ALLEY_BOARDS: Board[] = [
  { x: -15, y: 282, label: 'SURFACE BOWLING ALLEY  -  drive EAST, objects at the end' },
  ...LAB_LANES.map((lane) => ({
    x: LANE_X0 + 18,
    y: lane.y,
    label: lane.kinds.map((kind) => (kind === 'tapepost' ? 'TAPE' : kind.toUpperCase())).join(' + ')
      + '  >',
  })),
];
const ROUGH_PAINT: Paint[] = [{ kind: 'box', x: 0, y: OR_Y, w: 500, h: 188, tone: 0.8 }];
const ROUGH_BOARDS: Board[] = [
  { x: 0, y: 541, label: 'THE ROUGH PATCH  -  hills, grass, dirt, mud, sand, gravel' },
];

// ?testgrounds2: the grown levels (testgrounds-alley.ts, testgrounds-rough.ts); off, these
const BOWLING_ALLEY_PLAIN: Level = {
  id: 'bowling-alley', name: 'Surface Bowling Alley',
  coneCount: true,      // show the knocked-object tally
  base: SURFACES.lab,
  bounds: ALLEY_BOUNDS,
  zones: LAB_LANE_ZONES,
  bumps: [],
  covers: [],
  paint: ALLEY_PAINT,
  boards: ALLEY_BOARDS,
  props: [],
  seams: true,
  cones: LAB_CRASH_OBJECTS,
  // the start of the first lane (the lab floor), facing east down it
  spawn: { x: LANE_X0 + 6, y: LAB_LANES[0].y, heading: 0 },
};

const ROUGH_PATCH_PLAIN: Level = {
  id: 'rough-patch', name: 'The Rough Patch',
  base: SURFACES.lab,
  bounds: ROUGH_BOUNDS,
  zones: LAB_OFFROAD_ZONES,
  bumps: prepBumps(LAB_OFFROAD_BUMPS),
  covers: [],
  paint: ROUGH_PAINT,
  boards: ROUGH_BOARDS,
  props: [],
  seams: true,
  cones: [],
  bushes: ROUGH_BUSHES,
  // the west end of the dirt loop's north side, facing east along it
  spawn: { x: -200, y: 558, heading: 0 },
};

export const BOWLING_ALLEY_LEVEL: Level = FIX.testgrounds2 ? buildAlley2() : BOWLING_ALLEY_PLAIN;
export const ROUGH_PATCH_LEVEL: Level = FIX.testgrounds2 ? buildRough2() : ROUGH_PATCH_PLAIN;
