// world/levels/turiniclear.ts - THE TWO HELPERS OF TURINI'S DRESSING CLEARING (turinifoot.ts moves
// the dressing off the road): which side is the outside of a bend, and whether a spot is free of
// the props that stand there.
import { onTrack } from '../tyrewall.ts';
import type { Subtrack } from '../types.ts';

// the span the bend's outside is judged over, m; what a prop with no size reaches, m
const BEND_SPAN_M = 15, UNSIZED_REACH_M = 4;

/** What is moved: a prop or a loose object with a place and a kind. */
export interface Placed { kind?: string; x: number; y: number; s?: number; rot?: number }

/**
 * Which side of the road is the outside of the bend at a road distance.
 * @param sub the road
 * @param dist road distance, m
 * @returns +1 or -1, the offset sign (onTrack) that lies outside the bend
 */
export function outsideSign(sub: Subtrack, dist: number): number {
  const back = onTrack(sub, dist - BEND_SPAN_M, 0, {});
  const ahead = onTrack(sub, dist + BEND_SPAN_M, 0, {});
  const midX = (back.x + ahead.x) / 2, midY = (back.y + ahead.y) / 2;
  const left = onTrack(sub, dist, 1, {}), right = onTrack(sub, dist, -1, {});
  return Math.hypot(left.x - midX, left.y - midY) >= Math.hypot(right.x - midX, right.y - midY)
    ? 1 : -1;
}

/**
 * Whether a spot is free of the props that stand there.
 * @param x world x, m
 * @param y world y, m
 * @param reach the moved piece's own reach, m
 * @param blockers the props it must not overlap
 * @returns true when free
 */
export function isFree(x: number, y: number, reach: number, blockers: Placed[]): boolean {
  return !blockers.some((other) => Math.hypot(other.x - x, other.y - y)
    < (other.s ? other.s / 2 : UNSIZED_REACH_M) + reach);
}
