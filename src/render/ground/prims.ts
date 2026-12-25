// The ground painter's live grain (the worn verges: wear.ts). Every surface's own pattern is a
// texture painted once (textures.ts).
import type { GroundCtx } from "./types.ts";

// most marks one pattern layer may place in one call (see speckle)
const MARKS_MAX = 30000;

// GROUND TEXTURE. A fixed lattice (never an RNG — that crawls between frames), CULLED TO THE
// VIEW.
//
// MEASURED BUG, (photographed): this looped the whole 260 m quadrant, so it could only
// afford ~3 m spacing and the result was a field of 1 m polka dots rather than ground. Culling to
// the visible rectangle first makes the count depend on the SCREEN, not the world, so the grain
// can be as fine as it needs to be and costs the same at any zoom. Squares, not arcs: at grain
// size they read identically and they are far cheaper.

/**
 * Scatters square grain over a region, culled to the view and thinned to MARKS_MAX.
 *
 * @param groundCtx the shared ground painter context
 * @param minX west edge in world metres
 * @param minY north edge in world metres
 * @param maxX east edge in world metres
 * @param maxY south edge in world metres
 * @param colour the grain colour
 * @param spacing lattice spacing in metres
 * @param size mark size in metres
 */
export function speckle(
  groundCtx: GroundCtx, minX: number, minY: number, maxX: number, maxY: number,
  colour: string, spacing: number, size: number
) {
  const { view, cam, PPMz } = groundCtx;
  const ppm = PPMz();
  const markPx = Math.max(1, size * ppm);
  // too far out to resolve: skip it entirely
  if (markPx < 1.1 && spacing * ppm < 3) return;
  // intersect the region with what is actually on screen, snapped to the lattice so the pattern
  // is world-locked and does not swim as the camera moves
  const vx0 = Math.max(minX, cam.x - view.W / 2 / ppm),
    vx1 = Math.min(maxX, cam.x + view.W / 2 / ppm);
  const vy0 = Math.max(minY, cam.y - view.H / 2 / ppm),
    vy1 = Math.min(maxY, cam.y + view.H / 2 / ppm);
  if (vx1 <= vx0 || vy1 <= vy0) return;
  // MARK CAP: the fly-in's whole-level overview asked one call for ~188,000 squares
  // of grass grain (1.1 s to record, 4.9 s to rasterise at 4x throttle). Any call that would
  // place more than MARKS_MAX marks thins its lattice to fit — invisible at the zoom where it
  // happens, since that much grain is sub-pixel noise.
  const markCount = ((vx1 - vx0) / spacing) * ((vy1 - vy0) / spacing);
  if (markCount > MARKS_MAX) spacing *= Math.sqrt(markCount / MARKS_MAX);
  const startU = Math.floor(vx0 / spacing) * spacing,
    startV = Math.floor(vy0 / spacing) * spacing;
  view.ctx.fillStyle = colour;
  for (let latU = startU; latU < vx1; latU += spacing) {
    for (let latV = startV; latV < vy1; latV += spacing) {
      // deterministic scatter from the world position, so a speck belongs to the GROUND
      const hashA = Math.sin(latU * 12.9898 + latV * 78.233) * 43758.5453;
      const jitterX = (hashA - Math.floor(hashA)) - 0.5;
      const hashB = Math.sin(latU * 39.3468 + latV * 11.135) * 24634.6345;
      const jitterY = (hashB - Math.floor(hashB)) - 0.5;
      view.ctx.fillRect(
        (latU + jitterX * spacing) * ppm, (latV + jitterY * spacing) * ppm, markPx, markPx
      );
    }
  }
}
