// world/levels/homes/terrace.ts - THE TERRACED HOUSE AS A HOME SCENE (docs/specs/home-scenes.md):
// a row of eight brick houses on a street, yours the fourth, in the middle of the frame and told
// apart by its pale roof and its path. Everything of yours stands directly
// outside it, as a terraced house does: the cars crammed on the front gardens and along the
// pavement and the street's north edge, two deep, nearest the door first and spreading to both
// sides; the tyre stacks behind the front wall either side of your path. The street keeps one
// lane for the passing traffic. Long thin back yards, a back lane and the next terrace behind;
// a lorry lay-by on the green across the street. ?homestreets: the row stands back, the front
// gardens hold both rows of cars and the stacks, and the street and pavement are clear. Metres,
// y down.
import { SURFACES } from '../../surfaces.ts';
import { edgeSpots, treesAt, lampAt, lorryBayAt, lorryPaint, roundedLoop }
  from './parts.ts';
import type { Yard } from '../../../story/yardpark.ts';
import type { Bay } from '../../bays.ts';
import type { Barrier, Cover, Paint, Point, Prop, Zone } from '../../types.ts';
import { FIX } from '../../../core/fixes.ts';
import { PASSERS } from './traffic.ts';
import type { HomeScene } from './scene.ts';

// the street's loop: its north side IS the street (centre line y -1.5), a street wider than an
// estate road
const LOOP = { x0: -46, x1: 46, y0: -1.5, y1: 32 };
const ROAD_WIDE_M = 7.5, LOOP_CORNER_M = 9;
// the houses: eight along the row, each this wide (m), their middle line, their length front to
// back, and which one is yours (counted from the west)
// ?homestreets: the row stands this far further from the street (m): a front garden deep enough
// for two rows of the largest cars (5.5 m, nose out) with every car wholly off the road
const SET_BACK_M = FIX.homestreets ? 6.5 : 0;
const ROW = { firstX: -18.2, wideM: 5.2, y: -18.5 - SET_BACK_M, deepM: 9, count: 8, mine: 3 };
const MINE_X = ROW.firstX + ROW.mine * ROW.wideM;
// where your cars stand: the slots are this wide, in rows whose tails lie on a line; the pavement
// and the street's north half (row A, the whole frontage) and the front gardens east of your path
// (row B)
const SLOT_M = 2.9, ROW_A_TAIL = FIX.homestreets ? -8 : -1.7;
const ROW_B_TAIL = FIX.homestreets ? -14.2 : -8;
// ?homestreets: the rows run in front of the east houses and the shop, and on the grass in front
// of the pub west of the tyre stacks (x from, x to, m)
const EAST_ROW: [number, number] = [MINE_X + 3.3, 33];
const WEST_ROW: [number, number] = [-40, -21.5];
// the front wall's line, and the tyre stacks behind it: first against the wall either side of YOUR
// path, four rows deep, then (only when there are many) the gardens to the west, nearest first
const WALL_Y = -7.6, STACK_ROW_M = 1.5, STACK_FIRST_Y = -8.7, STACK_ROWS = 4;
const STAND = { noseX: -9, y: 8 };
// the tiles of each house's roof: most are tile red, some slate grey, yours pale stone
const roofOf = (house: number): string => (house === ROW.mine ? 'stone'
  : house % 3 === 1 ? 'slate' : 'tile');

/** @returns the eight houses, yours with a dish and a pale roof */
function houses(): Prop[] {
  return Array.from({ length: ROW.count }, (unused, i): Prop => ({ kind: 'house',
    x: ROW.firstX + i * ROW.wideM, y: ROW.y, w: ROW.deepM, h: ROW.wideM, rot: Math.PI / 2,
    pal: roofOf(i), n: i === ROW.mine ? 2 : 1, seed: 20 + i * 3 }));
}

/**
 * Where the stacks of a rack stand: your garden's two columns either side of the path, then the
 * gardens west of it, a garden after another (three columns each), every one four rows deep and the
 * first row against the front wall.
 * @param count how many sets
 * @returns the places in rack order, m
 */
function stackSpots(count: number): Point[] {
  const stackGardens: number[][] = [[MINE_X - 1.6, MINE_X + 1.6]];
  for (let house = ROW.mine - 1; house >= 0; house--) {
    const middle = ROW.firstX + house * ROW.wideM;
    stackGardens.push([middle - 1.5, middle, middle + 1.5]);
  }
  const spots: Point[] = [];
  for (const columns of stackGardens) {
    for (let row = 0; row < STACK_ROWS; row++) {
      for (const column of columns) spots.push([column, STACK_FIRST_Y - row * STACK_ROW_M]);
    }
  }
  return spots.slice(0, count);
}

