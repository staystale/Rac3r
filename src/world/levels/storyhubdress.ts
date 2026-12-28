// world/levels/storyhubdress.ts - THE HOLIDAY PARK'S DRESSING (storyhub.ts): the rows of
// caravans (your neighbours'), their old cars, the bins, gas bottles, picnic tables and washing
// lines on the green, the lamp posts, the signs at the gate, the trees and the hedge round the
// park. Seeded, so a level is data. Existing props, plus props/parkbits.ts.
import { lineSteps, seeded } from './tcgeo.ts';
import { FLOOR_HALF_X_M, FLOOR_HALF_Y_M, ISLAND_Y, FRONT_OFF_M, SITE, EXIT, STATIC, myPitch,
  southRowX, northRowX, islandRowX } from './storyhubmap.ts';
import type { Bay } from '../bays.ts';
import type { Point, Prop, Zone } from '../types.ts';
import { SURFACES } from '../surfaces.ts';
import { FIX } from '../../core/fixes.ts';

// the roofs of the neighbours' statics (pale, a few tints)
const ROOFS = ['#e8e2d2', '#dfe6dc', '#d8dde6', '#eadfcf', '#e2e2dc'];

/** A static caravan at a place: 11 x 3.8 m, its door side toward the road (rot 0: +y). */
const stat = (x: number, y: number, seed: number, doorSouth: boolean, deck = false): Prop => ({
  kind: 'static', x, y, w: STATIC.long, h: STATIC.wide, rot: doorSouth ? 0 : Math.PI,
  col: ROOFS[Math.floor(seeded(seed * 3.1) * ROOFS.length)], ...(deck ? { deck: true } : {}) });

/**
 * The statics: yours (with decking), the rest of the south row, the north row and the island's
 * two rows. Solid props, not knockable.
 * @returns the props
 */
export function statics(): Prop[] {
  const mine = myPitch();
  return [
    stat(mine.caravan.x, mine.caravan.y, 1, false, true),
    ...southRowX().map((x, i) => stat(x, mine.caravan.y, 10 + i, false)),
    ...northRowX().map((x, i) => stat(x, SITE.y0 - (mine.caravan.y - SITE.y1), 30 + i, true)),
    ...islandRowX().map((x, i) => stat(x, ISLAND_Y.north, 50 + i, false)),
    ...islandRowX().map((x, i) => stat(x, ISLAND_Y.south, 70 + i, true)),
  ];
}

// the old cars on some pitches: [x, y, heading, car, the pitch's seed] - the front strips of the
// pitches near yours are REAL parked cars (asleep: ai/trafficParked.ts), the rest are drawn ones
const NEAR_CARS: [number, number, number, string][] = [
  [74, SITE.y1 + FRONT_OFF_M, Math.PI, 'seat-ibiza'],
  [14, SITE.y1 + FRONT_OFF_M, 0, 'toyoter-corolla'],
  [50, ISLAND_Y.south + 6.5, Math.PI, 'ordi-a4'],
  [26, ISLAND_Y.south + 6.5, 0, 'saxo-vtr'],
  [-6, SITE.y1 + FRONT_OFF_M, Math.PI, 'seat-ibiza'],
];
// the models of the real cars on the farther pitches (?homebuy: cheap, old, worn: the car tables'
// lowest values) and the paints of the cars there (tired, cheap colours)
const OLD_MODELS = ['fjord-kar', 'renolt-cleo12', 'fjord-fiestah', 'fyat-uno11', 'nissun-mikra13',
  'pugoat-106', 'renolt-twingo1', 'vaxhaul-vectrah', 'madza-free', 'fjord-mondayo'];
const OLD_PAINTS = ['#8f949c', '#b8b09a', '#6a7a8c', '#a45a4a', '#5d7a62', '#c4c0b4'];

/**
 * The parked cars that are real cars (Level.bays with a car).
 * @returns the bays
 */
export function neighbourBays(): Bay[] {
  const near = NEAR_CARS.map(([x, y, heading, carId]) => ({ x, y, heading, len: 5, wid: 2.4,
    kind: 'forward' as const, lot: 'park', carId }));
  return FIX.homebuy ? [...near, ...oldCarBays()] : near;
}

/** One old car of a farther pitch: where it stands, which way, and its paint. */
interface FarCar { x: number; y: number; heading: number; paint: string; model: string }

/**
 * The old cars on the front strips of the farther pitches, one pitch in three.
 * @returns the cars
 */
