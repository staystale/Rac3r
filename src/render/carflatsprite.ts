// render/carflatsprite.ts - THE CAR TRAILER, from above, in the car sprites' pixel style: a low
// steel flatbed (deck plates, low side rails, fenders over the wheels, the loading ramps folded at
// the tail, a winch at the head) with a small red hatchback strapped on it, nose forward. Front =
// +x. The drawbar and the wheels are not here (render/caravansprite.ts, render/cars.ts).
import { shade } from '../render.ts';
import type { Pen } from './caravansprite.ts';

const GLASS = '#1d2733', GLASS_HI = '#5b7391', STRAP = '#e0b834', TAIL = '#c8342a',
  AMBER = '#e2a02c', HEAD = '#f1e6a8', RAMP = '#8a9099', WINCH = '#c9ced6', TYRE = '#16171c';
// the car on the deck: its colour, and its length and width in px (a 3.7 x 1.6 m hatchback)
const CAR_PAINT = '#b83a2e', CAR_LEN = 64, CAR_WID = 28;

/**
 * Paints the hatchback on the deck.
 * @param pen the painting helpers
 * @param left the column of its tail
 * @param mid the centre row
 */
function paintCar(pen: Pen, left: number, mid: number): void {
  const { block } = pen, top = mid - CAR_WID / 2, outline = shade(CAR_PAINT, 0.4);
  block(left, top, CAR_LEN, CAR_WID, outline);
  block(left + 1, top + 1, CAR_LEN - 2, CAR_WID - 2, CAR_PAINT);
  block(left + 1, top + 1, CAR_LEN - 6, 2, shade(CAR_PAINT, 1.12));
  block(left + 1, top + CAR_WID - 3, CAR_LEN - 6, 2, shade(CAR_PAINT, 0.75));
  // the roof, the glass round it, the mirrors, the lamps
  block(left + 24, top + 5, 20, CAR_WID - 10, shade(CAR_PAINT, 1.06));
  block(left + CAR_LEN - 20, top + 4, 8, CAR_WID - 8, GLASS);
  block(left + CAR_LEN - 20, top + 4, 1, CAR_WID - 8, GLASS_HI);
  block(left + 14, top + 5, 6, CAR_WID - 10, GLASS);
  for (const row of [top + 1, top + CAR_WID - 4]) block(left + CAR_LEN - 3, row, 2, 3, HEAD);
  for (const row of [top + 2, top + CAR_WID - 5]) block(left, row, 2, 3, TAIL);
  for (const row of [top - 1, top + CAR_WID]) block(left + CAR_LEN - 22, row, 3, 1, outline);
  // the car's tyres show at its corners, past the body
  for (const col of [left + 7, left + CAR_LEN - 14]) {
    for (const row of [top - 1, top + CAR_WID - 2]) block(col, row, 8, 3, TYRE);
  }
}

/**
 * Paints the car trailer's body.
 * @param pen the painting helpers
 * @param bodyPx the body's length, px
 * @param widthPx the body's width, px
 * @param colours the deck's colour and the car's
 * @param colours.paint the deck steel
 * @param colours.stripe unused: the car paints itself
 */
export function paintCarFlatBody(pen: Pen, bodyPx: number, widthPx: number,
  colours: { paint: string; stripe: string }): void {
  const { block, clear } = pen, mid = Math.round((widthPx - 1) / 2), { paint } = colours;
  const outline = shade(paint, 0.4), plate = shade(paint, 1.12), dark = shade(paint, 0.8);
  block(0, 0, bodyPx, widthPx, outline);
  block(1, 1, bodyPx - 2, widthPx - 2, paint);
  // the deck's plates, the low side rails and the fenders over the two axles
  for (let col = 10; col < bodyPx - 4; col += 12) block(col, 3, 1, widthPx - 6, dark);
  block(2, 1, bodyPx - 4, 2, plate);
  block(2, widthPx - 3, bodyPx - 4, 2, dark);
  for (const col of [Math.round(bodyPx * 0.3), Math.round(bodyPx * 0.46)]) {
    for (const row of [0, widthPx - 3]) block(col - 6, row, 12, 3, dark);
  }
  for (const [x, y] of [[0, 0], [0, widthPx - 1], [bodyPx - 1, 0], [bodyPx - 1, widthPx - 1]]) {
    clear(x, y);
  }
  // the loading ramps folded at the tail and the winch at the head
  block(1, 3, 6, widthPx - 6, RAMP);
  block(1, mid, 6, 1, outline);
  block(bodyPx - 6, mid - 3, 4, 7, WINCH);
  block(bodyPx - 5, mid - 1, 2, 3, dark);
  paintCar(pen, 9, mid);
  // two straps across the car and the deck, and the tail lamps and head markers
  for (const col of [24, 44]) block(col, 1, 1, widthPx - 2, STRAP);
  for (const row of [3, widthPx - 5]) block(0, row, 1, 3, TAIL);
  for (const row of [1, widthPx - 2]) block(bodyPx - 3, row, 1, 1, AMBER);
}
