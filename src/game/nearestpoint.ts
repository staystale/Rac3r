// game/nearestpoint.ts - THE TRACK POINT NEAREST THE CAR, found through a grid (passed 11-22): the
// recovery tracking (game/session.ts) read every point of the lap every sim step - on SPIKES
// PEAK's 12 km of points 0.5-0.8 ms a frame (tools/scratch/_spikesperf.mjs). The same answer as
// that scan: the nearest by squared distance, the lowest index among equals; rings of cells
// searched outward until no unsearched cell can hold a nearer point. Far from the lap the rings
// hold more cells than the lap has points: there every point is read instead.
import type { Subtrack } from '../world/types.ts';

// m: a cell of the point grid
const POINT_CELL_M = 8;
let gridFor: Subtrack | null = null, gridPts: unknown = null;
let cells = new Map<number, number[]>();
let minCol = 0, maxCol = 0, minRow = 0, maxRow = 0;

/** a cell's key (the grid's columns and rows stay far inside +-500000) */
const cellKey = (col: number, row: number) => col * 1e6 + row;

/**
 * The grid of a lap's point indices, built once per lap (and again if its points change).
 * @param sub the lap
 */
function gridOf(sub: Subtrack) {
  if (gridFor === sub && gridPts === sub.pts) return;
  gridFor = sub;
  gridPts = sub.pts;
  cells = new Map();
  minCol = minRow = Infinity;
  maxCol = maxRow = -Infinity;
  sub.pts.forEach((point, index) => {
    const col = Math.floor(point.x / POINT_CELL_M), row = Math.floor(point.y / POINT_CELL_M);
    const key = cellKey(col, row);
    const list = cells.get(key);
    if (list) list.push(index);
    else cells.set(key, [index]);
    minCol = Math.min(minCol, col);
    maxCol = Math.max(maxCol, col);
    minRow = Math.min(minRow, row);
    maxRow = Math.max(maxRow, row);
  });
}

/**
 * The nearest point by reading every one: the quicker way for a place far from the lap.
 * @param pts the lap's points
 * @param x world x, m
 * @param y world y, m
 * @returns its index and squared distance, m^2
 */
function scanPoints(pts: Subtrack['pts'], x: number, y: number) {
  let best = -1, bestD2 = Infinity;
  for (let index = 0; index < pts.length; index++) {
    const dist2 = (x - pts[index].x) ** 2 + (y - pts[index].y) ** 2;
    if (dist2 < bestD2) {
      bestD2 = dist2;
      best = index;
    }
  }
  return { index: best, dist2: bestD2 };
}

/**
 * The lap's point nearest a place: the one with the least squared distance, the lowest index
 * among equals (as a scan of every point in order).
 * @param sub the lap
 * @param x world x, m
 * @param y world y, m
 * @returns its index and squared distance, m^2 (index -1: a lap with no points)
 */
export function nearestPointIndex(sub: Subtrack, x: number, y: number) {
  gridOf(sub);
  const pts = sub.pts, col = Math.floor(x / POINT_CELL_M), row = Math.floor(y / POINT_CELL_M);
  // rings out to the grid's far side cover every point
  const most = Math.max(col - minCol, maxCol - col, row - minRow, maxRow - row, 0);
  let best = -1, bestD2 = Infinity;
  const look = (cellCol: number, cellRow: number) => {
    const list = cells.get(cellKey(cellCol, cellRow));
    if (!list) return;
    for (const index of list) {
      const dist2 = (x - pts[index].x) ** 2 + (y - pts[index].y) ** 2;
      if (dist2 < bestD2 || (dist2 === bestD2 && index < best)) {
        bestD2 = dist2;
        best = index;
      }
    }
  };
  for (let ring = 0; ring <= most; ring++) {
    // (the cells searched so far: a square of rings)
    if ((2 * ring - 1) ** 2 > pts.length && ring > 1) return scanPoints(pts, x, y);
    for (let step = -ring; step <= ring; step++) {
      look(col + step, row - ring);
      if (ring) look(col + step, row + ring);
      if (Math.abs(step) !== ring) {
        look(col - ring, row + step);
        look(col + ring, row + step);
      }
    }
    // a point in a cell further out lies at least ring cells from the car's own cell
    if (best >= 0 && bestD2 <= (ring * POINT_CELL_M) ** 2) break;
  }
  return { index: best, dist2: bestD2 };
}
