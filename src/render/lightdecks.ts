// DECKS OVER THE LIGHT: the decks of the overhead props (a bridge, a footbridge, a tunnel's slats),
// drawn above the cars, which a car's light from below must not reach: a beam or lamp glow under a
// deck lights the road up to the deck's edge and on past it, never the deck's top (the night
// layer, render/light.ts, puts the dark back over them). Lamps hang above: their pools still
// light a deck. The start gantries are open trusses, so light passes them.
import { LEVEL, PROPS } from '../world/state.ts';
import { overheadDeck } from './props/bridges.ts';
import { propsMatching } from './overheadprops.ts';
import { lampsLit } from '../world/lamps.ts';
import { drawPool } from './lamppools.ts';
import type { PoolPainter } from './lamppools.ts';
import type { Prop } from '../world/types.ts';
import { crossingOf, undergroundOf } from '../world/crossinggeo.ts';
import type { RenderCar, RenderGame } from './types.ts';

/** The light map's mapping from world metres to its art px, and its on-map test. */
export interface DeckMapping {
  artX: (worldX: number) => number;
  artY: (worldY: number) => number;
  artPerMetre: () => number;
  isNear: (x: number, y: number, reach: number) => boolean;
}

const hasDeck = (prop: Prop): boolean => overheadDeck(prop) !== null;
const isSlat = (prop: Prop): boolean => prop.kind === 'slat';

/**
 * Adds every deck on the light map to the context's current path, as a closed quad each.
 * @param ctx the light map's context (identity transform)
 * @param map the world-to-art-px mapping
 * @returns how many decks were added (0: none on the map)
 */
export function traceDecks(ctx: CanvasRenderingContext2D, map: DeckMapping): number {
  if (!PROPS) return 0;
  let count = 0;
  for (const prop of propsMatching(hasDeck)) {
    const deck = overheadDeck(prop);
    if (deck && traceQuad(ctx, map, prop, deck)) count++;
  }
  return count;
}

/**
 * Adds one prop's deck to the path as a closed quad, when it reaches the map: by its half length
 * by its longer half (a slat is 26 m across and 3.2 m along: by its half length it was left off
 * whenever its middle was off the map, and its dark came and went at the screen's edge).
 * @param ctx the light map's context (identity transform)
 * @param map the world-to-art-px mapping
 * @param prop the prop (its middle and turn)
 * @param deck its half length and half width, m
 * @returns true when added
 */
function traceQuad(ctx: CanvasRenderingContext2D, map: DeckMapping, prop: Prop,
  deck: { halfLength: number; halfWidth: number }): boolean {
  const centreX = map.artX(prop.x), centreY = map.artY(prop.y);
  const reach = Math.max(deck.halfLength, deck.halfWidth);
  if (!map.isNear(centreX, centreY, reach * map.artPerMetre())) return false;
  const cos = Math.cos(prop.rot || 0), sin = Math.sin(prop.rot || 0);
  for (const [along, across] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const localX = along * deck.halfLength, localY = across * deck.halfWidth;
    const pointX = map.artX(prop.x + cos * localX - sin * localY);
    const pointY = map.artY(prop.y + sin * localX + cos * localY);
    if (along === -1 && across === -1) ctx.moveTo(pointX, pointY);
    else ctx.lineTo(pointX, pointY);
  }
  ctx.closePath();
  return true;
}

/**
 * The night's dark put back over every tunnel cover - each slat (a straight tunnel's underground
 * stretch has its own pass: paintUnderground) - last of all, after every light and tint (the
 * street lights and their heads hang above a bridge's deck, so the decks' order lets them light
 * it; over a slatted tunnel nothing may show on top: owner 11-22 "they should only show in the
 * tunnel / through the slats").
 * The cars' lamps, beams, indicators, hazards, police lights and the tunnel's own lamps all stay
 * in the gaps.
 * @param pools the light map and its mapping
 * @param darkFill the night's dark this frame
 */
export function darkenCovers(pools: PoolPainter, darkFill: string): void {
  if (!PROPS) return;
  const ctx = pools.lightCtx;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.beginPath();
  let count = 0;
  for (const prop of propsMatching(isSlat)) {
    if (prop.kind === 'slat' && traceQuad(ctx, pools, prop, { halfLength: prop.w! / 2,
      halfWidth: prop.h! / 2 })) count++;
  }
  if (!count) return;
  putDarkBack(ctx, darkFill);
}

/**
 * Puts the night's dark back over the path just traced, with no seam along its edge: the path is
 * cleared, then the dark is ADDED ('lighter') where the path covers. A pixel the path covers by a
 * share c is left with (1 - c) of the old dark plus c of the new, a straight blend, so the dark
 * reads the same value on both sides of the edge. (Clearing and then filling with source-over
 * left c * (1 - c) of the dark short on the pixels half in the path: a light dashed line along
 * the walls of every tunnel and the edge of every deck, roof and canopy showed through the ground
 * at night. Chrome's 'copy' under a clip does the same two steps and has the same seam.)
 * Leaves the blend at source-over, alpha 1.
 * @param ctx the light map's context (identity transform), the path traced
 * @param darkFill the night's dark this frame
 */
export function putDarkBack(ctx: CanvasRenderingContext2D, darkFill: string): void {
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = '#000';
  ctx.fill();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = darkFill;
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
}

