// world/trackdressing.ts - SPONSOR DRESSING (?trackdressing): the sponsor boards a real track has,
// built from the approved art (sponsors.ts approved: true) as the ordinary board prop (kind
// 'board', its sponsor field), so the draw, the night light and the solid box are the existing
// board's. ONE PASS FOR EVERY LEVEL, laid once, the same on every visit:
//   - a board lying on the road (a stage's long boards swung onto it by a bend) is moved off it,
//     or dropped where it cannot stand clear;
//   - CIRCUITS and RALLYCROSS: hoardings along the barrier lines, standing behind the rail and
//     facing the track - every one along the main straight and by the stands (dense), the outside
//     of the bends, every fourth along the back straights (thin) - and a sponsor banner on every
//     gantry;
//   - with ?stagesigns, the old label boards are taken out of the level and a sponsor board stands
//     where one marked something (world/dressreplace.ts), on every level but the test grounds;
//   - STAGES, JOKER LANES: world/dressstage.ts.
// Nothing stands on a road, a lane, run-off or a loose object: dressgrid.ts tests the whole
// footprint. Every level is dressed but the test grounds, the drift track, a Dakar stage (open
// desert, no roadside boards) and the endless roads (their own dressing).
import { FIX } from '../core/fixes.ts';
import { setActiveLevel } from './state.ts';
import { solidsFromProps } from './barriers.ts';
import { BEND_RAD, bendNear } from './crestsigns.ts';
import {
  awayFromRoad, layBehindRail, layOnOpenGround, makeDressCtx, railLateral,
} from './dressctx.ts';
import { addRoads, isFootprintClear } from './dressgrid.ts';
import { makeBrandPicker } from './dresspick.ts';
import { replaceOldBoards } from './dressreplace.ts';
import { dressJoker, dressStage } from './dressstage.ts';
import { catOf } from './levels/category.ts';
import { onTrackSmooth } from './tyrewall.ts';
import { ADVERT_MIN_M, isOldBanner } from '../sponsorboards.ts';
import type { DressCtx } from './dressctx.ts';
import type { BlockGrid } from './dressgrid.ts';
import type { Tier } from './dresspick.ts';
import type { Level, Prop } from './types.ts';

// m: a hoarding's width (the sponsor picture's own size) and the road distance one takes
const HOARDING_M = 18, STEP_M = 19.5;
// m: the main straight is dressed from this far before the line to this far past it, and a
// stand's front from this far from the road
const STRAIGHT_BEFORE_M = 300, STRAIGHT_AFTER_M = 200, STAND_NEAR_M = 70;
// radians: a bend of more than this over 60 m is a big corner (every board on its outside)
const BIG_BEND_RAD = 0.5;
// m: a circuit longer than this is a big venue
const BIG_LAP_M = 2800;
// m: an old board's drawn half depth (2.4 m)
const BOARD_HALF_DEEP_M = 1.2;
// m: a long board is kept this far from the road's and a lane's edge; the steps it is pushed out in
const ROAD_KEEP_M = 2, PUSH_STEP_M = 1, PUSH_MAX_M = 16;
// the levels laid (once each)
const LAID = new WeakSet<Level>();

/**
 * How the level is dressed: a stage, a rallycross track (or a joker lane) or a circuit.
 * @param level the level
 * @returns the kind, or null for a level that gets no dressing (test grounds, drift)
 */
function kindOf(level: Level): DressCtx['kind'] | null {
  if (level.dakar) return null;
  const category = catOf(level);
  if (level.stage || category === 'rally') return 'stage';
  if (category === 'rx' || level.joker) return 'rx';
  return category === 'test' || category === 'drift' ? null : 'circuit';
}

/**
 * Whether a stand is by the road at a road distance.
 * @param level the level
 * @param sub the road
 * @param dist road distance, m
 * @returns true when a grandstand's middle is within STAND_NEAR_M of the road there
 */
function isByStand(level: Level, sub: DressCtx['sub'], dist: number): boolean {
  const pose = onTrackSmooth(sub, dist, 0);
  return (level.props || []).some((prop) => prop.kind === 'grandstand'
    && Math.hypot(prop.x - pose.x, prop.y - pose.y) < STAND_NEAR_M);
}

/**
 * Whether a hoarding stands at a station: every one on a rallycross track and on the main
 * straight and by the stands, on a circuit's bends the outside of them, on its back straights
 * every fourth, the sides in turn.
 * @param ctx the dressing
 * @param dist road distance of the station, m
 * @param side +1 or -1
 * @param index the station's number
 * @returns true when one is wanted
 */
function wantsHoarding(ctx: DressCtx, dist: number, side: number, index: number): boolean {
  if (ctx.kind === 'rx') return true;
  const total = ctx.sub.totalDist;
  if (dist <= STRAIGHT_AFTER_M || dist >= total - STRAIGHT_BEFORE_M) return true;
  if (isByStand(ctx.level, ctx.sub, dist)) return true;
  const bend = bendNear(ctx.sub, dist);
  if (Math.abs(bend) > BEND_RAD) {
    const isOutside = side === (bend > 0 ? -1 : 1);
    return isOutside && (Math.abs(bend) > BIG_BEND_RAD || index % 2 === 0);
  }
  return index % 4 === (side > 0 ? 0 : 2);
}

/**
 * Lays the hoardings round a lap.
 * @param ctx the dressing
 */
