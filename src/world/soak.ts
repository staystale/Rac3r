// world/soak.ts - WHICH WEAR CELLS HOLD A STAIN (?fluidsoak): a liquid that soaked into soft ground
// (world/oil.ts) is a wear cell holding the liquid as its cover with no spread left; it is the
// ground's own grip (wear.ts getWornSurface) and the GPU field draws it as a stain, not a pool
// (render/glfield.ts). The seconds a stain has soaked are kept here, not on the cell.
import { isLiquidCover } from './wet.ts';
import type { WearCell } from './types.ts';

const SOAKED = new WeakMap<WearCell, number>();

/**
 * Whether a cell holds a soaked-in stain.
 * @param cell the wear cell
 * @returns true for a stain
 */
export function isStain(cell: WearCell): boolean {
  return SOAKED.has(cell) && isLiquidCover(cell.cover);
}

/**
 * The seconds a stain has soaked.
 * @param cell the wear cell
 * @returns s, 0 when it is no stain
 */
export function soakedFor(cell: WearCell): number {
  return SOAKED.get(cell) || 0;
}

/**
 * Sets the seconds a cell's stain has soaked (a new stain starts at 0).
 * @param cell the wear cell
 * @param seconds s
 */
export function setSoaked(cell: WearCell, seconds: number): void {
  SOAKED.set(cell, seconds);
}

/**
 * Forgets a cell's stain.
 * @param cell the wear cell
 */
export function clearStain(cell: WearCell): void {
  SOAKED.delete(cell);
}
