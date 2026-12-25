// world/lapstart.ts - WHERE A LAP COUNTS. A road's distances run from the first point it was drawn
// from, which need not be its start line; every lap, grid and race order counts from distance 0.
import { createSubtrack } from './subtrack.ts';
import type { Point, Subtrack } from './types.ts';

/**
 * The same road with distance 0 at its painted start line (the road's own point nearest it: one
 * more point there would change the road's camber), so a lap counts as you cross it. The road, its
 * kerbs and its surfaces stay where they are.
 * @param road the road, a closed lap
 * @param lineX the painted line's middle, world x
 * @param lineY the painted line's middle, world y
 * @returns the road, its distances from the line
 */
export function startLapAt(road: Subtrack, lineX: number, lineY: number): Subtrack {
  let first = road.pts[0], bestGap = Infinity;
  for (const point of road.pts) {
    const gap = Math.hypot(point.x - lineX, point.y - lineY);
    if (gap < bestGap) [first, bestGap] = [point, gap];
  }
  const start = road.pts.indexOf(first);
  const points = road.pts.map((point): Point => [point.x, point.y]);
  const fromLine = (dist: number) => (dist - first.dist + road.totalDist) % road.totalDist;
  const moved = <Part extends { startDist: number; endDist: number }>(part: Part): Part =>
    ({ ...part, startDist: fromLine(part.startDist), endDist: fromLine(part.endDist) });
  const out = createSubtrack([...points.slice(start), ...points.slice(0, start)], road.width,
    road.sectors.map(moved), road.curvedKerbs.map(moved), true);
  if (road.noLines) out.noLines = true;
  return out;
}
