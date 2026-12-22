// world/dressstage.ts - SPONSOR DRESSING THAT IS NOT A ROW ALONG A RAIL (world/trackdressing.ts):
//   - a rally STAGE: a banner on the outside of each big corner, across the road's line so it
//     faces the cars coming in, behind the tape; a banner on the road side of a crowd spot, beside
//     the road, along the crowd - never on the road, always clear of the tape, flags and signs;
//   - a rallycross JOKER LANE: boards beside the lane every STEP, in turn on its two sides, and a
//     pair at its gate. They stand off the lane's edge, facing it.
// Every board goes through layBoard (dressctx.ts): plain ground, whole footprint clear.
import { awayFromRoad, layBoard } from './dressctx.ts';
import { autoKerbs } from './subtrack.ts';
import { onTrackSmooth } from './tyrewall.ts';
import type { DressCtx, Spot } from './dressctx.ts';
import type { Lane, Point } from './types.ts';

// m: a stage banner's width (half the art's: 1.2 m deep)
const BANNER_M = 9;
// radians: a stage corner turning more than this gets a banner
const BANNER_TURN_RAD = 1;
// m: the lateral distances from the road's edge a banner is tried at (past the tape at 5.5 m and
// the flags at 8 m), and the road distances either side of the corner's middle
const OUT_TRIES_M = [10, 12.5, 15, 18, 22];
const ALONG_TRIES_M = [0, 6, -6, 12, -12];
// m from a crowd's edge on its road side: the tries; and the gap past its end
const CROWD_GAP_TRIES_M = [2.2, 3.5, 5], CROWD_END_GAP_M = 1.5;
// m: how far from a joker lane's edge its boards stand, how far apart, and the width
const LANE_OUT_M = 4, LANE_STEP_M = 36, LANE_BOARD_M = 18;

/**
 * Lays a banner on the outside of each big corner of a stage, across the road's line.
 * @param ctx the dressing
 */
function bannerCorners(ctx: DressCtx): void {
  const { sub, level } = ctx, finish = level.stage?.finish ?? sub.totalDist;
  const halfWidth = sub.width / 2;
  const corners = autoKerbs(sub, { maxR: 70, exitR: 0, minTurn: 18, mergeGap: 10 })
    .filter((corner) => corner.startDist > 25 && corner.endDist < finish - 10);
  for (const corner of corners) {
    const headIn = onTrackSmooth(sub, corner.startDist, 0).h;
    const headOut = onTrackSmooth(sub, corner.endDist, 0).h;
    const turn = Math.atan2(Math.sin(headOut - headIn), Math.cos(headOut - headIn));
    if (Math.abs(turn) < BANNER_TURN_RAD) continue;
    const mid = (corner.startDist + corner.endDist) / 2, outside = turn > 0 ? -1 : 1;
    OUT_TRIES_M.some((out) => ALONG_TRIES_M.some((shift) => {
      const pose = onTrackSmooth(sub, mid + shift, outside * (halfWidth + out));
      return layBoard(ctx, { x: pose.x, y: pose.y, rot: headIn + Math.PI / 2 }, BANNER_M);
    }));
  }
}

/**
 * Lays a banner beside every second crowd: between the crowd and the road, along the crowd, or
 * failing that in line with the crowd past either end.
 * @param ctx the dressing
 */
function bannerCrowds(ctx: DressCtx): void {
  const crowds = (ctx.level.props || []).filter((prop) => prop.kind === 'crowd');
  crowds.forEach((crowd, index) => {
    if (index % 2) return;
    const [awayX, awayY] = awayFromRoad(ctx.sub, crowd.x, crowd.y);
    const half = (crowd.h || 4) / 2, rot = crowd.rot || 0;
    const isBeside = CROWD_GAP_TRIES_M.some((gap) => layBoard(ctx,
      { x: crowd.x - awayX * (half + gap), y: crowd.y - awayY * (half + gap), rot }, BANNER_M));
    if (isBeside) return;
    const reach = (crowd.w || 14) / 2 + BANNER_M / 2 + CROWD_END_GAP_M;
    for (const sign of [1, -1]) {
      const spot = { x: crowd.x + Math.cos(rot) * sign * reach,
        y: crowd.y + Math.sin(rot) * sign * reach, rot };
      if (layBoard(ctx, spot, BANNER_M)) return;
    }
  });
}

/**
 * Dresses a rally stage: banners at its corners and crowd spots (its gantries carry banners
 * already: trackdressing.ts).
 * @param ctx the dressing
 */
export function dressStage(ctx: DressCtx): void {
  bannerCorners(ctx);
  bannerCrowds(ctx);
}

/**
 * The point at a distance along a polyline, and which way it runs.
 * @param points the line
 * @param dist m along it
 * @returns x, y and the heading, radians
 */
function pointAlong(points: Point[], dist: number): Spot {
  let left = dist;
  for (let index = 0; index + 1 < points.length; index++) {
    const [fromX, fromY] = points[index], [toX, toY] = points[index + 1];
    const length = Math.hypot(toX - fromX, toY - fromY);
    if (left <= length || index + 2 === points.length) {
      const blend = length > 0 ? Math.min(1, left / length) : 0;
      return { x: fromX + (toX - fromX) * blend, y: fromY + (toY - fromY) * blend,
        rot: Math.atan2(toY - fromY, toX - fromX) };
    }
    left -= length;
  }
  return { x: points[0][0], y: points[0][1], rot: 0 };
}

/**
 * The length of a polyline.
 * @param points the line
 * @returns m
 */
function lengthOf(points: Point[]): number {
  let total = 0;
  for (let index = 1; index < points.length; index++) {
    total += Math.hypot(points[index][0] - points[index - 1][0],
      points[index][1] - points[index - 1][1]);
  }
  return total;
}

/**
 * The joker lane: the lane that passes the joker's gate.
 * @param ctx the dressing
 * @returns the lane, or null
 */
function jokerLane(ctx: DressCtx): Lane | null {
  const gate = ctx.level.joker?.gate;
  if (!gate) return null;
  let best: Lane | null = null, bestGap = Infinity;
  for (const lane of ctx.level.lanes || []) {
    if (lane.out != null) continue;
    for (const [x, y] of lane.pts) {
      const gap = Math.hypot(x - gate.x, y - gate.y);
      if (gap < bestGap) [best, bestGap] = [lane, gap];
    }
  }
  return best && bestGap < gate.r * 2 ? best : null;
}

/**
 * Lays boards beside the joker lane, alternating sides, along it.
 * @param ctx the dressing
 */
export function dressJoker(ctx: DressCtx): void {
  const lane = jokerLane(ctx);
  if (!lane) return;
  const total = lengthOf(lane.pts), offset = lane.width / 2 + LANE_OUT_M;
  for (let dist = LANE_STEP_M / 2, index = 0; dist < total; dist += LANE_STEP_M, index++) {
    const spot = pointAlong(lane.pts, dist);
    const side = index % 2 ? 1 : -1;
    for (const out of [offset, offset + 3, offset + 6]) {
      const placed = { x: spot.x - Math.sin(spot.rot) * side * out,
        y: spot.y + Math.cos(spot.rot) * side * out, rot: spot.rot };
      if (layBoard(ctx, placed, LANE_BOARD_M)) break;
    }
  }
}
