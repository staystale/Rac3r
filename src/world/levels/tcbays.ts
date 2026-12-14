// world/levels/tcbays.ts - THE TEST CENTRE'S PARKING BAYS AS DATA (testcentre.ts): each row of
// bays is one line of numbers; the bay list (Level.bays), the painted lines and the parked cars
// are all made from it, so "move that row" is a number change. Nothing reads Level.bays yet.
import { seeded } from './tcgeo.ts';
import type { Bay, BayKind } from '../bays.ts';
import type { Paint, Point, Prop } from '../types.ts';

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
}

// the painted line's width and tone, and a reverse bay's stop strip along the back
const BAY_LINE_M = 0.14, BAY_TONE = 0.85, STOP_STRIP_M = 0.45;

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
      kind: row.kind, lot: row.lot });
  }
  return out;
}

/**
 * The painted lines of one row: one polyline that runs down every divider and along the back.
 * @param row the row
 * @returns the paint (a reverse row also gets its stop strip along the back)
 */
export function paintOfRow(row: BayRow): Paint[] {
  const front = (i: number): Point => [row.start[0] + Math.cos(row.alongRad) * row.stepM * i,
    row.start[1] + Math.sin(row.alongRad) * row.stepM * i];
  const back = (i: number): Point => [front(i)[0] + Math.cos(row.intoRad) * row.depthM,
    front(i)[1] + Math.sin(row.intoRad) * row.depthM];
  const pts: Point[] = [front(0)];
  for (let i = 0; i < row.count; i++) pts.push(back(i), back(i + 1), front(i + 1));
  const marks: Paint[] = [{ kind: 'line', x: 0, y: 0, pts, lw: BAY_LINE_M, tone: BAY_TONE }];
  if (row.kind === 'reverse') {
    const strip: Point[] = [];
    for (let i = 0; i <= row.count; i++) strip.push(back(i));
    marks.push({ kind: 'line', x: 0, y: 0, pts: strip, lw: STOP_STRIP_M, tone: BAY_TONE });
  }
  return marks;
}

/** Every bay of a list of rows. */
export const baysOf = (rows: BayRow[]): Bay[] => rows.flatMap(baysOfRow);

/** Every painted line of a list of rows. */
export const paintOf = (rows: BayRow[]): Paint[] => rows.flatMap(paintOfRow);

// the parked cars' paints: the plain colours of a car park
const CAR_COLOURS = ['#c8302c', '#2b56b5', '#e8e6e0', '#3d4148', '#9aa0a8', '#2f7d4f', '#e2c13a',
  '#7a3b2e'];
// m / radians: how far a parked car sits off its bay's middle and its line, by chance
const PARK_JITTER_M = 0.18, PARK_JITTER_RAD = 0.035;

/**
 * Parked cars in some of the bays (static props).
 * @param bays the bays
 * @param fullShare the share of each lot's bays taken, 0..1, by lot name
 * @param seed makes the choice of bays the same every time
 * @returns the parked cars
 */
export function parkedCarsIn(bays: Bay[], fullShare: Record<string, number>,
  seed: number): Prop[] {
  const out: Prop[] = [];
  bays.forEach((bay, index) => {
    const chance = seeded(seed + index * 7.31);
    if (chance >= (fullShare[bay.lot] ?? 0)) return;
    const shiftX = (seeded(seed + index * 3.17) - 0.5) * 2 * PARK_JITTER_M;
    const shiftY = (seeded(seed + index * 5.53) - 0.5) * 2 * PARK_JITTER_M;
    const turn = (seeded(seed + index * 9.11) - 0.5) * 2 * PARK_JITTER_RAD;
    out.push({ kind: 'parkedcar', x: bay.x + shiftX, y: bay.y + shiftY, rot: bay.heading + turn,
      col: CAR_COLOURS[Math.floor(seeded(seed + index * 1.93) * CAR_COLOURS.length)] });
  });
  return out;
}

/** The compass headings the rows use. */
export const WAY = { east: 0, south: QUARTER, west: HALF_TURN, north: -QUARTER };
