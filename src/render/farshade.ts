// render/farshade.ts - THE HILL SHADING OF A BLOCK OF FAR LAND (render/farland.ts), in one go: the
// cells render/glshade.ts shadeCells makes, byte for byte, with nothing asked twice (MEASURED,
// laptop: a 150 x 200 m strip of fields 65 ms the common way).
import { LEVEL } from '../world/state.ts';
import { hedgesOver } from '../world/countryblock.ts';
import { bushAt, rutAt } from '../world/wear.ts';
import { withBumps } from '../world/terrain.ts';
import { naturalHeights } from '../world/naturalblock.ts';
import { humpGroundAt, isWornIn } from './farland.ts';
import { cellBand, heightsBetween, SHADE_CELL_M, shadeOfBand, SHADE_BANDS } from './tilesShade.ts';

/** @returns true when far land's cells are only the plain light and shade */
export const isPlainShade = (): boolean => LEVEL.base!.id !== 'lab' && !LEVEL.roadRiseAt
  && !LEVEL.bumps.some((bump) => bump.kind === 'washboard');

/** The bytes (premultiplied RGBA) of each band's cells, darkest first. */
let bandBytes: Uint32Array | null = null;
function bytesOfBands(): Uint32Array {
  if (bandBytes) return bandBytes;
  const bytes = new Uint8Array((SHADE_BANDS * 2 + 1) * 4);
  for (let band = -SHADE_BANDS; band <= SHADE_BANDS; band++) {
    bytes.set(shadeOfBand(band), (band + SHADE_BANDS) * 4);
  }
  return bandBytes = new Uint32Array(bytes.buffer);
}

/** @returns the heights at every other cell of a block, its border's included, m */
function coarseHeights(span: number, minX: number, minY: number): Float32Array {
  const side = Math.ceil((span + 2) / 2) + 1, stepM = 2 * SHADE_CELL_M;
  const left = minX - SHADE_CELL_M / 2, top = minY - SHADE_CELL_M / 2;
  const natural = naturalHeights({ left, top, stepM, side }, humpGroundAt);
  const heights = new Float32Array(natural);
  const isWorn = isWornIn(minX - 2, minY - 2, span * SHADE_CELL_M + 4);
  if (!isWorn && !LEVEL.bumps.length) return heights;
  for (let point = 0; point < heights.length; point++) {
    const x = left + (point % side) * stepM, y = top + Math.floor(point / side) * stepM;
    heights[point] = withBumps(natural[point] - (isWorn ? rutAt(x, y) : 0), x, y, false);
  }
  return heights;
}

/**
 * Makes a block's cells.
 * @param span the cells a side
 * @param minX its west edge, m
 * @param minY its north edge, m
 * @param out the cells' bytes, RGBA, written here
 */
export function farShadeBlock(span: number, minX: number, minY: number, out: Uint8Array): void {
  const side = span + 2, bytes = bytesOfBands();
  const heights = heightsBetween(coarseHeights(span, minX, minY), side);
  const cells = new Uint32Array(out.buffer, out.byteOffset, span * span);
  // (a bush's cells are unshaded, as in the level)
  const left = minX + SHADE_CELL_M / 2, top = minY + SHADE_CELL_M / 2;
  const hedges = hedgesOver({ left, top, stepM: SHADE_CELL_M, side: span });
  const isHedge = (row: number, col: number) => (hedges ? hedges[row * span + col]
    : bushAt(left + col * SHADE_CELL_M, top + row * SHADE_CELL_M));
  for (let row = 0; row < span; row++) for (let col = 0; col < span; col++) {
    const band = cellBand(heights, (row + 1) * side + col + 1, side);
    cells[row * span + col] = band && !isHedge(row, col) ? bytes[band + SHADE_BANDS] : 0;
  }
}
