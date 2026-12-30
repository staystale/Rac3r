// world/levels/homes/flat.ts - THE FLAT AS A HOME SCENE (docs/specs/home-scenes.md section 2): a
// 1960s block of flats, flat roof, balconies on its rear, a tarmac car park behind it with painted
// bays (ten of them the player's, three the neighbours'), a caged tyre rack for 30 sets, a bin
// store, a lorry bay along the car park's south side that the longest rig fits, a hedge, a side
// lane to a one-way estate road and the public road, and other blocks round it. Metres, y down.
import { SURFACES } from '../../surfaces.ts';
import { FIX } from '../../../core/fixes.ts';
import { edgeSpots, treesAt, bayPaint, bayZone, gridRack, hedgeRing, lampAt, lorryBayAt,
  lorryPaint, rackCage, roundedLoop, yardOfBays } from './parts.ts';
import type { Bay } from '../../bays.ts';
import type { Barrier, Cover, Paint, Point, Prop, Zone } from '../../types.ts';
import { PASSERS } from './traffic.ts';
import type { HomeScene } from './scene.ts';

// the car park's bays: ten for you (east end), three for the neighbours
const BAYS = { eastX: 24.5, slots: 13, yardSlots: 10, slotM: 2.9, rearY: 0, rowDeepM: 9.5,
  rows: 2 };
// the estate road: the loop's centre line, its corner and width
const LOOP = { x0: -38, x1: 40, y0: -32, y1: 26 };
const ROAD_WIDE_M = 5.5, LOOP_CORNER_M = 9;
// the rack's cage and its first stack: five stacks across, six deep
const CAGE = { x0: -26, x1: -16.5, y0: -6, y1: 4.5 };
const RACK_FIRST: Point = [-24.5, -4.5];
// ?racksbycars: the rack stands on tarmac east of the first bays, six stacks across, five deep
const RACK_BY: Point = [28, -6];
const RACK_PAD = { x: 31.5, y: -3, w: 11, h: 9 };
// ...and the garage's view then takes in your bays and the whole rack (x -8.5 to 37.5); with
// ?homepass the resting view sits 5 m further south so the passing cars' lane shows upright
const VIEW_BY_RACK = { x: 14.5, y: FIX.homepass ? 8 : 3, wantW: 46, wantH: 33, minZoom: 0.2 };
// where the rig's nose stands in its bay, and its middle line
const STAND = { noseX: 26, y: 15.5 };

/** @returns the zones: the car park, the block's paving, the lorry bay's apron and side lane */
function zones(): Zone[] {
  const lot = bayZone(BAYS, 1.5, SURFACES.tarmac);
  return [
    { x: 0, y: -15.5, w: 50, h: 17, surface: SURFACES.concrete },
    lot,
    { x: 16.5, y: 15.8, w: 27, h: 6.8, surface: SURFACES.tarmac },
    { x: 33.5, y: 15.8, w: 9, h: 6.8, surface: SURFACES.tarmac },
    { x: 24.5, y: 11.8, w: 5, h: 3, surface: SURFACES.tarmac },
    { x: 0, y: -26.5, w: 2.4, h: 5, surface: SURFACES.concrete },
    FIX.racksbycars ? { ...RACK_PAD, surface: SURFACES.tarmac }
      : { x: -21.5, y: 0, w: 12, h: 13, surface: SURFACES.concrete },
    { x: -23.5, y: 9.5, w: 8.5, h: 6, surface: SURFACES.concrete },
  ];
}

/** @returns the paint: the bays' lines and the lorry bay's marks */
function paint(): Paint[] {
  const rackBox: Paint[] = FIX.racksbycars ? [{ kind: 'box', x: 31.75, y: -3, w: 9.2, h: 7.9,
    lw: 0.12, tone: 0.8 }] : [];
  return [...bayPaint(BAYS), ...lorryPaint(lorryBayAt(STAND.noseX, STAND.y)), ...rackBox];
}

/** @returns the cars the neighbours leave in their three bays (real cars, asleep) */
function neighbourBays(): Bay[] {
  const bay = (slot: number, row: number, carId: string): Bay => ({
    x: BAYS.eastX - (slot + 0.5) * BAYS.slotM, y: BAYS.rearY + row * BAYS.rowDeepM - 2.4,
    heading: -Math.PI / 2, len: 5, wid: 2.4, kind: 'forward', lot: 'flat', carId });
  return [bay(10, 0, 'seat-ibiza'), bay(11, 1, 'ordi-a4'), bay(12, 0, 'saxo-vtr')];
}

