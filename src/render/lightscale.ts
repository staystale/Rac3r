// render/lightscale.ts - ?halflight: the night light map size against the art buffer. The
// map is smooth light drawn up with blending, so half the size (a quarter of the pixels) looks
// the same and costs a quarter of the fill. Everything is laid on it by the same world-to-art-px
// mapping times MAP_SCALE, so a beam, a pool or a glow lies at the same place and size.
import { FIX } from '../core/fixes.ts';

/** The share of the art buffer's size the light map is made at (1: the full size, as before). */
export const MAP_SCALE = FIX.halflight ? 0.5 : 1;
/** The border round the light map, map px (2 at full size, 1 at half: the same 2 art px). */
export const MAP_BORDER = FIX.halflight ? 1 : 2;

/**
 * The light map's side for an art buffer's side.
 * @param artPx the art buffer's width or height, px
 * @returns the map's, with its border
 */
export const mapPx = (artPx: number): number => Math.round(artPx * MAP_SCALE) + 2 * MAP_BORDER;
