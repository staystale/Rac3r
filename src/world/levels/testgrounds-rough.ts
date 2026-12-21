import { SURFACES } from "../surfaces.ts";
import { bumpPeakM, prepBumps } from "../terrain.ts";
import type { Bump, BushPlan, Level, Paint, Prop, Rect, Zone } from "../types.ts";

// =============================================================================================
// THE ROUGH PATCH, GROWN (?testgrounds2): 740 x 300 m of off-road, 2.4 x the old patch. A dirt loop
// round the edge (with washboards), a dirt CREST STRAIGHT across the north (ramps, tables and
// rolling crests of 2.4 to 5 m), a side-slope road over a hill's flank, steep hills (to 9 m), deep
// hollows (to 5 m) and a 7 m PIT with a thick mud floor, a mud bog and two mud hills, short grass,
// long grass, bush beds, rolling grass, sand dunes with a kicker, gravel with a washboard, a salt
// flat with a table and a hollow, and a snow field with packed snow, an ice pond and a snow hill.
// Grass, dirt, mud, sand and gravel carry the natural terrain (terrain.ts NAT_SURF); snow, packed
// snow and ice are areas over tarmac, as the lab's; all of it wears. A board stands beside each
// hill, hollow and jump with its height or depth, read from the bump's own profile (terrain.ts
// bumpPeakM). Intended failure: none - a test ground.
// =============================================================================================
const BOUNDS: Rect = { x0: -380, x1: 380, y0: 530, y1: 850 };
// m: the centre line of the patch, and the dirt loop's lines
const CENTRE_Y = 695, LOOP_NORTH_Y = 558, LOOP_SOUTH_Y = 832, LOOP_WEST_X = -368, LOOP_EAST_X = 368;
// m: a sign stands this far past the foot of what it names; its width (a 4 to 7 character text
// at the board's lettering, render/props/scenery.ts)
const SIGN_GAP_M = 3.5, SIGN_WIDE_M = 6;
const CREST_Y = 600;
// m: extra a jump's sign stands off, to be clear of the road the jump is on
const JUMP_SIGN_CLEAR_M = 3;

const DIRT_ROADS: Zone[] = [
  { x: 0, y: LOOP_NORTH_Y, w: 744, h: 8, surface: SURFACES.dirt },
  { x: 0, y: LOOP_SOUTH_Y, w: 744, h: 8, surface: SURFACES.dirt },
  { x: LOOP_WEST_X, y: CENTRE_Y, w: 8, h: 282, surface: SURFACES.dirt },
  { x: LOOP_EAST_X, y: CENTRE_Y, w: 8, h: 282, surface: SURFACES.dirt },
  // the crest straight, and the side-slope road over the hill's flank
  { x: 70, y: CREST_Y, w: 560, h: 9, surface: SURFACES.dirt },
  { x: 78, y: 760, w: 6, h: 92, surface: SURFACES.dirt },
];
// first listed wins: the small features before the grounds they sit in
const ZONES: Zone[] = [
  ...DIRT_ROADS,
  // the winter corner: an ice pond in packed snow in a snow field
  { x: 300, y: 790, w: 60, h: 36, surface: SURFACES.ice, rounded: true },
  { x: 300, y: 790, w: 104, h: 66, surface: SURFACES.packedSnow, rounded: true },
  { x: 300, y: 780, w: 134, h: 110, surface: SURFACES.snow },
  // the pit: a thick mud floor, mud walls
  { x: -120, y: 770, w: 26, h: 26, surface: SURFACES.thickMud, rounded: true },
  { x: -120, y: 770, w: 80, h: 80, surface: SURFACES.mud, rounded: true },
  // the mud hill, the thick mud hill, the bog (its deep middle first)
  { x: -30, y: 700, w: 60, h: 60, surface: SURFACES.mud, rounded: true },
  { x: 50, y: 705, w: 50, h: 50, surface: SURFACES.thickMud, rounded: true },
  { x: 10, y: 765, w: 22, h: 16, surface: SURFACES.thickMud },
  { x: 10, y: 765, w: 60, h: 40, surface: SURFACES.mud },
  { x: 295, y: 680, w: 130, h: 80, surface: SURFACES.sand },
  { x: -300, y: 700, w: 100, h: 70, surface: SURFACES.gravel },
  { x: -215, y: 790, w: 100, h: 70, surface: SURFACES.salt },
  { x: -315, y: 775, w: 90, h: 100, surface: SURFACES.grassLong },
  { x: -290, y: 600, w: 140, h: 78, surface: SURFACES.grassShort },
  // the rest: rolling grass
  { x: 0, y: CENTRE_Y, w: 744, h: 300, surface: SURFACES.grass },
].map((zone) => ({ ...zone, ext: true }));

// bushes grow on grass and dirt: beds in the meadows and on the rolling grass
const BUSHES: BushPlan = { every: 0, band: [0, 0], clear: 0, treeShare: 0,
  beds: [[-325, 750], [-300, 800], [-345, 785], [-330, 610], [-250, 625], [-90, 640],
    [-20, 625], [190, 775], [-150, 812], [200, 640], [20, 800]] };

