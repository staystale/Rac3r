// world/levels/homes/detached.ts - THE DETACHED HOUSE AND GARAGE AS A HOME SCENE
// (docs/specs/home-scenes.md): a large hipped-roof house with a double garage on a plot of its
// own, a lawn with a pond, flower beds, a greenhouse and a summerhouse, a tall hedge all round it,
// and a wide gravel sweep from a gate on the lane to the apron where the cars stand in rows. A
// tyre shed yard beside the house holds the rack; the lorry has its own gravel bay along the
// garage side, under a lamp. Metres, y down.
import { SURFACES } from '../../surfaces.ts';
import { FIX } from '../../../core/fixes.ts';
import { edgeSpots, treesAt, bayZone, gridRack, hedgeRing, lampAt, lorryBayAt, lorryPaint,
  rackCage, roundedLoop, yardOfBays } from './parts.ts';
import type { Barrier, Cover, Paint, Point, Prop, Zone } from '../../types.ts';
import { PASSERS } from './traffic.ts';
import type { HomeScene } from './scene.ts';

// the gravel apron's rows: sixteen bays wide, five rows (no lines: it is gravel)
const BAYS = { eastX: 44, slots: 16, slotM: 2.9, rearY: -4, rowDeepM: 7.5, rows: 5 };
const LOOP = { x0: -60, x1: 60, y0: -42, y1: 42 };
const ROAD_WIDE_M = 5.5, LOOP_CORNER_M = 14;
// the plot's hedge, and where the gate opens in its south side
const PLOT = { x0: -48, x1: 48, y0: -34, y1: 34 };
const GATE = { x0: 14, x1: 26 };
const CAGE = { x0: -31.5, x1: -6, y0: -13.5, y1: -4.2 };
const RACK_FIRST: Point = [-30, -12];
const STAND = { noseX: 24, y: -24 };
// ?homegarage: the double garage stands on the apron's north edge, its doors facing the cars
const GARAGE = { x: 35, y: -16.4, w: 11, h: 7.5 };

/** @returns the house, its double garage, the summerhouse and the glass house */
function buildings(): Prop[] {
  return [
    { kind: 'house', x: -20, y: -24, w: 22, h: 13, look: 'hip', pal: 'tile', n: 3, s: 1.8,
      seed: 4 },
    FIX.homegarage ? { kind: 'house', x: GARAGE.x, y: GARAGE.y, w: GARAGE.w, h: GARAGE.h,
      pal: 'tile', n: 0, doors: 2, s: 1.2, seed: 7 }
      : { kind: 'house', x: -4.5, y: -25, w: 8, h: 7, pal: 'tile', n: 0, s: 1.2, seed: 7 },
    { kind: 'shed', x: -38, y: 20, w: 3.4, h: 2.8, col: '#6a7a62' },
    { kind: 'greenhouse', x: -38, y: -10, w: 4.2, h: 2.8 },
    { kind: 'house', x: 78, y: -8, w: 18, h: 11, look: 'hip', pal: 'slate', n: 2, s: 1.6,
      seed: 12 },
    { kind: 'house', x: -78, y: 6, w: 17, h: 10, look: 'hip', pal: 'tile', n: 2, s: 1.6, seed: 13 },
  ];
}

/** @returns the garden: the pond, beds, a bench, bins by the garage, a table under the lamp */
function garden(): Prop[] {
  // (?homegarage: the old tyre yard is the patio again: two benches and a bed along its edge)
  const patio: Prop[] = FIX.homegarage ? [{ kind: 'bench', x: -30, y: -3.4, rot: 0 },
    { kind: 'bench', x: -10, y: -3.4, rot: 0 },
    { kind: 'flowerbed', x: -20, y: -2.2, w: 10, h: 1.4, seed: 8 }] : [];
  return [
    ...patio,
    { kind: 'water', x: -20, y: 12, w: 10, h: 6, seed: 3 },
    { kind: 'flowerbed', x: -36, y: -14, w: 6, h: 1.6, seed: 1 },
    { kind: 'flowerbed', x: -11, y: -14.5, w: 5, h: 1.4, seed: 2 },
    { kind: 'flowerbed', x: -4, y: 24, w: 7, h: 1.8, seed: 3 },
    { kind: 'bench', x: -26, y: 20, rot: 0.1 },
    { kind: 'bin', x: -7.5, y: -20.5, rot: 0, col: '#2f5d3a' },
    { kind: 'bin', x: -6.7, y: -20.5, rot: 0, col: '#3a4a8c' },
    { kind: 'washline', x: -30, y: 6, w: 5, rot: 0, seed: 5 },
  ];
}

