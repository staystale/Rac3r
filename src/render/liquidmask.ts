// render/liquidmask.ts - WHICH SMALL SQUARES OF A LIQUID CELL THE FIELD'S MASK SHOWS (?oneliquid,
// render/glfield.ts): a liquid cell is 3 x 3 small squares, each full, thinned by a tyre or gone
// (world/liquids.ts); a thinned square has its own mask code, a gone one shows the ground.
import { FIX } from "../core/fixes.ts";
import { pieceLevel } from "../world/liquids.ts";
import type { WearCell } from "../world/types.ts";

/**
 * The mask code of one small square of a wear cell.
 * @param cell the wear cell, or undefined
 * @param code the cell's mask code
 * @param index the square in the cell, row by row
 * @param liquidCodes the mask codes of water, oil, fuel and milk cells
 * @param thinCode the thinned water code; the thinned oil, fuel and milk codes follow it
 * @returns the code
 */
export function pieceCode(cell: WearCell | undefined, code: number, index: number,
    liquidCodes: number[], thinCode: number): number {
  const kind = liquidCodes.indexOf(code);
  const isLiquid = kind === 0 ? cell?.cover === 'wet' : kind > 0;
  if (!FIX.oneliquid || !cell || !isLiquid) return code;
  const level = pieceLevel(cell, index);
  if (level > 1) return code;
  return level ? thinCode + kind : 255;
}

/**
 * The mask code of a small square of the field's water in a cell a tyre has been over: 255 gone,
 * the thinned water code thinned, -1 when it is untouched.
 * @param cell the wear cell
 * @param index the square in the cell, row by row
 * @param thinCode the thinned water code
 * @returns the code, or -1
 */
export function waterPieceCode(cell: WearCell, index: number, thinCode: number): number {
  if (!FIX.oneliquid || cell.cover !== 'wet') return -1;
  const level = pieceLevel(cell, index);
  return level > 1 ? -1 : level ? thinCode : 255;
}
