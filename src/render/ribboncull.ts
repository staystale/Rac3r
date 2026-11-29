// render/ribboncull.ts - ?climbends: THE ROAD'S RIBBON DRAWN ONLY WHERE THE VIEW IS (a tile).
// A whole road's polygon, its two edge lines and its pattern box were built for every tile, so a
// tile cost grew with the road's length (MEASURED, framecheck x4: Shelsley's road 2.4 -> 6.5 km
// with its 1.5 km ends, a tile 4.0-4.6 -> 6.7-6.9 ms). Now the stretches of road wholly above or
// below the view (grown by RIBBON_MARGIN_M) are left out of the one path: the rasteriser drops an
// edge wholly above or below the canvas, so not one pixel changes (renderhash SAME) - a stretch
// beside the view is kept, as its edges still add their winding along the rows.
import { FIX } from "../core/fixes.ts";
import type { Cam, View } from "./types.ts";

// m past the view a ribbon point may lie and still be drawn: more than the road's half width and
// a sample's spacing
const RIBBON_MARGIN_M = 40;

/** A world box, m. */
export interface CullBox { vx0: number; vx1: number; vy0: number; vy1: number }

/**
 * The view's world box grown by RIBBON_MARGIN_M (?climbends; null without it: the whole road).
 * @param view the view (W, H in px)
 * @param cam the camera (its middle, m)
 * @param pxPerM px per m
 * @returns the box, or null
 */
export function ribbonBox(view: View, cam: Cam, pxPerM: number): CullBox | null {
  if (!FIX.climbends) return null;
  return { vx0: cam.x - view.W / 2 / pxPerM - RIBBON_MARGIN_M,
    vx1: cam.x + view.W / 2 / pxPerM + RIBBON_MARGIN_M,
    vy0: cam.y - view.H / 2 / pxPerM - RIBBON_MARGIN_M,
    vy1: cam.y + view.H / 2 / pxPerM + RIBBON_MARGIN_M };
}

/**
 * Which side of the box's rows a point lies: -1 above, +1 below, 0 in them. (Rows only: an edge
 * wholly above or below the canvas is dropped by the rasteriser, so leaving it out changes no
 * pixel - one left or right of it still adds its winding along the row.)
 * @param box the box
 * @param point the point, m
 * @param point.y world y
 * @returns the side
 */
const rowSide = (box: CullBox, point: { y: number }) => point.y < box.vy0 ? -1
  : point.y > box.vy1 ? 1 : 0;

/**
 * Whether a line's point and both its neighbours lie on one side (above or below) of the box's
 * rows - so every edge about it does too.
 * @param box the box
 * @param prev the point before
 * @param point the point
 * @param next the point after
 * @returns they do
 */
function outRows(box: CullBox, prev: { y: number }, point: { y: number }, next: { y: number }) {
  const side = rowSide(box, point);
  return side !== 0 && rowSide(box, prev) === side && rowSide(box, next) === side;
}

/**
 * A line's runs: the points left out are those with both neighbours on their own side of the
 * box's rows (the line's ends are kept), so each gap between runs lies wholly above or below it.
 * @param line the points
 * @param box the box
 * @returns the runs ([first, last] indices, inclusive; one-point runs dropped)
 */
export function runsIn(line: { x: number; y: number }[], box: CullBox): [number, number][] {
  const runs: [number, number][] = [], last = line.length - 1;
  let start = -1;
  for (let i = 0; i <= last; i++) {
    const out = i > 0 && i < last && outRows(box, line[i - 1], line[i], line[i + 1]);
    if (!out && start < 0) start = i;
    if (out && start >= 0) {
      if (i - 1 > start) runs.push([start, i - 1]);
      start = -1;
    }
  }
  if (start >= 0 && last > start) runs.push([start, last]);
  return runs;
}

/**
 * Whether a closed line's point and both its neighbours lie on one side of the box's rows (an
 * edge line is broken there; null box: never).
 * @param box the box, or null
 * @param pts the closed line's points
 * @param i the point's index (may be the count: the first again)
 * @returns it does
 */
export function offView(box: CullBox | null, pts: { x: number; y: number }[], i: number): boolean {
  if (!box) return false;
  const count = pts.length;
  return outRows(box, pts[(i + count - 1) % count], pts[i % count], pts[(i + 1) % count]);
}
