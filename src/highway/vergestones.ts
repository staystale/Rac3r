// highway/vergestones.ts - SMALL STONES ON THE VERGE (?morestones, owner 12-12: "side of highways
// sometimes", "only off-road on highways"): now and then a patch of small loose stones lies on one
// verge, past the guard rail's line, as the road is dressed (cones/stones.ts: the pebble, the rock
// and the small boulder, shoved when hit). Open roads only (no walls, no city). Each patch is
// decided by the road's seed and its place along the road, so the same road has the same stones
// whichever way its stretches were dressed; they are tagged with their road distance like the
// other litter, so the highway's cull takes them as it takes that.
import { FIX } from '../core/fixes.ts';
import { lcg } from '../core/random.ts';
import { rollStoneKind } from '../world/levels/spikesdress.ts';
import { nearBarrier } from '../world/morestones.ts';
import { STEP } from './presets.ts';
import type { DressCtx } from './hwtypes.ts';

/** m of road a window of one possible patch spans; the chance a window has a patch (~1 a km). */
const WINDOW_M = 400, PATCH_CHANCE = 0.4;
/** how many stones a patch has (the least and the most more), and the points it spreads over. */
const PATCH_MIN = 6, PATCH_MORE = 8, PATCH_POINTS = 8;
/** m past the road's edge a patch lies (past the guard rail's line): the nearest, the band. */
const VERGE_FROM_M = 3.5, VERGE_BAND_M = 6.5;
/** m a stone keeps from anything the dressing keeps clear, and from a barrier's line. */
const CLEAR_M = 0.8;

/**
 * The seed of one window of a road.
 * @param seed the road's seed
 * @param window the window's number
 * @returns a nonzero 32-bit seed
 */
const windowSeed = (seed: number, window: number): number =>
  (Math.imul((seed | 0) ^ 0x57a0e5, 2654435761) + Math.imul(window, 40503) >>> 0) || 1;

/**
 * Lays the patches of small stones of the road points [firstIdx, endIdx) of a dressing.
 * @param ctx the dress context
 */
export function layVergeStones(ctx: DressCtx): void {
  const { level, state, road, firstIdx, endIdx, halfWidth, pointAt, loose } = ctx;
  if (!FIX.morestones || !loose || level._cfg.theme === 'city') return;
  for (let idx = firstIdx; idx < endIdx; idx++) {
    const window = Math.floor(road[idx].s / WINDOW_M);
    const rand = lcg(windowSeed(state.seed, window));
    if (rand() >= PATCH_CHANCE) continue;
    const centre = (window + rand()) * WINDOW_M, side = rand() < 0.5 ? -1 : 1;
    if (centre < road[idx].s || centre >= road[idx].s + STEP) continue;
    const near = level.barriers.filter((bar) => Math.abs((bar._s ?? centre) - centre) < 300);
    const count = PATCH_MIN + Math.floor(rand() * PATCH_MORE);
    for (let stone = 0; stone < count; stone++) {
      const along = Math.min(road.length - 1, Math.max(0,
        idx + Math.round((rand() - 0.5) * PATCH_POINTS)));
      const pos = pointAt(along, side * (halfWidth + VERGE_FROM_M + rand() * VERGE_BAND_M));
      const kind = rollStoneKind(rand), rot = rand() * Math.PI * 2;
      if (!ctx.clear(pos.x, pos.y, CLEAR_M) || nearBarrier(near, pos.x, pos.y)) continue;
      loose.push({ kind, x: pos.x, y: pos.y, rot, _s: road[along].s });
    }
  }
}