function layHoardings(ctx: DressCtx): void {
  const total = ctx.sub.totalDist;
  for (let index = 0, dist = 0; dist < total - STEP_M; dist += STEP_M, index++) {
    for (const side of [1, -1]) {
      if (!wantsHoarding(ctx, dist, side, index)) continue;
      if (railLateral(ctx, dist, side) !== null) layBehindRail(ctx, dist, side, HOARDING_M);
      else if (ctx.kind === 'circuit') layOnOpenGround(ctx, dist, side, HOARDING_M);
    }
  }
}

/**
 * Hangs a sponsor banner on every gantry and footbridge that has none: the event's main sponsor
 * on the first gantry (the start), the next brands on the others.
 * @param ctx the dressing
 */
function bannerGantries(ctx: DressCtx): void {
  let isFirst = true;
  for (const prop of ctx.level.props || []) {
    if ((prop.kind !== 'gantry' && prop.kind !== 'footbridge') || prop.sponsor) continue;
    const isStart = prop.kind === 'gantry' && isFirst;
    prop.sponsor = isStart ? ctx.picker.main.id : ctx.picker.pick(Math.round(prop.x)).id;
    if (prop.kind === 'gantry') isFirst = false;
  }
}

/**
 * Moves a board off the road, outward, in PUSH_STEP_M steps.
 * @param level the level
 * @param board the board
 * @param roads the road and lanes grid
 * @returns true when it now stands clear
 */
function pushOffRoad(level: Level, board: Prop, roads: BlockGrid): boolean {
  const [dirX, dirY] = awayFromRoad(level.subtrack!, board.x, board.y);
  const foot = { x: board.x, y: board.y, rot: board.rot || 0,
    halfLong: (board.signW ?? HOARDING_M) / 2, halfShort: BOARD_HALF_DEEP_M };
  for (let push = PUSH_STEP_M; push <= PUSH_MAX_M; push += PUSH_STEP_M) {
    foot.x = board.x + dirX * push;
    foot.y = board.y + dirY * push;
    if (isFootprintClear(roads, foot, 0)) {
      board.x = foot.x;
      board.y = foot.y;
      return true;
    }
  }
  return false;
}

/**
 * Moves one board that touches the road off it, its solid with it, or drops it.
 * @param level the level
 * @param board the board
 * @param roads the road and lanes grid
 * @returns false when the board could not be moved clear and is to be dropped
 */
function moveBoardClear(level: Level, board: Prop, roads: BlockGrid): boolean {
  const solids = level.solids || [];
  const index = solids.findIndex((box) => box.kind === 'board' && box.x === board.x
    && box.y === board.y);
  const isMoved = pushOffRoad(level, board, roads);
  if (index < 0) return isMoved;
  if (isMoved) solids[index] = solidsFromProps([board])[0];
  else solids.splice(index, 1);
  return isMoved;
}

/**
 * Moves every long board whose footprint touches the road or a lane (within ROAD_KEEP_M of its
 * edge) off it, and drops the ones that cannot be moved clear; the board's solid follows.
 * @param level the level
 */
function moveBoardsOffRoad(level: Level): void {
  const roads: BlockGrid = new Map();
  addRoads(roads, level, ROAD_KEEP_M);
  const dropped = new Set<Prop>();
  for (const board of level.props || []) {
    if (board.kind !== 'board' || board.blue || (board.signW ?? ADVERT_MIN_M) < ADVERT_MIN_M) {
      continue;
    }
    const foot = { x: board.x, y: board.y, rot: board.rot || 0,
      halfLong: (board.signW ?? HOARDING_M) / 2, halfShort: BOARD_HALF_DEEP_M };
    if (!isFootprintClear(roads, foot, 0) && !moveBoardClear(level, board, roads)) {
      dropped.add(board);
    }
  }
  if (dropped.size) level.props = level.props!.filter((prop) => !dropped.has(prop));
}

/**
 * The venue's tier: a rally road its own, a lap over BIG_LAP_M a big venue, else a club.
 * @param level the level
 * @param kind how it is dressed
 * @returns the tier
 */
function tierOf(level: Level, kind: DressCtx['kind']): Tier {
  if (kind === 'stage') return 'stage';
  return kind === 'circuit' && level.subtrack!.totalDist >= BIG_LAP_M ? 'big' : 'club';
}

/**
 * The sample dressing of a level: gantry banners, then the rows, banners or joker boards.
 * @param ctx the dressing
 */
function dressSample(ctx: DressCtx): void {
  bannerGantries(ctx);
  if (ctx.kind === 'stage') dressStage(ctx);
  else layHoardings(ctx);
  if (ctx.kind === 'rx') dressJoker(ctx);
}

/**
 * Takes the old label boards out of the level's props (they are not drawn under ?stagesigns).
 * @param level the level
 * @returns the boards taken
 */
function takeOldBoards(level: Level): Prop[] {
  const olds = (level.props || []).filter((prop) => isOldBanner(prop));
  if (olds.length) level.props = level.props!.filter((prop) => !olds.includes(prop));
  return olds;
}

/**
 * Dresses a level (it must be the active one): see the file's header. Laid once.
 * @param level the level
 */
export function trackDressingPass(level: Level): void {
  if (!FIX.trackdressing || !level.subtrack || LAID.has(level) || level._hw) return;
  LAID.add(level);
  const olds = takeOldBoards(level);
  moveBoardsOffRoad(level);
  const kind = kindOf(level);
  if (kind) {
    const tier = tierOf(level, kind);
    const ctx = makeDressCtx(level, kind, tier, makeBrandPicker(level, tier));
    replaceOldBoards(ctx, olds);
    dressSample(ctx);
    level.props = [...(level.props || []), ...ctx.laid];
    (level.solids ||= []).push(...solidsFromProps(ctx.laid));
  }
  // (state.ts holds the level's lists by reference: point it at the new one)
  setActiveLevel(level);
}
