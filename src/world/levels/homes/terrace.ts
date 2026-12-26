// world/levels/homes/terrace.ts - THE TERRACED HOUSE AS A HOME SCENE (docs/specs/home-scenes.md):
// a row of eight brick houses on a street, yours the third from the west: a low-walled front
// garden, a pavement and the street, long thin back yards behind with sheds and washing lines, a
// back lane and the next terrace beyond. Opposite the row, a council parking court with painted
// bays for the cars (the street itself is full), a caged tyre rack on a hardstanding at the
// court's west end and a lorry lay-by at the corner. Metres, y down.
import { SURFACES } from '../../surfaces.ts';
import { treesAt, bayPaint, bayZone, gridRack, lampAt, lorryBayAt, lorryPaint, rackCage,
  roundedLoop, yardOfBays } from './parts.ts';
import type { Bay } from '../../bays.ts';
import type { Barrier, Cover, Paint, Point, Prop, Zone } from '../../types.ts';
import { PASSERS } from './traffic.ts';
import type { HomeScene } from './scene.ts';

// the parking court's bays: ten for you from the east, two the neighbours', three rows
const BAYS = { eastX: 31, slots: 12, yardSlots: 10, slotM: 2.9, rearY: 8.5, rowDeepM: 8.5,
  rows: 3 };
// the street's loop: its north side IS the street (centre line y -1.5)
const LOOP = { x0: -46, x1: 46, y0: -1.5, y1: 32 };
// (the street is wider than an estate road: cars stand along both kerbs and one still passes)
const ROAD_WIDE_M = 7.5, LOOP_CORNER_M = 9;
// the houses: eight along the row, each this wide (m), their middle line, their length front to
// back
const ROW = { firstX: -18.2, wideM: 5.2, y: -17.5, deepM: 9, count: 8 };
const CAGE = { x0: -35, x1: -21.5, y0: 3.5, y1: 13.4 };
const RACK_FIRST: Point = [-33.5, 5.5];
const STAND = { noseX: -15, y: 22 };
// the tiles of each house's roof: most are tile red, some slate grey
const ROOF_OF = (house: number): string => (house % 3 === 1 ? 'slate' : 'tile');

// the cars along the street's two kerbs: x, y, the way each faces (0 east, 1 west) and the
// everyday model (cheap and old: the car tables' lowest values)
const KERB_CARS: [number, number, number, string][] = [[-33, -4.2, 0, 'pugoat-306est'],
  [-26, -4.2, 1, 'fjord-fiestah'], [-14, -4.2, 0, 'vaxhaul-vectrah'],
  [-4.5, -4.2, 1, 'renolt-cleo12'], [7, -4.2, 1, 'madza-free'], [19, -4.2, 0, 'fyat-uno11'],
  [31, -4.2, 1, 'citrone-zx16v'], [-34.5, 1.25, 1, 'nissun-mikra13'],
  [-27.5, 1.25, 0, 'fjord-fokuss'], [-21, 1.25, 1, 'pugoat-106'], [-9, 1.25, 0, 'darcia-sandyro'],
  [4, 1.25, 1, 'renolt-twingo1']];

/** @returns the eight houses, each with its chimney stack, yours with a dish and a shed */
function houses(): Prop[] {
  return Array.from({ length: ROW.count }, (unused, i): Prop => ({ kind: 'house',
    x: ROW.firstX + i * ROW.wideM, y: ROW.y, w: ROW.deepM, h: ROW.wideM, rot: Math.PI / 2,
    pal: ROOF_OF(i), n: 1, seed: 20 + i * 3 }));
}

/** @returns the things in the front gardens and back yards of the row */
function gardens(): Prop[] {
  const out: Prop[] = [];
  for (let house = 0; house < ROW.count; house++) {
    const x = ROW.firstX + house * ROW.wideM;
    out.push({ kind: 'bin', x: x + 1.7, y: -9.6, rot: 0, col: house % 2 ? '#2f5d3a' : '#3a4a8c' });
    if (house % 3 === 0) out.push({ kind: 'flowerbed', x: x - 0.7, y: -9.4, w: 2.4, h: 1.1,
      seed: house });
    out.push({ kind: 'washline', x, y: -26.5 - (house % 2) * 1.5, w: 3.6, rot: 0, seed: house });
    if (house % 2 === 0) out.push({ kind: 'shed', x, y: -32.2, w: 2.4, h: 1.8, rot: 0 });
  }
  out.push({ kind: 'greenhouse', x: ROW.firstX + 5 * ROW.wideM, y: -31.6, w: 2.8, h: 1.9 });
  return out;
}

/** @returns the neighbours: the pub at the west end, the corner shop at the east, two terraces */
function neighbours(): Prop[] {
  const back = Array.from({ length: 8 }, (unused, i): Prop => ({ kind: 'house',
    x: -18.2 + i * 5.2, y: -52, w: 9, h: 5.2, rot: Math.PI / 2, pal: i % 3 === 0 ? 'slate' : 'tile',
    n: 1, seed: 60 + i }));
  const south = Array.from({ length: 8 }, (unused, i): Prop => ({ kind: 'house',
    x: -18.2 + i * 5.2, y: 44, w: 9, h: 5.2, rot: Math.PI / 2, pal: 'tile', n: 1, seed: 80 + i }));
  return [{ kind: 'house', x: -27.5, y: -17, w: 11, h: 8, pal: 'slate', n: 2, seed: 5, s: 1.3 },
    { kind: 'flats', x: 27.5, y: -17.5, w: 9, h: 9, nose: true, seed: 6, col: '#6e7378' },
    ...back, ...south];
}

