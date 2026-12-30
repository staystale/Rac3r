// world/levels/homes/mansion.ts - THE MANSION AND ITS GATES AS A HOME SCENE
// (docs/specs/home-scenes.md):
// a pale stone house with two forward wings and a portico, a fountain in the round of its
// drive, striped lawns with formal beds and hedges, a cobbled forecourt where a hundred cars
// stand in rows, a walled yard behind the garages for the tyre rack, a service court at the east
// wing for the lorry, and stone gates on the long drive out. Metres, y down.
import { SURFACES } from '../../surfaces.ts';
import { FIX } from '../../../core/fixes.ts';
import { arcPoints } from '../tcgeo.ts';
import { edgeSpots, treesAt, bayZone, gridRack, lampAt, lorryBayAt, lorryPaint,
  rackCage, yardOfBays } from './parts.ts';
import type { Barrier, Cover, Paint, Point, Prop, Zone } from '../../types.ts';
import type { HomeScene } from './scene.ts';

// the forecourt's rows: thirty bays wide, four rows (cobbles: no lines)
const BAYS = { eastX: 43.5, slots: 30, slotM: 2.9, rearY: 12, rowDeepM: 8, rows: 4 };
// the ring drive round the fountain: its centre (m) and the radius of its centre line (m)
// (?homegarage: wider and a little larger, so a vehicle of 8 m and more keeps over a metre from
// the fountain, the hedges and the road's edges: tools/scratch/_n58ring.mjs)
const RING = { centre: [0, -14] as Point, radiusM: FIX.homegarage ? 13.5 : 13 };
const ROAD_WIDE_M = 5.5, RING_WIDE_M = FIX.homegarage ? 7.2 : ROAD_WIDE_M;
const CAGE = { x0: -61, x1: -44.2, y0: -31.5, y1: -14.8 };
const RACK_FIRST: Point = [-59.5, -30];
const STAND = { noseX: 56, y: -22 };
const STONE_PARAPET = '#e4ddc8';
// ?homegarage: the garage stands above the forecourt's east end, its doors facing the cars
const GARAGE = { x: 50, y: -0.2, w: 11, h: 7.5 };

/** @returns the house: the main block, its two wings, the portico and the garages' roofs */
function house(): Prop[] {
  return [
    { kind: 'house', x: 0, y: -46, w: 52, h: 16, look: 'hip', pal: 'stone', n: 6, s: 2.4,
      roof: STONE_PARAPET, seed: 2 },
    { kind: 'house', x: -34, y: -42, w: 24, h: 16, rot: Math.PI / 2, look: 'hip', pal: 'stone',
      n: 3, s: 2, seed: 5 },
    { kind: 'house', x: 34, y: -42, w: 24, h: 16, rot: Math.PI / 2, look: 'hip', pal: 'stone',
      n: 3, s: 2, seed: 6 },
    { kind: 'portico', x: 0, y: -36, w: 9, h: 4 },
    { kind: 'house', x: -52, y: -46, w: 14, h: 8, pal: 'stone', n: 1, s: 1.4, seed: 9 },
    { kind: 'house', x: 52, y: -50, w: 14, h: 8, pal: 'stone', n: 1, s: 1.4, seed: 10 },
    ...(FIX.homegarage ? [{ kind: 'house', x: GARAGE.x, y: GARAGE.y, w: GARAGE.w, h: GARAGE.h,
      pal: 'stone', n: 0, doors: 2, s: 1.4, seed: 11 }] : []),
  ];
}

/** @returns the grounds: the fountain, formal beds, the gate pillars, stone urns */
function grounds(): Prop[] {
  const beds: Prop[] = [-1, 1].flatMap((side, i): Prop[] => [
    { kind: 'flowerbed', x: side * 30, y: -3.05, w: 8, h: 2.4, seed: 30 + i },
    { kind: 'flowerbed', x: side * 8, y: -33, w: 4, h: 1.6, seed: 34 + i }]);
  // the two parterres, mirrored: a clipped hedge round each lawn, a gap in its south side
  const parterre = (side: number): Prop[] => [
    { kind: 'hedge', x: side * 30, y: -9.5, w: 22.8, h: 1.2, seed: 3 },
    { kind: 'hedge', x: side * 23.55, y: 3.4, w: 9.9, h: 1.2, seed: 4 },
    { kind: 'hedge', x: side * 36.45, y: 3.4, w: 9.9, h: 1.2, seed: 5 },
    { kind: 'hedge', x: side * 18, y: -3.05, w: 1.2, h: 13.1, seed: 6 },
    { kind: 'hedge', x: side * 42, y: -3.05, w: 1.2, h: 13.1, seed: 7 }];
  // (?homegarage: the old tyre yard is a paved terrace: a hedge, two benches, a bed each end)
  const terrace: Prop[] = FIX.homegarage ? [
    { kind: 'hedge', x: -64.4, y: -23.2, w: 1.2, h: 19, seed: 8 },
    { kind: 'bench', x: -61.6, y: -27, rot: 0 }, { kind: 'bench', x: -61.6, y: -19.4, rot: 0 },
    { kind: 'flowerbed', x: -52.5, y: -33.9, w: 14, h: 1.6, seed: 36 },
    { kind: 'flowerbed', x: -52.5, y: -12.2, w: 14, h: 1.6, seed: 37 }] : [];
  return [{ kind: 'fountain', x: 0, y: -14, s: 14, w: 14, h: 14 }, ...beds, ...terrace,
    ...parterre(-1), ...parterre(1),
    { kind: 'pillar', x: 58, y: -17.8, s: 1.7, w: 1.7, h: 1.7 },
    { kind: 'pillar', x: 58, y: -10.2, s: 1.7, w: 1.7, h: 1.7 },
    { kind: 'bench', x: -30, y: -6, rot: 0 }, { kind: 'bench', x: 30, y: -6, rot: 0 }];
}

