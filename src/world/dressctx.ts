// world/dressctx.ts - THE STATE OF ONE LEVEL'S SPONSOR DRESSING (world/trackdressing.ts) and the
// one way a board is laid: it must stand on plain ground (the level's base or grass: never road,
// kerb, run-off or a lane), with its whole footprint clear of the road, the lanes and everything
// that stands, inside the floor, and then it takes the next brand.
import { BASE_FLOOR } from './bounds.ts';
import {
  addLine, addRect, buildBlockGrid, isBlockedNear, isFootprintClear,
} from './dressgrid.ts';
import { onTrackSmooth, querySubtrack } from './tyrewall.ts';
import { zoneAt } from './zones.ts';
import type { BlockGrid } from './dressgrid.ts';
import type { BrandPicker, Tier } from './dresspick.ts';
import type { Level, Prop, Subtrack } from './types.ts';

// a board's drawn depth as a share of its width (render/props/scenery.ts: 2.4 m of 18 m)
const DEPTH_SHARE = 2.4 / 18;
// m: the gap kept all round a board, the gap kept from the road's and the lanes' edges, and from
// the floor's edge
const CLEAR_M = 1, ROAD_CLEAR_M = 3, FLOOR_CLEAR_M = 2;
// the barrier kinds a hoarding stands behind
const RAIL_KINDS = new Set(['armco', 'catchfence', 'wall', 'fence']);
// m: how far from the road's edge a rail is looked for, the steps of the look, and how near a
// point must be to a rail to be on it
const RAIL_REACH_M = 40, RAIL_STEP_M = 0.75, RAIL_TOL_M = 0.9;
// m: how far behind its rail a board is tried, nearest first (a bend's rail curves off the
// board's straight line)
const BACKS_M = [2.4, 3.5, 5, 7];
// m past the road's edge: where a hoarding stands on open ground, with no rail to stand behind
const OPEN_OUT_M = [11, 14, 18];

/** One level's dressing: what it must clear, where the rails are, who pays, what is laid. */
export interface DressCtx {
  level: Level;
  sub: Subtrack;
  kind: 'circuit' | 'rx' | 'stage';
  tier: Tier;
  blocks: BlockGrid;
  rails: BlockGrid;
  picker: BrandPicker;
  laid: Prop[];
}

/** Where a board stands: its centre and the way its long side runs, radians. */
export interface Spot { x: number; y: number; rot: number }

/**
 * Whether a point is on plain ground: the level's base, or a grass unless it must be the base.
 * @param level the level
 * @param x world x, m
 * @param y world y, m
 * @param isBaseOnly true to accept the level's base only (open ground, away from any rail)
 * @returns true when a board may stand there
 */
function isPlainGround(level: Level, x: number, y: number, isBaseOnly: boolean): boolean {
  const surface = zoneAt(x, y);
  return surface === level.base || (!isBaseOnly && surface.id.startsWith('grass'));
}

/**
 * Whether a point is inside the level's floor, FLOOR_CLEAR_M from its edge.
 * @param level the level
 * @param x world x, m
 * @param y world y, m
 * @returns true when it is
 */
function isInsideFloor(level: Level, x: number, y: number): boolean {
  const floor = level.floor || BASE_FLOOR, rect = level.bounds;
  const left = rect ? rect.x0 : -floor, right = rect ? rect.x1 : floor;
  const bottom = rect ? rect.y0 : -floor, top = rect ? rect.y1 : floor;
  return x > left + FLOOR_CLEAR_M && x < right - FLOOR_CLEAR_M && y > bottom + FLOOR_CLEAR_M
    && y < top - FLOOR_CLEAR_M;
}

/**
 * Starts the dressing of a level.
 * @param level the level (the active one: the ground is read through zones.ts)
 * @param kind the sort of track
 * @param tier the venue's tier
 * @param picker the brand picker
 * @returns the state
 */
export function makeDressCtx(level: Level, kind: DressCtx['kind'], tier: Tier,
  picker: BrandPicker): DressCtx {
  const rails: BlockGrid = new Map();
  for (const barrier of level.barriers || []) {
    if (RAIL_KINDS.has(barrier.kind)) addLine(rails, barrier.pts, 0);
  }
  return { level, sub: level.subtrack!, kind, tier, picker, laid: [], rails,
    blocks: buildBlockGrid(level, ROAD_CLEAR_M) };
}

