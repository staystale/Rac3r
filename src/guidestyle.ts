// guidestyle.ts - THE WALKTHROUGH CARDS IN THE MENU'S LOOK (?walkstyle=1): the same cards, text,
// timing, buttons and taps as guide.ts; only what is painted changes. The menu's own pieces
// (menu/pixelstyle.ts, menu/loadscreen.ts): a near-black pane with a 2 px black edge, the
// burnt-brown inner line and the hard shadow; the title in the title face in ember red; the
// words in the small face; NEXT in the pixel-shaded ember of an action, SKIP in the dull face of
// a plain button; the dots in ember. Canvas: the faces are the menu's (menu/pixelstyle.ts
// MENU_FACES), asked for once on the first card.
import { MENU_COL } from './menu/palette.ts';

/** A screen rectangle, css px. */
interface Rect { x: number; y: number; w: number; h: number }

// the faces as the canvas names them (pixelstyle.ts: R3Title = Press Start 2P, R3Head =
// Silkscreen, R3Small = VT323 with Silkscreen's digits)
export const STYLED_TITLE_FONT = '12px R3Title, monospace';
export const STYLED_BODY_FONT = '16px R3Small, monospace';
const BUTTON_FONT = '700 14px R3Head, monospace';
// px between the body's lines, and from the title's line to the first body line's top
export const STYLED_LINE_PX = 17;
export const STYLED_TITLE_PX = 18;
// px of the pane's hard shadow, of its black edge and of the burnt-brown inner line
const SHADOW_PX = 6, EDGE_PX = 2, INNER_PX = 2;
// px of a button's hard shadow and of its light top and dark bottom bands
const BUTTON_SHADOW_PX = 3, BAND_PX = 2;
// px of the target's rim
const RIM_PX = 3;
// the dim over the world (the menu's black, as the pane's shadow)
const DIM = 'rgba(0,0,0,0.62)';
const SHADOW = 'rgba(0,0,0,0.6)';

let areFacesAsked = false;

/** Asks the browser for the three faces once, so the canvas has them from the first card on. */
function askForFaces(): void {
  if (areFacesAsked || typeof document === 'undefined' || !document.fonts) return;
  areFacesAsked = true;
  for (const face of [STYLED_TITLE_FONT, STYLED_BODY_FONT, BUTTON_FONT])
    void document.fonts.load(face, 'RAC3R 0123456789').catch(() => undefined);
}

/**
 * The dim over the world with a square hole round the target and the menu's ember rim on it
 * (a black line under it, so it reads on a light floor).
 * @param ctx canvas context (saved by the caller)
 * @param target the rect to leave clear, or null
 * @param viewW view width, css px
 * @param viewH view height, css px
 * @param pulse wall-clock seconds driving the rim
 */
export function dimStyled(ctx: CanvasRenderingContext2D, target: Rect | null, viewW: number,
  viewH: number, pulse: number): void {
  askForFaces();
  ctx.beginPath();
  ctx.rect(0, 0, viewW, viewH);
  if (target) ctx.rect(target.x, target.y, target.w, target.h);
  ctx.fillStyle = DIM;
  ctx.fill('evenodd');
  if (!target) return;
  ctx.strokeStyle = MENU_COL.black;
  ctx.lineWidth = RIM_PX + 4;
  ctx.strokeRect(target.x, target.y, target.w, target.h);
  ctx.globalAlpha = 0.55 + 0.45 * Math.sin(pulse * 5);
  ctx.strokeStyle = MENU_COL.accent;
  ctx.lineWidth = RIM_PX;
  ctx.strokeRect(target.x, target.y, target.w, target.h);
  ctx.globalAlpha = 1;
}

/**
 * The pane: hard shadow, black edge, near-black fill, the burnt-brown inner line.
 * @param ctx canvas context
 * @param box the pane's rect, css px
 */
