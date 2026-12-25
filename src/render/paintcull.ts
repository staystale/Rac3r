// render/paintcull.ts - the painted marks' CULL: a level holds hundreds of paint marks (the Test
// Centre 171 dashes), and stroking every one every frame, on screen or not, cost frame time. Each
// mark's world box is worked out once per level; a frame then skips a mark whose box is wholly off
// the view (render/road.ts drawPaint). A mark that touches the view is stroked exactly as without
// the cull.
import type { Paint } from '../world/types.ts';

// numbers a mark's box takes in the bounds array: minX, minY, maxX, maxY (m)
const BOX_FIELDS = 4;
// how far a stroke can reach past its points, in line widths: half the width, times the default
// miter limit of 10 (a sharp corner's spike), so no mark's visible pixel lies outside its box
const STROKE_REACH = 5;
// px added round the view: a stroke is never thinner than 1 px, and its corners' spikes reach
const VIEW_MARGIN_PX = 4;
// the chequered mark's default size, m (render/road.ts drawChequered): length and width
const CHEQUERED_LEN_M = 1.6, CHEQUERED_WID_M = 13;
// the stroke width a mark without its own has, m (render/road.ts drawPaint)
const DEFAULT_LINE_M = 0.12;

let boundsOf: Paint[] | null = null;
let bounds = new Float64Array(0);
let viewX0 = 0, viewY0 = 0, viewX1 = 0, viewY1 = 0;

/**
 * A line's box in the bounds array: its points' box, and the stroke's reach round it.
 * @param pts the line's points
 * @param reach how far the stroke reaches past its points, m
 * @param offset where in the bounds array its box goes
 */
function boxLine(pts: Paint['pts'] & object, reach: number, offset: number): void {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const [x, y] of pts) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  bounds[offset] = minX - reach; bounds[offset + 1] = minY - reach;
  bounds[offset + 2] = maxX + reach; bounds[offset + 3] = maxY + reach;
}

/**
 * One mark's box in the bounds array: a mark of a kind this does not know is boxed as the whole
 * world, so it is always drawn.
 * @param mark the mark
 * @param offset where in the bounds array its box goes
 */
function boxMark(mark: Paint, offset: number): void {
  const reach = (mark.lw || DEFAULT_LINE_M) * STROKE_REACH;
  if (mark.kind === 'line' && mark.pts && mark.pts.length) {
    boxLine(mark.pts, reach, offset);
    return;
  }
  let halfX = Infinity, halfY = Infinity;
  if (mark.kind === 'ring') {
    halfX = halfY = (mark.r || 0) + reach;
  } else if (mark.kind === 'box' || mark.kind === 'lane') {
    halfX = (mark.w || 0) / 2 + reach;
    halfY = (mark.h || 0) / 2 + reach;
  } else if (mark.kind === 'chequered') {
    halfX = halfY = Math.hypot(mark.len || CHEQUERED_LEN_M, mark.wid || CHEQUERED_WID_M) / 2;
  }
  bounds[offset] = mark.x - halfX; bounds[offset + 1] = mark.y - halfY;
  bounds[offset + 2] = mark.x + halfX; bounds[offset + 3] = mark.y + halfY;
}

/**
 * Starts a frame's cull: the view's world box, and the marks' boxes when the level's marks are
 * not the ones last boxed (once per level).
 * @param paint the level's painted marks
 * @param camX the camera's world x, m
 * @param camY the camera's world y, m
 * @param halfWidthM the view's half width, m
 * @param halfHeightM the view's half height, m
 * @param pxPerM screen px per metre
 */
export function beginMarkCull(paint: Paint[], camX: number, camY: number, halfWidthM: number,
  halfHeightM: number, pxPerM: number): void {
  if (boundsOf !== paint) {
    boundsOf = paint;
    bounds = new Float64Array(paint.length * BOX_FIELDS);
    for (let i = 0; i < paint.length; i++) boxMark(paint[i], i * BOX_FIELDS);
  }
  const marginM = VIEW_MARGIN_PX / pxPerM;
  viewX0 = camX - halfWidthM - marginM; viewX1 = camX + halfWidthM + marginM;
  viewY0 = camY - halfHeightM - marginM; viewY1 = camY + halfHeightM + marginM;
}

/**
 * Whether a mark's box touches the view (after beginMarkCull). No allocation.
 * @param index the mark's place in the level's list
 * @returns true when it may show and has to be drawn
 */
export function isMarkSeen(index: number): boolean {
  const offset = index * BOX_FIELDS;
  return bounds[offset + 2] >= viewX0 && bounds[offset] <= viewX1
    && bounds[offset + 3] >= viewY0 && bounds[offset + 1] <= viewY1;
}