/** @returns the zones: pavement, back lane, the court, its lay-by and the rack's hardstanding */
function zones(): Zone[] {
  return [
    { x: 0, y: -6.45, w: 80, h: 2.3, surface: SURFACES.concrete },
    { x: 0, y: -36.5, w: 90, h: 3.4, surface: SURFACES.tarmac, wear: 0.25 },
    bayZone(BAYS, 1.5, SURFACES.tarmac),
    { x: -24.5, y: 22, w: 26.5, h: 6.2, surface: SURFACES.tarmac },
    { x: -26, y: 26.6, w: 8, h: 4.6, surface: SURFACES.tarmac },
    { x: -28.2, y: 8.5, w: 16.4, h: 12.6, surface: SURFACES.concrete },
  ];
}

/** @returns the paint: the court's bays and the lay-by's marks */
function paint(): Paint[] {
  return [...bayPaint(BAYS), ...lorryPaint(lorryBayAt(STAND.noseX, STAND.y))];
}

/** @returns the real cars the neighbours leave in the court (two) */
function neighbourBays(): Bay[] {
  const bay = (slot: number, row: number, carId: string): Bay => ({
    x: BAYS.eastX - (slot + 0.5) * BAYS.slotM, y: BAYS.rearY + row * BAYS.rowDeepM - 2.4,
    heading: -Math.PI / 2, len: 5, wid: 2.4, kind: 'forward', lot: 'terrace', carId });
  const kerb = KERB_CARS.map(([x, y, west, carId]): Bay => ({ x, y, heading: west ? Math.PI : 0,
    len: 4.6, wid: 2, kind: 'parallel', lot: 'street', carId }));
  return [bay(10, 1, 'toyoter-corolla'), bay(11, 2, 'seat-ibiza'), ...kerb];
}

/** @returns the cage, the front garden walls and the fences between the back yards */
function barriers(): Barrier[] {
  const fences: Barrier[] = Array.from({ length: ROW.count + 1 }, (unused, i): Barrier => {
    const x = ROW.firstX - ROW.wideM / 2 + i * ROW.wideM;
    return { kind: 'line', col: '#7a5a3a', pts: [[x, -22], [x, -34.5]] };
  });
  const wall: Barrier = { kind: 'line', col: '#9a7f6a', pts: [[-20.8, -7.6], [20.8, -7.6]] };
  return [...rackCage(CAGE), wall, ...fences];
}

/** @returns the lamps: along the pavement, the court and the lay-by */
function lamps(): Prop[] {
  return [lampAt(-30, -6.4, [-30, -2]), lampAt(-6, -6.4, [-6, -2]), lampAt(18, -6.4, [18, -2]),
    lampAt(40, -6.4, [40, -2]), lampAt(33.3, 14, [30, 14]), lampAt(-4.5, 29, [-4.5, 26]),
    lampAt(-38, 17.5, [-38, 20])];
}

/** @returns the trees: street trees, back garden apple trees and the edge */
function trees(): Prop[] {
  const near: Point[] = [[-43, -8], [43.5, -8], [-44, 36], [44, 36],
    [-60, 36], [60, 36]];
  const edge: Point[] = [];
  for (let y = -76; y <= 76; y += 19) edge.push([-96, y], [106, y]);
  for (let x = -80; x <= 90; x += 20) edge.push([x, -80], [x, 78]);
  return treesAt([...near, ...edge], 90);
}

/** The puddles: the court's low spot and the gutter at the lay-by. */
const COVERS: Cover[] = [
  { x: 12, y: 12.5, w: 4.4, h: 2.2, cover: 'wet', shape: 'ellipse' },
  { x: -30, y: 17.2, w: 3, h: 1.4, cover: 'wet', shape: 'ellipse' },
];

/** The terraced house: a street of brick houses and its parking court. */
export const terraceScene: HomeScene = {
  id: 'terrace', levelId: 'storyhub-terrace',
  road: { pts: () => roundedLoop(LOOP, LOOP_CORNER_M, 1.5), widthM: ROAD_WIDE_M },
  exit: { fromX: 35, y: LOOP.y1, widthM: ROAD_WIDE_M },
  floor: { x0: -100, x1: 114, y0: -84, y1: 84 },
  zones, paint, covers: COVERS, bumps: () => [],
  props: () => [...houses(), ...gardens(), ...neighbours(), ...trees()], barriers, lamps,
  bays: neighbourBays, hedge: () => [],
  stand: STAND,
  view: { x: 0, y: 2, wantW: 64, wantH: 50, minZoom: 0.1 },
  yard: () => yardOfBays(BAYS), isRigInRow: false,
  rack: (count) => gridRack(count, RACK_FIRST, 8),
  traffic: PASSERS.terrace,
};
