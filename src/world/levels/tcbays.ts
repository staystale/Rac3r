// world/levels/tcbays.ts - THE TEST CENTRE'S PARKING BAYS AS DATA (testcentre.ts): each row of
// bays is one line of numbers (BayRow); the bay list (Level.bays: baysOf), the painted lines and
// the one-way aisles' arrows (paintOf) are made from it, and fillBays names the roster car that
// stands in some of the bays (the game parks it there when a session starts,
// ai/trafficParked.ts), so "move that row" is a number change.
// The AI drivers park by Level.bays (ai/parkPick.ts, parkRoute.ts).
import { seeded } from './tcgeo.ts';
import type { Bay, BayKind } from '../bays.ts';
import type { Paint, Point } from '../types.ts';

const HALF_TURN = Math.PI;
const QUARTER = Math.PI / 2;

/** One row of bays: where it starts on its aisle (or carriageway) edge and which way it runs. */
export interface BayRow {
  lot: string;
  kind: BayKind;
  // m: the row's first point, on the edge of the aisle (or of the carriageway) it opens onto
  start: Point;
  // radians: the way the row runs, and the way from the aisle into the bays
  alongRad: number;
  intoRad: number;
  count: number;
  // m: the spacing of the bays along the row, and how deep a bay is into the row
  stepM: number;
  depthM: number;
  // radians: the way a car stands in a parallel bay (the traffic's way on that side)
  headingRad?: number;
  // radians: the way the aisle the row opens onto is driven (one-way); none: two-way
  flowRad?: number;
}

// the painted line's width and tone, and a reverse bay's stop strip along the back
const BAY_LINE_M = 0.14, BAY_TONE = 0.85, STOP_STRIP_M = 0.45;
// m: half the length of the short bar across a divider's end at the aisle (a UK bay's T-end)
const T_END_HALF_M = 0.4;

/**
 * The bays of one row.
 * @param row the row
 * @returns its bays, in order along it
 */
export function baysOfRow(row: BayRow): Bay[] {
  const alongX = Math.cos(row.alongRad), alongY = Math.sin(row.alongRad);
  const intoX = Math.cos(row.intoRad), intoY = Math.sin(row.intoRad);
  const parallel = row.kind === 'parallel';
  const heading = row.headingRad ?? (row.kind === 'reverse' ? row.intoRad + HALF_TURN
    : row.intoRad);
  const out: Bay[] = [];
  for (let i = 0; i < row.count; i++) {
    const along = (i + 0.5) * row.stepM, into = row.depthM / 2;
    out.push({ x: row.start[0] + alongX * along + intoX * into,
      y: row.start[1] + alongY * along + intoY * into, heading,
      len: parallel ? row.stepM : row.depthM, wid: parallel ? row.depthM : row.stepM,
      kind: row.kind, lot: row.lot,
      ...(row.flowRad === undefined ? {} : { flowRad: row.flowRad }) });
  }
  return out;
}

/**
 * The painted lines of one row: one polyline that runs down every divider, along the back and
 * across each divider's end at the aisle.
 * @param row the row
 * @returns the paint (a reverse row also gets its stop strip along the back)
 */
export function paintOfRow(row: BayRow): Paint[] {
  const front = (i: number): Point => [row.start[0] + Math.cos(row.alongRad) * row.stepM * i,
    row.start[1] + Math.sin(row.alongRad) * row.stepM * i];
  const back = (i: number): Point => [front(i)[0] + Math.cos(row.intoRad) * row.depthM,
    front(i)[1] + Math.sin(row.intoRad) * row.depthM];
  const tee = (i: number): Point[] => {
    if (row.kind === 'parallel') return [front(i)];
    const along = [Math.cos(row.alongRad) * T_END_HALF_M, Math.sin(row.alongRad) * T_END_HALF_M];
    const spot = front(i);
    return [[spot[0] + along[0], spot[1] + along[1]], [spot[0] - along[0], spot[1] - along[1]],
      spot];
  };
  const pts: Point[] = [...tee(0)];
  for (let i = 0; i < row.count; i++) pts.push(back(i), back(i + 1), front(i + 1), ...tee(i + 1));
  const marks: Paint[] = [{ kind: 'line', x: 0, y: 0, pts, lw: BAY_LINE_M, tone: BAY_TONE }];
  if (row.kind === 'reverse') {
    const strip: Point[] = [];
    for (let i = 0; i <= row.count; i++) strip.push(back(i));
    marks.push({ kind: 'line', x: 0, y: 0, pts: strip, lw: STOP_STRIP_M, tone: BAY_TONE });
  }
  return marks;
}

