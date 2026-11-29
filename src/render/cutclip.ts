// render/cutclip.ts - ?tunnelskew: the race road under a crossover hidden from one portal's lintel
// to the other's as the portals are drawn, cut to the crossing (world/crossinggeo.ts
// undergroundOf), not square across the road at the cut's road distance (render/road.ts: the road
// drawn but its underpasses, then those alone and clipped; square, the dark road ran on past an
// askew lintel onto the grass).
import { LEVEL } from "../world/state.ts";
import { undergroundOf } from "../world/crossinggeo.ts";
import type { Point, Subtrack } from "../world/types.ts";

// which part of the race road a ribbon pass draws: all of it (the road's own square hiding), all
// but its underpasses, or only its underpasses (clipped outside their underground stretches)
export type RibbonPass = 'all' | 'aboveCut' | 'cutOnly';

// m past the cut's walls the hidden stretch reaches (the road's edge lines and kerbs inside it)
const UNDER_MARGIN_M = 1;
// px: the clip's outer box, far past any canvas
const FAR_PX = 1e6;

/**
 * The underground stretches of the race road's own underpasses cut to their crossing, when every
 * one of them is (none: the road's own square hiding stands).
 * @returns their outlines, world m, or null
 */
export function skewedUnders(): Point[][] | null {
  const ways = (LEVEL.crossings || []).filter((way) => way.kind === 'tunnel' && way.track
    && !way.hidden);
  if (!ways.length || ways.some((way) => !way.ends)) return null;
  return ways.map((way) => undergroundOf(way.ends!, UNDER_MARGIN_M));
}

/**
 * Whether a ribbon pass leaves out the road a distance along (render/road.ts ribbonSurfaceAt).
 * The underpasses' pass reaches one road sample past each end: its fill laps over the other
 * pass's (the same opaque paint; two fills meeting on one line let the ground show through as a
 * faint seam) and its white edges start at the very sample the other pass's end (no gap).
 * @param sub the race road
 * @param dist m along
 * @param pass the pass
 * @returns true when it is not drawn in this pass
 */
export function isGhostInPass(sub: Subtrack, dist: number, pass: RibbonPass): boolean {
  if (pass === 'all') return false;
  if (pass === 'aboveCut') return isInUnderpass(sub, dist, 0);
  return !isInUnderpass(sub, dist, sub.totalDist / sub.pts.length);
}

/**
 * Whether a distance along lies on a stretch of the race road under the road over it.
 * @param sub the race road
 * @param dist m along
 * @param reach m past each end that still counts
 * @returns true when it does
 */
function isInUnderpass(sub: Subtrack, dist: number, reach: number): boolean {
  const along = ((dist % sub.totalDist) + sub.totalDist) % sub.totalDist;
  return (sub.under || []).some((span) => span.over !== undefined
    && along >= span.d0 - reach && along <= span.d1 + reach);
}

/**
 * Clips a canvas to everything but the given outlines (even-odd).
 * @param ctx the canvas context (saved by the caller)
 * @param outlines the outlines, world m
 * @param toScreenX world x to the canvas, px
 * @param toScreenY world y to the canvas, px
 */
export function clipOutside(ctx: CanvasRenderingContext2D, outlines: Point[][],
  toScreenX: (x: number) => number, toScreenY: (y: number) => number): void {
  ctx.beginPath();
  ctx.rect(-FAR_PX, -FAR_PX, 2 * FAR_PX, 2 * FAR_PX);
  for (const outline of outlines) {
    outline.forEach(([x, y], i) => {
      if (i) ctx.lineTo(toScreenX(x), toScreenY(y));
      else ctx.moveTo(toScreenX(x), toScreenY(y));
    });
    ctx.closePath();
  }
  ctx.clip('evenodd');
}
