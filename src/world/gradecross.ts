// world/gradecross.ts - WHERE A LAP CROSSES ITSELF ON THE GROUND (no bridge: Nitrous Nook's jump,
// its flight over the lap's own road below - world/levels/nitrousnook-venue.ts). There the road's
// nearest centre line is either leg - a car on one read as on the other, its progress round the lap
// jumping hundreds of metres and back (MEASURED, PC job c34: three "laps" a lap). Within
// GRADE_CROSS_R of such a crossing the lap progress (game/order.ts progressOf) and the lap timing
// (game/session.ts) are held, and taken up again past it, where the road is one leg only.
import type { Level, Point, Subtrack } from './types.ts';

// m round a crossing the progress is held: the road's half width and a car's length, each way
export const GRADE_CROSS_R = 14;
// m along the lap two segments must lie apart to be a crossing (not neighbours meeting)
const APART_M = 60;

/**
 * Where two segments cross, or null.
 * @param first one segment's ends
 * @param second the other's
 * @returns the point
 */
function segmentsCross(first: [Point, Point], second: [Point, Point]): Point | null {
  const [[firstX, firstY], [firstEndX, firstEndY]] = first;
  const [[secondX, secondY], [secondEndX, secondEndY]] = second;
  const runX = firstEndX - firstX, runY = firstEndY - firstY;
  const otherX = secondEndX - secondX, otherY = secondEndY - secondY;
  const denom = runX * otherY - runY * otherX;
  if (Math.abs(denom) < 1e-9) return null;
  const along = ((secondX - firstX) * otherY - (secondY - firstY) * otherX) / denom;
  const across = ((secondX - firstX) * runY - (secondY - firstY) * runX) / denom;
  if (along < 0 || along > 1 || across < 0 || across > 1) return null;
  return [firstX + runX * along, firstY + runY * along];
}

/**
 * The points where a lap's centre line crosses itself on the ground (a crossover's road below,
 * Subtrack segments `under`, left out). Once, as a level is built: the segments pairwise.
 * @param sub the lap
 * @returns the crossings
 */
export function gradeCrossingsOf(sub: Subtrack): Point[] {
  const pts = sub.pts, count = pts.length, found: Point[] = [];
  for (let i = 0; i + 1 < count; i++) {
    if (sub.segs[i]?.under) continue;
    for (let j = i + 2; j + 1 < count; j++) {
      if (sub.segs[j]?.under) continue;
      const apart = Math.abs(pts[j].dist - pts[i].dist);
      if (Math.min(apart, sub.totalDist - apart) < APART_M) continue;
      const where = segmentsCross([[pts[i].x, pts[i].y], [pts[i + 1].x, pts[i + 1].y]],
        [[pts[j].x, pts[j].y], [pts[j + 1].x, pts[j + 1].y]]);
      if (where && found.every(([x, y]) => Math.hypot(x - where[0], y - where[1]) > GRADE_CROSS_R))
        found.push(where);
    }
  }
  return found;
}

/**
 * Whether a place is at one of the level's crossings on the ground (Level.gradeCrossings).
 * @param level the level
 * @param x world x, m
 * @param y world y, m
 * @returns true within GRADE_CROSS_R of one
 */
export function atGradeCrossing(level: Level, x: number, y: number): boolean {
  const list = level.gradeCrossings;
  if (!list) return false;
  for (const [crossX, crossY] of list)
    if ((x - crossX) ** 2 + (y - crossY) ** 2 < GRADE_CROSS_R * GRADE_CROSS_R) return true;
  return false;
}
