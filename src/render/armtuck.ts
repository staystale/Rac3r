// render/armtuck.ts - THE LEFTOVER ARMS OF A TORN WHEEL, TUCKED (?stubtuck): their tip never
// reaches past the car's DRAWN body outline. The outline is the body sprite's own outermost opaque
// row in each column (the sprite before a torn wing is cut from it), the one source for the
// upright car (render/carcorners.ts) and the rolled car's underside (render/carunder.ts). A tip
// that would stick out is bent in to the outline, and a bigger hit takes it further in.
import { spritePixels } from "./spritepixels.ts";

// the most px a hit takes the tip in past the outline (a full-size hit; none for the smallest)
export const TUCK_INSET_MAX_PX = 2;

// px of opaque height a column needs to count as the body's length, not a mirror or lamp
const THIN_COLUMN_PX = 6;

/** One body sprite's outermost opaque row per column, canvas px (-1 where the column is clear). */
interface OuterRows { first: Int16Array; last: Int16Array; width: number; height: number;
  tail: number; nose: number }
const OUTER = new WeakMap<HTMLCanvasElement, { rows: OuterRows; data: Uint8ClampedArray }>();

/**
 * A sprite's outermost opaque rows, read once while its pixels are the same.
 * @param sprite the body sprite's canvas
 * @returns the first and last opaque row of each column
 */
function outerRows(sprite: HTMLCanvasElement): OuterRows {
  const img = spritePixels(sprite), kept = OUTER.get(sprite);
  if (kept && kept.data === img.data) return kept.rows;
  const { width, height, data } = img;
  let tail = -1, nose = -1;
  const first = new Int16Array(width).fill(-1), last = new Int16Array(width).fill(-1);
  for (let col = 0; col < width; col++) for (let row = 0; row < height; row++) {
    if (data[(row * width + col) * 4 + 3] === 0) continue;
    if (first[col] < 0) first[col] = row;
    last[col] = row;
  }
  // (the length is where the body is more than a mirror or a lamp standing in the margin)
  for (let col = 0; col < width; col++) if (last[col] - first[col] >= THIN_COLUMN_PX) {
    if (tail < 0) tail = col;
    nose = col;
  }
  const rows = { first, last, width, height, tail, nose };
  OUTER.set(sprite, { rows, data });
  return rows;
}

/** An arm's tip in a frame whose origin sits at (originX, originY) in the sprite's canvas px. */
export interface ArmTip {
  side: number; innerY: number; tipX: number; tipY: number;
  // px either side of tipX the arms' lines reach; how bent the arms are (0..1)
  spanPx: number; bent: number;
  originX: number; originY: number;
}

// the tucked tip, reused (nothing allocated per frame): read at once
const TUCKED = { x: 0, y: 0 };

/**
 * Where a torn wheel's arm tip ends: its own place, or in at the body outline where that is
 * nearer the middle (and a bigger hit, a bent arm, further in), never inside the chassis end.
 * Swept back past the tail (or ahead of the nose) it is brought back onto the body first.
 * @param body the body sprite's canvas (before its torn wing is cut)
 * @param arm the tip and the frame it is in
 * @returns the tip's x and y in the same frame (reused: read at once)
 */
export function tuckedTip(body: HTMLCanvasElement, arm: ArmTip): { x: number; y: number } {
  const { first, last, width, tail, nose } = outerRows(body), { side, spanPx } = arm;
  TUCKED.x = arm.tipX;
  TUCKED.y = arm.tipY;
  if (tail < 0) return TUCKED;
  // (every column the arms' lines reach lies on the body)
  const lowest = tail + spanPx - arm.originX, highest = nose - spanPx - arm.originX;
  if (lowest <= highest) TUCKED.x = Math.min(highest, Math.max(lowest, arm.tipX));
  const fromCol = Math.max(0, Math.round(TUCKED.x + arm.originX - spanPx));
  const toCol = Math.min(width - 1, Math.round(TUCKED.x + arm.originX + spanPx));
  let edge = side < 0 ? -Infinity : Infinity;
  for (let col = fromCol; col <= toCol; col++) {
    if (first[col] < 0) continue;
    edge = side < 0 ? Math.max(edge, first[col]) : Math.min(edge, last[col]);
  }
  if (!Number.isFinite(edge)) return TUCKED;
  // (the body's row is the last the arm may sit on; a bigger hit goes further in)
  const inset = Math.round(TUCK_INSET_MAX_PX * arm.bent);
  const limit = edge - arm.originY + (side < 0 ? inset : -inset);
  const tucked = side < 0 ? Math.max(arm.tipY, limit) : Math.min(arm.tipY, limit);
  TUCKED.y = side < 0 ? Math.min(tucked, arm.innerY) : Math.max(tucked, arm.innerY);
  return TUCKED;
}