/** @returns the zones: the gravel apron and sweep, the lorry bay, the patio, the lane's verge */
function zones(): Zone[] {
  return [
    bayZone(BAYS, 2, SURFACES.gravel, 0),
    { x: 20, y: 32.75, w: 12, h: 13.5, surface: SURFACES.gravel, wear: 0 },
    { x: 14.5, y: -24, w: 25, h: 6.2, surface: SURFACES.gravel, wear: 0 },
    { x: 24, y: -16, w: 10, h: 10, surface: SURFACES.gravel, wear: 0 },
    FIX.homegarage ? { x: GARAGE.x, y: -10.9, w: GARAGE.w + 4, h: 4.6, surface: SURFACES.gravel,
      wear: 0 }
      : { x: -4.5, y: -16, w: 8, h: 11, surface: SURFACES.gravel, wear: 0 },
    { x: -20, y: -15.5, w: 28, h: 4, surface: SURFACES.concrete, wear: 0 },
    { x: -18, y: -9, w: 28, h: 12, surface: SURFACES.concrete, wear: 0 },
  ];
}

/** @returns the paint: the lorry bay's outline */
const paint = (): Paint[] => lorryPaint(lorryBayAt(STAND.noseX, STAND.y));

/** @returns the cage round the tyre shed yard */
const barriers = (): Barrier[] => (FIX.homegarage ? [] : rackCage(CAGE, 3));

/** @returns the lamps: the lorry bay, the drive, the apron and the gate */
function lamps(): Prop[] {
  return [lampAt(28, -20.5, [25, -22]), lampAt(-3.8, 6, [0, 6]), lampAt(47, 10, [44, 10]),
    lampAt(12.5, 30, [14.5, 30]), lampAt(27.5, 30, [25.5, 30]), lampAt(-5, -29, [-5, -26])];
}

// the four corner trees; ?homestreets: set further out, clear of a bus's swing round the loop
const CORNER_TREES: Point[] = [[-52, -38], [52, -38], [-52, 38], [52, 38]];
const CORNER_TREES_OUT: Point[] = [[-59, -45], [59, -45], [-60, 45], [60, 45]];

/** @returns the trees: ornamental in the garden, tall on the lane, the edge */
function trees(): Prop[] {
  const near: Point[] = [[-40, -28], [-40, 28], [-12, 28], [36, -30], [53, 30], [-26, 32],
    ...(FIX.homestreets ? CORNER_TREES_OUT : CORNER_TREES), [82, 20], [-80, -16], [66, -30],
    [-66, 30]];
  const edge = edgeSpots();
  return treesAt([...near, ...edge], 170, 8);
}

/** The puddles: the drive's low spot. */
const COVERS: Cover[] = [{ x: 20, y: 26, w: 5, h: 2.6, cover: 'wet', shape: 'ellipse' }];

/** The detached house and its garage. */
export const detachedScene: HomeScene = {
  id: 'detached', levelId: 'storyhub-detached',
  road: { pts: () => roundedLoop(LOOP, LOOP_CORNER_M, 1.5), widthM: ROAD_WIDE_M },
  exit: { fromX: LOOP.x1, y: 0, widthM: ROAD_WIDE_M },
  floor: { x0: -100, x1: 114, y0: -84, y1: 84 },
  zones, paint, covers: COVERS, bumps: () => [],
  props: () => [...buildings(), ...garden(), ...trees()], barriers, lamps,
  bays: () => [],
  hedge: () => hedgeRing(PLOT, 1.7, [{ x0: GATE.x0, x1: GATE.x1, y0: PLOT.y1 - 1,
    y1: PLOT.y1 + 1 }]),
  plate: { x: -31, y: -15.4, dotM: 0.45 },
  house: { x: -20, y: -24, w: 22, h: 13 },
  garage: FIX.homegarage ? GARAGE : undefined,
  stand: STAND,
  view: { x: 0, y: 0, wantW: 96, wantH: 68, minZoom: 0.1 },
  yard: () => yardOfBays(BAYS), isRigInRow: false,
  rack: (count) => gridRack(count, RACK_FIRST, 15),
  traffic: PASSERS.detached,
};