// the one-way aisle's painted arrows: half the aisle's width from a row's front edge to its middle,
// the gap between arrows, the arrow's length and the head's length and half width, m
const AISLE_HALF_M = 3.65, ARROW_GAP_M = 14, ARROW_LEN_M = 3, HEAD_LEN_M = 0.9, HEAD_HALF_M = 0.55;

/**
 * The arrows down the middle of a one-way aisle, painted from the row that faces north (a double
 * row's two rows share the aisle: one set, not two).
 * @param row the row
 * @returns the paint (none when the row's aisle is two-way or another row paints it)
 */
export function arrowsOfRow(row: BayRow): Paint[] {
  if (row.flowRad === undefined || row.intoRad !== WAY.north) return [];
  const dirX = Math.cos(row.flowRad), dirY = Math.sin(row.flowRad);
  const sideX = -dirY, sideY = dirX;
  const out: Paint[] = [];
  const length = row.count * row.stepM;
  for (let along = ARROW_GAP_M / 2; along + ARROW_LEN_M < length; along += ARROW_GAP_M) {
    const tail: Point = [row.start[0] + Math.cos(row.alongRad) * along,
      row.start[1] + Math.sin(row.alongRad) * along - Math.sin(row.intoRad) * AISLE_HALF_M];
    const tip: Point = [tail[0] + dirX * ARROW_LEN_M, tail[1] + dirY * ARROW_LEN_M];
    const base: Point = [tip[0] - dirX * HEAD_LEN_M, tip[1] - dirY * HEAD_LEN_M];
    out.push({ kind: 'line', x: 0, y: 0, lw: BAY_LINE_M * 2, tone: BAY_TONE, pts: [tail, tip,
      [base[0] + sideX * HEAD_HALF_M, base[1] + sideY * HEAD_HALF_M], tip,
      [base[0] - sideX * HEAD_HALF_M, base[1] - sideY * HEAD_HALF_M]] });
  }
  return out;
}

/** Every bay of a list of rows. */
export const baysOf = (rows: BayRow[]): Bay[] => rows.flatMap(baysOfRow);

/** Every painted line of a list of rows. */
export const paintOf = (rows: BayRow[]): Paint[] => rows.flatMap((row) => [...paintOfRow(row),
  ...arrowsOfRow(row)]);

// the parked cars: small and family roster cars (cars.ts), each in its roster paint or one of the
// car park's other plain colours (an empty one is the roster's own)
const PARK_CARS = ['yawris-xp90', 'pugoat-106', 'coarsa-c', 'fiester-mk7', 'fyat-uno11',
  'renolt-cleo12', 'toyoter-aygoh', 'kiya-pickanto', 'seat-ibiza', 'fjord-kar', 'honder-jass',
  'darcia-sandyro', 'nissun-mikra13', 'fjord-fiestah'];
const PARK_PAINTS = ['', '', '#1f3f8a', '#e8e6e0', '#2b2f36', '#2f7d4f', '#7a3b2e', '#9aa0a8'];

/**
 * Names a real roster car for some of the bays (Bay.carId, Bay.carPaint): the game parks it
 * there when a session starts (ai/trafficParked.ts).
 * @param bays the bays (changed)
 * @param fullShare the share of each lot's bays taken, 0..1, by lot name
 * @param seed makes the choice of bays the same every time
 */
export function fillBays(bays: Bay[], fullShare: Record<string, number>, seed: number): void {
  bays.forEach((bay, index) => {
    if (seeded(seed + index * 7.31) >= (fullShare[bay.lot] ?? 0)) return;
    const pick = (salt: number, count: number) =>
      Math.floor(seeded(seed + index * salt) * count);
    bay.carId = PARK_CARS[pick(1.93, PARK_CARS.length)];
    const paint = PARK_PAINTS[pick(4.21, PARK_PAINTS.length)];
    if (paint) bay.carPaint = paint;
  });
}

/** The compass headings the rows use. */
export const WAY = { east: 0, south: QUARTER, west: HALF_TURN, north: -QUARTER };