/** @returns the zones: the drive, the forecourt, the lawn stripes, the yards */
function zones(): Zone[] {
  const stripes: Zone[] = [-1, 1].flatMap((side) => Array.from({ length: 6 }, (unused, i): Zone =>
    ({ x: side * (20 + i * 4), y: -3.05, w: 4, h: 12.9,
      surface: i % 2 ? SURFACES.grass : SURFACES.grassShort })));
  // (stone setts, kept clean)
  const stone = SURFACES.concrete;
  return [
    bayZone(BAYS, 2, stone, 0),
    { x: 0, y: 3.4, w: 12, h: 4.6, surface: stone, wear: 0 },
    { x: 0, y: -30, w: 70, h: 14, surface: SURFACES.concrete, wear: 0 },
    { x: 0, y: -33, w: 11, h: 8, surface: SURFACES.concrete, wear: 0 },
    { x: -52.5, y: -23, w: 20, h: 20, surface: SURFACES.concrete, wear: 0 },
    { x: 46.5, y: -22, w: 27, h: 6.2, surface: stone, wear: 0 },
    { x: 40, y: -16.5, w: 8, h: 6, surface: stone, wear: 0 },
    ...(FIX.homegarage ? [{ x: GARAGE.x, y: 4.5, w: GARAGE.w + 3, h: 3.2, surface: stone,
      wear: 0 }] : []),
    ...stripes,
  ];
}

/** @returns the paint: the service court's lorry bay */
const paint = (): Paint[] => lorryPaint(lorryBayAt(STAND.noseX, STAND.y));

/** @returns the walls and railings: the rack's walled yard, the estate's boundary and gates */
function barriers(): Barrier[] {
  return [...(FIX.homegarage ? [] : rackCage(CAGE, 3.6)),
    { kind: 'fence', pts: [[58, -64], [58, -19]] }, { kind: 'fence', pts: [[58, -9], [58, 44]] },
    { kind: 'fence', pts: [[58, -19], [58, -9]], col: '#c8a64a' }];
}

/** @returns the lamps: the drive, the forecourt, the gates, the service court */
function lamps(): Prop[] {
  const ringLamps = FIX.homegarage ? [lampAt(-13.2, -0.8, [-11, -3]), lampAt(13.2, -0.8, [11, -3])]
    : [lampAt(-16, -8, [-13, -8]), lampAt(16, -8, [13, -8])];
  return [...ringLamps, lampAt(-45, 4, [-45, 7]),
    FIX.homegarage ? lampAt(56.4, 5, [54, 5]) : lampAt(45, 4, [45, 7]), lampAt(0, 4, [0, 7]),
    lampAt(55, -26, [52, -24]), lampAt(54, -19.5, [54, -17]), lampAt(34, -12, [34, -14]),
    lampAt(-34, -12, [-34, -14])];
}

/** @returns the trees: a belt round the grounds and lime trees along the drive */
function trees(): Prop[] {
  const near: Point[] = [];
  for (let x = -66; x <= 66; x += 11) near.push([x, -64], [x, 54]);
  for (let y = -54; y <= 44; y += 11) near.push([-70, y], [70, y]);
  const edge = edgeSpots();
  return treesAt([...near, ...edge], 210, 9);
}

/** The puddles: the forecourt's low spot. */
const COVERS: Cover[] = [{ x: 0, y: 24, w: 6, h: 2.8, cover: 'wet', shape: 'ellipse' }];

/** The mansion with its gates. */
export const mansionScene: HomeScene = {
  id: 'mansion', levelId: 'storyhub-mansion',
  road: { pts: () => arcPoints(RING.centre, RING.radiusM, 0, 360, 6).slice(0, -1),
    widthM: RING_WIDE_M },
  exit: { fromX: RING.centre[0] + RING.radiusM, y: RING.centre[1], widthM: ROAD_WIDE_M },
  floor: { x0: -100, x1: 114, y0: -84, y1: 84 },
  zones, paint, covers: COVERS, bumps: () => [],
  props: () => [...house(), ...grounds(), ...trees()], barriers, lamps, bays: () => [],
  hedge: () => [],
  house: { x: 0, y: -46, w: 52, h: 16 },
  garage: FIX.homegarage ? GARAGE : undefined,
  stand: STAND,
  view: { x: 0, y: -8, wantW: 124, wantH: 88, minZoom: 0.1 },
  yard: () => yardOfBays(BAYS), isRigInRow: false,
  rack: (count) => gridRack(count, RACK_FIRST, 10),
};