function farCars(): FarCar[] {
  const out: FarCar[] = [];
  const rows: [number[], number][] = [[southRowX(), SITE.y1 + FRONT_OFF_M],
    [northRowX(), SITE.y0 - FRONT_OFF_M], [islandRowX(), ISLAND_Y.north - 6.5],
    [islandRowX(), ISLAND_Y.south + 6.5]];
  rows.forEach(([cols, y], row) => cols.forEach((x, i) => {
    const near = NEAR_CARS.some(([carX, carY]) => Math.hypot(carX - x, carY - y) < 5);
    if (near || seeded(row * 9.7 + i * 3.3) > 0.4) return;
    out.push({ x: x + (seeded(i + row) - 0.5) * 3, y,
      heading: seeded(row + i * 2) > 0.5 ? 0 : Math.PI,
      paint: OLD_PAINTS[Math.floor(seeded(i * 7 + row) * OLD_PAINTS.length)],
      model: OLD_MODELS[Math.floor(seeded(i * 5 + row * 3) * OLD_MODELS.length)] });
  }));
  return out;
}

/**
 * The farther pitches' cars as drawn shell props (the caravan park as it was).
 * @returns the props
 */
const drawnCars = (): Prop[] => farCars().map((car): Prop => ({ kind: 'parkedcar', x: car.x,
  y: car.y, rot: car.heading, col: car.paint }));

/**
 * The farther pitches' cars as real cars in worn paint, parked as the near ones (?homebuy).
 * @returns the bays
 */
const oldCarBays = (): Bay[] => farCars().map((car): Bay => ({ x: car.x, y: car.y,
  heading: car.heading, len: 5, wid: 2.4, kind: 'forward', lot: 'park', carId: car.model,
  carPaint: car.paint }));

/**
 * The yard things beside each pitch: a bin and a gas bottle pair beside the caravan, a picnic
 * table or a washing line on the green between the island's rows.
 * @returns the props
 */
function yardBits(): Prop[] {
  const out: Prop[] = [];
  const beside = (cols: number[], y: number, sign: number) => cols.forEach((x, i) => {
    if (seeded(i * 5.1 + y) > 0.7) return;
    out.push({ kind: 'bin', x: x + 6.6, y: y + sign * 1.2, rot: 0,
      col: i % 2 ? '#2f5d3a' : '#3a4a8c' }, { kind: 'gas', x: x - 6.6, y: y + sign * 0.8, rot: 0 });
  });
  beside(southRowX(), SITE.y1 + 13.5, 1);
  beside(northRowX(), SITE.y0 - 13.5, -1);
  beside(islandRowX(), ISLAND_Y.north, -1);
  beside(islandRowX(), ISLAND_Y.south, 1);
  const mine = myPitch();
  out.push({ kind: 'bin', x: mine.caravan.x + 6.8, y: mine.caravan.y + 1.2, rot: 0,
    col: '#2f5d3a' },
    { kind: 'gas', x: mine.caravan.x - 6.6, y: mine.caravan.y + 0.8, rot: 0 },
    { kind: 'bench', x: mine.caravan.x - 2, y: mine.caravan.y + 5.4, rot: 0.08 });
  // the green: picnic tables and washing lines between the island's rows
  [-50, -22, 8, 36, 60].forEach((x, i) => out.push({ kind: 'bench', x, y: -3 + (i % 2) * 6,
    rot: (i - 2) * 0.12 }));
  [-58, -34, -10, 20, 48].forEach((x, i) => out.push({ kind: 'washline', x, y: 6 - (i % 2) * 12,
    w: 5 + (i % 3), rot: 0, seed: i }));
  return out;
}

/** The signs at the gate and the one on the road in. */
function signs(): Prop[] {
  return [
    { kind: 'board', x: EXIT.fromX + 22, y: EXIT.y - 6.5, label: 'SUNNYVALE HOLIDAY PARK',
      signW: 12, blue: true },
    { kind: 'board', x: EXIT.fromX + 14, y: EXIT.y + 5, label: '5', signW: 2 },
    { kind: 'board', x: SITE.x0 + 18, y: SITE.y1 - 5, label: 'SLOW', signW: 3 },
  ];
}

/**
 * The street lamps: along the site road's inside, by the gate and along the exit road.
 * @returns the lamps
 */
export function parkLamps(): Prop[] {
  const lamp = (x: number, y: number, toward: Point): Prop =>
    ({ kind: 'streetlight', x, y, rot: Math.atan2(toward[1] - y, toward[0] - x) });
  const out: Prop[] = [];
  for (let x = -54; x <= 66; x += 24) {
    out.push(lamp(x, SITE.y1 - 4, [x, SITE.y1]), lamp(x + 12, SITE.y0 + 4, [x + 12, SITE.y0]));
  }
  for (let x = 100; x <= 180; x += 28) out.push(lamp(x, EXIT.y - 5, [x, EXIT.y]));
  // beside your pitch, at the south row's end, and one over your caravan
  out.push(lamp(66, SITE.y1 + 18, [66, SITE.y1 + 10]), lamp(14, SITE.y1 + 18, [14, SITE.y1 + 10]));
  return out;
}

/**
 * The trees: beyond the hedge on every side, a few between the rows.
 * @returns the trees
 */
