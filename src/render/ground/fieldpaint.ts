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

// m: a chunk's side; how many chunks are kept
const FIELD_CHUNK_M = 32, MAX_CHUNKS = 160;

/** One chunk: per material, per cell row, its runs as [x, width] pairs in world metres. */
type Chunk = Map<string, number[][]>;
const CHUNKS = new Map<string, Chunk>();
let chunksOf: GroundField | null = null;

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
  const paths: Chunk = new Map();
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
        let rows = paths.get(runId);
        if (!rows) paths.set(runId, (rows = Array.from({ length: cells }, () => [])));
        rows[row].push(west + runFrom * FIELD_CELL_M, (col - runFrom) * FIELD_CELL_M);
      }
      runFrom = col;
      runId = found;
    }
  }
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
  for (let chunkX = Math.floor(minX / FIELD_CHUNK_M); chunkX <= Math.floor(maxX / FIELD_CHUNK_M);
    chunkX++) {
    for (let chunkY = Math.floor(minY / FIELD_CHUNK_M); chunkY <= Math.floor(maxY / FIELD_CHUNK_M);
      chunkY++) {
      for (const [material, rows] of chunkAt(field, chunkX, chunkY)) {
        const art = groundCtx.SURFACE_ART[material];
        const tex = art && !view.noPatterns ? surfaceTexture(groundCtx, material, art) : null;
        ctx.save();
        ctx.translate(originX, originY);
        if (tex) {
          const pattern = ctx.createPattern(tex, 'repeat');
          if (pattern) {
            const unit = ppm / TEX_PPM;
            pattern.setTransform(new DOMMatrix().scale(unit, unit));
            ctx.fillStyle = pattern;
          }
          ctx.imageSmoothingEnabled = false;
        } else ctx.fillStyle = artBase(groundCtx, material, '#8a7a5a');
        const north = chunkY * FIELD_CHUNK_M;
        const rowFrom = Math.max(0, Math.floor((minY - north) / FIELD_CELL_M));
        const rowTo = Math.min(rows.length - 1, Math.floor((maxY - north) / FIELD_CELL_M));
        for (let row = rowFrom; row <= rowTo; row++) {
          const runs = rows[row], top = Math.round((north + row * FIELD_CELL_M) * ppm);
          const high = Math.round((north + (row + 1) * FIELD_CELL_M) * ppm) - top;
          for (let run = 0; run < runs.length; run += 2) {
            if (runs[run] > maxX || runs[run] + runs[run + 1] < minX) continue;
            const left = Math.round(runs[run] * ppm);
            ctx.fillRect(left, top, Math.round((runs[run] + runs[run + 1]) * ppm) - left, high);
          }
        }
        ctx.restore();
      }
    }
  }
}
