// render/ground/fieldpaint.ts - THE GROUND FIELD PAINTED (Level.groundField, world/groundfield.ts):
// the base ground's materials in soft ragged patches. The world is cut into FIELD_CHUNK_M chunks; a
// chunk's cells (the field's own 0.5 m grid, sampled at each cell's centre as the tyres' lookup
// does) are run-length merged per material into one Path2D in world metres, cached (at most
// MAX_CHUNKS). A tile paint clips each material's path in its chunks, fills the material's base
// colour and paints its pattern layers over - a handful of clip+fill+layer passes a tile, not one
// per cell.
import { LEVEL } from "../../world/state.ts";
import { FIELD_CELL_M } from "../../world/groundfield.ts";
import type { GroundField } from "../../world/groundfield.ts";
import type { GroundCtx } from "./types.ts";
import { paintLayers, artBase } from "./art.ts";

// m: a chunk's side; how many chunks are kept; m the runs overlap by (no hairline seams)
const FIELD_CHUNK_M = 32, MAX_CHUNKS = 160, SEAM_M = 0.03;

/** One chunk: a path per material (in world metres). */
type Chunk = Map<string, Path2D>;
const CHUNKS = new Map<string, Chunk>();
let chunksOf: GroundField | null = null;

/**
 * A chunk's paths, built if new: each row's runs of one material as rects.
 * @param field the field
 * @param chunkX the chunk's column
 * @param chunkY the chunk's row
 * @returns the paths by material (a chunk of only base ground has none)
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
        let path = paths.get(runId);
        if (!path) paths.set(runId, (path = new Path2D()));
        path.rect(west + runFrom * FIELD_CELL_M - SEAM_M, y - SEAM_M,
          (col - runFrom) * FIELD_CELL_M + 2 * SEAM_M, FIELD_CELL_M + 2 * SEAM_M);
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
      for (const [material, path] of chunkAt(field, chunkX, chunkY)) {
        const left = chunkX * FIELD_CHUNK_M, top = chunkY * FIELD_CHUNK_M;
        ctx.save();
        ctx.translate(originX, originY);
        ctx.scale(ppm, ppm);
        ctx.clip(path);
        ctx.scale(1 / ppm, 1 / ppm);
        ctx.fillStyle = artBase(groundCtx, material, '#8a7a5a');
        ctx.fillRect(left * ppm, top * ppm, FIELD_CHUNK_M * ppm, FIELD_CHUNK_M * ppm);
        paintLayers(groundCtx, material, left, top, left + FIELD_CHUNK_M, top + FIELD_CHUNK_M);
        ctx.restore();
      }
    }
  }
}
