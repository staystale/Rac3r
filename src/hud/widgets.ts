// hud/widgets.ts — shared HUD drawing primitives: margins, time format, panel, label, button.
// Pure moves out of hud.ts.

import { HUDCOL } from './hudpalette.ts';

export const MARGIN = 12;              // minimum margin
export const BTN_H = 34;          // >= 30px touch target; the repeated ones (pedals) are 72px
// css px between two rows of the lap panel (its labels at 13 and 26 px down)
export const LAP_ROW_H = 13;
export const DIAGRAM_H = 50;      // css px: the tyre / damage diagram under the speedo

/** A HUD rectangle (css px), maybe a button with its label. */
export interface HudRect { x: number; y: number; w: number; h: number; label?: string }
/** A HUD label's style. */
export interface LabelStyle { size?: number; col?: string; align?: 'left' | 'center' | 'right';
  weight?: number; maxW?: number;
  /** drawn instead when the text cannot fit maxW even at the smallest size */
  short?: string }
/** What a top-row button reads of the audio (it greys MUTE). */
interface MuteAudio { muted: boolean; volume: number }

/**
 * A time as m:ss.cc.
 * @param seconds the time
 * @returns the text
 */
export function fmtTime(seconds: number): string {
  if (!seconds || seconds <= 0) return '0:00.00';
  // (rounded once, to whole hundredths: every screen shows a time the same)
  const total = Math.round(seconds * 100), centis = total % 100;
  const minutes = Math.floor(total / 6000), sec = Math.floor(total / 100) % 60;
  return `${minutes}:${String(sec).padStart(2, '0')}.${String(centis).padStart(2, '0')}`;
}

// px: the pixel bevel's black edge, and the inset line inside it
const BEVEL_EDGE_PX = 2, BEVEL_LINE_PX = 2;
// css px: the bevel's hard drop shadow's offset, and its colour
const BEVEL_SHADOW_PX = 3, BEVEL_SHADOW = 'rgba(0,0,0,0.45)';

/**
 * Draws the menu's pixel panel: a hard drop shadow, a black 2 px edge, an inset 2 px
 * line, the fill (hud/hudpalette.ts). A panel with no outline (stroke null) is a plain square.
 * @param ctx the HUD context
 * @param rect where
 * @param fill the fill
 * @param stroke the inset line's colour (null: a plain square, no bevel)
 */
function drawBevelPanel(ctx: CanvasRenderingContext2D, rect: HudRect, fill: string,
  stroke: string | null): void {
  if (stroke === null) {
    ctx.fillStyle = fill;
    ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
    return;
  }
  ctx.fillStyle = BEVEL_SHADOW;
  ctx.fillRect(rect.x + BEVEL_SHADOW_PX, rect.y + BEVEL_SHADOW_PX, rect.w, rect.h);
  ctx.fillStyle = fill;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  ctx.lineWidth = BEVEL_EDGE_PX;
  ctx.strokeStyle = '#000000';
  ctx.strokeRect(rect.x + BEVEL_EDGE_PX / 2, rect.y + BEVEL_EDGE_PX / 2, rect.w - BEVEL_EDGE_PX,
    rect.h - BEVEL_EDGE_PX);
  const inset = BEVEL_EDGE_PX + BEVEL_LINE_PX / 2;
  ctx.lineWidth = BEVEL_LINE_PX;
  ctx.strokeStyle = stroke;
  ctx.strokeRect(rect.x + inset, rect.y + inset, rect.w - 2 * inset, rect.h - 2 * inset);
}

/**
 * Draws a round pedal's body: the bevel's black edge and inset ring.
 * @param ctx the HUD context
 * @param centre the pedal's middle, css px
 * @param centre.x px
 * @param centre.y px
 * @param radius the pedal's radius, css px
 * @param fill the fill
 */
