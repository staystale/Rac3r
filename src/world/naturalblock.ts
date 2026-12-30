// world/naturalblock.ts - THE NATURAL GROUND'S HEIGHT OVER A SQUARE GRID (?flyworld; the shading of
// the land the Story fly is over, render/farshade.ts): the very numbers of terrain.ts
// naturalHeightAt, with the ground and the noise's corners asked once for the many points that
// share them.
import { hash2, NAT_CELL, NAT_FAMILY, natCell, natSeedNow } from './terrain.ts';
import type { GroundIdAt } from './terrain.ts';
import type { NatCell } from './types.ts';

/** A square grid of points: its first point, m apart and points a side. */
export interface PointGrid { left: number; top: number; stepM: number; side: number }

/** Where a grid's lines lie among cells of noise (or of ground): the cell, and how far into it. */
export interface Lines { first: number; count: number; cell: Int32Array; share: Float64Array }

/** @returns each line's cell and share: of a position on the line, in cells */
export function linesOf(side: number, inCells: (index: number) => number): Lines {
  const cells = new Int32Array(side), share = new Float64Array(side);
  for (let index = 0; index < side; index++) {
    const place = inCells(index);
    cells[index] = Math.floor(place);
    share[index] = place - cells[index];
  }
  return { first: cells[0], count: cells[side - 1] - cells[0] + 2, cell: cells, share };
}

/** Smooths the shares (the noise's own curve). */
export function smoothed({ share }: Lines): void {
  for (let index = 0; index < share.length; index++) {
    share[index] = share[index] * share[index] * (3 - 2 * share[index]);
  }
}

/**
 * The value noise (terrain.ts vnoise) at every point of a grid.
 * @param grid the points
 * @param waveM the noise's cell, m
 * @param seed its seed
 * @returns -1..1 a point
 */
function noiseOver({ left, top, stepM, side }: PointGrid, waveM: number, seed: number):
  Float64Array {
  const cols = linesOf(side, (index) => (left + index * stepM) / waveM);
  const rows = linesOf(side, (index) => (top + index * stepM) / waveM);
  smoothed(cols);
  smoothed(rows);
  const corners = new Float64Array(cols.count * rows.count), out = new Float64Array(side * side);
  for (let row = 0; row < rows.count; row++) for (let col = 0; col < cols.count; col++) {
    corners[row * cols.count + col] = hash2(cols.first + col, rows.first + row, seed);
  }
  for (let row = 0; row < side; row++) {
    const above = (rows.cell[row] - rows.first) * cols.count, smoothY = rows.share[row];
    for (let col = 0; col < side; col++) {
      const corner = above + cols.cell[col] - cols.first, smoothX = cols.share[col];
      const below = corner + cols.count;
      out[row * side + col] = ((corners[corner] * (1 - smoothX) + corners[corner + 1] * smoothX)
        * (1 - smoothY)
        + (corners[below] * (1 - smoothX) + corners[below + 1] * smoothX) * smoothY) * 2 - 1;
    }
  }
  return out;
}

type Family = 'small' | 'medium' | 'rolling' | 'whoops';

/** What the noise gives of a family's height at 1 m of it (terrain.ts naturalHeightAt), a point. */
const SHAPES: Record<Family, (grid: PointGrid, seed: number) => Float64Array> = {
  small: (grid, seed) => noiseOver(grid, NAT_FAMILY.small, seed + 1),
  medium(grid, seed) {
    const noise = noiseOver(grid, NAT_FAMILY.medium, seed + 2);
    for (let point = 0; point < noise.length; point++) {
      noise[point] = noise[point] * (0.6 + 0.8 * noise[point] * noise[point]);
    }
    return noise;
  },
  rolling(grid, seed) {
    const hills = noiseOver(grid, NAT_FAMILY.rolling, seed + 3);
    const folds = noiseOver(grid, NAT_FAMILY.rolling / 2, seed + 4);
    for (let point = 0; point < hills.length; point++) {
      hills[point] = 0.75 * hills[point] + 0.25 * folds[point];
    }
    return hills;
  },
  whoops(grid, seed) {
    const noise = noiseOver(grid, NAT_FAMILY.whoops, seed + 5);
    for (let point = 0; point < noise.length; point++) {
      noise[point] = noise[point] * noise[point] * 2 - 0.5;
    }
    return noise;
  },
};
const FAMILIES = Object.keys(SHAPES) as Family[];

/**
 * Adds a family's heights to a grid's.
 * @param heights the heights so far, m a point
 * @param shape the family's shape a point
 * @param most how much of it each cell of the ground has, m
 * @param cols where the grid's columns lie among the cells
 * @param rows where its rows do
 */
function addFamily(heights: Float64Array, shape: Float64Array, most: Float64Array, cols: Lines,
  rows: Lines): void {
  const side = cols.cell.length;
  for (let row = 0; row < side; row++) {
    const above = (rows.cell[row] - rows.first) * cols.count - cols.first;
    const blendY = rows.share[row];
    for (let col = 0; col < side; col++) {
      const first = above + cols.cell[col], below = first + cols.count, blendX = cols.share[col];
      const amp = (most[first] * (1 - blendX) + most[first + 1] * blendX) * (1 - blendY)
        + (most[below] * (1 - blendX) + most[below + 1] * blendX) * blendY;
      if (amp) heights[row * side + col] += amp * shape[row * side + col];
    }
  }
}

/**
 * The natural ground's height at every point of a grid.
 * @param grid the points
 * @param baseAt which ground lies at a point (its id)
 * @returns m a point, row by row
 */
export function naturalHeights(grid: PointGrid, baseAt: GroundIdAt): Float64Array {
  const { left, top, stepM, side } = grid, seed = natSeedNow();
  const cols = linesOf(side, (index) => (left + index * stepM) / NAT_CELL - 0.5);
  const rows = linesOf(side, (index) => (top + index * stepM) / NAT_CELL - 0.5);
  const cells: NatCell[] = [];
  for (let row = 0; row < rows.count; row++) for (let col = 0; col < cols.count; col++) {
    cells.push(natCell(cols.first + col, rows.first + row, baseAt));
  }
  const heights = new Float64Array(side * side);
  for (const family of FAMILIES) {
    if (!cells.some((cell) => cell[family])) continue;
    addFamily(heights, SHAPES[family](grid, seed), Float64Array.from(cells,
      (cell) => cell[family]), cols, rows);
  }
  return heights;
}
