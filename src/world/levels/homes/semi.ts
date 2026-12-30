// world/levels/homes/semi.ts - THE SEMI WITH A DRIVE AS A HOME SCENE (docs/specs/home-scenes.md):
// a semi-detached house (yours the west half) on a cul-de-sac, a block-paved drive and a front
// lawn, a garage at its side, a trampoline, a greenhouse and a washing line in the back garden,
// the neighbours' semis along the road. The cul-de-sac's turning head is a ring road round a paved
// island where the cars park in rows; the tyre rack stands in a fenced side garden; the lorry
// pulls in on a hardstanding by the next house. ?homestreets: the road in from the east with its
// turning circle out of view, visitors in and out. Metres, y down.
import { SURFACES } from '../../surfaces.ts';
import { FIX } from '../../../core/fixes.ts';
import { edgeSpots, treesAt, bayPaint, bayZone, gridRack, hedgeRing, lampAt, lorryBayAt,
  lorryPaint, RACK_GAP_M, rackCage, roundedLoop, yardOfBays } from './parts.ts';
import type { Bay } from '../../bays.ts';
import type { Barrier, Cover, Paint, Point, Prop, Zone } from '../../types.ts';
import { PASSERS } from './traffic.ts';
import type { HomeScene } from './scene.ts';

// the island's bays: ten for you from the east (none the neighbours'), four rows
const BAYS = { eastX: 14.5, slots: 10, slotM: 2.9, rearY: -8.2, rowDeepM: 7, rows: 4 };
const LOOP = { x0: -26, x1: 26, y0: -17, y1: 17 };
const ROAD_WIDE_M = 5.5, LOOP_CORNER_M = 14;
// the house: two semis, each this wide across and deep front to back, their middle y
const HOUSE = { wideM: 8, deepM: 8.5, y: -31.75 };
const CAGE = { x0: -38, x1: -23.8, y0: -37, y1: -26.3 };
const RACK_FIRST: Point = [-36.5, -35.5];
// ?racksbycars: the rack stands on the island east of the bays, rows of four stacks that shorten
// to three at the island's rounded ends (the ring road's corners), first row at the north
const RACK_BY = { x: 16.4, y: -9, rowsOfStacks: [3, ...Array(11).fill(4), 3] };
const STAND = { noseX: 33, y: -24.2 };
// ?homestreets: the way in is the exit road east from the ring (y 0), with a pavement each side;
// its turning circle lies out of view (x, radius, m), where a visitor turns about
const WAY_IN = { turnX: 74, turnR: 8, paveFrom: 33.5, paveTo: 64, paveM: 1.6 };
// the places a visitor goes between (Learners.visit); s it stays out of view between visits
const VISIT = { awayAt: [WAY_IN.turnX, -WAY_IN.turnR] as [number, number],
  roundAt: [LOOP.x0, 0] as [number, number] };
// the visitors' two marked bays, north of the way in (the rows' tails on rearY)
const VISIT_BAYS = { eastX: 38.3, slots: 2, slotM: 2.9, rearY: -4.75, rowDeepM: 0, rows: 1 };
const VISIT_GAP_S: [number, number] = [45, 75];

/** @returns the semis: yours and its other half, then the next pair, each with a chimney */
function houses(): Prop[] {
  const pair = (x: number, pal: string, seed: number): Prop[] => [0, 1].map((half) => ({
    kind: 'house', x: x + half * HOUSE.wideM, y: HOUSE.y, w: HOUSE.deepM, h: HOUSE.wideM,
    rot: Math.PI / 2, pal, n: half ? 1 : 2, seed: seed + half }));
  return [...pair(-16, 'tile', 3), ...pair(12, 'slate', 9),
    { kind: 'house', x: 36, y: HOUSE.y, w: HOUSE.deepM, h: HOUSE.wideM, rot: Math.PI / 2,
      pal: 'tile', n: 1, seed: 15 },
    { kind: 'shed', x: -21.4, y: -31, w: 2.8, h: 6 }];
}

/** @returns the back and front gardens: the trampoline, greenhouse, washing line and bins */
function gardens(): Prop[] {
  return [
    { kind: 'trampoline', x: -16.5, y: -41, s: 3.7 },
    { kind: 'greenhouse', x: -21, y: -39.5, w: 3.6, h: 2.4 },
    { kind: 'washline', x: -8, y: -41.5, w: 4.6, rot: 0, seed: 2 },
    { kind: 'shed', x: -26, y: -42.5, w: 2.4, h: 1.8 },
    { kind: 'bin', x: -11.2, y: -26, rot: 0, col: '#2f5d3a' },
    { kind: 'bin', x: -10.4, y: -26, rot: 0, col: '#3a4a8c' },
    { kind: 'trampoline', x: 16, y: -42, s: 3.7 },
  ];
}

