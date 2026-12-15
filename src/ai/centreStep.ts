// ai/centreStep.ts - THE METRES BETWEEN TWO OF THE CENTRELINE'S POINTS (?aiwide). A stage's lap
// lists its return leg (the ghost) as a few long segments, so total / count is 1.4-2.1 x the real
// spacing there (every rally stage and Dakar; MEASURED, tools/scratch/aitune/cw_sp.mjs). The line's
// radii, braking pass, look-ahead and smoothing windows all turn metres into points with it: the
// plan read every radius too big, braked at 1.5-2 x its decel and looked half as far ahead.
import { FIX } from "../core/fixes.ts";
import type { Level } from "../world/types.ts";

/**
 * The metres between two of the centreline's points, as the line's windows and radii are taken.
 * @param sub the level's subtrack
 * @param count the number of centreline points
 * @returns metres per point: ?aiwide, the points' middle spacing where the lap has a return leg;
 *   else the plain mean (total / count) as before
 */
export function centreStep(sub: NonNullable<Level["subtrack"]>, count: number): number {
  const mean = sub.totalDist / count;
  if (!FIX.aiwide || !sub.ghost) return mean;
  const gaps: number[] = [];
  for (let i = 0; i + 1 < count; i++) {
    const gap = sub.pts[i + 1].dist - sub.pts[i].dist;
    if (gap > 0) gaps.push(gap);
  }
  gaps.sort((first, second) => first - second);
  return gaps.length ? gaps[gaps.length >> 1] : mean;
}