// hills, hollows and jumps that get a sign
export const ROUGH_SIGNED_BUMPS: Bump[] = [
  { kind: 'ramp', x: -160, y: CREST_Y, rot: 0, len: 18, wid: 8, h: 2.4 },
  { kind: 'table', x: -90, y: CREST_Y, rot: 0, len: 30, wid: 9, h: 1.6 },
  { kind: 'hump', x: 0, y: CREST_Y, r: 14, h: 2.4 },
  { kind: 'hump', x: 60, y: CREST_Y, r: 18, h: 3.5 },
  { kind: 'hump', x: 130, y: CREST_Y, r: 22, h: 5.0 },
  { kind: 'ramp', x: 210, y: CREST_Y, rot: 0, len: 24, wid: 8, h: 3.2 },
  { kind: 'table', x: 262, y: CREST_Y, rot: 0, len: 28, wid: 9, h: 2.0 },
  { kind: 'hump', x: 160, y: 650, r: 30, h: 7.0 },
  { kind: 'hump', x: 110, y: 745, r: 42, h: 9.0 },
  { kind: 'hump', x: -200, y: 650, r: 15, h: 5.5 },
  { kind: 'hump', x: -30, y: 700, r: 28, h: 4.5 },
  { kind: 'hump', x: 50, y: 705, r: 24, h: 3.0 },
  { kind: 'hump', x: 270, y: 760, r: 26, h: 4.5 },
  { kind: 'ramp', x: 270, y: 690, rot: 0, len: 22, wid: 10, h: 3.0 },
  { kind: 'table', x: -215, y: 790, rot: 0, len: 26, wid: 10, h: 1.6 },
  { kind: 'dip', x: -150, y: 700, r: 26, d: 5.0 },
  { kind: 'dip', x: 40, y: 645, r: 16, d: 4.5 },
  { kind: 'dip', x: -290, y: 600, r: 18, d: 3.0 },
  { kind: 'dip', x: -320, y: 745, r: 20, d: 4.0 },
  { kind: 'dip', x: -180, y: 790, r: 12, d: 2.0 },
  { kind: 'bowl', x: -120, y: 770, r0: 12, R: 38, h: 7.0 },
];
// ripples and whoops are felt, not read: no sign
const OTHER_BUMPS: Bump[] = [
  { kind: 'washboard', x: -195, y: LOOP_NORTH_Y, rot: 0, len: 150, wid: 7, amp: 0.08, wave: 1.2 },
  { kind: 'washboard', x: 150, y: LOOP_SOUTH_Y, rot: 0, len: 120, wid: 7, amp: 0.05, wave: 0.7 },
  { kind: 'washboard', x: 78, y: 760, rot: Math.PI / 2, len: 70, wid: 6, amp: 0.06, wave: 0.9 },
  { kind: 'washboard', x: -300, y: 700, rot: 0, len: 70, wid: 8, amp: 0.07, wave: 0.8 },
  ...[0, 1, 2, 3, 4, 5].map((i) => ({ kind: 'hump', x: -80 + i * 13, y: 655, r: 6, h: 0.9 })),
];

/**
 * How a bump's height reads on its sign: "+9 m", "-4.5 m".
 * @param peak the bump's highest (+) or deepest (-) point, m
 * @return the text
 */
export function signText(peak: number): string {
  const metres = Math.abs(peak).toFixed(1).replace(/\.0$/, '');
  return (peak < 0 ? '-' : '+') + metres + ' m';
}

/**
 * How far a bump reaches north of its centre (a sign stands past it).
 * @param bump the bump
 * @return m
 */
export function northReachM(bump: Bump): number {
  if (bump.kind === 'bowl') return bump.R!;
  if (bump.r !== undefined) return bump.r;
  // a jump sits on a road the width of its ramp: its sign stands clear of the road's edge
  return bump.wid! / 2 + JUMP_SIGN_CLEAR_M;
}

/**
 * The signs: a board beside each signed bump, its text from the bump's own height.
 * @param bumps the signed bumps, prepared (prepBumps)
 * @return the sign props
 */
export function signsOf(bumps: Bump[]): Prop[] {
  return bumps.map((bump) => ({
    kind: 'board', x: bump.x, y: bump.y - northReachM(bump) - SIGN_GAP_M,
    label: signText(bumpPeakM(bump)), signW: SIGN_WIDE_M,
  }));
}

const PAINT: Paint[] = [{ kind: 'box', x: 0, y: CENTRE_Y, w: 740, h: 300, tone: 0.8 }];

/**
 * The grown rough patch level.
 * @return the level
 */
export function buildRough2(): Level {
  const signed = prepBumps(ROUGH_SIGNED_BUMPS), other = prepBumps(OTHER_BUMPS);
  return {
    id: 'rough-patch', name: 'The Rough Patch',
    base: SURFACES.lab,
    bounds: BOUNDS,
    zones: ZONES,
    bumps: [...signed, ...other],
    covers: [],
    paint: PAINT,
    boards: [
      { x: 0, y: 541, label: 'THE ROUGH PATCH  -  hills, hollows, a pit, jumps, every ground' },
    ],
    props: signsOf(signed),
    seams: true,
    cones: [],
    bushes: BUSHES,
    spawn: { x: -340, y: LOOP_NORTH_Y, heading: 0 },
  };
}
