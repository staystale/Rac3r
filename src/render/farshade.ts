// render/farshade.ts - THE HILL SHADING OF A BLOCK OF FAR LAND (render/farland.ts), in one go: the
// cells render/glshade.ts shadeCells makes, byte for byte, with nothing asked twice (MEASURED,
// laptop: a 150 x 200 m strip of fields 65 ms the common way).
import { LEVEL } from '../world/state.ts';
import { hedgesOver } from '../world/countryblock.ts';
import { rutAt } from '../world/rutfield.ts';
import { bushAt } from '../world/wear.ts';
import { withBumps } from '../world/terrain.ts';
import { naturalHeights } from '../world/naturalblock.ts';
import { FAR_BLOCK, FAR_EDGE_M, humpGroundAt, isFarLand, isWornIn, SHADE_CHUNK_M }
  from './farland.ts';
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

/** @returns the step of light or shadow of each of a block's cells (0: none) */
function bandsOf(span: number, minX: number, minY: number): Int8Array {
  const side = span + 2, bands = new Int8Array(span * span);
  const heights = heightsBetween(coarseHeights(span, minX, minY), side);
  // (a bush's cells are unshaded, as in the level)
  const left = minX + SHADE_CELL_M / 2, top = minY + SHADE_CELL_M / 2;
  const hedges = hedgesOver({ left, top, stepM: SHADE_CELL_M, side: span });
  const isHedge = (row: number, col: number) => (hedges ? hedges[row * span + col]
    : bushAt(left + col * SHADE_CELL_M, top + row * SHADE_CELL_M));
  for (let row = 0; row < span; row++) for (let col = 0; col < span; col++) {
    const band = cellBand(heights, (row + 1) * side + col + 1, side);
    if (band && !isHedge(row, col)) bands[row * span + col] = band;
  }
  return bands;
}

// blocks made ahead of the fly (game/flyahead.ts), by place, and the level they are of: 4 KB each
const madeAhead = new Map<string, Int8Array>();
let madeFor: unknown = null;

/** The blocks made ahead are forgotten: other land lies there now, or none is wanted. */
export function dropFarShade(): void {
  madeAhead.clear();
}

/**
 * Makes the blocks over a rectangle of the level's land ahead of time, till a time is up.
 * @param rect the rectangle, m
 * @param rect.x0 its west edge
 * @param rect.y0 its north edge
 * @param rect.x1 its east edge
 * @param rect.y1 its south edge
 * @param until performance.now() to stop at
 * @returns true when none is missing
 */
export function readyFarShade(rect: { x0: number; y0: number; x1: number; y1: number },
  until: number): boolean {
  if (madeFor !== LEVEL) dropFarShade();
  madeFor = LEVEL;
  if (!isPlainShade()) return true;
  const { x0: left, y0: top, x1: right, y1: bottom } = rect, blockM = FAR_BLOCK * SHADE_CHUNK_M;
  for (let blockY = Math.floor(top / blockM); blockY * blockM < bottom; blockY++) {
    for (let blockX = Math.floor(left / blockM); blockX * blockM < right; blockX++) {
      const minX = blockX * blockM, minY = blockY * blockM, key = minX + ',' + minY;
      if (madeAhead.has(key) || !isFarLand({ x0: minX - FAR_EDGE_M, y0: minY - FAR_EDGE_M,
        x1: minX + blockM + FAR_EDGE_M, y1: minY + blockM + FAR_EDGE_M })) continue;
      if (performance.now() > until) return false;
      madeAhead.set(key, bandsOf(blockM / SHADE_CELL_M, minX, minY));
    }
  }
  return true;
}

/**
 * Makes a block's cells.
 * @param span the cells a side
 * @param minX its west edge, m
 * @param minY its north edge, m
 * @param out the cells' bytes, RGBA, written here
 */
export function farShadeBlock(span: number, minX: number, minY: number, out: Uint8Array): void {
  const bytes = bytesOfBands(), cells = new Uint32Array(out.buffer, out.byteOffset, span * span);
  const isKept = madeFor === LEVEL && madeAhead.size > 0
    && !isWornIn(minX, minY, span * SHADE_CELL_M);
  const bands = (isKept ? madeAhead.get(minX + ',' + minY) : null) ?? bandsOf(span, minX, minY);
  for (let index = 0; index < cells.length; index++) {
    cells[index] = bands[index] ? bytes[bands[index] + SHADE_BANDS] : 0;
  }
}