/** Which cars a pass lights: every car, those on the ground (or in a tunnel), those on a deck. */
export type CarLevel = 'all' | 'ground' | 'deck' | 'tunnel';

/**
 * Whether a car is in a pass's cars: a car up on a bridge's deck lights it after the dark is put
 * back over the decks (paintUnderDecks), a car below never does.
 * @param car the car
 * @param level the pass's cars
 * @returns true when it is
 */
export function isOnLevel(car: RenderCar, level: CarLevel): boolean {
  const kind = crossingOf(car)?.kind;
  // (a tunnel's cars are lit in their own pass, first - paintUnderground)
  if ((kind === 'tunnel') !== (level === 'tunnel')) return false;
  if (level === 'all' || level === 'tunnel') return true;
  return level === 'deck' ? kind === 'bridge' : kind !== 'bridge';
}

/** The cars' glow passes by level (render/light.ts makeMapGlows): rubbed out, tinted. */
export interface CarGlows {
  rubCars: (game: RenderGame, level: CarLevel) => void;
  tintCars: (game: RenderGame, level: CarLevel) => void;
}

/**
 * The tunnels' own cars lit first (their beams and glows rubbed out of the dark), then the night's
 * dark put back over each straight tunnel's underground stretch - their light never reaches the
 * ground above (a road over it, its own cars and the lamps, are lit after, as anywhere) - then
 * their tints, kept off the stretches. Leaves the context in its rub-out blend, path cleared.
 * @param pools the light map and its mapping
 * @param darkFill the night's dark this frame
 * @param game the game drawn
 * @param beams draws the cars' beams (rubbed out)
 * @param glows the cars' glows
 */
export function paintUnderground(pools: PoolPainter, darkFill: string, game: RenderGame,
  beams: (game: RenderGame, level: CarLevel) => void, glows: CarGlows) {
  const ctx = pools.lightCtx, canvas = ctx.canvas;
  ctx.globalCompositeOperation = 'destination-out';
  beams(game, 'tunnel');
  glows.rubCars(game, 'tunnel');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.beginPath();
  if (traceUnderground(ctx, pools)) putDarkBack(ctx, darkFill);
  ctx.globalCompositeOperation = 'source-over';
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, canvas.width, canvas.height);
  traceUnderground(ctx, pools);
  ctx.clip('evenodd');
  glows.tintCars(game, 'tunnel');
  ctx.restore();
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
}

/**
 * Adds each straight tunnel's underground stretch (lintel to lintel, wall face to
 * wall face) to the path, as a deck: the light of a car in it never reaches the ground above.
 * @param ctx the light map's context (identity transform)
 * @param map the world-to-art-px mapping
 * @returns how many were added
 */
export function traceUnderground(ctx: CanvasRenderingContext2D, map: DeckMapping): number {
  let count = 0;
  for (const way of LEVEL.crossings || []) {
    if (way.kind !== 'tunnel' || way.hidden || way.length <= 2 * way.cut) continue;
    const corners = [[way.cut, way.minAcross], [way.length - way.cut, way.minAcross],
      [way.length - way.cut, way.maxAcross], [way.cut, way.maxAcross]];
    // (lintel to lintel as its portals are drawn, cut to the crossing)
    const points = way.ends ? undergroundOf(way.ends, 0) : corners.map(([along, across]) => [
      way.ax + way.dirX * along - way.dirY * across,
      way.ay + way.dirY * along + way.dirX * across]);
    points.forEach(([x, y], i) => {
      if (i) ctx.lineTo(map.artX(x), map.artY(y));
      else ctx.moveTo(map.artX(x), map.artY(y));
    });
    ctx.closePath();
    count++;
  }
  return count;
}

// A SLATTED TUNNEL'S OWN LAMPS - a pool on its road in each gap between two slats
// (seen between them: the slats are a deck), its radius m and strength; the gap after a slat, m,
// where its prop does not give its pitch (Moanaco's: world/venuecross.ts SLAT_GAP_M)
const COVER_LAMP_M = 3, COVER_LAMP_ALPHA = 0.55, SLAT_GAP_M = 1.4;

/**
 * Rubs the tunnel's own lamps out of the dark under its cover (in the light map's rub-out blend,
 * with the ground's cars' light, before the dark is put back over the decks): lit from dusk, as
 * the street lights.
 * @param pools the light map and its mapping
 */
export function rubCoverLamps(pools: PoolPainter): void {
  if (!PROPS || !lampsLit()) return;
  const size = 2 * COVER_LAMP_M * pools.artPerMetre();
  pools.lightCtx.globalAlpha = COVER_LAMP_ALPHA;
  for (const prop of propsMatching(isSlat)) {
    if (prop.kind !== 'slat') continue;
    const gap = prop.wid ? prop.wid - prop.w! : SLAT_GAP_M, ahead = prop.w! / 2 + gap / 2;
    const gapX = prop.x + Math.cos(prop.rot || 0) * ahead,
      gapY = prop.y + Math.sin(prop.rot || 0) * ahead;
    drawPool(pools, pools.pool, pools.artX(gapX), pools.artY(gapY), size);
  }
  pools.lightCtx.globalAlpha = 1;
}
