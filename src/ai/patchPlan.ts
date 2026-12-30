// ai/patchPlan.ts - PATCHES ARE NOT PLANNED IN FULL. The road's own surface (its zone,
// wet or dry) is known to every driver and planned as it is; what lies ON it - snow, ice, packed
// snow, oil, standing water, wear's mud - is a patch. A short patch is not planned at all, a
// sustained one by a share of its grip loss that grows with its length along the line, and the
// slowing the plan asks for because of a surface change is never harder than a lift. The corner's
// own braking (the line's radius) is the base plan, unchanged.
import { WEATHER } from "../world/weather.ts";
import { dampSurface, surfaceById } from "../world/wet.ts";
import { layersAt } from "../world/wear.ts";
import type { PathPoint } from "./types.ts";
import type { Surface } from "../world/types.ts";

// m of patch along the line under which none of its grip loss is planned, over which the share
// rises to PATCH_SHARE_MAX at PATCH_FULL_M
const PATCH_NONE_M = 15, PATCH_FULL_M = 60;
// the most of a patch's grip loss planned for a stretch up to PATCH_LONG_M
const PATCH_SHARE_MAX = 0.5;
// m: a cover along the line this long is the road itself (a snowy stage), planned in full at
// PATCH_ROAD_M
const PATCH_LONG_M = 250, PATCH_ROAD_M = 600;
// the share of the road's grip a point must lose to be in a patch
const PATCH_MIN_LOSS = 0.05;
// the plan never counts more than this many times the patch's real grip (a tyre on ice cannot be
// asked for a corner speed many times its own)
const PATCH_OPTIMISM = 3;

/**
 * The grip of the road at a point without what lies on it: its zone's base surface, damp by the
 * weather's wetness.
 * @param x world x, m
 * @param y world y, m
 * @returns mu
 */
export function bareMu(x: number, y: number): number {
  return dampSurface(surfaceById(layersAt(x, y).base), WEATHER.wetness).mu || 1;
}

/**
 * The bare road's grip at a point, times its edge share.
 * @param point the path point
 * @param bases the bare road's surfaces, if kept
 * @param place the point's place on the path
 * @returns mu
 */
function bareOf(point: PathPoint, bases: Surface[] | undefined, place: number): number {
  const surface = bases?.[place];
  const grip = surface ? dampSurface(surface, WEATHER.wetness).mu || 1 : bareMu(point.x, point.y);
  return grip * (point.edge ?? 1);
}

/**
 * The share of a patch's grip loss the plan counts, by the patch's length along the line.
 * @param lengthMetres the length of the stretch under one cover, m
 * @returns 0..1
 */
export function patchShare(lengthMetres: number): number {
  if (lengthMetres <= PATCH_NONE_M) return 0;
  if (lengthMetres <= PATCH_FULL_M) {
    return PATCH_SHARE_MAX * (lengthMetres - PATCH_NONE_M) / (PATCH_FULL_M - PATCH_NONE_M);
  }
  if (lengthMetres <= PATCH_LONG_M) return PATCH_SHARE_MAX;
  const rise = Math.min(1, (lengthMetres - PATCH_LONG_M) / (PATCH_ROAD_M - PATCH_LONG_M));
  return PATCH_SHARE_MAX + (1 - PATCH_SHARE_MAX) * rise;
}

/**
 * Fills the grip the plan reads at every point: the road's own plus the share of each patch's
 * loss its length earns (a patch is a run of points under the road's grip, on the line). Where
 * there is no patch it is the point's grip.
 * @param pts the path's points (mu read)
 * @param closed the path is a loop
 * @param spacingMetres the distance between points, m
 * @param plan the planned grip per point (filled)
 * @param bases the bare road's surface at each point, if the caller keeps them
 */
export function planPatches(pts: PathPoint[], closed: boolean, spacingMetres: number,
  plan: Float64Array, bases?: Surface[]): void {
  const count = pts.length, loss = new Float64Array(count), bare = new Float64Array(count);
  for (let i = 0; i < count; i++) {
    const base = bareOf(pts[i], bases, i);
    bare[i] = pts[i].mu;
    plan[i] = pts[i].mu;
    if (pts[i].mu < base * (1 - PATCH_MIN_LOSS)) {
      loss[i] = base - pts[i].mu;
      bare[i] = base;
    }
  }
  // (a loop starts its runs where nothing lies, so a patch over the seam is one run)
  let first = 0;
  if (closed) while (first < count && loss[first] > 0) first++;
  let runStart = -1;
  for (let step = 0; step <= count; step++) {
    const i = (first + step) % count, isIn = step < count && loss[i] > 0;
    if (isIn && runStart < 0) runStart = step;
    if (!isIn && runStart >= 0) {
      const share = patchShare((step - runStart) * spacingMetres);
      for (let member = runStart; member < step; member++) {
        const place = (first + member) % count;
        plan[place] = Math.min(bare[place] - share * loss[place],
          pts[place].mu * PATCH_OPTIMISM);
      }
      runStart = -1;
    }
  }
}

