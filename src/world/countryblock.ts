// world/countryblock.ts - A SQUARE BLOCK OF THE COUNTRYSIDE'S GROUND (?flyworld): what lies where
// in it, from the cells it is in, for the painters that would ask point by point
// (render/farshade.ts, render/farfield.ts): the same answers as bushAt and countrySurfaceAt.
import { BAND_REACH_M } from './countryband.ts';
import { FX0, FX1, FY0, FY1 } from './bounds.ts';
import { countryBase, countryCellAt, COUNTRY_LANE_SPILL_M } from './countryside.ts';
import type { CellAt } from './countryside.ts';
import type { Patch, Zone } from './types.ts';
import { bushAt } from './wear.ts';
import type { PointGrid } from './naturalblock.ts';

// m a rounded pad's apron may reach past it (world/zones.ts)
const PAD_ROUND_M = 5;

// m: a cell found on its own edge line (places on a far land are rounded) is stepped out of
const LEAST_STEP_M = 0.01;

/** A rectangle of the world, m. */
interface Box { x0: number; y0: number; x1: number; y1: number }

/** @returns the cells a box is in, or null when some of it is past the countryside */
function cellsOver(box: Box): CellAt[] | null {
  const cells: CellAt[] = [];
  let y = box.y0;
  while (y < box.y1) {
    let x = box.x0, below = y;
    while (x < box.x1) {
      const hit = countryCellAt(x, y, { cell: null, x0: 0, y0: 0, x1: 0, y1: 0 });
      if (!hit) return null;
      cells.push(hit);
      x = Math.max(hit.x1, x + LEAST_STEP_M);
      below = hit.y1;
    }
    y = Math.max(below, y + LEAST_STEP_M);
  }
  return cells;
}

/** @returns the first index of a grid's points at or past a place */
const firstAt = (place: number, from: number, stepM: number): number =>
  Math.max(0, Math.ceil((place - from) / stepM));

/** Marks the points of a grid that one hedge patch covers, inside its cell. */
function markHedge(mask: Uint8Array, grid: PointGrid, inCell: CellAt, patch: Patch): void {
  const { left, top, stepM, side } = grid;
  const wide = patch.sq ? patch.w / 2 : Math.max(patch.w, patch.h) / 2;
  const high = patch.sq ? patch.h / 2 : wide;
  const toX = Math.min(inCell.x1, patch.x + wide + stepM);
  const toY = Math.min(inCell.y1, patch.y + high + stepM);
  const firstCol = firstAt(Math.max(inCell.x0, patch.x - wide - stepM), left, stepM);
  const firstRow = firstAt(Math.max(inCell.y0, patch.y - high - stepM), top, stepM);
  for (let row = firstRow; row < side; row++) {
    const y = top + row * stepM;
    if (y >= toY) break;
    for (let col = firstCol; col < side; col++) {
      const x = left + col * stepM;
      if (x >= toX) break;
      const isIn = patch.sq ? Math.abs(x - patch.x) <= wide && Math.abs(y - patch.y) <= high
        : bushAt(x, y);
      if (isIn) mask[row * side + col] = 1;
    }
  }
}

/**
 * Where the hedges are.
 * @param grid the points asked about
 * @returns 1 a point in a hedge, row by row, or null: ask point by point
 */
export function hedgesOver(grid: PointGrid): Uint8Array | null {
  const { left, top, stepM, side } = grid, reach = side * stepM;
  const cells = cellsOver({ x0: left, y0: top, x1: left + reach, y1: top + reach });
  if (!cells) return null;
  const mask = new Uint8Array(side * side);
  for (const inCell of cells) for (const patch of inCell.cell?.bushes ?? []) {
    if (patch.bush) markHedge(mask, grid, inCell, patch);
  }
  return mask;
}

/** @returns true when a box meets the ragged edge of the level's own floor */
const isNearFloor = (box: Box): boolean => box.x1 > FX0 - BAND_REACH_M
  && box.x0 < FX1 + BAND_REACH_M && box.y1 > FY0 - BAND_REACH_M && box.y0 < FY1 + BAND_REACH_M;

/** @returns the box a zone (no outline) lies in, a turned or rounded one's with some to spare */
function boxOf({ x, y, w: wide, h: high, rot, rounded }: Zone): Box {
  const reach = Math.hypot(wide, high) / 2 + PAD_ROUND_M;
  const [halfX, halfY] = rot || rounded ? [reach, reach] : [wide / 2, high / 2];
  return { x0: x - halfX, x1: x + halfX, y0: y - halfY, y1: y + halfY };
}

/**
 * Where grounds of some kinds can be: outside these boxes there are none.
 * @param box where, m
 * @param isWanted whether a ground is of the kinds
 * @returns the boxes, or null: anywhere
 */
function groundsOver(box: Box, isWanted: (surfaceId: string) => boolean): Box[] | null {
  if (isNearFloor(box) || isWanted(countryBase()?.surface.id ?? 'grass')) return null;
  // (a lane lies partly over the next cell south and east)
  const cells = cellsOver({ ...box, x0: box.x0 - COUNTRY_LANE_SPILL_M - 1,
    y0: box.y0 - COUNTRY_LANE_SPILL_M - 1 });
  if (!cells) return null;
  const zones = cells.flatMap(({ cell }) => cell?.zones ?? [])
    .filter((zone) => zone.rounded || isWanted(zone.surface.id));
  if (zones.some((zone) => zone.poly)) return null;
  return zones.map(boxOf).filter((one) => one.x1 >= box.x0 && one.x0 <= box.x1
    && one.y1 >= box.y0 && one.y0 <= box.y1);
}

/**
 * Calls for the points of a grid where grounds of some kinds can be (each once or more).
 * @param grid the points
 * @param isWanted whether a ground is of the kinds
 * @param call called with the point's index and place, m
 */
export function eachSquareOf(grid: PointGrid, isWanted: (surfaceId: string) => boolean,
  call: (index: number, x: number, y: number) => void): void {
  const { left, top, stepM, side } = grid, reach = (side - 1) * stepM;
  const whole = { x0: left, y0: top, x1: left + reach, y1: top + reach };
  for (const box of groundsOver(whole, isWanted) ?? [whole]) {
    for (let row = firstAt(box.y0, top, stepM); row < side; row++) {
      const y = top + row * stepM;
      if (y > box.y1) break;
      for (let col = firstAt(box.x0, left, stepM); col < side; col++) {
        const x = left + col * stepM;
        if (x > box.x1) break;
        call(row * side + col, x, y);
      }
    }
  }
}
