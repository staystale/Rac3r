// render/droplooks.ts - DROPS THAT READ AS DROPS (owner on round203, SPIKES PEAK; each look its own
// switch so each can be tested alone), per hill-shade cell (render/glshade.ts computeChunk: drawn
// over the ground with the hill shading, computed once per chunk - no work a frame):
//   (a) ?spikescree - ROCK AND SCREE on ground steeper than SCREE_SLOPE, by the surface under it:
//       grass and mud a dark broken rock, gravel and sand a pale scree;
//   (b) ?spikeshadow - a DROP SHADOW: ground below the road darkened by how far below it lies,
//       most just past the road's edge, fading over SHADOW_BAND_M - so a valley floor and a
//       cliff's foot read darkest;
//   (c) ?spikehaze - HEIGHT HAZE: ground far below the road drawn paler and bluer, more the deeper
//       (HAZE_FROM_M to HAZE_FULL_M below it).
// The road's height and the distance past its edge come from the level (Level.roadRiseAt:
// world/levels/spikes.ts). First numbers, Worker C's: here to change.
import { FIX } from '../core/fixes.ts';
import { LEVEL } from '../world/state.ts';
import { groundAt } from '../world/wear.ts';
import { addCliffLooks, blendOver, cliffLooksOn } from './dropcliff.ts';
import { DEPTH_WOBBLE_M, STEEP_WOBBLE } from './shadeblend.ts';

// rise over run past which ground is rock / scree. MEASURED beside SPIKES PEAK's road (30000
// points within 60 m): median 0.12, 90 % under 0.41, 99 % under 1.07 - at a scree slope's own 0.75
// (37 deg) 2-5 % of the ground showed it; 0.4 (22 deg) shows ~10-13 %
const SCREE_SLOPE = 0.4;
// the rock looks, by the surface (RGB) and how strongly they cover it
const ROCK_DARK = [92, 86, 78], SCREE_PALE = [186, 178, 162], SCREE_ALPHA = 0.55;
// m below the road the drop shadow is fullest (eased in: smoothstep - linear over 25 m it came on
// in a few cells past a steep verge, a hard dark edge); m past the road's edge it fades over; its
// darkest
const SHADOW_DEPTH_M = 45, SHADOW_BAND_M = 60, SHADOW_ALPHA = 0.55;
const SHADOW_RGB = [18, 22, 34];
// m below the road the haze starts and is fullest; its colour and its fullest strength
const HAZE_FROM_M = 15, HAZE_FULL_M = 150, HAZE_RGB = [196, 214, 236], HAZE_ALPHA = 0.5;
// the surfaces that take the dark rock (the rest the pale scree)
const DARK_ROCK_ON = new Set(['grass', 'grassShort', 'grassLong', 'mud', 'thickMud']);
// m: the road's height and distance are read once per square this size and kept (a lookup a 0.5 m
// cell was ~1.1 ms a chunk); the most squares kept before they are let go
const ROAD_SQUARE_M = 2, ROAD_KEPT_MAX = 50000;
const ROAD_KEPT = new Map<number, { rise: number; outM: number } | null>();
let roadKeptFor: object | null = null;

/**
 * The nearest road's height and distance past its edge at a point, read once per ROAD_SQUARE_M
 * square (Level.roadRiseAt).
 * @param x world x, m
 * @param y world y, m
 * @returns the road, or null (none near)
 */
function roadNear(x: number, y: number) {
  if (roadKeptFor !== LEVEL || ROAD_KEPT.size > ROAD_KEPT_MAX) {
    ROAD_KEPT.clear();
    roadKeptFor = LEVEL;
  }
  const col = Math.floor(x / ROAD_SQUARE_M), row = Math.floor(y / ROAD_SQUARE_M),
    key = col * 1e6 + row;
  let road = ROAD_KEPT.get(key);
  if (road === undefined) {
    road = LEVEL.roadRiseAt!((col + 0.5) * ROAD_SQUARE_M, (row + 0.5) * ROAD_SQUARE_M);
    ROAD_KEPT.set(key, road);
  }
  return road;
}