/** @returns the zones: the island's paving, the drives, the hardstandings, the rack's yard */
function zones(): Zone[] {
  return [
    { x: 0, y: 0, w: 44, h: 29.2, surface: SURFACES.concrete, wear: 0.3 },
    bayZone(BAYS, 1.2, SURFACES.concrete, 0.3),
    { x: -16, y: -23.7, w: 6, h: 7.8, surface: SURFACES.concrete, wear: 0.3 },
    { x: -8, y: -23.7, w: 4, h: 7.8, surface: SURFACES.concrete, wear: 0.3 },
    { x: 23.5, y: -23.5, w: 26, h: 7.6, surface: SURFACES.tarmac, wear: 0.3 },
    ...(FIX.racksbycars ? [] : [{ x: -30.9, y: -31.6, w: 16, h: 12.4,
      surface: SURFACES.concrete, wear: 0.3 }]),
    ...(FIX.homestreets ? [...wayInPavements(), bayZone(VISIT_BAYS, 0.8, SURFACES.concrete, 0.3)]
      : []),
  ];
}

/**
 * @returns the pavements along the way in, one each side of its road, and the road's flared
 * corners where it meets the ring (?homestreets)
 */
function wayInPavements(): Zone[] {
  const { paveFrom, paveTo, paveM } = WAY_IN;
  const offsetM = ROAD_WIDE_M / 2 + paveM / 2 + 0.2;
  const flareM = paveM + 0.2, ringEdgeX = LOOP.x1 + ROAD_WIDE_M / 2;
  return [-offsetM, offsetM].flatMap((y): Zone[] => [
    { x: (paveFrom + paveTo) / 2, y, w: paveTo - paveFrom, h: paveM, surface: SURFACES.concrete,
      wear: 0.3 },
    { x: (ringEdgeX + paveFrom) / 2, y: Math.sign(y) * (ROAD_WIDE_M / 2 + flareM / 2),
      w: paveFrom - ringEdgeX, h: flareM, surface: SURFACES.tarmac }]);
}

/** @returns the paint: the island's bays (rows facing the same way) and the lorry's bay */
function paint(): Paint[] {
  return [...bayPaint(BAYS), ...lorryPaint(lorryBayAt(STAND.noseX, STAND.y)),
    ...(FIX.homestreets ? bayPaint(VISIT_BAYS) : [])];
}

/** @returns the two marked visitor bays by the way in (?homestreets): free, nose north */
function visitorBays(): Bay[] {
  return Array.from({ length: VISIT_BAYS.slots }, (unused, slot): Bay => ({
    x: VISIT_BAYS.eastX - (slot + 0.5) * VISIT_BAYS.slotM, y: VISIT_BAYS.rearY - 2.5,
    heading: -Math.PI / 2, len: 5, wid: 2.4, kind: 'forward', lot: 'visit' }));
}

/**
 * @returns two reserved bays at the island's corners (?homestreets): the traffic's route field
 * shuts the box between them, so a visitor never cuts across the island where your cars stand
 */
function islandShut(): Bay[] {
  return [-1, 1].map((side): Bay => ({ x: side * 17.5, y: side * 7.5, heading: 0, len: 5, wid: 2.4,
    kind: 'forward', lot: 'island', flowRad: 0, reserved: true }));
}

/** @returns the real cars standing on the two drives */
function neighbourBays(): Bay[] {
  const car = (x: number, carId: string): Bay => ({ x, y: -23.4, heading: -Math.PI / 2, len: 5,
    wid: 2.4, kind: 'forward', lot: 'semi', carId });
  const visitor: Bay = { x: 16, y: -23.4, heading: -Math.PI / 2, len: 5, wid: 2.4,
    kind: 'forward', lot: 'semi' };
  // (?homepass: a free bay on the next pair's hardstanding, where a visitor stops now and then)
  const visitors = FIX.homestreets ? visitorBays() : [visitor];
  return [car(-16, 'toyoter-corolla'), car(-8, 'seat-ibiza'),
    ...(FIX.homepass ? [...visitors, ...(FIX.homestreets ? islandShut() : [])] : [])];
}

