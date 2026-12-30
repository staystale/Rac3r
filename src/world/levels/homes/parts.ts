// world/levels/homes/parts.ts - THE PARTS EVERY HOME IS MADE OF (scenes: caravan.ts, flat.ts,
// terrace.ts ...): a rounded road loop, rows of painted parking bays with the yard that parks
// the cars in them, a grid of tyre stacks with its mesh cage, a marked lorry bay, lamps and
// trees. Metres, y down.
import { arcPoints, lineSteps, seeded } from '../tcgeo.ts';
import { pitchRoomM } from '../../../story/homes.ts';
import type { KeepOut, Yard } from '../../../story/yardpark.ts';
import type { Barrier, Paint, Point, Prop, Surface, Zone } from '../../types.ts';

/** A rectangle's edges, m. */
export interface Box { x0: number; x1: number; y0: number; y1: number }

/**
 * A road's centre line round a rounded rectangle, clockwise, a point every stepM (not closed).
 * @param box the rectangle's edges, m
 * @param radiusM the corner radius, m
 * @param stepM the gap between points, m
 * @returns the points
 */
export function roundedLoop(box: Box, radiusM: number, stepM: number): Point[] {
  const { x0, x1, y0, y1 } = box, rad = radiusM;
  const side = (from: Point, end: Point) => lineSteps(from, end, stepM).slice(0, -1);
  const corner = (centre: Point, fromDeg: number) =>
    arcPoints(centre, rad, fromDeg, fromDeg + 90, 6).slice(0, -1);
  return [
    ...side([x0 + rad, y0], [x1 - rad, y0]), ...corner([x1 - rad, y0 + rad], 270),
    ...side([x1, y0 + rad], [x1, y1 - rad]), ...corner([x1 - rad, y1 - rad], 0),
    ...side([x1 - rad, y1], [x0 + rad, y1]), ...corner([x0 + rad, y1 - rad], 90),
    ...side([x0, y1 - rad], [x0, y0 + rad]), ...corner([x0 + rad, y0 + rad], 180),
  ];
}

/** Rows of parking bays: where the rows run and how the cars stand in them. */
export interface BayRows { eastX: number; slots: number; slotM: number; rearY: number;
  rowDeepM: number; rows: number;
  /** how many of the slots (from the east) are the player's; the rest are the neighbours' */
  yardSlots?: number }

// m: how deep a painted bay is (a car 4.5 m long nose out, with its slack) and how far the
// bay's line runs past the tails
const BAY_DEPTH_M = 5.4, BAY_TAIL_M = 0.3;

/**
 * The yard (story/yardpark.ts) that parks cars in a block of bays: they take whole bays, stand a
 * little less wonky than in the open, and keep off the keep-outs.
 * @param bays the rows
 * @param keepOut what the cars must keep clear of
 * @param overflow yards for the cars these bays have no room for
 * @returns the yard
 */
export function yardOfBays(bays: BayRows, keepOut: KeepOut[] = [], overflow?: Yard[]): Yard {
  const yardM = (bays.yardSlots ?? bays.slots) * bays.slotM;
  return { eastX: bays.eastX, westX: bays.eastX - yardM, rearY: bays.rearY,
    rowDeepM: bays.rowDeepM, rows: bays.rows, keepOut, slotM: bays.slotM, calm: 0.4,
    ...(overflow ? { overflow, capped: true } : {}) };
}

/**
 * The lines of the bays: a divider between each two bays, and at both ends, in every row.
 * @param bays the rows
 * @returns the paint marks
 */
export function bayPaint(bays: BayRows): Paint[] {
  const out: Paint[] = [];
  for (let row = 0; row < bays.rows; row++) {
    const tail = bays.rearY + row * bays.rowDeepM + BAY_TAIL_M;
    for (let slot = 0; slot <= bays.slots; slot++) {
      const x = bays.eastX - slot * bays.slotM;
      out.push({ kind: 'line', x, y: tail, pts: [[x, tail - BAY_DEPTH_M - BAY_TAIL_M], [x, tail]],
        lw: 0.12, tone: 0.8 });
    }
  }
  return out;
}

/**
 * The tarmac block under rows of bays, with a margin.
 * @param bays the rows
 * @param marginM the margin round the lines, m
 * @param surface the ground
 * @param wear how much it is let go (Zone.wear; unset: as every zone)
 * @returns the zone
 */
export function bayZone(bays: BayRows, marginM: number, surface: Surface, wear?: number): Zone {
  const west = bays.eastX - bays.slots * bays.slotM - marginM, east = bays.eastX + marginM;
  const north = bays.rearY - BAY_DEPTH_M - marginM;
  const south = bays.rearY + (bays.rows - 1) * bays.rowDeepM + BAY_TAIL_M + marginM;
  return { x: (west + east) / 2, y: (north + south) / 2, w: east - west, h: south - north,
    surface, ...(wear === undefined ? {} : { wear }) };
}

