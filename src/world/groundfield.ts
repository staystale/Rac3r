// world/groundfield.ts - THE GROUND FIELD (Level.groundField, owner 12-07: the Dakar desert's
// ground "too harsh in the transitions and too specific: random patches of different materials
// and surface changes"): the base ground's MATERIAL by seeded multi-octave value noise, in soft
// ragged patches. Layers of noise each cut into bands (a band: a material below a noise value;
// null leaves the base); near a band's edge a cell takes the next band's material by chance - the
// dithered edge, so one ground melts into the next in pixel-art grain, never a line; ANCHORS pull
// a material round a place (a dune field's sand). Evaluated on a 0.5 m grid at each cell's
// centre, so what the tyres feel (world/wear.ts groundSurfaceAt) is what the painter draws
// (render/ground/fieldpaint.ts), and nothing is stored: a point's material is a function of the
// seed and the point alone.
import { SURFACES } from './surfaces.ts';
import type { Surface } from './types.ts';

/** m: the cell the anchors are filed in. */
const ANCHOR_CELL_M = 64;
/** noise units: how far an anchor pulls the first layer's value down at its middle. */
const ANCHOR_PULL = 0.5;
/** m: the grid the field is cut into (the world's half-metre grid, as the blend squares). */
export const FIELD_CELL_M = 0.5;

/** One band of a layer: the material of noise values below `below` (null: the level's base). */
export interface FieldBand { below: number; surface: string | null }
/** One noise layer: its feature size, octaves, bands and the edge dither width (noise units). */
export interface FieldLayer { scaleM: number; octaves: number; seedShift: number;
  bands: FieldBand[];
  edge: number }
/** A place the first layer's lowest band (sand) is pulled round: the noise value falls by up to
 * ANCHOR_PULL within r, the reach wobbled by noise so it is never a circle. */
export interface FieldAnchor { x: number; y: number; r: number }
/** What a level asks of the field. */
export interface FieldSpec { seed: number; layers: FieldLayer[]; anchors?: FieldAnchor[] }
/** The field: the material at a point (null: the level's base) and the cell's surface id. */
export interface GroundField { spec: FieldSpec; surfaceAt(x: number, y: number): Surface | null;
  idAt(x: number, y: number): string | null }

/** A hash of three ints to 0..1. */
export function hash3(colX: number, rowY: number, salt: number): number {
  let mix = Math.imul(colX, 374761393) ^ Math.imul(rowY, 668265263) ^ Math.imul(salt, 2147483647);
  mix = Math.imul(mix ^ (mix >>> 13), 1274126177);
  return ((mix ^ (mix >>> 16)) >>> 0) / 4294967296;
}

/** Smooth value noise at a point (feature size 1 cell): 0..1. */
function valueNoise(x: number, y: number, salt: number): number {
  const cellX = Math.floor(x), cellY = Math.floor(y), fracX = x - cellX, fracY = y - cellY;
  const smoothX = fracX * fracX * (3 - 2 * fracX), smoothY = fracY * fracY * (3 - 2 * fracY);
  const top = hash3(cellX, cellY, salt) * (1 - smoothX) + hash3(cellX + 1, cellY, salt) * smoothX;
  const bottom = hash3(cellX, cellY + 1, salt) * (1 - smoothX)
    + hash3(cellX + 1, cellY + 1, salt) * smoothX;
  return top * (1 - smoothY) + bottom * smoothY;
}

/** Fractal noise: octaves of value noise, each half the size and weight, 0..1 (centred 0.5). */
export function fractal(x: number, y: number, scaleM: number, octaves: number,
  salt: number): number {
  let sum = 0, weight = 0, size = scaleM, amp = 1;
  for (let octave = 0; octave < octaves; octave++) {
    sum += valueNoise(x / size, y / size, salt + octave * 101) * amp;
    weight += amp;
    size /= 2;
    amp /= 2;
  }
  return sum / weight;
}

/**
 * The band index a noise value falls in, and the dithered choice near an edge.
 * @param layer the layer
 * @param value the noise value
 * @param roll 0..1 per cell
 * @returns the material (surface id) or null
 */
function bandOf(layer: FieldLayer, value: number, roll: number): string | null {
  const bands = layer.bands;
  let index = 0;
  while (index < bands.length - 1 && value >= bands[index].below) index++;
  const above = index > 0 ? value - bands[index - 1].below : Infinity;
  const below = index < bands.length - 1 ? bands[index].below - value : Infinity;
  if (above < layer.edge && roll < 0.5 * (1 - above / layer.edge)) index--;
  else if (below < layer.edge && roll < 0.5 * (1 - below / layer.edge)) index++;
  return bands[index].surface;
}

/**
 * Builds a level's ground field.
 * @param spec its layers, anchors and seed
 * @returns the field
 */
export function makeGroundField(spec: FieldSpec): GroundField {
  // the anchors by 64 m cell (an anchor's reach, 2.4 r, may span cells: it is filed in each)
  const nearby = new Map<number, FieldAnchor[]>();
  for (const anchor of spec.anchors || []) {
    const reach = anchor.r * 2.4;
    for (let col = Math.floor((anchor.x - reach) / ANCHOR_CELL_M);
      col <= Math.floor((anchor.x + reach) / ANCHOR_CELL_M); col++) {
      for (let row = Math.floor((anchor.y - reach) / ANCHOR_CELL_M);
        row <= Math.floor((anchor.y + reach) / ANCHOR_CELL_M); row++) {
        const key = col * 100003 + row, list = nearby.get(key);
        if (list) list.push(anchor); else nearby.set(key, [anchor]);
      }
    }
  }
  const materialAt = (x: number, y: number): string | null => {
    const cellX = Math.floor(x / FIELD_CELL_M), cellY = Math.floor(y / FIELD_CELL_M);
    const midX = (cellX + 0.5) * FIELD_CELL_M, midY = (cellY + 0.5) * FIELD_CELL_M;
    const roll = hash3(cellX, cellY, spec.seed);
    let pull = 0;
    for (const anchor of nearby.get(Math.floor(midX / ANCHOR_CELL_M) * 100003
      + Math.floor(midY / ANCHOR_CELL_M)) || []) {
      const gap = Math.abs(midX - anchor.x) + Math.abs(midY - anchor.y);
      if (gap > anchor.r * 2.4) continue;
      const wobble = valueNoise(midX / (anchor.r * 0.45), midY / (anchor.r * 0.45), spec.seed + 5);
      const dist = Math.hypot(midX - anchor.x, midY - anchor.y) / anchor.r + (wobble - 0.5) * 0.9;
      if (dist < 1) pull = Math.max(pull, (1 - Math.max(0, dist)) ** 1.5);
    }
    let found: string | null = null;
    spec.layers.forEach((layer, index) => {
      let value = fractal(midX, midY, layer.scaleM, layer.octaves, spec.seed + layer.seedShift);
      if (index === 0) value -= pull * ANCHOR_PULL;
      const here = bandOf(layer, value, roll);
      if (here) found = here;
    });
    return found;
  };
  return {
    spec, idAt: materialAt,
    surfaceAt: (x, y) => {
      const name = materialAt(x, y);
      return name ? SURFACES[name as keyof typeof SURFACES] : null;
    },
  };
}
