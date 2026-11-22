// hud/fuelgauge.ts - ?fuel: THE FUEL GAUGE, only in a race that needs refuelling (game/fuel.ts
// sets game.fuelGauge), in the owner's places (11-22, their circled screenshots): portrait, on the
// right under the HUD stack (below the FPS strip); landscape, on the left under the minimap. The
// track temperature's strip (hud/tracktemp.ts): "FUEL 64%" and a bar, in the colour of its
// state - enough to the end (COL.live), a stop due before the end (COL.warn), under a lap left
// (COL.danger).
import { COL } from '../world/colours.ts';
import { drawHudLabel, drawHudPanel } from './widgets.ts';
import { minimapBox } from './minimap.ts';
import type { HudGame } from './hudtypes.ts';
import type { HudRects } from './layout.ts';
import type { HudRect } from './widgets.ts';

// px: the strip's size (the track temperature's), the gap above it, the narrow (portrait) screen's
// width (hud/layout.ts), the bar's place in the strip
const STRIP_W = 120, STRIP_H = 18, GAP = 4, NARROW_W = 620, BAR_X = 70, BAR_PAD = 8;

/**
 * Where the gauge goes: portrait under the FPS strip, landscape under the minimap (or, with no
 * minimap, under the button row's place on the left).
 * @param rects the layout rectangles
 * @param width canvas width, px
 * @returns the strip
 */
export function fuelGaugeRect(rects: HudRects, width: number): HudRect {
  if (width < NARROW_W) {
    return { x: rects.fps.x, y: rects.fps.y + rects.fps.h + GAP, w: STRIP_W, h: STRIP_H };
  }
  const map = minimapBox(rects);
  const below = map ? map.y + map.h : rects.restart.y + rects.restart.h;
  return { x: map ? map.x : rects.restart.x, y: below + GAP, w: STRIP_W, h: STRIP_H };
}

/**
 * Draws the fuel gauge when the race needs refuelling.
 * @param ctx the HUD context
 * @param game the game (fuelGauge)
 * @param rects the layout rectangles
 * @param width canvas width, px
 */
export function drawHudFuel(ctx: CanvasRenderingContext2D, game: HudGame, rects: HudRects,
  width: number): void {
  const gauge = game.fuelGauge;
  if (!gauge) return;
  const rect = fuelGaugeRect(rects, width);
  const colour = gauge.lapsLeft < 1 ? COL.danger : gauge.reachesEnd ? COL.live : COL.warn;
  drawHudPanel(ctx, rect, { fill: 'rgba(14,15,18,0.82)' });
  drawHudLabel(ctx, 'FUEL ' + Math.round(gauge.share * 100) + '%', rect.x + 8,
    rect.y + rect.h / 2, { size: 10, weight: 800, col: colour });
  const barX = rect.x + BAR_X, barW = rect.w - BAR_X - BAR_PAD, barY = rect.y + rect.h / 2 - 2;
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(barX, barY, barW, 4);
  ctx.fillStyle = colour;
  ctx.fillRect(barX, barY, Math.max(2, barW * Math.max(0, Math.min(1, gauge.share))), 4);
}