/**
 * Where a torn corner's chassis end (the frame rail and the arms' inner ends) may sit: the
 * subframe's own place, or further in where the body is crushed in past it (a crushed side leaves
 * its outline nearer the middle than the rail, and the rail's ends and the arms' stubs would stick
 * out of it).
 * @param body the body sprite's canvas (before its torn wing is cut)
 * @param geo side (-1 / 1), the subframe's inner y, the axle's x and how far either side of it the
 *   corner's parts reach (px), and the frame's origin in the sprite's canvas px
 * @returns the chassis end's y, in the same frame
 */
export function tuckedInnerY(body: HTMLCanvasElement, geo: { side: number; innerY: number;
  axleX: number; reachPx: number; originX: number; originY: number }): number {
  const { first, last, width } = outerRows(body), { side } = geo;
  const fromCol = Math.max(0, Math.round(geo.axleX + geo.originX - geo.reachPx));
  const toCol = Math.min(width - 1, Math.round(geo.axleX + geo.originX + geo.reachPx));
  let edge = side < 0 ? -Infinity : Infinity;
  for (let col = fromCol; col <= toCol; col++) {
    if (first[col] < 0) continue;
    edge = side < 0 ? Math.max(edge, first[col]) : Math.min(edge, last[col]);
  }
  if (!Number.isFinite(edge)) return geo.innerY;
  const limit = edge - geo.originY;
  return side < 0 ? Math.max(geo.innerY, limit) : Math.min(geo.innerY, limit);
}

/**
 * A frame rail's top row in one column, kept on the body: the rail is SUBFRAME px thick, so its
 * outer row may not pass the body's outermost row there.
 * @param body the body sprite's canvas (before its torn wing is cut)
 * @param col the column, frame px (the sprite's middle is 0)
 * @param row the rail's first row, frame px
 * @param geo side (-1 / 1), the rail's thickness (px) and the frame's origin in canvas px
 * @returns the first row, moved in where the rail would stick out; null where the body has no
 *   column (past its nose or tail)
 */
export function tuckedRailRow(body: HTMLCanvasElement, col: number, row: number,
  geo: { side: number; thickPx: number; originX: number; originY: number }): number | null {
  const { first, last, width } = outerRows(body), column = Math.round(col + geo.originX);
  if (column < 0 || column >= width || first[column] < 0) return null;
  return geo.side < 0 ? Math.max(row, first[column] - geo.originY)
    : Math.min(row, last[column] - geo.originY - (geo.thickPx - 1));
}

// the largest kink px an arm can have (render/carcorners.ts ARM_KINK_PX 5, on the widest arm 8)
const KINK_CAP_PX = 8;

/**
 * Whether a point of the arms (a kink's middle) lies on the drawn body.
 * @param body the body sprite's canvas
 * @param point x, y in the arm's frame
 * @param arm the frame's origin in the sprite's canvas px
 * @returns true when the point is on the body
 */
function isOnBody(body: HTMLCanvasElement, point: number[],
  arm: { originX: number; originY: number }): boolean {
  const { first, last, width } = outerRows(body);
  const col = Math.round(point[0] + arm.originX), row = Math.round(point[1] + arm.originY);
  return col >= 0 && col < width && first[col] >= 0 && row >= first[col] && row <= last[col];
}

