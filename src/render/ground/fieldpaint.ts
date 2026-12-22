// render/ground/fieldpaint.ts - THE GROUND FIELD PAINTED (Level.groundField, world/groundfield.ts):
// the base ground's materials in soft ragged patches. The world is cut into FIELD_CHUNK_M chunks; a
// chunk's cells (the field's own 0.5 m grid, sampled at each cell's centre as the tyres' lookup
// does) are run-length merged per material into rects in world metres, cached (at most
// MAX_CHUNKS). A tile paint fills each material's runs with its own texture pattern (or its base
// colour), the rects' edges snapped to whole pixels so neighbours meet with no seam: a few
// patterns a tile, not one per cell.
import { LEVEL } from "../../world/state.ts";
import { FIELD_CELL_M } from "../../world/groundfield.ts";
import type { GroundField } from "../../world/groundfield.ts";
import type { GroundCtx } from "./types.ts";
import { artBase, surfaceTexture } from "./art.ts";
import { TEX_PPM } from "../textures.ts";
import { FIX } from "../../core/fixes.ts";

// the materials ?fieldbase paints a base under: the salt grounds only (owner: Dakar's sand, gravel,
// dirt and mud keep their look)
const SALT_GROUNDS = new Set(['salt', 'saltlake']);
// m: a chunk's side; how many chunks are kept
const FIELD_CHUNK_M = 32, MAX_CHUNKS = 160;

/** One chunk: per material its rects as [x, y, width, height] in world metres, flattened. */
type Chunk = Map<string, number[]>;
const CHUNKS = new Map<string, Chunk>();
let chunksOf: GroundField | null = null;

/**
 * One material's row runs merged downward into rects: a run of the same place and width as the
 * run above it extends that rect (a quarter of the fillRects, MEASURED: the tile paint cost).
 * @param rows each cell row's runs as [x, width] pairs
 * @param north the chunk's north edge, m
 * @returns the rects as [x, y, width, height]
 */
function mergeRows(rows: number[][], north: number): number[] {
  const rects: number[] = [];
  let open = new Map<string, number>();
  rows.forEach((runs, row) => {
    const next = new Map<string, number>();
    for (let run = 0; run < runs.length; run += 2) {
      const key = `${runs[run]}|${runs[run + 1]}`, above = open.get(key);
      if (above !== undefined) {
        rects[above + 3] += FIELD_CELL_M;
        next.set(key, above);
      } else {
        next.set(key, rects.length);
        rects.push(runs[run], north + row * FIELD_CELL_M, runs[run + 1], FIELD_CELL_M);
      }
    }
    open = next;
  });
  return rects;
}

/**
 * A chunk's paths, built if new: each row's runs of one material as rects.
 * @param field the field
 * @param chunkX the chunk's column
 * @param chunkY the chunk's row
 * @returns the runs by material and row (a chunk of only base ground has none)
 */
function chunkAt(field: GroundField, chunkX: number, chunkY: number): Chunk {
  if (chunksOf !== field) {
    CHUNKS.clear();
    chunksOf = field;
  }
  const key = `${chunkX},${chunkY}`, known = CHUNKS.get(key);
  if (known) return known;
  const byRow = new Map<string, number[][]>(), north0 = chunkY * FIELD_CHUNK_M;
  const cells = Math.round(FIELD_CHUNK_M / FIELD_CELL_M), west = chunkX * FIELD_CHUNK_M,
    north = chunkY * FIELD_CHUNK_M;
  for (let row = 0; row < cells; row++) {
    const y = north + row * FIELD_CELL_M;
    let runFrom = 0, runId: string | null = null;
    for (let col = 0; col <= cells; col++) {
      const found = col < cells
        ? field.idAt(west + (col + 0.5) * FIELD_CELL_M, y + FIELD_CELL_M / 2)
        : null;
      if (col > 0 && found === runId && col < cells) continue;
      if (runId) {
        let rows = byRow.get(runId);
        if (!rows) byRow.set(runId, (rows = Array.from({ length: cells }, () => [])));
        rows[row].push(west + runFrom * FIELD_CELL_M, (col - runFrom) * FIELD_CELL_M);
      }
      runFrom = col;
      runId = found;
    }
  }
  const paths: Chunk = new Map();
  for (const [material, rows] of byRow) paths.set(material, mergeRows(rows, north0));
  if (CHUNKS.size >= MAX_CHUNKS) CHUNKS.delete(CHUNKS.keys().next().value as string);
  CHUNKS.set(key, paths);
  return paths;
}