export function drawHudRound(ctx: CanvasRenderingContext2D,
  centre: { x: number; y: number }, radius: number, fill: string): void {
  ctx.beginPath();
  ctx.arc(centre.x, centre.y, radius, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = BEVEL_EDGE_PX;
  ctx.strokeStyle = '#000000';
  ctx.beginPath();
  ctx.arc(centre.x, centre.y, radius - BEVEL_EDGE_PX / 2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = BEVEL_LINE_PX;
  ctx.strokeStyle = HUDCOL.panelEdge;
  ctx.beginPath();
  ctx.arc(centre.x, centre.y, radius - BEVEL_EDGE_PX - BEVEL_LINE_PX / 2, 0, Math.PI * 2);
  ctx.stroke();
}

/**
 * Draw a HUD panel: the menu's pixel panel.
 * @param ctx the HUD context
 * @param rect where
 * @param style its fill and outline (null: none); plain keeps a soft rounded shape (a drawing,
 *   not a panel: the diagram's car, the siren's lit half)
 */
export function drawHudPanel(ctx: CanvasRenderingContext2D, rect: HudRect,
  { fill = HUDCOL.panelFill, stroke = HUDCOL.panelEdge, plain = false }:
  { fill?: string; stroke?: string | null; plain?: boolean } = {}): void {
  if (!plain) {
    drawBevelPanel(ctx, rect, fill, stroke);
    return;
  }
  ctx.fillStyle = fill;
  ctx.beginPath();
  const rad = 8;
  ctx.moveTo(rect.x + rad, rect.y);
  ctx.arcTo(rect.x + rect.w, rect.y, rect.x + rect.w, rect.y + rect.h, rad);
  ctx.arcTo(rect.x + rect.w, rect.y + rect.h, rect.x, rect.y + rect.h, rad);
  ctx.arcTo(rect.x, rect.y + rect.h, rect.x, rect.y, rad);
  ctx.arcTo(rect.x, rect.y, rect.x + rect.w, rect.y, rad);
  ctx.closePath();
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

/**
 * Draw one line of HUD text, shrinking the font to fit maxW when given.
 * @param ctx the HUD context
 * @param text the text
 * @param x where, css px
 * @param y its middle, css px
 * @param style size, col, align, weight, maxW, short
 */
// maxW: shrink the font until the text fits (long car names: "Lamburghini Hurrikan" ran into TUNE
// and the drive tag)
export function drawHudLabel(ctx: CanvasRenderingContext2D, text: string, x: number, y: number,
  style: LabelStyle = {}): void {
  const { col = HUDCOL.value, align = 'left', weight = 600, maxW = 0, short } = style;
  let { size = 12 } = style;
  ctx.fillStyle = col;
  ctx.font = `${weight} ${size}px ui-sans-serif, system-ui, -apple-system, sans-serif`;
  if (maxW) while (size > 7 && ctx.measureText(text).width > maxW) {
    size -= 0.5;
    ctx.font = `${weight} ${size}px ui-sans-serif, system-ui, -apple-system, sans-serif`;
  }
  if (short && maxW && ctx.measureText(text).width > maxW) {
    drawHudLabel(ctx, short, x, y, { ...style, short: undefined });
    return;
  }
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

/** One end of a panel's row: its text and how it is drawn. */
export interface RowText { text: string; style: LabelStyle }

// px: a panel's text inset from its sides, and the least gap between a row's two texts
const ROW_INSET = 8, ROW_GAP = 6;

/**
 * The width a row's left text may take beside its right one.
 * @param ctx the HUD context
 * @param rect the panel
 * @param right the row's right text (empty: none)
 * @returns px
 */
export function rowRoom(ctx: CanvasRenderingContext2D, rect: HudRect, right: RowText): number {
  const { size = 12, weight = 600 } = right.style, whole = rect.w - 2 * ROW_INSET;
  if (!right.text) return whole;
  ctx.font = `${weight} ${size}px ui-sans-serif, system-ui, -apple-system, sans-serif`;
  return Math.max(1, whole - ctx.measureText(right.text).width - ROW_GAP);
}

/**
 * A panel's row: a text at each end that never touch - the right one (the figure) keeps its size,
 * the left one shrinks when it must.
 * @param ctx the HUD context
 * @param rect the panel
 * @param y the row's middle, css px
 * @param left the text at the left
 * @param right the text at the right
 */
export function drawHudRow(ctx: CanvasRenderingContext2D, rect: HudRect, y: number, left: RowText,
  right: RowText): void {
  drawHudLabel(ctx, left.text, rect.x + ROW_INSET, y,
    { ...left.style, maxW: rowRoom(ctx, rect, right) });
  drawHudLabel(ctx, right.text, rect.x + rect.w - ROW_INSET, y, { ...right.style, align: 'right' });
}

/**
 * One button of the top-centre row.
 * @param ctx the HUD context
 * @param rects the layout rectangles (vol, help)
 * @param audio the audio engine (may be missing)
 * @param button the button rectangle
 */
export function drawHudButton(ctx: CanvasRenderingContext2D,
  rects: { vol?: HudRect; help?: HudRect }, audio: MuteAudio | null | undefined,
  button: HudRect): void {
  drawHudPanel(ctx, button);
  const isMuted = button === rects.vol && audio && (audio.muted || audio.volume <= 0.001);
  drawHudLabel(ctx, button.label || '', button.x + button.w / 2, button.y + button.h / 2, {
    size: button === rects.help ? 14 : 10.5, align: 'center', weight: button === rects.help
      ? 700 : 600,
    col: isMuted ? HUDCOL.mute : HUDCOL.text,
  });
}
