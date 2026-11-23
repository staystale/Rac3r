// render/shadeblend.ts - THE CLIMB'S STEEP GROUND DRAWN WITH SOFT, ORGANIC EDGES (?dropblend; owner
// 11-22 on SPIKES PEAK: "draw it with smoother but random edges, and make nearby sections one
// section or a smooth blend, not jagged harsh edges"). The shade's values stand; how they are
// drawn changes: each threshold the steep looks cross (the steepness, the depth below the road) is
// wobbled by a smooth noise WOBBLE_M across, so an edge wanders instead of stepping along the
// cells; and the chunk is computed BLEND_BORDER cells wider and box-blurred BLEND_RADIUS cells each
// way (render/glshade.ts), so nearby patches run together and every edge feathers. Once a chunk.

// m: the noise's lattice (its wobbles this far apart)
const WOBBLE_M = 3;
// cells computed past the chunk's edge for the blur (its two passes' reach: the chunk's own cells
// blurred as if the next chunk's were there - no seam), and each pass's reach each way, cells
// (owner 11-23: "3 different sections over one corner ... blend it into one": 2 -> 3 cells, two
// passes)
export const BLEND_BORDER = 6, BLEND_RADIUS = 3;
// how far the wobble moves a threshold at its fullest (either way): the steepness (rise over run)
// and the depth below the road, m
export const STEEP_WOBBLE = 0.3, DEPTH_WOBBLE_M = 2;

/**
 * A fixed number 0..1 for a lattice point (the same every build).
 * @param col the lattice column
 * @param row the lattice row
 * @returns 0..1
 */
function latticeValue(col: number, row: number): number {
  const wave = Math.sin(col * 157.31 + row * 269.53) * 43758.5453;
  return wave - Math.floor(wave);
}

/**
 * Smooth value noise at a place, -0.5..0.5 (eased between the lattice points: no seams).
 * @param x world x, m
 * @param y world y, m
 * @returns -0.5..0.5
 */
export function wobbleAt(x: number, y: number): number {
  const gridX = x / WOBBLE_M, gridY = y / WOBBLE_M;
  const col = Math.floor(gridX), row = Math.floor(gridY);
  const easeX = (gridX - col) ** 2 * (3 - 2 * (gridX - col));
  const easeY = (gridY - row) ** 2 * (3 - 2 * (gridY - row));
  const top = latticeValue(col, row) * (1 - easeX) + latticeValue(col + 1, row) * easeX;
  const bottom = latticeValue(col, row + 1) * (1 - easeX) + latticeValue(col + 1, row + 1) * easeX;
  return top * (1 - easeY) + bottom * easeY - 0.5;
}

/**
 * The wobble at every cell centre of a square of cells.
 * @param side the cells per side
 * @param cell the cell size, m
 * @param minX the square's west edge, m
 * @param minY the square's north edge, m
 * @returns side * side wobbles, -0.5..0.5
 */
export function wobbleGrid(side: number, cell: number, minX: number, minY: number) {
  const out = new Float64Array(side * side);
  for (let row = 0; row < side; row++) for (let col = 0; col < side; col++)
    out[row * side + col] = wobbleAt(minX + (col + 0.5) * cell, minY + (row + 0.5) * cell);
  return out;
}

/**
 * Box-blurs a square of premultiplied RGBA cells BLEND_RADIUS each way (rows, then columns; the
 * square's own edge cells averaged over what lies inside it).
 * @param rgba side * side * 4 values
 * @param side the cells per side
 * @returns the blurred cells
 */
export function blurCells(rgba: Float64Array, side: number): Float64Array {
  const pass = (from: Float64Array, stepAcross: number, stepAlong: number) => {
    const out = new Float64Array(from.length);
    for (let line = 0; line < side; line++) for (let spot = 0; spot < side; spot++) {
      let count = 0;
      const sums = [0, 0, 0, 0];
      for (let reach = -BLEND_RADIUS; reach <= BLEND_RADIUS; reach++) {
        const near = spot + reach;
        if (near < 0 || near >= side) continue;
        const index = (line * stepAcross + near * stepAlong) * 4;
        for (let channel = 0; channel < 4; channel++) sums[channel] += from[index + channel];
        count++;
      }
      const index = (line * stepAcross + spot * stepAlong) * 4;
      for (let channel = 0; channel < 4; channel++) out[index + channel] = sums[channel] / count;
    }
    return out;
  };
  return pass(pass(rgba, side, 1), 1, side);
}
