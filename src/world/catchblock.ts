// world/catchblock.ts - THE CATCH OF WATER OR SNOW OVER A SQUARE GRID (?flyworld): the bytes of
// coverfield.ts catchAt for every point of a block, the noise's corners asked once
// (render/glfield.ts).
import { CATCH_BIG_M, CATCH_SMALL_K, CATCH_SMALL_M, catchOfNoise, gridValue }
  from './coverfield.ts';
import { linesOf, smoothed } from './naturalblock.ts';
import type { PointGrid } from './naturalblock.ts';

/** @returns the value noise (coverfield.ts valueNoise) of a grid's points, 0..1 */
function valuesOver({ left, top, stepM, side }: PointGrid, cellM: number, seed: number):
  Float64Array {
  const cols = linesOf(side, (index) => (left + index * stepM) / cellM);
  const rows = linesOf(side, (index) => (top + index * stepM) / cellM);
  smoothed(cols);
  smoothed(rows);
  const corners = new Float64Array(cols.count * rows.count), out = new Float64Array(side * side);
  for (let row = 0; row < rows.count; row++) for (let col = 0; col < cols.count; col++) {
    corners[row * cols.count + col] = gridValue(cols.first + col, rows.first + row, seed);
  }
  for (let row = 0; row < side; row++) {
    const above = (rows.cell[row] - rows.first) * cols.count - cols.first, easeY = rows.share[row];
    for (let col = 0; col < side; col++) {
      const corner = above + cols.cell[col], below = corner + cols.count, easeX = cols.share[col];
      const upper = corners[corner] + (corners[corner + 1] - corners[corner]) * easeX;
      const lower = corners[below] + (corners[below + 1] - corners[below]) * easeX;
      out[row * side + col] = upper + (lower - upper) * easeY;
    }
  }
  return out;
}

/**
 * Writes how high water or snow must rise to cover each point of a grid.
 * @param grid the points
 * @param seed the water's or the snow's
 * @param out the bytes, 0..255, one every so many
 * @param every how many
 * @param first where the first goes
 */
export function writeCatch(grid: PointGrid, seed: number, out: Uint8Array, every: number,
  first: number): void {
  const big = valuesOver(grid, CATCH_BIG_M, seed);
  const small = valuesOver(grid, CATCH_SMALL_M, seed + 1);
  for (let point = 0; point < big.length; point++) {
    out[first + point * every] = catchOfNoise(big[point] * (1 - CATCH_SMALL_K)
      + small[point] * CATCH_SMALL_K);
  }
}
