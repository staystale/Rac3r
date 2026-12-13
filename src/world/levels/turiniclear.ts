// world/levels/turiniclear.ts - TURINI'S DRESSING OFF THE ROAD: the stage dressing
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
// a moved piece that would overlap a prop slides along the bend's outside in SLIDE_STEP_M steps
// up to SLIDE_MAX_M each way, else it is dropped; what a prop with no size reaches, m; the gap
// two moved pieces keep, m
// ?turiniprops: a moved piece keeps this far past the road's edge from EVERY leg of the road (a
// block's corner reaches BIG_REACH_M, a small piece stands SMALL_OFF_M out); a block or crowd whose
// body is within BIG_REACH_M - ROAD_EDGE_M of the road's edge moves too; a sponsor board's length
// and half thickness, m, and the step its footprint is walked in, m
const ROAD_EDGE_M = 0.5, CLEAR_BIG_M = 3.8, BIG_REACH_M = 3.54, CLEAR_SMALL_M = SMALL_OFF_M - 0.05;
const BOARD_LEN_M = 18, BOARD_HALF_M = 0.6, BOARD_STEP_M = 1.5;
const SLIDE_STEP_M = 1.5, SLIDE_MAX_M = 10, UNSIZED_REACH_M = 4, PIECE_GAP_M = 1.2;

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

/**
 * Whether a piece stands on the road mid-stage and is one of the kinds that move.
 * @param sub the road
 * @param finish the stage's finish, road m
 * @param piece the piece
 * @param allLegs ?turiniprops: a block or a crowd moves when its body, not only its middle, is on
 * the road
 * @returns true when it moves
 */
function movesOff(sub: Subtrack, finish: number, piece: Placed, allLegs: boolean): boolean {
  if (!MOVED.has(piece.kind || 'cone')) return false;
  const hit = querySubtrack(sub, piece.x, piece.y);
  const big = piece.kind === 'crowd' || piece.kind === 'block';
  const reach = allLegs && big ? BIG_REACH_M - ROAD_EDGE_M : 0;
  return hit.dist < sub.width / 2 + reach && hit.trackDist >= END_M
    && hit.trackDist <= finish - END_M;
}

/**
 * Whether a sponsor board's footprint lies on the road (any leg of it).
 * @param sub the road
 * @param piece the board
 * @returns true when any part of it is on the tarmac
 */
function boardOnRoad(sub: Subtrack, piece: Placed): boolean {
  const cos = Math.cos(piece.rot || 0), sin = Math.sin(piece.rot || 0);
  for (let along = -BOARD_LEN_M / 2; along <= BOARD_LEN_M / 2 + 1e-6; along += BOARD_STEP_M) {
    for (const side of [-BOARD_HALF_M, BOARD_HALF_M]) {
      const hit = querySubtrack(sub, piece.x + cos * along - sin * side,
        piece.y + sin * along + cos * side);
      if (hit.dist < sub.width / 2 + 0.5) return true;
    }
  }
  return false;
}

/**
 * The pieces with each mid-stage one that stands on the road moved to the outside of its bend,
 * slid along it clear of the props, or dropped when there is no room.
 * @param sub the road
 * @param finish the stage's finish, road m
 * @param pieces the dressing's props or loose objects
 * @param blockers the props a moved piece must not land on
 * @param allLegs ?turiniprops: a moved piece must clear every leg of the road; a board on any is
 * dropped
 * @returns the pieces, the moved ones as copies, the ones with no room left out
 */
export function offTheRoad<T extends Placed>(sub: Subtrack, finish: number, pieces: T[],
  blockers: Placed[], allLegs = false): T[] {
  const half = sub.width / 2, moved: Placed[] = [], out: T[] = [];
  // (a piece that stays is as much in the way as any prop)
  const stays = pieces.filter((piece) => !movesOff(sub, finish, piece, allLegs)
    && !(allLegs && piece.kind === 'board' && boardOnRoad(sub, piece)));
  const here = [...blockers, ...stays];
  for (const piece of pieces) {
    if (allLegs && piece.kind === 'board' && boardOnRoad(sub, piece)) continue;
    if (!movesOff(sub, finish, piece, allLegs)) { out.push(piece); continue; }
    const hit = querySubtrack(sub, piece.x, piece.y);
    const big = piece.kind === 'crowd' || piece.kind === 'block';
    const reach = big ? BIG_OFF_M / 2 : PIECE_GAP_M / 2;
    const offset = half + (big ? BIG_OFF_M : SMALL_OFF_M);
    const sign = outsideSign(sub, hit.trackDist);
    for (let slide = 0; slide <= SLIDE_MAX_M; slide += SLIDE_STEP_M) {
      const spot = [slide, -slide].map((along) => onTrack(sub, hit.trackDist + along,
        sign * offset, {})).find((where) => isFree(where.x, where.y, reach, here)
        && isFree(where.x, where.y, PIECE_GAP_M / 2, moved)
        && (!allLegs || querySubtrack(sub, where.x, where.y).dist >= half
          + (big ? CLEAR_BIG_M : CLEAR_SMALL_M)));
      if (!spot) continue;
      const placed = { ...piece, x: spot.x, y: spot.y };
      out.push(placed);
      moved.push(placed);
      break;
    }
  }
  return out;
}
