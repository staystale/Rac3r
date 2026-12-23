// render/tippersprite.ts - THE BUILDER'S TIPPER TRAILER, from above, in the car sprites' pixel
// style: an orange steel hopper with a dark rim, a heap of sand and rubble in it, the tailgate with
// its hinge pins and latches, a tall head board with the hydraulic ram at the nose, mudguards over
// the wheel. Front = +x. The drawbar and the wheels are not here (render/caravansprite.ts,
// render/cars.ts).
import { shade } from '../render.ts';
import type { Pen } from './caravansprite.ts';

const SAND = '#b89a62', SAND_HI = '#d3b97c', SAND_DARK = '#8d7442', STONE = '#7d7a72',
  RAM = '#c9ced6', RAM_DARK = '#6d737c', LATCH = '#2f3238', TAIL = '#c8342a', AMBER = '#e2a02c';

/**
 * Paints the tipper's body.
 * @param pen the painting helpers
 * @param bodyPx the body's length, px
 * @param widthPx the body's width, px
 * @param colours the hopper's colour and the rim's
 * @param colours.paint the hopper steel
 * @param colours.stripe the rim
 */
export function paintTipperBody(pen: Pen, bodyPx: number, widthPx: number,
  colours: { paint: string; stripe: string }): void {
  const { block, clear } = pen, mid = Math.round((widthPx - 1) / 2), { paint, stripe } = colours;
  const outline = shade(paint, 0.4), dark = shade(paint, 0.72), light = shade(paint, 1.1);
  block(0, 0, bodyPx, widthPx, outline);
  block(1, 1, bodyPx - 2, widthPx - 2, paint);
  // the rim (the hopper's top edge) and the inside: a dark floor under the heap
  block(3, 3, bodyPx - 8, widthPx - 6, stripe);
  block(4, 4, bodyPx - 10, widthPx - 8, dark);
  // the heap of sand and rubble: lit on one side, shaded on the other, a few stones
  block(6, 6, bodyPx - 14, widthPx - 12, SAND);
  block(8, 6, bodyPx - 18, 4, SAND_HI);
  block(8, widthPx - 10, bodyPx - 18, 4, SAND_DARK);
  for (const [col, row] of [[10, 12], [16, 18], [22, 11], [28, 19], [14, 21], [26, 14]]) {
    if (row < widthPx - 7) block(col, row, 2, 2, STONE);
  }
  // the mudguards over the wheel, the corners cut
  for (const row of [0, widthPx - 3]) block(Math.round(bodyPx * 0.4) - 6, row, 12, 3, dark);
  for (const [x, y] of [[0, 0], [0, widthPx - 1], [bodyPx - 1, 0], [bodyPx - 1, widthPx - 1]]) {
    clear(x, y);
  }
  block(2, 1, bodyPx - 4, 1, light);
  // the tailgate: hinge pins along its top, two latches, the lamps and the plate
  block(1, 3, 2, widthPx - 6, shade(paint, 0.85));
  for (const row of [4, widthPx - 6]) block(0, row, 2, 2, LATCH);
  for (const row of [2, widthPx - 5]) block(0, row, 1, 3, TAIL);
  block(0, mid - 2, 1, 5, '#e8e8e2');
  // the head board and the hydraulic ram standing at the nose
  block(bodyPx - 5, 3, 3, widthPx - 6, shade(paint, 0.9));
  block(bodyPx - 4, mid - 2, 2, 5, RAM_DARK);
  block(bodyPx - 4, mid - 1, 2, 3, RAM);
  for (const row of [1, widthPx - 2]) block(bodyPx - 3, row, 1, 1, AMBER);
}