/**
 * The most an arm may be kinked (its middle pushed back and in) and still have its middle on the
 * body: a corner near the tail would kink out past it.
 * @param body the body sprite's canvas (before its torn wing is cut)
 * @param arm the arm's tip (as tuckedTip was given, now tucked) and its frame
 * @param innerX the chassis end's x, the one furthest back
 * @returns whole px, 0..KINK_CAP_PX
 */
export function tuckedKinkMax(body: HTMLCanvasElement, arm: ArmTip, innerX: number): number {
  const middleX = (innerX + arm.tipX) / 2, middleY = (arm.innerY + arm.tipY) / 2;
  let kink = KINK_CAP_PX;
  while (kink > 0 && !isOnBody(body, [middleX - kink, middleY - arm.side * kink], arm)) kink--;
  return kink;
}

/**
 * Clips what is drawn next (inside ctx.save()) to the body's length, the car's frame: a chassis end
 * of an arm that starts behind a short tail is not drawn past it.
 * @param ctx the canvas (the car's frame: the sprite is drawn centred on its origin)
 * @param body the body sprite's canvas (before its torn wing is cut)
 */
export function clipToBodyColumns(ctx: CanvasRenderingContext2D, body: HTMLCanvasElement): void {
  const { tail, nose, width, height } = outerRows(body);
  if (tail < 0) return;
  const left = Math.ceil(tail - width / 2), right = Math.floor(nose + 1 - width / 2);
  ctx.beginPath();
  ctx.rect(left, -height, right - left, height * 2);
  ctx.clip();
}

// px the underside picture keeps clear round the body, as the top sprite does (carprofile.ts)
const UNDER_MARGIN_PX = 2;
type RectPainter = (x: number, y: number, wide: number, tall: number, col: string) => void;

/**
 * The underside picture's block painter, but with no pixel put where the body's drawn outline is
 * not (a chassis end that starts outside a narrow nose is cut there).
 * @param rect the picture's block painter
 * @param outline the body's top sprite, or none (the painter itself)
 * @returns the painter
 */
export function maskedRect(rect: RectPainter, outline?: HTMLCanvasElement): RectPainter {
  if (!outline) return rect;
  const frame = { originX: UNDER_MARGIN_PX, originY: UNDER_MARGIN_PX };
  return (posX, posY, wide, tall, col) => {
    if (isOnBody(outline, [posX, posY], frame)) rect(posX, posY, wide, tall, col);
  };
}

/** The tips of one corner's arms seen from below, picture px: they are tucked in place. */
export interface UnderTips { armEnd: number; sweep: number; rodEnd: number; kinkPx: number }

/**
 * Tucks the snapped arms of an underside corner in to the body's outline: the wishbone's tip (and
 * how far it is swept back and kinked) and the track rod's end.
 * @param outline the body's top sprite
 * @param geo the corner's side, axle, chassis end y, rod x and arms' spread (picture px) and how
 *   bent the arms are (0..1)
 * @param tips the tips, changed
 */
export function tuckUnderTips(outline: HTMLCanvasElement, geo: { side: number; axle: number;
  innerY: number; rodX: number; spread: number; bent: number }, tips: UnderTips): void {
  const { side, axle, innerY, bent } = geo;
  const frame = { originX: UNDER_MARGIN_PX, originY: UNDER_MARGIN_PX, side, innerY, bent };
  const tucked = tuckedTip(outline, { ...frame, tipX: axle - tips.sweep, tipY: tips.armEnd,
    spanPx: 2 });
  tips.armEnd = tucked.y;
  tips.sweep = axle - tucked.x;
  tips.kinkPx = Math.min(tips.kinkPx, tuckedKinkMax(outline, { ...frame, tipX: tucked.x,
    tipY: tucked.y, spanPx: 2 }, axle - geo.spread));
  tips.rodEnd = tuckedTip(outline, { ...frame, tipX: geo.rodX, tipY: tips.rodEnd, spanPx: 1 }).y;
}