/** @returns the block, its neighbours, the bin store and the car park's rubbish */
function buildings(): Prop[] {
  return [
    { kind: 'flats', x: 0, y: -14.5, w: 44, h: 13, seed: 3 },
    { kind: 'flats', x: -62, y: -14, w: 32, h: 13, seed: 8, col: '#74777c' },
    { kind: 'flats', x: 4, y: -47, w: 44, h: 12, seed: 14, nose: true, s: 1.2 },
    { kind: 'flats', x: 58, y: -20, w: 14, h: 14, seed: 21, nose: true, s: 3, col: '#686c72' },
    { kind: 'flats', x: 62, y: 22, w: 26, h: 12, seed: 27, rot: Math.PI },
    { kind: 'binstore', x: -23.5, y: 9.5, w: 6, h: 4 },
    { kind: 'bin', x: -19.6, y: 11.6, rot: 0.2, col: '#3a4a8c' },
    { kind: 'sofa', x: -15.5, y: 9, rot: 0.35 },
    { kind: 'trolley', x: -13.2, y: 12.8, rot: 1.0 },
    { kind: 'trolley', x: 27.4, y: 4.2, rot: 2.2 },
    { kind: 'bench', x: 4, y: -26, rot: 0.1 },
  ];
}

/** @returns the trees: front gardens, the lawns beyond the road and the park's tree line */
function trees(): Prop[] {
  // (?homestreets: the north-east tree set back from the loop, where a bus's swing touched it)
  const near: Point[] = [[-17, -27.8], [11, -27.8], [-32, -26], FIX.homestreets ? [44, -40]
    : [34, -26], [-45, 8], [48, 8],
    [-30, 33], [-8, 34], [14, 34]];
  const edge = edgeSpots();
  return treesAt([...near, ...edge], 40);
}

/** @returns the lamps: the car park, the lorry bay, the front path and the estate road */
function lamps(): Prop[] {
  const first = FIX.racksbycars ? lampAt(26.6, -8.2, [26.6, -5]) : lampAt(27, -3.5, [24, -3.5]);
  return [first, lampAt(27, 8, [24, 8]), lampAt(3, 20.5, [3, 16]),
    lampAt(-12, -6.3, [-12, -3]), lampAt(-10, -27.5, [-10, -31]), lampAt(14, -27.5, [14, -31]),
    lampAt(0, 22.8, [0, 26]), lampAt(-24, 22.8, [-24, 26]), lampAt(36, 8, [38, 8])];
}

/** The puddles: the aisle's low spot and one by the bin store. */
const COVERS: Cover[] = [
  { x: 8, y: 4.6, w: 4.2, h: 2.1, cover: 'wet', shape: 'ellipse' },
  { x: -20, y: 6.2, w: 2.6, h: 1.4, cover: 'wet', shape: 'ellipse' },
];

/** @returns the cage round the rack */
const barriers = (): Barrier[] => FIX.racksbycars ? [] : rackCage(CAGE);

/** @returns the hedge: along the front of the block and round the car park's south west */
function hedge(): Point[] {
  return [...hedgeRing({ x0: -23, x1: 23, y0: -27.4, y1: -27.4 }, 3.2,
    [{ x0: -1.8, x1: 1.8, y0: -30, y1: -25 }]),
  ...hedgeRing({ x0: -28, x1: -13, y0: 14.5, y1: 14.5 }, 3.2)];
}

/** The flat: a 1960s block, its car park, cage and lorry bay. */
export const flatScene: HomeScene = {
  id: 'flat', levelId: 'storyhub-flat',
  road: { pts: () => roundedLoop(LOOP, LOOP_CORNER_M, 1.5), widthM: ROAD_WIDE_M },
  exit: { fromX: 31, y: LOOP.y1, widthM: ROAD_WIDE_M },
  floor: { x0: -100, x1: 114, y0: -84, y1: 84 },
  zones, paint, covers: COVERS, bumps: () => [],
  props: () => [...buildings(), ...trees()], barriers, lamps, bays: neighbourBays, hedge,
  plate: { x: -2.8, y: -25 },
  house: { x: 0, y: -14.5, w: 44, h: 13 },
  stand: STAND,
  view: FIX.racksbycars ? VIEW_BY_RACK : { x: 0, y: 5, wantW: 56, wantH: 40, minZoom: 0.2 },
  yard: () => yardOfBays(BAYS), isRigInRow: false,
  rack: (count) => FIX.racksbycars ? gridRack(count, RACK_BY, 6)
    : gridRack(count, RACK_FIRST, 5),
  traffic: PASSERS.flat,
};
