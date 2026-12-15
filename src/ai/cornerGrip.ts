// ai/cornerGrip.ts - THE CORNER PLAN FROM THE GROUND'S OWN GRIP CURVE (?aicorner). MEASURED
// (tools/scratch/aitune, docs/specs/ai-tuning.md): the steady cornering grip is planned right
// on every surface (real / assumed 0.95-0.96), yet on loose ground the car met the plan in long
// slides (0.2-0.5 rad) and ran 10-30 m wide. A loose surface peaks at a big slip angle (the
// surface's peakK: gravel 2.4, sand 2.2, snow 2.0, tarmac 1.0), so a car turned in at the
// steady-state grip is already past what the tyre can hold while the slip is still building.
// The margin: the corner grip planned x 1 / (1 + LOOSE_C x (peakK - 1)). Tarmac, wet tarmac and
// race tarmac (peakK 1.0 and under) get none, so a dry lap costs nothing.
// And a patch of ice or snow in a corner: a corner is planned for the lowest ice / snow grip it
// touches, in full (ai/patchPlan.ts planned a patch under 15 m not at all, so the plan asked
// 88-110 km/h of a tyre on ice).
import { FIX } from "../core/fixes.ts";
import { groundAt } from "../world/wear.ts";
import { surfaceById } from "../world/wet.ts";
import type { PathPoint } from "./types.ts";

// the corner grip falls by this share a unit of peakK above 1: gravel (2.4) x0.73 on the grip,
// x0.85 on the speed. MEASURED (ck_suite, fafe / sardinia / estonia / corsica dry, 2 seeds,
// d0-4, solo + field): 0.16 -> off-road s 26.8 / 22.4 / 40.3 -> 14.3 / 10.6 / 33.2, lap +0.5 /
// +1.3 / -5 %; 0.26 -> 10.8 / 9.6 / 26.2, lap +0.6 / +3.2 / -8 %
const LOOSE_C = 0.26;
// m/s: the margin is none at and under SLOW_MS and whole from FAST_MS. A slide builds over the
// tyre's relaxation length and the car's yaw lag, which cost more road the faster the car goes.
// MEASURED: the slides it fixes are at 70-150 km/h; the slow loose hairpins of the rallycross
// levels were clean and only lost time to it
const SLOW_MS = 15, FAST_MS = 25;
// m: a line radius over this is a straight for the ice / snow rule
const PATCH_CORNER_R = 150;
// m ahead and behind a corner point inside which the lowest ice / snow grip counts (a car's
// length, the tyre's reach while it turns in)
const PATCH_REACH_M = 10;
// the covers whose patches a corner is planned for in full. NOT standing water (a puddle is
// planned round by the driver's feel, ai/line.ts) and not a change of the road's own surface
const COLD_COVERS = new Set(["ice", "snow", "packedSnow"]);

/**
 * The ground's peak slip angle multiplier at a point (a puddle: the ground under it).
 * @param x m
 * @param y m
 * @returns peakK, tarmac 1; undefined with the switch off (the plan has no margin)
 */
export function groundPeakK(x: number, y: number): number | undefined {
  if (!FIX.aicorner) return undefined;
  const surface = groundAt(x, y).surface;
  if (!surface) return 1;
  const bed = surface.id === "puddle" && surface.under ? surfaceById(surface.under) : surface;
  return bed.peakK || 1;
}

/**
 * The factor the corner grip is planned x on a ground of this peakK.
 * @param peakK the surface's peak slip angle multiplier (tarmac 1; undefined: none)
 * @param steadyMs the steady-state corner speed, m/s (the margin grows with it)
 * @returns 0..1 (1 at peakK 1 or under, or unknown)
 */
export function cornerMargin(peakK: number | undefined, steadyMs: number): number {
  if (peakK === undefined || peakK <= 1) return 1;
  const full = 1 / (1 + LOOSE_C * (peakK - 1));
  const speedShare = Math.max(0, Math.min(1, (steadyMs - SLOW_MS) / (FAST_MS - SLOW_MS)));
  return 1 - speedShare * (1 - full);
}

/**
 * Plans every corner point for the lowest ice / snow grip within PATCH_REACH_M of it, in full.
 * @param pts the path's points (mu read)
 * @param loss the grip each point lost to what lies on it (0: none)
 * @param closed the path is a loop
 * @param spacingMetres the distance between points, m
 * @param plan the planned grip per point (lowered in place)
 */
export function planColdCorners(pts: PathPoint[], loss: Float64Array, closed: boolean,
  spacingMetres: number, plan: Float64Array): void {
  if (!FIX.aicorner) return;
  const count = pts.length, reach = Math.max(1, Math.round(PATCH_REACH_M / spacingMetres));
  const cold = new Float64Array(count).fill(Infinity);
  for (let i = 0; i < count; i++) {
    const cover = loss[i] > 0 ? groundAt(pts[i].x, pts[i].y).surface?.id : undefined;
    if (cover && COLD_COVERS.has(cover)) cold[i] = pts[i].mu;
  }
  for (let i = 0; i < count; i++) {
    if (pts[i].R >= PATCH_CORNER_R) continue;
    for (let step = -reach; step <= reach; step++) {
      const place = closed ? (i + step + count) % count : i + step;
      if (place >= 0 && place < count && cold[place] < plan[i]) plan[i] = cold[place];
    }
  }
}