/**
 * Paints the ground field over the base ground of the view being painted (a ground tile).
 * @param groundCtx the shared ground painter context
 */
export function drawGroundField(groundCtx: GroundCtx) {
  const field = LEVEL.groundField;
  if (!field) return;
  const { view, PPMz, toScreenX, toScreenY } = groundCtx;
  const ppm = PPMz();
  if (!(ppm > 0)) return;
  const originX = toScreenX(0), originY = toScreenY(0), ctx = view.ctx;
  const minX = -originX / ppm, maxX = (view.W - originX) / ppm;
  const minY = -originY / ppm, maxY = (view.H - originY) / ppm;
  const inView: Chunk[] = [], materials = new Set<string>();
  for (let chunkX = Math.floor(minX / FIELD_CHUNK_M); chunkX <= Math.floor(maxX / FIELD_CHUNK_M);
    chunkX++) {
    for (let chunkY = Math.floor(minY / FIELD_CHUNK_M); chunkY <= Math.floor(maxY / FIELD_CHUNK_M);
      chunkY++) {
      const chunk = chunkAt(field, chunkX, chunkY);
      inView.push(chunk);
      for (const material of chunk.keys()) materials.add(material);
    }
  }
  // (one save, one pattern a material, then every visible chunk's rects of it)
  ctx.save();
  ctx.translate(originX, originY);
  ctx.imageSmoothingEnabled = false;
  const bounds = { minX, maxX, minY, maxY, ppm };
  for (const material of materials) fillMaterial(groundCtx, material, inView, bounds);
  ctx.restore();
}

/** The world rect being painted (m) and the scale (px a metre). */
interface Bounds { minX: number; maxX: number; minY: number; maxY: number; ppm: number }

/**
 * Fills one material's rects of the chunks in view: its pattern (or base colour) set once.
 * @param groundCtx the shared ground painter context
 * @param material the material's surface id
 * @param chunks the chunks in view
 * @param bounds the view
 */
function fillMaterial(groundCtx: GroundCtx, material: string, chunks: Chunk[], bounds: Bounds) {
  const { view } = groundCtx, ctx = view.ctx, { ppm } = bounds;
  const art = groundCtx.SURFACE_ART[material];
  const tex = art && !view.noPatterns ? surfaceTexture(groundCtx, material, art) : null;
  const pattern = tex ? ctx.createPattern(tex, 'repeat') : null;
  // (a texture is only its marks: ?fieldbase paints each material's own base colour under them, as
  // a zone or the floor is painted - render/ground/zones.ts setPatchSurface; off, the marks lie on
  // the level's base ground, so the salt crust was a few white streaks over Dakar's dirt)
  if (pattern && FIX.fieldbase && SALT_GROUNDS.has(material)) {
    ctx.fillStyle = artBase(groundCtx, material, '#8a7a5a');
    fillRects(ctx, chunks, material, bounds);
  }
  if (pattern) {
    const unit = ppm / TEX_PPM;
    pattern.setTransform(new DOMMatrix().scale(unit, unit));
    ctx.fillStyle = pattern;
  } else ctx.fillStyle = artBase(groundCtx, material, '#8a7a5a');
  fillRects(ctx, chunks, material, bounds);
}

/**
 * Fills one material's rects of the chunks in view with the current fill style.
 * @param ctx the tile's canvas
 * @param chunks the chunks in view
 * @param material the material's surface id
 * @param bounds the view
 */
function fillRects(ctx: CanvasRenderingContext2D, chunks: Chunk[], material: string,
  bounds: Bounds) {
  const { minX, maxX, minY, maxY, ppm } = bounds;
  for (const chunk of chunks) {
    const rects = chunk.get(material);
    if (!rects) continue;
    for (let rect = 0; rect < rects.length; rect += 4) {
      const rectX = rects[rect], rectY = rects[rect + 1];
      if (rectX > maxX || rectX + rects[rect + 2] < minX || rectY > maxY
        || rectY + rects[rect + 3] < minY) continue;
      const left = Math.round(rectX * ppm), top = Math.round(rectY * ppm);
      ctx.fillRect(left, top, Math.round((rectX + rects[rect + 2]) * ppm) - left,
        Math.round((rectY + rects[rect + 3]) * ppm) - top);
    }
  }
}