/**
 * The stacks of the rack on the island beside the bays (?racksbycars), north row first.
 * @param count how many sets
 * @returns the places, m
 */
function islandRack(count: number): Point[] {
  const places: Point[] = RACK_BY.rowsOfStacks.flatMap((cols, row) => Array.from({ length: cols },
    (unused, col): Point => [RACK_BY.x + col * RACK_GAP_M, RACK_BY.y + row * RACK_GAP_M]));
  return places.slice(0, count);
}

/** @returns the rack's cage and the fences along the back gardens */
function barriers(): Barrier[] {
  const fence = (from: Point, end: Point): Barrier => ({ kind: 'line', col: '#7a5a3a',
    pts: [from, end] });
  return [...(FIX.racksbycars ? [] : rackCage(CAGE)), fence([-24, -45], [46, -45]),
    fence([-12, -36], [-12, -45]), fence([12, -36], [12, -45]), fence([-24, -36], [-24, -45])];
}

/** @returns the lamps: round the head, by the lorry's hardstanding and on the drives */
function lamps(): Prop[] {
  // (?racksbycars: outside the ring road's rounded corners, 1.6 m clear of its edge: a lamp inside
  // them stood in the lane and stopped the cars passing)
  const head = FIX.racksbycars ? [lampAt(25, -16, [22, -13]), lampAt(25, 15, [22, 12])]
    : [lampAt(17, -11, [14.5, -11]), lampAt(17, 9, [14.5, 9])];
  return [...head, lampAt(-17, -11, [-14.5, -11]),
    lampAt(-17, 9, [-14.5, 9]), lampAt(3, -22, [3, -19.75]), lampAt(36, -21, [34, -21]),
    lampAt(-20, -21.5, [-20, -19.75]), ...(FIX.homestreets ? wayInLamps() : [])];
}

/** @returns the lamps along the way in (?homestreets), behind the pavements */
function wayInLamps(): Prop[] {
  const behindM = ROAD_WIDE_M / 2 + WAY_IN.paveM + 1.2;
  return [lampAt(40, -behindM, [40, -ROAD_WIDE_M / 2]), lampAt(54, behindM, [54, ROAD_WIDE_M / 2])];
}

/** @returns the trees: the island's, the front lawns' and the edge */
function trees(): Prop[] {
  const near: Point[] = [[-33, -22], [30, -14], [-34, 14], [34, 10], [-4, -44], [24, -46],
    [52, -30], [-44, -30]];
  const edge = edgeSpots();
  return treesAt([...near, ...edge], 130);
}

/** The puddles: the head's low spot. */
const COVERS: Cover[] = [{ x: 0, y: 3.2, w: 5, h: 2.4, cover: 'wet', shape: 'ellipse' }];

/** The semi with a drive on its cul-de-sac. */
export const semiScene: HomeScene = {
  id: 'semi', levelId: 'storyhub-semi',
  road: { pts: () => roundedLoop(LOOP, LOOP_CORNER_M, 1.5), widthM: ROAD_WIDE_M },
  exit: { fromX: LOOP.x1, y: 0, widthM: ROAD_WIDE_M, ...(FIX.homestreets
    ? { turn: { x: WAY_IN.turnX, radiusM: WAY_IN.turnR } } : {}) },
  floor: { x0: -100, x1: 114, y0: -84, y1: 84 },
  zones, paint, covers: COVERS, bumps: () => [],
  props: () => [...houses(), ...gardens(), ...trees()], barriers, lamps,
  bays: neighbourBays,
  hedge: () => hedgeRing({ x0: -24, x1: 46, y0: -27.6, y1: -27.6 }, 3.2,
    [{ x0: -19.2, x1: -12.8, y0: -30, y1: -25 }, { x0: -11, x1: -5, y0: -30, y1: -25 }]),
  plate: { x: -21, y: -25.2 },
  house: { x: -16, y: -31.75, w: 8, h: 8.5 },
  stand: STAND,
  view: { x: 0, y: -9, wantW: 76, wantH: 54, minZoom: 0.1 },
  yard: () => yardOfBays(BAYS), isRigInRow: false,
  rack: (count) => FIX.racksbycars ? islandRack(count)
    : gridRack(count, RACK_FIRST, 9),
  traffic: FIX.homestreets ? { ...PASSERS.semi, visitGapS: VISIT_GAP_S, visit: VISIT }
    : PASSERS.semi,
};
