// world/rutfield.ts: the ruts' depth at a point (bilinear between wear cell centres, so the groove
// has smooth sides: a step would be an infinite slope), read many times a step by the ground
// height (bumpAt).
import { wearMap, wearKey, WEAR_CELL } from './wear.ts';

// the four depths of the last block read, and the rut version they were read at: a depth changes
// only where a rut is dug (digRut), a cell is dropped (pruneWear) or the map is cleared
// (clearWear), and each of those calls noteRutChange. Nothing else writes a cell's rut.
let rutVersion = 0, blockVersion = -1, blockI = NaN, blockJ = NaN;
// how many wear cells hold a rut: with none, no point has a rut depth and nothing is read
let rutCells = 0;
const blockDepth = [0, 0, 0, 0];

/**
 * The ruts changed (a depth was dug, a cell dropped, the wear cleared): read them again.
 * @param cellsWithRut how many more cells hold a rut now (+1 a first rut dug, -1 one dropped),
 *   or null when the whole wear was cleared
 */
export function noteRutChange(cellsWithRut: number | null): void {
  rutVersion++;
  rutCells = cellsWithRut === null ? 0 : rutCells + cellsWithRut;
}

/**
 * The rut depth of one wear cell (0 when it is not worn).
 * @param cellI the cell column
 * @param cellJ the cell row
 * @returns the depth, m
 */
function depthAt(cellI: number, cellJ: number): number {
  const neighbour = wearMap.get(wearKey(cellI, cellJ));
  return neighbour && neighbour.rut ? neighbour.rut : 0;
}

/**
 * The rut depth at a point.
 * @param x world x, m
 * @param y world y, m
 * @returns the depth, m
 */
export function rutAt(x: number, y: number): number {
  if (wearMap.size === 0 || rutCells === 0) return 0;
  const gridX = x / WEAR_CELL - 0.5, gridY = y / WEAR_CELL - 0.5;
  const i = Math.floor(gridX), j = Math.floor(gridY), fracX = gridX - i, fracY = gridY - j;
  if (blockVersion !== rutVersion || blockI !== i || blockJ !== j) {
    blockVersion = rutVersion; blockI = i; blockJ = j;
    blockDepth[0] = depthAt(i, j); blockDepth[1] = depthAt(i + 1, j);
    blockDepth[2] = depthAt(i, j + 1); blockDepth[3] = depthAt(i + 1, j + 1);
  }
  const d00 = blockDepth[0], d10 = blockDepth[1], d01 = blockDepth[2], d11 = blockDepth[3];
  if (!(d00 || d10 || d01 || d11)) return 0;
  return (d00 * (1 - fracX) + d10 * fracX) * (1 - fracY)
    + (d01 * (1 - fracX) + d11 * fracX) * fracY;
}
