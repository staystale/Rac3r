// The pixel-mode palette of the ground tiles: the surfaces' own colours and every translucent
// layer blended over its own base, as a lookup from a 5-bit-a-channel colour to the nearest entry.
import { COL } from "../world/colours.ts";
import type { SurfaceArt } from "./types.ts";

/** the part of the renderer helpers the palette reads */
interface PaletteHelpers {
  SURFACE_ART: Record<string, SurfaceArt | null>;
  PUDDLE_TINT: Record<string, string>;
}

/**
 * Parses a #rrggbb / rgb / rgba colour string.
 * @param text the colour (anything else gives null)
 * @returns [r, g, b, a] or null
 */
function parseCol(text: unknown) {
  if (typeof text !== 'string') return null;
  let match = text.match(/^#([0-9a-f]{6})$/i);
  if (match) {
    const rgb = parseInt(match[1], 16);
    return [(rgb >> 16) & 255, (rgb >> 8) & 255, rgb & 255, 1];
  }
  match = text.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+))?\s*\)$/i);
  if (match) return [+match[1], +match[2], +match[3], match[4] === undefined ? 1 : +match[4]];
  return null;
}

/**
 * The palette of PIXEL MODE: the surfaces' own colours (SURFACE_ART + COL), plus every
 * translucent layer blended over its own surface's base.
 * @param helpers the renderer helpers (SURFACE_ART, PUDDLE_TINT)
 * @param withUi false for the surfaces alone (no COL values, no fixed UI colours)
 * @returns the palette as [r, g, b] entries
 */
function collectPalette(helpers: PaletteHelpers, withUi = true) {
  const pal: number[][] = [];
  const over = (under: number[], overlay: number[]) =>
    [0, 1, 2].map((i) => Math.round(under[i] * (1 - overlay[3]) + overlay[i] * overlay[3]));
  // MEASURED: blending every translucent layer over every base gave ~1,500 shades on
  // screen and the blur survived. Now each layer is blended only over ITS OWN surface's base.
  for (const [surfaceId, art] of Object.entries(helpers.SURFACE_ART)) {
    if (!art) continue;
    const base = parseCol(art.base)!; pal.push(base.slice(0, 3));
    for (const layer of art.layers) {
      const layerColour = parseCol(layer[1]);
      if (layerColour) pal.push(layerColour[3] >= 0.999 ? layerColour.slice(0, 3) : over(base,
          layerColour));
    }
    const tint = parseCol(helpers.PUDDLE_TINT[surfaceId]); if (tint) pal.push(over(base, tint));
  }
  if (!withUi) return pal;
  for (const value of Object.values(COL)) {
    const colour = parseCol(value);
    if (colour && colour[3] >= 0.999) pal.push(colour.slice(0, 3));
  }
  ['#f2f2f4', '#d9d9e2', '#ffffff', '#14161c', '#c9c4bc',
      '#fff6e6'].forEach((hex) => pal.push(parseCol(hex)!.slice(0, 3)));
  return pal;
}

// the surfaces whose colours are the grass the season tints
const GRASS_ART = ['grass', 'grassShort', 'grassLong'];

/**
 * The lookup with the grass entries moved toward the season's tint (the palette's own grass
 * colours, so nothing else shifts).
 * @param lut the lookup, ABGR
 * @param helpers the renderer helpers
 * @param tint [r, g, b, share]
 * @returns the lookup (a new one)
 */
function tintGrass(lut: Uint32Array, helpers: PaletteHelpers, tint: number[]) {
  const grass = new Set<number>();
  const pack = (rgb: number[]) => ((255 << 24) | (rgb[2] << 16) | (rgb[1] << 8) | rgb[0]) >>> 0;
  const only: Record<string, typeof helpers.SURFACE_ART[string]> = {};
  for (const artId of GRASS_ART) only[artId] = helpers.SURFACE_ART[artId];
  const grassPal = collectPalette({ SURFACE_ART: only, PUDDLE_TINT: helpers.PUDDLE_TINT },
    false);
  for (const colour of grassPal) grass.add(pack(colour));
  const shifted = new Map<number, number>();
  const out = new Uint32Array(lut.length), share = tint[3];
  for (let i = 0; i < lut.length; i++) {
    const colour = lut[i];
    let moved = shifted.get(colour);
    if (moved === undefined) {
      moved = colour;
      if (grass.has(colour)) {
        const channel = (shift: number, toward: number) =>
          Math.round(((colour >> shift) & 255) * (1 - share) + toward * share);
        moved = (255 << 24) | (channel(16, tint[2]) << 16) | (channel(8, tint[1]) << 8)
          | channel(0, tint[0]);
      }
      shifted.set(colour, moved);
    }
    out[i] = moved;
  }
  return out;
}

// the lookup without a tint, and the tinted ones, a tint each: the art and colours never change,
// and a build is over 100 ms (the Story fly comes to a level of another season in mid flight)
let plain: { art: PaletteHelpers['SURFACE_ART']; lut: Uint32Array } | null = null;
const tinted = new Map<number[], Uint32Array>();

/**
 * The 32768-entry lookup (5 bits a channel) from a colour to its nearest palette entry.
 * @param helpers the renderer helpers (SURFACE_ART, PUDDLE_TINT)
 * @param grassTint the season's tint of the grass (a table row), or null
 * @returns the lookup, ABGR pixels
 */
export function buildPalette(helpers: PaletteHelpers, grassTint: number[] | null = null) {
  if (plain?.art !== helpers.SURFACE_ART) {
    plain = { art: helpers.SURFACE_ART, lut: nearestColours(helpers) };
    tinted.clear();
  }
  if (!grassTint) return plain.lut;
  const kept = tinted.get(grassTint) ?? tintGrass(plain.lut, helpers, grassTint);
  tinted.set(grassTint, kept);
  return kept;
}

/** @returns each 5-bit colour's nearest entry of the palette, ABGR */
function nearestColours(helpers: PaletteHelpers): Uint32Array {
  const pal = collectPalette(helpers);
  const lut = new Uint32Array(32768);
  for (let index = 0; index < 32768; index++) {
    const red = ((index >> 10) & 31) * 8 + 4, green = ((index >> 5) & 31) * 8 + 4, blue = (index
        & 31) * 8 + 4;
    let best = 0, bestDist = 1e9;
    for (let i = 0; i < pal.length; i++) {
      const entry = pal[i], dist = (entry[0] - red) ** 2 * 3 + (entry[1] - green) ** 2 * 4
          + (entry[2] - blue) ** 2 * 2;
      if (dist < bestDist) { bestDist = dist; best = i; }
    }
    const chosen = pal[best];
    lut[index] = (255 << 24) | (chosen[2] << 16) | (chosen[1] << 8) | chosen[0];
  }
  return lut;
}
