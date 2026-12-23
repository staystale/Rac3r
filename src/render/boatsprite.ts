// render/boatsprite.ts - THE BOAT ON ITS TRAILER, from above, in the car sprites' pixel style: a
// white hull (pointed bow, square transom) with a blue gunwale stripe, an open cockpit with seats,
// a small windscreen and an outboard motor over the transom, on a dark steel trailer frame whose
// bunks and tail-light board show past the hull at the stern. Front = +x. The drawbar and the
// wheels are not here (render/caravansprite.ts, render/cars.ts).
import { shade } from '../render.ts';
import type { Pen } from './caravansprite.ts';

const FRAME = '#3b4048', FRAME_HI = '#6b7380', SEAT = '#c9b98f', GLASS = '#1d2733',
  GLASS_HI = '#5b7391', MOTOR = '#23262c', MOTOR_HI = '#4a505a', TAIL = '#c8342a',
  ROLLER = '#c9ced6';
// the hull's width as a share of its widest, at a share of its length from the stern: full to
// the half, then a rounded taper to the bow's point
const HULL_FULL = 0.5, BOW_POWER = 1.7;

/**
 * The half-width of the hull at a column, px.
 * @param col the column from the stern
 * @param bodyPx the body's length, px
 * @param halfPx the widest half-width, px
 * @returns px
 */
function hullHalf(col: number, bodyPx: number, halfPx: number): number {
  const share = col / bodyPx;
  if (share <= HULL_FULL) return halfPx;
  const along = (share - HULL_FULL) / (1 - HULL_FULL);
  return Math.max(0, Math.round(halfPx * (1 - along ** BOW_POWER)));
}

/**
 * Paints the boat on its trailer.
 * @param pen the painting helpers
 * @param bodyPx the body's length, px
 * @param widthPx the body's width, px
 * @param colours the hull colour and the gunwale stripe's
 * @param colours.paint the hull
 * @param colours.stripe the gunwale stripe
 */
export function paintBoatBody(pen: Pen, bodyPx: number, widthPx: number,
  colours: { paint: string; stripe: string }): void {
  const { block } = pen, mid = Math.round((widthPx - 1) / 2), { paint, stripe } = colours;
  const halfPx = Math.round(widthPx * 0.42), outline = shade(paint, 0.45);
  const dark = shade(paint, 0.75);
  // the trailer's frame: two rails and cross-members, and the tail-light board across the stern
  block(0, mid - halfPx + 2, bodyPx - 6, 1, FRAME);
  block(0, mid + halfPx - 2, bodyPx - 6, 1, FRAME);
  for (const col of [6, Math.round(bodyPx * 0.4), Math.round(bodyPx * 0.7)]) {
    block(col, 1, 2, widthPx - 2, FRAME);
    block(col, 1, 1, widthPx - 2, FRAME_HI);
  }
  block(0, 2, 2, widthPx - 4, FRAME);
  for (const row of [3, widthPx - 5]) block(0, row, 2, 2, TAIL);
  // the hull, column by column: outline, the white deck, the gunwale stripe along each side
  for (let col = 2; col < bodyPx - 3; col++) {
    const half = hullHalf(col, bodyPx, halfPx);
    if (half < 1) continue;
    block(col, mid - half, 1, 2 * half + 1, outline);
    if (half < 2) continue;
    block(col, mid - half + 1, 1, 2 * half - 1, paint);
    block(col, mid - half + 1, 1, 1, shade(paint, 1.08));
    block(col, mid + half - 1, 1, 1, dark);
    if (half > 4) {
      block(col, mid - half + 3, 1, 1, stripe);
      block(col, mid + half - 3, 1, 1, stripe);
    }
  }
  // the cockpit: a darker well with a bench seat at the stern and two seats at the helm
  block(8, mid - 8, Math.round(bodyPx * 0.4), 17, dark);
  block(9, mid - 7, 4, 15, SEAT);
  for (const row of [mid - 6, mid + 2]) block(Math.round(bodyPx * 0.38), row, 4, 5, SEAT);
  // the little windscreen, the bow's roller and the outboard motor over the transom
  const screen = Math.round(bodyPx * 0.5);
  block(screen, mid - 8, 3, 17, GLASS);
  block(screen, mid - 8, 1, 17, GLASS_HI);
  block(bodyPx - 5, mid - 1, 3, 3, ROLLER);
  block(0, mid - 4, 5, 9, MOTOR);
  block(0, mid - 4, 5, 1, MOTOR_HI);
  block(1, mid - 1, 3, 3, MOTOR_HI);
}