/** @returns the things in the back yards of the row */
function gardens(): Prop[] {
  const out: Prop[] = [];
  for (let house = 0; house < ROW.count; house++) {
    const x = ROW.firstX + house * ROW.wideM;
    out.push({ kind: 'washline', x, y: -26.5 - SET_BACK_M - (house % 2) * 1.5, w: 3.6, rot: 0,
      seed: house });
    if (house % 2 === 0) {
      out.push({ kind: 'shed', x, y: -32.2 - SET_BACK_M, w: 2.4, h: 1.8, rot: 0 });
    }
  }
  out.push({ kind: 'greenhouse', x: ROW.firstX + 5 * ROW.wideM, y: -31.6 - SET_BACK_M, w: 2.8,
    h: 1.9 });
  return out;
}

/** @returns the neighbours: the pub at the west end, the corner shop at the east, two terraces */
function neighbours(): Prop[] {
  const back = Array.from({ length: 8 }, (unused, i): Prop => ({ kind: 'house',
    x: -18.2 + i * 5.2, y: -52 - SET_BACK_M, w: 9, h: 5.2, rot: Math.PI / 2,
    pal: i % 3 === 0 ? 'slate' : 'tile',
    n: 1, seed: 60 + i }));
  const south = Array.from({ length: 8 }, (unused, i): Prop => ({ kind: 'house',
    x: -18.2 + i * 5.2, y: 44, w: 9, h: 5.2, rot: Math.PI / 2, pal: 'tile', n: 1, seed: 80 + i }));
  return [{ kind: 'house', x: -27.5, y: -18 - SET_BACK_M, w: 11, h: 8, pal: 'slate', n: 2, seed: 5,
    s: 1.3 },
    { kind: 'flats', x: 27.5, y: -18.5 - SET_BACK_M, w: 9, h: 9, nose: true, seed: 6,
      col: '#6e7378' },
    ...back, ...south];
}

/** @returns the zones: pavement, your path, the forecourt, the back lane and the lay-by */
function zones(): Zone[] {
  return [
    { x: 0, y: -6.4, w: 80, h: 2.3, surface: SURFACES.concrete },
    ...(FIX.homestreets ? gardenPaths() : forecourt()),
    { x: 0, y: -36.5 - SET_BACK_M, w: 90, h: 3.4, surface: SURFACES.tarmac, wear: 0.25 },
    { x: -18.5, y: 8, w: 26.5, h: 6.2, surface: SURFACES.tarmac },
    { x: -18, y: 4.2, w: 8, h: 4.6, surface: SURFACES.tarmac },
  ];
}

/** @returns your path and the paved forecourt east of it */
function forecourt(): Zone[] {
  return [{ x: MINE_X, y: -10.8, w: 1.4, h: 6.4, surface: SURFACES.concrete },
    { x: 14.4, y: -10.8, w: 27.6, h: 6.4, surface: SURFACES.concrete }];
}

/**
 * ?homestreets: the front gardens stay grass, the cars stand on it as on the castle's field; only
 * a narrow path to each door and a short dropped-kerb way on from the pavement to each row.
 * @returns the zones
 */
function gardenPaths(): Zone[] {
  const frontM = 6.4 + SET_BACK_M, middleY = -7.6 - frontM / 2;
  const paths = Array.from({ length: ROW.count }, (unused, house): Zone => ({
    x: ROW.firstX + house * ROW.wideM, y: middleY, w: house === ROW.mine ? 1.4 : 1,
    h: frontM, surface: SURFACES.concrete }));
  const kerbs = [12, -30].map((x): Zone => ({ x, y: -9.8, w: 3.6, h: 4.4,
    surface: SURFACES.concrete }));
  return [...paths, ...kerbs];
}

/** @returns the paint: the lay-by's marks */
const paint = (): Paint[] => lorryPaint(lorryBayAt(STAND.noseX, STAND.y));

/** @returns the cars the neighbours leave, well away from your door (real cars, asleep) */
function neighbourBays(): Bay[] {
  const car = (x: number, carId: string): Bay => ({ x, y: ROW_A_TAIL - 2.4,
    heading: -Math.PI / 2, len: 5, wid: 2.4, kind: 'forward', lot: 'street', carId });
  const [near, far] = FIX.homestreets ? [36, 39.5] : [33.5, 37];
  const [west, farWest] = FIX.homestreets ? [-47, -50.4] : [-39.5, -43];
  return [car(near, 'toyoter-corolla'), car(far, 'seat-ibiza'), car(west, 'pugoat-306est'),
    car(farWest, 'fjord-fiestah')];
}

