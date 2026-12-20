// hud/compass.ts - THE DAKAR COMPASS (owner 11-10: "a small pixel-art COMPASS on screen for
// those events"): a pixel-art ring with N, E, S, W and a needle that points the way the car points.
// The view is north-up (north is the top of the screen), so the ring itself stays still; the needle
// and the bearing under it (degrees and the eight winds) say which way you are heading. It stands
// where the minimap does (hud/minimap.ts: a Dakar stage has no minimap - it would give the route
// away), so the corner keeps its one owner.
import { HUDCOL } from './hudpalette.ts';

/** css px: the compass's box, square. */
export const COMPASS_PX = 84;
// css px of one "pixel" of the art
const CELL = 4;
// cells: the ring's radius (the box is 21 cells)
const RING_R = 9.4;
const WINDS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

/**
 * The bearing of a heading: degrees clockwise from north (north is up, world y runs down the
 * screen, heading 0 is east).
 * @param heading rad
 * @returns degrees 0..359
 */
export function bearingOf(heading: number): number {
  return ((Math.round(heading * 180 / Math.PI) + 90) % 360 + 360) % 360;
}

/**
 * The wind a bearing lies in.
 * @param bearing degrees
 * @returns N, NE, E ... NW
 */
export function windOf(bearing: number): string {
  return WINDS[Math.round(bearing / 45) % 8];
}

/**
 * Draws one art pixel.
 * @param ctx the HUD context
 * @param x css px of the box's left edge
 * @param y css px of the box's top edge
 * @param cellX cell column
 * @param cellY cell row
 * @param colour its colour
 */
function cell(ctx: CanvasRenderingContext2D, x: number, y: number, cellX: number, cellY: number,
  colour: string): void {
  ctx.fillStyle = colour;
  ctx.fillRect(x + cellX * CELL, y + cellY * CELL, CELL, CELL);
}

/**
 * Draws the compass.
 * @param ctx the HUD context (css px)
 * @param x the box's left edge
 * @param y the box's top edge
 * @param heading the car's heading, rad
 */
export function drawCompass(ctx: CanvasRenderingContext2D, x: number, y: number,
  heading: number, hint: number | null = null): void {
  const mid = 10;
  for (let row = 0; row < 21; row++) for (let col = 0; col < 21; col++) {
    const dist = Math.hypot(col - mid, row - mid);
    if (dist <= RING_R - 1) cell(ctx, x, y, col, row, HUDCOL.compassPaper);
    if (dist > RING_R - 1 && dist <= RING_R) cell(ctx, x, y, col, row, HUDCOL.compassInk);
  }
  // the four winds' ticks, and N marked fatter
  for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
    cell(ctx, x, y, mid + dx * 7, mid + dy * 7, HUDCOL.compassInk);
    cell(ctx, x, y, mid + dx * 6, mid + dy * 6, HUDCOL.compassInk);
  }
  cell(ctx, x, y, mid - 1, mid - 6, HUDCOL.compassInk);
  cell(ctx, x, y, mid + 1, mid - 6, HUDCOL.compassInk);
  // the needle: the head red, the tail pale, drawn in cells along the heading
  const dirX = Math.cos(heading), dirY = Math.sin(heading);
  for (let step = -4; step <= 6; step++) {
    cell(ctx, x, y, Math.round(mid + dirX * step), Math.round(mid + dirY * step),
      step >= 0 ? HUDCOL.compassNeedle : HUDCOL.compassTail);
  }
  cell(ctx, x, y, mid, mid, HUDCOL.compassInk);
  // (a gold tick on the ring toward the next gate)
  if (hint != null) {
    for (const radius of [7.5, 8.5]) {
      cell(ctx, x, y, Math.round(mid + Math.cos(hint) * radius),
        Math.round(mid + Math.sin(hint) * radius), HUDCOL.compassHint);
    }
  }
  const bearing = bearingOf(heading);
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = HUDCOL.compassInk;
  ctx.fillText(`${windOf(bearing)} ${String(bearing).padStart(3, '0')}`, x + COMPASS_PX / 2,
    y + COMPASS_PX + 11);
  ctx.textAlign = 'start';
}
