// world/levels/turinifoot.ts - THE DRESSING OF COL DE TURNIP 1 AND 2 (?turinirework) OFF EVERY LEG
// OF THE ROAD, BY THE WHOLE FOOTPRINT. turiniclear.ts judged a piece by its middle (and, behind
// ?turiniprops, a few reach points); at a hairpin a straight 14 m crowd box or an 18 m sponsor
// board reaches the other leg. Here every solid's footprint (the centre, the corners and the edge
// middles, a sample every few metres along a long edge) is tested against EVERY leg of the road:
// a piece with a sample nearer than FOOT_CLEAR_M to the road's edge is moved along the OUTSIDE of
// its bend, a crowd box is shortened where the bend is too tight, and a piece with no room is
// dropped. The start and finish areas (the first and last END_M) stay as they were.
import { onTrack, querySubtrack } from '../tyrewall.ts';
import { isFree, outsideSign } from './turiniclear.ts';
import type { Placed } from './turiniclear.ts';
import type { Subtrack } from '../types.ts';

// the pieces judged and moved (a sponsor board, a marshal's hut and the corner furniture)
const MOVED = new Set(['chevron', 'flag', 'cone', 'block', 'crowd', 'marshal', 'board']);
// the start and finish areas, m; the room every footprint sample keeps from the road's edge, m
const END_M = 60, FOOT_CLEAR_M = 1;
// m: a sponsor board's length when it has none, its depth, a marshal hut's box, the square a small
// piece (cone, flag, chevron) is judged as
const BOARD_LEN_M = 18, BOARD_DEEP_M = 1.2, HUT_LEN_M = 2.4, HUT_DEEP_M = 2, SMALL_M = 0.6;
// the spacing of footprint samples along a long edge, m; the slide steps and range, m; the extra
// room past FOOT_CLEAR_M a moved piece's centre gets, m
const SAMPLE_M = 3, SLIDE_STEP_M = 1.5, SLIDE_MAX_M = 12, MARGIN_M = 0.4;
// a crowd box is tried at these shares of its length, down to CROWD_MIN_M
const CROWD_SHARES = [1, 0.75, 0.55, 0.4], CROWD_MIN_M = 4;
// the gap two moved pieces keep, m, and what a piece with no size reaches, m
const PIECE_GAP_M = 1.2, CROWD_REACH_M = 2.25;

/** A footprint box: its length along the piece's heading and its depth across, m. */
interface Box { len: number; deep: number }

/**
 * The box a piece stands on.
 * @param piece the prop or loose object
 * @returns its length and depth, m
 */
function boxOf(piece: Placed & { w?: number; h?: number; signW?: number }): Box {
  switch (piece.kind) {
    case 'board': return { len: piece.signW ?? BOARD_LEN_M, deep: BOARD_DEEP_M };
    case 'marshal': return { len: HUT_LEN_M, deep: HUT_DEEP_M };
    case 'crowd': case 'block': return { len: piece.w || SMALL_M, deep: piece.h || SMALL_M };
    default: return { len: SMALL_M, deep: SMALL_M };
  }
}

/**
 * The footprint samples of a box standing at a place: the centre, the corners and the edge
 * middles, and a sample every SAMPLE_M along each long edge.
 * @param x world x of the centre, m
 * @param y world y of the centre, m
 * @param rot heading of the box's length, rad
 * @param box its length and depth
 * @returns world points, m
 */
export function footprintOf(x: number, y: number, rot: number, box: Box): [number, number][] {
  const cos = Math.cos(rot), sin = Math.sin(rot), out: [number, number][] = [];
  const along = Math.max(2, Math.ceil(box.len / SAMPLE_M) * 2);
  for (let i = 0; i <= along; i++) {
    const long = (i / along - 0.5) * box.len;
    for (const cross of [-box.deep / 2, 0, box.deep / 2]) {
      out.push([x + cos * long - sin * cross, y + sin * long + cos * cross]);
    }
  }
  return out;
}