/**
 * The nearest road's height and distance past its edge at a point, blended between the four
 * ROAD_SQUARE_M squares round it (read square by square, the drop shadow stepped in 2 m blocks);
 * a square with no road near counts for nothing.
 * @param x world x, m
 * @param y world y, m
 * @returns the road, or null (none near any of the four)
 */
export function roadNearSmooth(x: number, y: number) {
  const gridX = x / ROAD_SQUARE_M - 0.5, gridY = y / ROAD_SQUARE_M - 0.5;
  const col = Math.floor(gridX), row = Math.floor(gridY);
  const shareX = gridX - col, shareY = gridY - row;
  let rise = 0, outM = 0, weight = 0;
  for (const [stepCol, stepRow, share] of [[0, 0, (1 - shareX) * (1 - shareY)],
    [1, 0, shareX * (1 - shareY)], [0, 1, (1 - shareX) * shareY], [1, 1, shareX * shareY]]) {
    const road = roadNear((col + stepCol + 0.5) * ROAD_SQUARE_M,
      (row + stepRow + 0.5) * ROAD_SQUARE_M);
    if (!road || share <= 0) continue;
    rise += road.rise * share;
    outM += road.outM * share;
    weight += share;
  }
  return weight > 0 ? { rise: rise / weight, outM: outM / weight } : null;
}

/** Whether any drop look is on, on a level that can show them. */
export const dropLooksOn = () => !!LEVEL.roadRiseAt
  && (FIX.spikescree || FIX.spikeshadow || FIX.spikehaze || cliffLooksOn());

/**
 * A cell's drop looks over its hill shade: the looks blended in turn over the shade's own
 * (premultiplied) colour.
 * @param base the cell's shade, premultiplied RGB 0..255 and its alpha 0..1 (changed in place)
 * @param slopeX the ground's rise over run east at the cell
 * @param slopeY the ground's rise over run south at the cell
 * @param height the ground's height at the cell, m
 * @param x the cell centre, m
 * @param y the cell centre, m
 * @param wobble the cell's wobble (?dropblend: render/shadeblend.ts - each threshold moved by it)
 * @param rim where the rim and its band go instead of over the cell (?dropblend:
 *   render/dropcliff.ts addCliffLooks), set in place - its strength cleared by the caller first
 */
export function addDropLooks(base: number[], slopeX: number, slopeY: number, height: number,
  x: number, y: number, wobble = 0, rim?: number[]) {
  const slope = Math.hypot(slopeX, slopeY) + wobble * STEEP_WOBBLE;
  const road = FIX.spikeshadow || FIX.spikehaze || cliffLooksOn() ? roadNearSmooth(x, y) : null;
  if (FIX.spikescree && slope > SCREE_SLOPE) {
    const dark = DARK_ROCK_ON.has(groundAt(x, y).surface.id);
    blendOver(base, dark ? ROCK_DARK : SCREE_PALE, SCREE_ALPHA * Math.min(1, (slope - SCREE_SLOPE)
      / SCREE_SLOPE + 0.5));
  }
  if (!road || road.outM <= 0) return;
  const depth = road.rise - height + wobble * DEPTH_WOBBLE_M;
  if (FIX.spikeshadow && depth > 0) {
    const share = Math.min(1, depth / SHADOW_DEPTH_M), deep = share * share * (3 - 2 * share);
    const near = Math.max(0, 1 - road.outM
      / SHADOW_BAND_M);
    blendOver(base, SHADOW_RGB, SHADOW_ALPHA * deep * (0.4 + 0.6 * near));
  }
  if (FIX.spikehaze && depth > HAZE_FROM_M) {
    const far = Math.min(1, (depth - HAZE_FROM_M) / (HAZE_FULL_M - HAZE_FROM_M));
    blendOver(base, HAZE_RGB, HAZE_ALPHA * far);
  }
  // (?dropdepth, ?droplip, ?dropstreaks: render/dropcliff.ts)
  if (cliffLooksOn()) addCliffLooks(base, slopeX, slopeY, depth, road.outM, x, y,
    wobble * STEEP_WOBBLE, rim);
}