/**
 * Whether a board of a width may stand at a spot: plain ground under its ends and middle, inside
 * the floor, the whole footprint clear.
 * @param ctx the dressing
 * @param spot the board's centre and heading
 * @param widthM the board's width, m
 * @param isBaseOnly true to accept the level's base ground only
 * @returns true when it may
 */
function canStand(ctx: DressCtx, spot: Spot, widthM: number, isBaseOnly: boolean): boolean {
  const cosRot = Math.cos(spot.rot), sinRot = Math.sin(spot.rot), half = widthM / 2;
  for (const along of [-half, 0, half]) {
    const pointX = spot.x + cosRot * along, pointY = spot.y + sinRot * along;
    if (!isInsideFloor(ctx.level, pointX, pointY)
      || !isPlainGround(ctx.level, pointX, pointY, isBaseOnly)) return false;
  }
  const foot = { ...spot, halfLong: half, halfShort: widthM * DEPTH_SHARE / 2 };
  return isFootprintClear(ctx.blocks, foot, CLEAR_M);
}

/**
 * Lays a sponsor board if it may stand there, with the next brand.
 * @param ctx the dressing
 * @param spot the board's centre and heading
 * @param widthM the board's width, m
 * @param isBaseOnly true to stand on the level's base ground only
 * @returns true when laid
 */
export function layBoard(ctx: DressCtx, spot: Spot, widthM: number,
  isBaseOnly = false): boolean {
  if (!canStand(ctx, spot, widthM, isBaseOnly)) return false;
  const brand = ctx.picker.pick(Math.round(spot.x) * 4099 + Math.round(spot.y));
  ctx.laid.push({ kind: 'board', x: spot.x, y: spot.y, rot: spot.rot, signW: widthM,
    sponsor: brand.id, label: brand.name });
  addRect(ctx.blocks,
    { x: spot.x, y: spot.y, w: widthM, h: widthM * DEPTH_SHARE, rot: spot.rot }, 0);
  return true;
}

/**
 * How far from the road's centre the nearest rail stands on one side at a road distance.
 * @param ctx the dressing
 * @param dist road distance, m
 * @param side +1 or -1
 * @returns the lateral distance, m, or null with no rail within RAIL_REACH_M of the edge
 */
export function railLateral(ctx: DressCtx, dist: number, side: number): number | null {
  const first = ctx.sub.width / 2 + 1;
  for (let lateral = first; lateral < first + RAIL_REACH_M; lateral += RAIL_STEP_M) {
    const pose = onTrackSmooth(ctx.sub, dist, side * lateral);
    if (isBlockedNear(ctx.rails, pose.x, pose.y, RAIL_TOL_M)) return lateral;
  }
  return null;
}

/**
 * Lays a hoarding behind the rail at a road distance, as near it as it stands clear, its long
 * side along the road.
 * @param ctx the dressing
 * @param dist road distance, m
 * @param side +1 or -1
 * @param widthM the board's width, m
 * @returns true when one was laid
 */
export function layBehindRail(ctx: DressCtx, dist: number, side: number,
  widthM: number): boolean {
  const lateral = railLateral(ctx, dist, side);
  if (lateral === null) return false;
  for (const back of BACKS_M) {
    const pose = onTrackSmooth(ctx.sub, dist, side * (lateral + back));
    if (layBoard(ctx, { x: pose.x, y: pose.y, rot: pose.h }, widthM)) return true;
  }
  return false;
}

/**
 * The way off the road from a point: which way the distance to the raced road grows.
 * @param sub the road
 * @param x world x, m
 * @param y world y, m
 * @returns the unit direction
 */
export function awayFromRoad(sub: Subtrack, x: number, y: number): [number, number] {
  const step = 0.5;
  const dirX = querySubtrack(sub, x + step, y).dist - querySubtrack(sub, x - step, y).dist;
  const dirY = querySubtrack(sub, x, y + step).dist - querySubtrack(sub, x, y - step).dist;
  const length = Math.hypot(dirX, dirY) || 1;
  return [dirX / length, dirY / length];
}

/**
 * Lays a hoarding on open ground past the road's edge, where there is no rail to stand behind.
 * @param ctx the dressing
 * @param dist road distance, m
 * @param side +1 or -1
 * @param widthM the board's width, m
 * @returns true when one was laid
 */
export function layOnOpenGround(ctx: DressCtx, dist: number, side: number,
  widthM: number): boolean {
  return OPEN_OUT_M.some((out) => {
    const pose = onTrackSmooth(ctx.sub, dist, side * (ctx.sub.width / 2 + out));
    return layBoard(ctx, { x: pose.x, y: pose.y, rot: pose.h }, widthM, true);
  });
}