function paintPane(ctx: CanvasRenderingContext2D, box: Rect): void {
  ctx.fillStyle = SHADOW;
  ctx.fillRect(box.x + SHADOW_PX, box.y + SHADOW_PX, box.w, box.h);
  ctx.fillStyle = MENU_COL.black;
  ctx.fillRect(box.x, box.y, box.w, box.h);
  ctx.fillStyle = MENU_COL.edge;
  ctx.fillRect(box.x + EDGE_PX, box.y + EDGE_PX, box.w - EDGE_PX * 2, box.h - EDGE_PX * 2);
  const inset = EDGE_PX + INNER_PX;
  ctx.fillStyle = MENU_COL.pane;
  ctx.fillRect(box.x + inset, box.y + inset, box.w - inset * 2, box.h - inset * 2);
}

/**
 * The card: the pane, the title in ember with its hard shadow, the words in the small face.
 * @param ctx canvas context
 * @param title the card's title
 * @param box the card's rect, css px
 * @param lines the wrapped words
 * @param pad card padding, css px
 */
export function bodyStyled(ctx: CanvasRenderingContext2D, title: string, box: Rect,
  lines: string[], pad: number): void {
  paintPane(ctx, box);
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.font = STYLED_TITLE_FONT;
  const titleY = box.y + pad + 9;
  ctx.fillStyle = MENU_COL.black;
  ctx.fillText(title, box.x + pad + 2, titleY + 2);
  ctx.fillStyle = MENU_COL.title;
  ctx.fillText(title, box.x + pad, titleY);
  ctx.font = STYLED_BODY_FONT;
  ctx.fillStyle = MENU_COL.fg;
  lines.forEach((line, row) => ctx.fillText(
    line, box.x + pad, box.y + pad + STYLED_TITLE_PX + 6 + row * STYLED_LINE_PX
      + STYLED_LINE_PX / 2,
  ));
}

/**
 * One pixel-shaded button: hard shadow, light top band, flat middle, dark bottom bands.
 * @param ctx canvas context
 * @param rect the button's rect
 * @param shades light, middle, low and base colours, top to bottom
 * @param inkColour the label's colour
 * @param label the label
 */
function paintButton(ctx: CanvasRenderingContext2D, rect: Rect, shades: string[],
  inkColour: string, label: string): void {
  const [light, middle, low, base] = shades;
  ctx.fillStyle = MENU_COL.black;
  ctx.fillRect(rect.x + BUTTON_SHADOW_PX, rect.y + BUTTON_SHADOW_PX, rect.w, rect.h);
  ctx.fillStyle = middle;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  ctx.fillStyle = light;
  ctx.fillRect(rect.x, rect.y, rect.w, BAND_PX);
  ctx.fillRect(rect.x, rect.y, BAND_PX, rect.h);
  ctx.fillStyle = low;
  ctx.fillRect(rect.x, rect.y + rect.h - BAND_PX * 3, rect.w, BAND_PX * 2);
  ctx.fillStyle = base;
  ctx.fillRect(rect.x, rect.y + rect.h - BAND_PX, rect.w, BAND_PX);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = BUTTON_FONT;
  ctx.fillStyle = inkColour;
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1);
}

/**
 * NEXT (or DONE) in the ember of an action; SKIP, when there is one, in the dull face.
 * @param ctx canvas context
 * @param nextButton NEXT's rect
 * @param skipButton SKIP's rect
 * @param isLastCard true on the last card (DONE, no SKIP)
 */
export function buttonsStyled(ctx: CanvasRenderingContext2D, nextButton: Rect, skipButton: Rect,
  isLastCard: boolean): void {
  const { hot, dull } = MENU_COL.button;
  paintButton(ctx, nextButton, hot.shades, hot.ink, isLastCard ? 'DONE' : 'NEXT');
  if (!isLastCard) paintButton(ctx, skipButton, dull.shades, MENU_COL.fg, 'SKIP');
}

/**
 * One progress dot: a square, ember for the card shown, the dim of a side note for the rest.
 * @param ctx canvas context
 * @param centreX the dot's centre, css px
 * @param centreY the dot's centre, css px
 * @param isCurrent true for the card shown
 */
export function dotStyled(ctx: CanvasRenderingContext2D, centreX: number, centreY: number,
  isCurrent: boolean): void {
  const side = isCurrent ? 7 : 5;
  ctx.fillStyle = isCurrent ? MENU_COL.accent : MENU_COL.dim;
  ctx.fillRect(Math.round(centreX - side / 2), Math.round(centreY - side / 2), side, side);
}
