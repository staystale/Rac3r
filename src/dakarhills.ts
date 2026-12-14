// dakarhills.ts - THE DAKAR'S STEEP HILLS AND DEEP PITS (owner 12-12: "more steep
// hills and pits ... a bit more extreme, not everywhere, randomly sprinkled"): seeded Level.bumps
// (world/terrain.ts: hump and dip, the heights the physics drives on and the hill-shading draws -
// no second terrain system) laid after dakarterrain.ts's own, in a stream of their own so the
// rest of a stage is unchanged. A hill is 2-6 m tall over 10-25 m radius, a pit 1-3 m deep over
// 4-12 m radius; both are held under SLOPE_MAX (a pit whose wall a car cannot climb out of, or a
// hill that is a wall, is a trap, not terrain). They keep off the route's line, the gates, the
// villages, the wells, the landmarks, the start and the finish (findSpot's own rules), and the
// dune shortcut's line.
import { lcg } from './core/random.ts';
import { findSpot } from './dakarterrain.ts';
import type { Build } from './dakarlib.ts';

/** hills and pits a km of route: ~0.35 km2 of ground lies in the band they are laid in. */
const HILLS_PER_KM = 1.6, PITS_PER_KM = 2.6;
/** m: a hill's radius range, its height range; a pit's radius range, its depth range. */
const HILL_R_M = [10, 25], HILL_H_M = [2, 6], PIT_R_M = [4, 12], PIT_D_M = [1, 3];
/** the steepest wall a hill or pit has (rise over run: height x pi / 2 radius): ~31 degrees. */
const SLOPE_MAX = 0.6;
/** m a spot keeps round a feature past its radius; m the nearest and farthest off the route. */
const HILL_MARGIN_M = 8, PIT_MARGIN_M = 4, OFF_NEAR_M = 20, OFF_FAR_M = 180;
/** m: the shortcut's line is kept clear this wide (circles every SHORTCUT_STEP_M along it). */
const SHORTCUT_KEEP_M = 24, SHORTCUT_STEP_M = 20;
/** the seed's twist that gives these features a stream of their own. */
const STREAM_TWIST = 0x4d1115;

/**
 * Reserves the dune shortcut's straight line, so nothing is laid across it.
 * @param build the stage so far
 */
function keepShortcutClear(build: Build): void {
  const line = build.shortcut;
  if (!line) return;
  const length = Math.hypot(line.x1 - line.x0, line.y1 - line.y0);
  const steps = Math.max(1, Math.ceil(length / SHORTCUT_STEP_M));
  for (let step = 0; step <= steps; step++) {
    const along = step / steps;
    build.taken.put(line.x0 + (line.x1 - line.x0) * along,
      line.y0 + (line.y1 - line.y0) * along, SHORTCUT_KEEP_M);
  }
}

/**
 * Lays the steep hills and the deep pits.
 * @param build the stage so far (its bumps grow); its seed's own stream is used, not build.rand
 * @param seed the stage's seed
 */
export function layHillsAndPits(build: Build, seed: number): void {
  const rand = lcg(((seed ^ STREAM_TWIST) >>> 0) || 1), own = { ...build, rand };
  const routeKm = build.lengthM / 1000, theme = build.theme;
  keepShortcutClear(build);
  const between = (range: number[]) => range[0] + rand() * (range[1] - range[0]);
  const hills = Math.round(routeKm * HILLS_PER_KM * theme.hillsK);
  const pits = Math.round(routeKm * PITS_PER_KM * theme.pitsK);
  for (let index = 0; index < hills; index++) {
    const radius = between(HILL_R_M), spot = findSpot(own, radius + HILL_MARGIN_M,
      OFF_NEAR_M + radius, OFF_FAR_M);
    // (the height held to the slope: a 6 m hill is over a long radius)
    const high = Math.min(between(HILL_H_M), SLOPE_MAX * 2 * radius / Math.PI);
    if (spot) build.bumps.push({ kind: 'hump', x: spot.x, y: spot.y, r: radius, h: high });
  }
  for (let index = 0; index < pits; index++) {
    const radius = between(PIT_R_M), spot = findSpot(own, radius + PIT_MARGIN_M,
      OFF_NEAR_M + radius, OFF_FAR_M);
    const deep = Math.min(between(PIT_D_M), SLOPE_MAX * 2 * radius / Math.PI);
    if (spot) build.bumps.push({ kind: 'dip', x: spot.x, y: spot.y, r: radius, d: deep });
  }
}