// m: the tyre stacks stand on a grid this far apart (as the caravan's rack), a stack is 0.96 m
export const RACK_GAP_M = 1.5;

/**
 * The stacks of a rack on a grid: rows of cols stacks from the first stack, east then south.
 * @param count how many sets
 * @param first the first stack's place, m
 * @param cols the stacks in a row
 * @returns the places in rack order
 */
export function gridRack(count: number, first: Point, cols: number): Point[] {
  return Array.from({ length: count }, (unused, i) => [first[0] + (i % cols) * RACK_GAP_M,
    first[1] + Math.floor(i / cols) * RACK_GAP_M]);
}

/**
 * The mesh cage round a rack: a catch-fence ring round a box with a gap on its south side.
 * @param box the cage's edges, m
 * @param gateM the gap's width, m
 * @returns the barriers
 */
export function rackCage(box: Box, gateM = 2.4): Barrier[] {
  const { x0, x1, y0, y1 } = box, middle = (x0 + x1) / 2;
  return [{ kind: 'catchfence', pts: [[middle + gateM / 2, y1], [x1, y1], [x1, y0], [x0, y0],
    [x0, y1], [middle - gateM / 2, y1]] }];
}

/**
 * A lorry bay's marks: its outline and diagonal hatching along its length.
 * @param box the bay's edges, m
 * @returns the paint marks
 */
export function lorryPaint(box: Box): Paint[] {
  const { x0, x1, y0, y1 } = box, high = y1 - y0;
  const out: Paint[] = [{ kind: 'box', x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: x1 - x0, h: high,
    lw: 0.16, tone: 0.9 }];
  for (let x = x0 + high; x < x1; x += 3.2) {
    out.push({ kind: 'line', x, y: y0, pts: [[x - high, y1], [x, y0]], lw: 0.1, tone: 0.55 });
  }
  return out;
}

// m: a lorry bay is the longest rig with room at its ends (story/homes.ts pitchRoomM) by this wide;
// the rig's nose stands this far short of the bay's end
const LORRY_WIDE_M = 4.2, LORRY_NOSE_GAP_M = 2;

/**
 * The lorry bay a rig stands in: its nose end and middle line are where the hub stands the
 * vehicle (HomeScene.stand).
 * @param noseX where the rig's nose stands, m
 * @param middleY the rig's middle line, m
 * @returns the bay's edges, m
 */
export function lorryBayAt(noseX: number, middleY: number): Box {
  const east = noseX + LORRY_NOSE_GAP_M;
  return { x0: east - pitchRoomM(), x1: east, y0: middleY - LORRY_WIDE_M / 2,
    y1: middleY + LORRY_WIDE_M / 2 };
}

/**
 * A street lamp that leans its arm toward a point.
 * @param x the post's x, m
 * @param y the post's y, m
 * @param toward where the arm reaches
 * @returns the lamp
 */
export const lampAt = (x: number, y: number, toward: Point): Prop =>
  ({ kind: 'streetlight', x, y, rot: Math.atan2(toward[1] - y, toward[0] - x) });

/**
 * Trees at places, a little off them by luck and each its own size.
 * @param spots the places, m
 * @param seed the luck's seed
 * @param sizeM the usual canopy, m
 * @returns the trees
 */
export function treesAt(spots: Point[], seed: number, sizeM = 7): Prop[] {
  return spots.map(([x, y], i) => ({ kind: 'tree', x: x + (seeded(seed + i * 2.1) - 0.5) * 3,
    y: y + (seeded(seed + i * 4.7) - 0.5) * 3, s: sizeM - 1 + seeded(seed + i * 6.3) * 3,
    seed: seed + i }));
}

/**
 * Where the trees of a park's tree line stand: along the floor's west and east edges and its north
 * and south ones.
 * @param northY the north line's y, m
 * @returns the spots, m
 */
export function edgeSpots(northY = -80): Point[] {
  const spots: Point[] = [];
  for (let y = -76; y <= 76; y += 19) spots.push([-96, y], [106, y]);
  for (let x = -80; x <= 90; x += 20) spots.push([x, northY], [x, 78]);
  return spots;
}

/**
 * The bush spots of a hedge along the sides of a rectangle, with gaps left open.
 * @param box the rectangle, m
 * @param gapM the gap between bushes, m
 * @param open boxes (gates) where no bush stands
 * @returns the spots
 */
export function hedgeRing(box: Box, gapM: number, open: Box[] = []): Point[] {
  const { x0, x1, y0, y1 } = box;
  const sides: [Point, Point][] = [[[x0, y0], [x1, y0]], [[x1, y0], [x1, y1]],
    [[x1, y1], [x0, y1]], [[x0, y1], [x0, y0]]];
  return sides.flatMap(([from, end]) => lineSteps(from, end, gapM))
    .filter(([x, y]) => !open.some((gate) => x >= gate.x0 && x <= gate.x1 && y >= gate.y0
      && y <= gate.y1));
}
