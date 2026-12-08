// world/levels/turiniclear.ts - TURINI'S DRESSING OFF THE ROAD (?turiniclear): the stage dressing
// (generated corners: chevron boards, flags, cones, blocks, crowds, marshals) was laid across the
// road in the hairpins, on the AI's line. Each such piece standing ON the road in the middle of
// the stage is moved to the OUTSIDE of its bend, past the road's edge; the start and finish areas
// (the first and last END_M) and everything already off the road stay as they were.
import { onTrack, querySubtrack } from '../tyrewall.ts';
import type { Subtrack } from '../types.ts';

// the pieces that are moved; the start and finish areas, m
const MOVED = new Set(['chevron', 'flag', 'cone', 'block', 'crowd', 'marshal']);
const END_M = 60;
// where each stands past the road's edge, m: a small piece, a crowd or a block; the span the
// bend's outside is judged over, m
const SMALL_OFF_M = 1.2, BIG_OFF_M = 4.5, BEND_SPAN_M = 15;

/** What is moved: a prop or a loose object with a place and a kind. */
interface Placed { kind?: string; x: number; y: number }

/**
 * Which side of the road is the outside of the bend at a road distance.
 * @param sub the road
 * @param dist road distance, m
 * @returns +1 or -1, the offset sign (onTrack) that lies outside the bend
 */
function outsideSign(sub: Subtrack, dist: number): number {
  const back = onTrack(sub, dist - BEND_SPAN_M, 0, {});
  const ahead = onTrack(sub, dist + BEND_SPAN_M, 0, {});
  const midX = (back.x + ahead.x) / 2, midY = (back.y + ahead.y) / 2;
  const left = onTrack(sub, dist, 1, {}), right = onTrack(sub, dist, -1, {});
  return Math.hypot(left.x - midX, left.y - midY) >= Math.hypot(right.x - midX, right.y - midY)
    ? 1 : -1;
}

/**
 * The pieces with each mid-stage one that stands on the road moved to the outside of its bend.
 * @param sub the road
 * @param finish the stage's finish, road m
 * @param pieces the dressing's props or loose objects
 * @returns the same pieces, the moved ones as copies
 */
export function offTheRoad<T extends Placed>(sub: Subtrack, finish: number, pieces: T[]): T[] {
  const half = sub.width / 2;
  return pieces.map((piece) => {
    if (!MOVED.has(piece.kind || 'cone')) return piece;
    const hit = querySubtrack(sub, piece.x, piece.y);
    if (hit.dist >= half || hit.trackDist < END_M || hit.trackDist > finish - END_M) return piece;
    const big = piece.kind === 'crowd' || piece.kind === 'block';
    const sign = outsideSign(sub, hit.trackDist);
    const spot = onTrack(sub, hit.trackDist, sign * (half + (big ? BIG_OFF_M : SMALL_OFF_M)), {});
    return { ...piece, x: spot.x, y: spot.y };
  });
}
