// BUSH TUFTS (owner: bushes "poke up past / over the car sometimes"): a few leaf
// squares of each bush drawn ABOVE the cars, in the overhead pass (render/props.ts; the art-pixel
// buffer, so they are pixel squares like the tree canopies, and drawn under the canopies). Over
// an empty bush they are just more of its leaves; a car pushing through shows leaves over its
// body, partly hidden. A tuft goes with the ground under it: once its cell is flattened (wear.ts:
// no longer 'bush') it is not drawn.
import { LEVEL, ZONES } from '../world/state.ts';
import { FIX } from '../core/fixes.ts';
import { SURFACES } from '../world/surfaces.ts';
import type { Zone } from '../world/types.ts';
import { WEAR_CELL, wearKey, wearMap } from '../world/wear.ts';
import { BUSH_LOOKS } from './ground/bushes.ts';
import type { Patch } from '../world/types.ts';
import type { PropCtx } from './props/types.ts';

/** One leaf square over the cars. */
interface Tuft {
  x: number;   // centre, world m
  y: number;
  side: number;   // m
  colour: string;
  cell: number;   // its wear cell's key (wear.ts wearKey)
}

// tufts a bush, at least / at most (by its seed)
const TUFTS_MIN = 3, TUFTS_MAX = 6;
// a tuft's side, a share of the bush's side
const TUFT_MIN = 0.16, TUFT_MAX = 0.28;
// tufts stay this share of the side inside the bush's edge
const TUFT_INSET = 0.12;

const tuftsOf = new WeakMap<Patch, Tuft[]>();

// m: the side of the squares a bush ZONE is cut into (a level's bush clumps are 1.8 to 3.2 m)
const ZONE_SQUARE_M = 3;
const squaresOf = new WeakMap<Zone, Patch[]>();

/**
 * The squares a zone of the bush surface is cut into, each a bush for its tufts (?bushlane): the
 * tufts come from the same rule as a planned bush's. Not physical patches: the ground under them is
 * the zone's own.
 * @param zone the bush zone
 * @returns the squares, in the zone's frame turned to the world
 */
function zoneSquares(zone: Zone): Patch[] {
  let squares = squaresOf.get(zone);
  if (squares) return squares;
  squares = [];
  const columns = Math.max(1, Math.round(zone.w / ZONE_SQUARE_M)),
    rows = Math.max(1, Math.round(zone.h / ZONE_SQUARE_M));
  const sideX = zone.w / columns, sideY = zone.h / rows, side = Math.min(sideX, sideY);
  const cos = Math.cos(zone.rot || 0), sin = Math.sin(zone.rot || 0);
  for (let column = 0; column < columns; column++) {
    for (let row = 0; row < rows; row++) {
      const localX = (column + 0.5) * sideX - zone.w / 2, localY = (row + 0.5) * sideY - zone.h / 2;
      squares.push({ x: zone.x + localX * cos - localY * sin, y: zone.y + localX * sin
        + localY * cos, w: side, h: side, surface: SURFACES.bush, sq: true });
    }
  }
  squaresOf.set(zone, squares);
  return squares;
}

/** @returns whether the level has a zone of the bush surface that is drawn as bushes (?bushlane) */
export const hasBushZone = (): boolean => FIX.bushlane
  && ZONES.some((zone) => zone.surface.id === 'bush' && !zone.poly);

/**
 * A bush's 0..1 share from its position (stable per bush and salt).
 * @param patch the bush
 * @param salt a different share per use
 * @returns the share
 */
function bushShare(patch: Patch, salt: number): number {
  const value = Math.sin(patch.x * 12.9898 + patch.y * 78.233 + salt * 37.719) * 43758.5453;
  return value - Math.floor(value);
}

/**
 * A bush's tufts: a few squares inside it, in its clumps', lit and base greens.
 * @param patch the bush
 * @returns the tufts
 */
function makeTufts(patch: Patch): Tuft[] {
  const look = BUSH_LOOKS[patch.art || 'bush'] || BUSH_LOOKS.bush;
  const colours = [look.clumps, look.lit, look.base];
  const count = TUFTS_MIN + Math.floor(bushShare(patch, 1) * (TUFTS_MAX - TUFTS_MIN + 1));
  const tufts: Tuft[] = [];
  for (let i = 0; i < count; i++) {
    const side = patch.w * (TUFT_MIN + bushShare(patch, 10 + i) * (TUFT_MAX - TUFT_MIN));
    const room = patch.w * (1 - 2 * TUFT_INSET) - side;
    const x = patch.x - room / 2 + bushShare(patch, 20 + i) * room;
    const y = patch.y - room / 2 + bushShare(patch, 30 + i) * room;
    tufts.push({ x, y, side, colour: colours[i % colours.length],
      cell: wearKey(Math.floor(x / WEAR_CELL), Math.floor(y / WEAR_CELL)) });
  }
  return tufts;
}

/**
 * Draws the tufts of every bush on screen, above the cars (the overhead pass).
 * @param propCtx the props painter context
 * @param ppm px a metre
 */
export function drawBushTufts(propCtx: PropCtx, ppm: number): void {
  if (LEVEL._bushes && LEVEL._bushes.length) drawTuftsOf(propCtx, ppm, LEVEL._bushes);
  if (!FIX.bushlane) return;
  for (const zone of ZONES) {
    if (zone.surface.id === 'bush' && !zone.poly) drawTuftsOf(propCtx, ppm, zoneSquares(zone));
  }
}

/**
 * Draws the tufts of the bushes of a list that are on screen.
 * @param propCtx the props painter context
 * @param ppm px a metre
 * @param list the bushes (patches)
 */
function drawTuftsOf(propCtx: PropCtx, ppm: number, list: Patch[]): void {
  const { view, toScreenX, toScreenY } = propCtx;
  for (const patch of list) {
    const screenX = toScreenX(patch.x), screenY = toScreenY(patch.y), reach = patch.w * ppm;
    if (screenX < -reach || screenX > view.W + reach || screenY < -reach
      || screenY > view.H + reach) continue;
    let tufts = tuftsOf.get(patch);
    if (!tufts) {
      tufts = makeTufts(patch);
      tuftsOf.set(patch, tufts);
    }
    for (const tuft of tufts) {
      const cell = wearMap.get(tuft.cell);
      if (cell && cell.base !== 'bush') continue;
      view.ctx.fillStyle = tuft.colour;
      view.ctx.fillRect(toScreenX(tuft.x - tuft.side / 2), toScreenY(tuft.y - tuft.side / 2),
        tuft.side * ppm, tuft.side * ppm);
    }
  }
}
