// render/carflatsprite.ts - THE CAR TRAILER, from above, in the car sprites' pixel style: a low
// steel flatbed (deck plates, low side rails, fenders over the wheels, the loading ramps folded at
// the tail, a winch at the head), bare: the car on it is a real roster car drawn over it at draw
// time (render/deckcars.ts drawTowedCar). Front = +x. The drawbar and the wheels are not here
// (render/caravansprite.ts, render/cars.ts).
import { shade } from '../render.ts';
import type { Pen } from './caravansprite.ts';

const TAIL = '#c8342a', AMBER = '#e2a02c', RAMP = '#8a9099', WINCH = '#c9ced6';
/**
 * Paints the car trailer's body.
 * @param pen the painting helpers
 * @param bodyPx the body's length, px
 * @param widthPx the body's width, px
 * @param colours the deck's colour
 * @param colours.paint the deck steel
 * @param colours.stripe unused: the car on it paints itself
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
  // the tail lamps and the head markers
  for (const row of [3, widthPx - 5]) block(0, row, 1, 3, TAIL);
  for (const row of [1, widthPx - 2]) block(bodyPx - 3, row, 1, 1, AMBER);
}
