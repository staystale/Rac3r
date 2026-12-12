// render/roadheight.ts - THE ROAD'S HEIGHT UNDER EACH SHADE CELL (?wrcshade): the hill shade's
// height term measured from the height of the nearest road point, so a hillside high above the
// road does not read as one pale wash while a bump, a dip, a bank or a verge beside the road still
// steps light and dark; the same "from the road" reading as render/dropcliff.ts.
import { LEVEL } from '../world/state.ts';
import { querySubtrackInto } from '../world/tyrewall.ts';
import { visualHeightAt } from '../world/terrain.ts';
import type { SubtrackHit } from '../world/types.ts';

// m: the road's height is read once per square this size and kept (blended between the four round
// a cell, so it moves smoothly where the nearest road changes); the most squares kept
const SQUARE_M = 2, KEPT_MAX = 50000;
const KEPT = new Map<number, number>();
let keptFor: object | null = null;
const hit: SubtrackHit = { dist: Infinity, side: 'left', trackDist: 0, seg: null };

/**
 * The nearest road point's height at a square's centre, kept; NaN when no road is near.
 * @param col the square's column
 * @param row the square's row
 * @returns the height, m
 */
function squareHeight(col: number, row: number): number {
  if (keptFor !== LEVEL || KEPT.size > KEPT_MAX) {
    KEPT.clear();
    keptFor = LEVEL;
  }
  const key = col * 1e6 + row;
  let height = KEPT.get(key);
  if (height === undefined) {
    const sub = LEVEL.subtrack!;
    querySubtrackInto(sub, (col + 0.5) * SQUARE_M, (row + 0.5) * SQUARE_M, hit);
    const point = hit.seg == null || !Number.isFinite(hit.dist) ? null : sub.pts[hit.seg];
    height = point ? visualHeightAt(point.x, point.y) : NaN;
    KEPT.set(key, height);
  }
  return height;
}

/**
 * The nearest road's height at a point, blended between the four squares round it (a square with
 * no road near counts for nothing).
 * @param x world x, m
 * @param y world y, m
 * @returns the height, m (0 when no road is near)
 */
function roadHeightAt(x: number, y: number): number {
  const gridX = x / SQUARE_M - 0.5, gridY = y / SQUARE_M - 0.5;
  const col = Math.floor(gridX), row = Math.floor(gridY);
  const shareX = gridX - col, shareY = gridY - row;
  let sum = 0, weight = 0;
  for (let corner = 0; corner < 4; corner++) {
    const stepCol = corner & 1, stepRow = corner >> 1;
    const share = (stepCol ? shareX : 1 - shareX) * (stepRow ? shareY : 1 - shareY);
    const height = squareHeight(col + stepCol, row + stepRow);
    if (share <= 0 || height !== height) continue;
    sum += height * share;
    weight += share;
  }
  return weight > 0 ? sum / weight : 0;
}

/**
 * The road's height under every cell centre of a shade square with its one-cell border (the
 * layout of tilesShade.ts sampleHeights).
 * @param cells the cells per side
 * @param cell the cell size, m
 * @param minX the square's west edge, m
 * @param minY the square's north edge, m
 * @returns the (cells + 2) squared heights, m
 */
export function roadHeights(cells: number, cell: number, minX: number, minY: number) {
  const side = cells + 2, heights = new Float32Array(side * side);
  for (let row = 0; row < side; row++) for (let col = 0; col < side; col++)
    heights[row * side + col] = roadHeightAt(minX + (col - 0.5) * cell, minY + (row - 0.5) * cell);
  return heights;
}