/** @returns the front wall and the fences between the back yards */
function barriers(): Barrier[] {
  const fences: Barrier[] = Array.from({ length: ROW.count + 1 }, (unused, i): Barrier => {
    const x = ROW.firstX - ROW.wideM / 2 + i * ROW.wideM;
    return { kind: 'line', col: '#7a5a3a',
      pts: [[x, -23 - SET_BACK_M], [x, -34.5 - SET_BACK_M]] };
  });
  const wall: Barrier = { kind: 'line', col: '#9a7f6a', pts: [[-20.8, WALL_Y], [20.8, WALL_Y]] };
  return [wall, ...fences];
}

/** @returns the lamps: along the pavement and the lay-by */
function lamps(): Prop[] {
  return [lampAt(-31, 3, [-31, 0]), lampAt(-14, 3, [-14, 0]), lampAt(10, 3, [10, 0]),
    lampAt(26, 3, [26, 0]), lampAt(-4.5, 12.4, [-4.5, 9.5]), lampAt(-32, 12.4, [-32, 10])];
}

/** @returns the trees: on the green across the street and the edge */
function trees(): Prop[] {
  const near: Point[] = [[-43, -8], [43.5, -8], [-44, 36], [-24, 20], [8, 19], [24, 14], [36, 20],
    [-60, 36], [60, 36]];
  return treesAt([...near, ...edgeSpots()], 90);
}

/** The puddles: the street's gutter and the lay-by. */
const COVERS: Cover[] = [
  { x: 8, y: 1.2, w: 4.4, h: 1.6, cover: 'wet', shape: 'ellipse' },
  { x: -30, y: 9.2, w: 3, h: 1.4, cover: 'wet', shape: 'ellipse' },
];

/**
 * The yard outside your house: two rows crammed on the front, nearest the door first (row A the
 * pavement and the street's north half, the whole frontage; row B the front gardens east of the
 * path), a little wonky as at the caravan.
 * @returns the yard
 */
function frontYard(): Yard {
  if (FIX.homestreets) return gardenYard();
  return { eastX: 0, westX: 0, rearY: ROW_A_TAIL, rowDeepM: 0, rows: 2, keepOut: [],
    slotM: SLOT_M, calm: 0.4, spread: { centreX: MINE_X, rows: [
      { tailY: ROW_A_TAIL, x0: MINE_X - 30.5, x1: MINE_X + 30.5 },
      { tailY: ROW_B_TAIL, x0: MINE_X + 3.3, x1: 27.4 }] } };
}

/**
 * ?homestreets: the yard on the front gardens (two rows, east of your path and in front of the
 * pub), the pavement and the street clear.
 * @returns the yard
 */
function gardenYard(): Yard {
  const row = (tailY: number, span: [number, number]) => ({ tailY, x0: span[0], x1: span[1] });
  return { eastX: 0, westX: 0, rearY: ROW_A_TAIL, rowDeepM: 0, rows: 2, keepOut: [],
    slotM: SLOT_M, calm: 0.4, spread: { centreX: MINE_X, rows: [
      row(ROW_A_TAIL, EAST_ROW), row(ROW_B_TAIL, EAST_ROW), row(ROW_A_TAIL, WEST_ROW),
      row(ROW_B_TAIL, WEST_ROW)] } };
}

/** The terraced house: a street of brick houses, yours in the middle with its cars at its door. */
export const terraceScene: HomeScene = {
  id: 'terrace', levelId: 'storyhub-terrace',
  road: { pts: () => roundedLoop(LOOP, LOOP_CORNER_M, 1.5), widthM: ROAD_WIDE_M },
  exit: { fromX: 35, y: LOOP.y1, widthM: ROAD_WIDE_M },
  floor: { x0: -100, x1: 114, y0: -84, y1: 84 },
  zones, paint, covers: COVERS, bumps: () => [],
  props: () => [...houses(), ...gardens(), ...neighbours(), ...trees()], barriers,
  lamps, bays: neighbourBays, hedge: () => [],
  plate: { x: MINE_X - 4.6, y: -8.2 },
  house: { x: MINE_X, y: ROW.y, w: ROW.wideM, h: ROW.deepM },
  stand: STAND,
  view: { x: MINE_X, y: -2 - SET_BACK_M, wantW: 64, wantH: 46, minZoom: 0.1 },
  yard: frontYard, isRigInRow: false, isFieldParking: FIX.homestreets,
  keepClear: FIX.homestreets ? [{ x0: -50, x1: 50, y0: -22, y1: -7.7 }] : undefined,
  rack: stackSpots,
  // (the passing lane keeps to the street's south half: the cars stand along its north half)
  traffic: FIX.homestreets ? PASSERS.terrace : { ...PASSERS.terrace, keepLeftM: -1.6 },
};
