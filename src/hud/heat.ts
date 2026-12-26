// hud/heat.ts - THE POLICE ON THE HUD (game/police.ts): the heat as three very small
// yellow stars just above the LIGHTS / indicator row (its own rect: hud/layout.ts heat), filled one
// a star; while a chaser sees you a blue light flashes behind them left and right in turn, as its
// light bar does - the siren's twin (the siren's sound: audiosiren.ts). And the BUSTED
// card, as the speed camera's (hud/overlays.ts drawHudCamera), with its fine.
import { COL } from '../world/colours.ts';
import { FIX } from '../core/fixes.ts';
import { HUDCOL } from './hudpalette.ts';
import { bluesSide } from '../render/lightbar.ts';
import { BTN_H, MARGIN, drawHudLabel, drawHudPanel } from './widgets.ts';
import type { HudGame } from './hudtypes.ts';
import type { HudRect } from './widgets.ts';

// px: a star's outer radius and the gap between two
const STAR_R = 6, STAR_GAP = 5;
/** @returns the money mark on a fine's card: pounds with the Story costs, else dollars */
export const fineMark = (): string => (FIX.storycosts ? '£' : '$');

// ms the BUSTED card shows, and its blue flash
const BUSTED_MS = 3600, FLASH_MS = 200;

/**
 * One five-pointed star's path round (x, y).
 * @param ctx the HUD context
 * @param x centre, px
 * @param y centre, px
 * @param radius outer radius, px
 */
function traceStar(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number) {
  ctx.beginPath();
  for (let point = 0; point < 10; point++) {
    const angle = -Math.PI / 2 + point * Math.PI / 5, reach = point % 2 ? radius * 0.45 : radius;
    if (point) ctx.lineTo(x + Math.cos(angle) * reach, y + Math.sin(angle) * reach);
    else ctx.moveTo(x + Math.cos(angle) * reach, y + Math.sin(angle) * reach);
  }
  ctx.closePath();
}

/**
 * The heat's stars in their rect: the filled ones yellow, the rest dark with a rim; the siren's
 * twin behind them while a chaser sees you.
 * @param ctx the HUD context
 * @param game the game (heat)
 * @param rect the heat's rect (hud/layout.ts)
 */
export function drawHudHeat(ctx: CanvasRenderingContext2D, game: HudGame, rect: HudRect) {
  const heat = game.heat;
  if (!heat) return;
  const rowW = 3 * STAR_R * 2 + 2 * STAR_GAP, left = rect.x + (rect.w - rowW) / 2;
  const midY = rect.y + rect.h / 2;
  if (heat.siren) {
    // (the lit half: left or right of the stars, in turn)
    const side = bluesSide();
    drawHudPanel(ctx, { x: side < 0 ? left - 6 : left + rowW / 2, y: rect.y, w: rowW / 2 + 6,
      h: rect.h }, { fill: COL.blues, plain: true });
  }
  for (let i = 0; i < 3; i++) {
    traceStar(ctx, left + STAR_R + i * (STAR_R * 2 + STAR_GAP), midY, STAR_R);
    ctx.fillStyle = i < heat.stars ? HUDCOL.heatOn : HUDCOL.heatOff;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = i < heat.stars ? HUDCOL.heatOnEdge : HUDCOL.heatRim;
    ctx.stroke();
  }
}

/**
 * The BUSTED card (a bust: game/police.ts) as the speed camera's, with a short blue flash:
 * BUSTED, the stars you had, the fine (shown, not charged in TEST MODE). Let off with a warning
 * (the first time a Story career is caught): the same card, wider, with the warning's words.
 * @param ctx the HUD context
 * @param game the game (busted)
 * @param width canvas width, px
 * @param height canvas height, px
 * @param columnBottom the top-right column's lowest edge, px (portrait: the card goes under it)
 */
export function drawHudBusted(ctx: CanvasRenderingContext2D, game: HudGame, width: number,
  height: number, columnBottom: number) {
  const busted = game.busted;
  if (!busted) return;
  const elapsed = performance.now() - busted.at;
  if (elapsed > BUSTED_MS) return;
  if (elapsed < FLASH_MS) {
    ctx.fillStyle = `rgba(${COL.bluesRgb},${(0.4 * (1 - elapsed / FLASH_MS)).toFixed(3)})`;
    ctx.fillRect(0, 0, width, height);
  }
  // (the camera card's size; portrait at the right under the top-right column, landscape centred
  // under the button row - PHOTOGRAPHED, 844x390 and 390x844: the camera card's places are the
  // minimap's and the distance panel's)
  const fontSize = Math.round(Math.min(width, height) * 0.035),
    boxWidth = Math.round(fontSize * (busted.isLetOff ? 15 : 11)),
    boxHeight = Math.round(fontSize * (busted.isLetOff ? 3.9 : 3.6)),
    land = width > height;
  const x = land ? Math.round(width / 2 - boxWidth / 2) : width - boxWidth - 12;
  const y = land ? BTN_H + 2 * MARGIN : Math.round(columnBottom + MARGIN / 2);
  drawHudPanel(ctx, { x, y, w: boxWidth, h: boxHeight },
    { fill: HUDCOL.cardFillDeep, stroke: COL.blues });
  drawHudLabel(ctx, busted.isLetOff ? 'CAUGHT!' : 'BUSTED', x + boxWidth / 2, y + fontSize * 0.95,
    { size: fontSize, weight: 800, align: 'center', col: COL.blues });
  const what = busted.isLetOff ? 'WE\'LL LET YOU OFF THIS TIME'
    : `PULLED OVER AT ${busted.stars} STAR${busted.stars > 1 ? 'S' : ''}`;
  drawHudLabel(ctx, what,
    x + boxWidth / 2, y + fontSize * 2.05,
    { size: Math.round(fontSize * 0.85), weight: 700, align: 'center', col: HUDCOL.value,
      maxW: boxWidth - 10 });
  const charge = busted.charged ? '' : '  ·  TEST MODE: NOT CHARGED';
  const price = busted.isLetOff ? 'NEXT TIME, IT\'S A FINE'
    : `FINE -${fineMark()}${busted.fine}` + charge;
  drawHudLabel(ctx, price, x + boxWidth / 2,
    y + fontSize * 3.0,
    { size: Math.round(fontSize * 0.75), weight: 700, align: 'center', col: HUDCOL.danger,
      maxW: boxWidth - 10 });
}
