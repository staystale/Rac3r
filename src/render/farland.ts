// render/farland.ts - THE GROUND FAR FROM A LEVEL, READ QUICKLY (?flyworld): the hill shading and
// the lying water ask for the ground under every half metre square, and each asking looks through
// the level's road, lanes, zones and pads first (MEASURED, laptop: 1.7 to 2.4 ms an 8 m chunk). A
// chunk of land with nothing of the level in it asks the countryside alone
// (world/countryground.ts): the same answers.
import { FIX } from '../core/fixes.ts';
import { FX0, FX1, FY0, FY1 } from '../world/bounds.ts';
import { countrySurfaceAt } from '../world/countryground.ts';
import { areaKindOf, areaUnder } from '../world/coverfield.ts';
import { hasOpenEdge } from '../world/openedge.ts';
import { LEVEL } from '../world/state.ts';
import { naturalHeightAt, withBumps } from '../world/terrain.ts';
import { isDeckX } from '../world/deckwear.ts';
import { rutAt } from '../world/rutfield.ts';
import { patchAt, wearKey, wearMap, WEAR_CELL } from '../world/wear.ts';
import type { ShadeRect } from './glshade.ts';
import type { Level, Surface } from '../world/types.ts';

// m round all that a level has: its banks' and kerbs' slopes and the land's own blending end in it
const ROUND_M = 30;
let box: ShadeRect | null = null, boxOf: Level | null = null, boxZones = 0;

/** @returns the level's areas (zones and covers) */
const areasOf = () => [...(LEVEL.zones ?? []), ...(LEVEL._staticCovers ?? []),
  ...(LEVEL.covers ?? [])];

/** @returns the points of the level's road and lanes, and how wide it is there, m */
function* roadSpots(): Generator<[number, number, number]> {
  const { subtrack } = LEVEL;
  for (const spot of subtrack?.pts ?? []) yield [spot.x, spot.y, subtrack!.width];
  for (const lane of LEVEL.lanes ?? []) for (const [x, y] of lane.pts) yield [x, y, lane.width];
}

/** @returns the rectangle everything of the level but its bumps (asked anywhere) lies in, m */
function levelBox(): ShadeRect {
  const count = LEVEL.zones?.length ?? 0;
  if (box && boxOf === LEVEL && boxZones === count) return box;
  const whole = { x0: FX0, y0: FY0, x1: FX1, y1: FY1 };
  const take = (x: number, y: number, reach: number): void => {
    whole.x0 = Math.min(whole.x0, x - reach);
    whole.x1 = Math.max(whole.x1, x + reach);
    whole.y0 = Math.min(whole.y0, y - reach);
    whole.y1 = Math.max(whole.y1, y + reach);
  };
  for (const area of areasOf()) take(area.x, area.y, Math.hypot(area.w, area.h) / 2);
  for (const spot of roadSpots()) take(...spot);
  whole.x0 -= ROUND_M;
  whole.y0 -= ROUND_M;
  whole.x1 += ROUND_M;
  whole.y1 += ROUND_M;
  box = whole;
  boxOf = LEVEL;
  boxZones = count;
  return whole;
}

/**
 * Whether a rectangle has only countryside in it, its ground the same whichever way it is asked.
 * @param rect the rectangle, m
 * @returns true when farGroundAt and farHeightAt may be asked there
 */
export function isFarLand(rect: ShadeRect): boolean {
  if (!FIX.flyworld || !hasOpenEdge() || LEVEL.roadside || LEVEL.climb || LEVEL.roadRiseAt) {
    return false;
  }
  if (isDeckX(rect.x0) || isDeckX(rect.x1)) return false;
  const level = levelBox();
  return rect.x1 < level.x0 || rect.x0 > level.x1 || rect.y1 < level.y0 || rect.y0 > level.y1;
}

// chunks a side of a block of far land made in one go (one upload, the edges asked once)
export const FAR_BLOCK = 4;
// m: a chunk's side in the hill shading's grid, and what is read round a block (render/glshade.ts)
export const SHADE_CHUNK_M = 8, FAR_EDGE_M = 5;

/**
 * The chunks to make together for a missing one: a whole block on far land, else the chunk alone.
 * @param chunkX the missing chunk's column
 * @param chunkY its row
 * @param chunkM a chunk's side, m
 * @param edgeM m round it that are read too
 * @returns the first chunk and the chunks a side
 */
export function blockOf(chunkX: number, chunkY: number, chunkM: number, edgeM: number):
  { firstX: number; firstY: number; count: number } {
  const firstX = Math.floor(chunkX / FAR_BLOCK) * FAR_BLOCK;
  const firstY = Math.floor(chunkY / FAR_BLOCK) * FAR_BLOCK, side = FAR_BLOCK * chunkM;
  const left = firstX * chunkM, top = firstY * chunkM;
  return isFarLand({ x0: left - edgeM, y0: top - edgeM, x1: left + side + edgeM,
    y1: top + side + edgeM })
    ? { firstX, firstY, count: FAR_BLOCK } : { firstX: chunkX, firstY: chunkY, count: 1 };
}

/**
 * Whether a tyre has touched a square of land.
 * @param left its left edge, m
 * @param top its top edge, m
 * @param side its side, m
 * @returns true when a wear cell lies in it or on its edge
 */
export function isWornIn(left: number, top: number, side: number): boolean {
  if (!wearMap.size) return false;
  const cellOf = (metres: number) => Math.floor(metres / WEAR_CELL);
  for (let cellY = cellOf(top); cellY <= cellOf(top + side); cellY++) {
    for (let cellX = cellOf(left); cellX <= cellOf(left + side); cellX++) {
      if (wearMap.has(wearKey(cellX, cellY))) return true;
    }
  }
  return false;
}

/** @returns the ground of far land at a point: a hedge, or its field, lane or grass */
export const farGroundAt = (x: number, y: number): Surface =>
  patchAt(x, y) ?? countrySurfaceAt(x, y);

/** The ground a point's natural humps go by: under snow or ice, what it lies on. */
export function humpGroundAt(x: number, y: number): string {
  const surface = farGroundAt(x, y), kind = areaKindOf(surface.id);
  return kind ? areaUnder(kind, surface.under, surface === LEVEL.base) : surface.id;
}

/** @returns the height of far land at a point, m */
export const farHeightAt = (x: number, y: number): number =>
  withBumps(naturalHeightAt(x, y, humpGroundAt) - rutAt(x, y), x, y, false);

/**
 * Whether the level lays a cover of its own anywhere over a world rectangle: its ground, an area
 * zone, or a level cover whose box reaches it (then the chunk's squares are tested one by one).
 * @param rect the rectangle, m
 * @param everywhere groundIsArea() for this level
 * @returns true when one may
 */
export function levelCoversNear(rect: ShadeRect, everywhere: boolean): boolean {
  if (everywhere) return true;
  const reaches = (area: { x: number; y: number; w: number; h: number }) => {
    const reach = Math.hypot(area.w, area.h) / 2;
    return area.x + reach >= rect.x0 && area.x - reach <= rect.x1
      && area.y + reach >= rect.y0 && area.y - reach <= rect.y1;
  };
  for (const zone of LEVEL.zones || []) {
    if (areaKindOf(zone.surface.id) && reaches(zone)) return true;
  }
  for (const cover of LEVEL._staticCovers || LEVEL.covers || []) if (reaches(cover)) return true;
  return false;
}