export function parkTrees(): Prop[] {
  const spots: Point[] = [
    ...lineSteps([-96, -80], [100, -80], 14), ...lineSteps([-96, 80], [100, 80], 14),
    ...lineSteps([-96, -70], [-96, 70], 14), ...lineSteps([110, -70], [110, 20], 14),
    ...lineSteps([110, 52], [110, 72], 14), [-30, 0], [40, -2]];
  return spots.map(([x, y], i) => ({ kind: 'tree', x: x + (seeded(i * 2.1) - 0.5) * 6,
    y: y + (seeded(i * 4.7) - 0.5) * 6, s: 6 + seeded(i * 6.3) * 3, seed: i + 11 }));
}

/**
 * The park's dressing: the yard things, the drawn old cars, the signs and the trees.
 * @returns the props
 */
export function parkProps(): Prop[] {
  return [...statics(), ...yardBits(), ...(FIX.homebuy ? [] : drawnCars()), ...signs(),
    ...parkTrees()];
}

// the hedge round the park: a rectangle just inside the tree line, broken where the exit road
// leaves it
const HEDGE = { x0: -88, x1: 98, y0: -64, y1: 66, gapM: 3.2 };
/** The bush spots of the hedge. */
export function hedgeBeds(): Point[] {
  const { x0, x1, y0, y1, gapM } = HEDGE;
  const sides: [Point, Point][] = [[[x0, y0], [x1, y0]], [[x1, y0], [x1, y1]],
    [[x1, y1], [x0, y1]], [[x0, y1], [x0, y0]]];
  return sides.flatMap(([from, end]) => lineSteps(from, end, gapM))
    .filter(([x, y]) => !(x === x1 && Math.abs(y - EXIT.y) < 5));
}

// THE FIELDS round the park (the floor runs 700 m north and south so the Story fly lands over
// farmland): hedgerows, m - the east-west lines' y, the north-south lines' x, how far west and east
// they run (the public road is at x 190), the gap between their bushes (sparser than the park's:
// they are seen from high up), and a tree along them every so many metres
const FIELDS = { rowsY: [-640, -520, -390, -250, -95, 95, 250, 390, 520, 640],
  colsX: [-170, -40, 120], west: -225, east: 180, gapM: 5, treeEveryM: 28 };

/** @returns the hedgerows' lines (from, to) outside the park's tree line */
function fieldLines(): [Point, Point][] {
  const { rowsY, colsX, west, east } = FIELDS;
  const rows = rowsY.map((y): [Point, Point] => [[west, y], [east, y]]);
  // (the north-south hedges run between the outer rows and the rows nearest the park)
  const cols = colsX.flatMap((x): [Point, Point][] =>
    [[[x, -660], [x, -95]], [[x, 95], [x, 660]]]);
  return [...rows, ...cols];
}

/** @returns the bush spots of the fields' hedgerows */
export function fieldHedgeBeds(): Point[] {
  return fieldLines().flatMap(([from, end]) => lineSteps(from, end, FIELDS.gapM));
}

/** @returns the trees standing in the hedgerows, seeded, every so often */
export function fieldTrees(): Prop[] {
  return fieldLines().flatMap(([from, end]) => lineSteps(from, end, FIELDS.treeEveryM))
    .filter((_spot, i) => seeded(i * 3.3) > 0.35)
    .map(([x, y], i) => ({ kind: 'tree', x: x + (seeded(i * 1.7) - 0.5) * 8,
      y: y + (seeded(i * 5.9) - 0.5) * 4, s: 6 + seeded(i * 8.1) * 4, seed: i + 400 }));
}

/**
 * The fields between the hedgerows: each a patch of grass or long grass (seeded), darker than the
 * park's mown lawn, so the farmland the Story fly lands over runs on from the countryside.
 * @returns the fields as zones
 */
export function fieldZones(): Zone[] {
  const { rowsY, colsX, east } = FIELDS;
  const northEdges = [-FLOOR_HALF_Y_M, ...rowsY.filter((y) => y < 0)];
  const southEdges = [...rowsY.filter((y) => y > 0), FLOOR_HALF_Y_M];
  const bands = [...northEdges.slice(1).map((y, i): Point => [northEdges[i], y]),
    ...southEdges.slice(1).map((y, i): Point => [southEdges[i], y])];
  // (the fields run out to the floor's sides: east of the public road too, under it)
  const edgesX = [-FLOOR_HALF_X_M, ...colsX, east, FLOOR_HALF_X_M];
  return bands.flatMap(([top, bottom], band) => edgesX.slice(1).map((right, col): Zone => {
    const left = edgesX[col], surface = seeded(band * 7.3 + col * 2.9) > 0.45
      ? SURFACES.grass : SURFACES.grassLong;
    return { x: (left + right) / 2, y: (top + bottom) / 2, w: right - left, h: bottom - top,
      surface };
  }));
}