/**
 * Whether every sample of a footprint keeps FOOT_CLEAR_M from the road's edge (every leg).
 * @param sub the road
 * @param samples the footprint
 * @returns true when clear
 */
function isClear(sub: Subtrack, samples: [number, number][]): boolean {
  const limit = sub.width / 2 + FOOT_CLEAR_M;
  return samples.every(([x, y]) => querySubtrack(sub, x, y).dist >= limit);
}

/**
 * Whether a piece must move: one of the moved kinds, mid-stage, with a footprint sample nearer
 * the road's edge than FOOT_CLEAR_M.
 * @param sub the road
 * @param finish the stage's finish, road m
 * @param piece the piece
 * @returns true when it moves
 */
function mustMove(sub: Subtrack, finish: number, piece: Placed): boolean {
  if (!MOVED.has(piece.kind || 'cone')) return false;
  const hit = querySubtrack(sub, piece.x, piece.y);
  if (hit.trackDist < END_M || hit.trackDist > finish - END_M) return false;
  return !isClear(sub, footprintOf(piece.x, piece.y, piece.rot || 0, boxOf(piece)));
}

/** The piece moved to the first clear spot along the outside of its bend, else null. */
function movedPiece<T extends Placed>(sub: Subtrack, piece: T, taken: Placed[],
  moved: Placed[]): T | null {
  const hit = querySubtrack(sub, piece.x, piece.y), box = boxOf(piece);
  const sign = outsideSign(sub, hit.trackDist), isCrowd = piece.kind === 'crowd';
  const offset = sub.width / 2 + box.deep / 2 + FOOT_CLEAR_M + MARGIN_M;
  const shares = isCrowd ? CROWD_SHARES : [1];
  for (const share of shares) {
    const len = isCrowd ? Math.max(CROWD_MIN_M, box.len * share) : box.len;
    for (let slide = 0; slide <= SLIDE_MAX_M; slide += SLIDE_STEP_M) {
      for (const along of slide ? [slide, -slide] : [0]) {
        const spot = onTrack(sub, hit.trackDist + along, sign * offset, {});
        const turn = piece.kind === 'crowd' || piece.kind === 'board';
        const rot = turn ? spot.rot : piece.rot || 0;
        if (!isClear(sub, footprintOf(spot.x, spot.y, rot, { len, deep: box.deep }))) continue;
        const reach = isCrowd ? CROWD_REACH_M : PIECE_GAP_M / 2;
        if (!isFree(spot.x, spot.y, reach, taken) || !isFree(spot.x, spot.y, PIECE_GAP_M / 2,
          moved)) continue;
        const next = { ...piece, x: spot.x, y: spot.y, rot } as T & { w?: number };
        if (isCrowd) next.w = len;
        return next;
      }
    }
  }
  return null;
}

/**
 * The pieces with each mid-stage one whose footprint touches the road moved to the outside of
 * its bend, a crowd shortened where the bend is tight, or dropped when there is no room.
 * @param sub the road
 * @param finish the stage's finish, road m
 * @param pieces the dressing's props or loose objects
 * @param blockers the props a moved piece must not land on
 * @returns the pieces, the moved ones as copies, the ones with no room left out
 */
export function offTheRoadByFootprint<T extends Placed>(sub: Subtrack, finish: number,
  pieces: T[], blockers: Placed[]): T[] {
  const moved: Placed[] = [], out: T[] = [];
  const stays = pieces.filter((piece) => !mustMove(sub, finish, piece));
  const taken = [...blockers, ...stays];
  for (const piece of pieces) {
    if (!mustMove(sub, finish, piece)) { out.push(piece); continue; }
    const placed = movedPiece(sub, piece, taken, moved);
    if (!placed) continue;
    out.push(placed);
    moved.push(placed);
  }
  return out;
}
