// render/boxtrailersprite.ts - THE SMALL BOX TRAILER, from above, in the car sprites' pixel style:
// an open galvanised box (steel side rails with rivets, a head board and a tail board with its
// lamps and plate), a plywood floor with a green tarp strapped over a load and two crates at the
// tail. Front = +x. The drawbar and the wheels are not here (render/caravansprite.ts,
// render/cars.ts).
import { shade } from '../render.ts';
import type { Pen } from './caravansprite.ts';

const FLOOR = '#8a6b45', FLOOR_LINE = '#6e5334', TARP = '#4d6a3c', TARP_HI = '#678852',
  STRAP = '#d8cfa8', CRATE = '#b48a52', CRATE_DARK = '#7a5a30', RIVET = '#c9ced6',
  TAIL = '#c8342a', AMBER = '#e2a02c';

/**
 * Paints the small box trailer's body.
 * @param pen the painting helpers
 * @param bodyPx the body's length, px
 * @param widthPx the body's width, px
 * @param colours the steel's colour and the strap's
 * @param colours.paint the galvanised steel
 * @param colours.stripe the strap (unused: the box has no stripe)
 */
export function paintBoxBody(pen: Pen, bodyPx: number, widthPx: number,
  colours: { paint: string; stripe: string }): void {
  const { block, clear } = pen, mid = Math.round((widthPx - 1) / 2), { paint } = colours;
  const outline = shade(paint, 0.40), dark = shade(paint, 0.72), light = shade(paint, 1.1);
  block(0, 0, bodyPx, widthPx, outline);
  // the side rails, the head board and the tail board: steel round a plywood floor
  block(1, 1, bodyPx - 2, widthPx - 2, paint);
  block(4, 4, bodyPx - 9, widthPx - 8, FLOOR);
  for (let row = 7; row < widthPx - 4; row += 5) block(4, row, bodyPx - 9, 1, FLOOR_LINE);
  block(2, 1, bodyPx - 4, 1, light);
  block(2, widthPx - 2, bodyPx - 4, 1, dark);
  for (const col of [bodyPx - 4, 3]) {
    for (const row of [2, widthPx - 3]) block(col, row, 1, 1, RIVET);
  }
  for (let col = 8; col < bodyPx - 6; col += 6) for (const row of [2, widthPx - 3]) {
    block(col, row, 1, 1, RIVET);
  }
  for (const [x, y] of [[0, 0], [0, widthPx - 1], [bodyPx - 1, 0], [bodyPx - 1, widthPx - 1]]) {
    clear(x, y);
  }
  // the load: a tarp over the front half, strapped, and two crates at the tail
  block(bodyPx - 22, 6, 16, widthPx - 12, TARP);
  block(bodyPx - 21, 7, 14, 2, TARP_HI);
  for (const col of [bodyPx - 17, bodyPx - 11]) block(col, 6, 1, widthPx - 12, STRAP);
  block(7, 6, 8, 8, CRATE);
  block(7, 6, 8, 1, CRATE_DARK);
  block(7, 13, 8, 1, CRATE_DARK);
  block(8, widthPx - 15, 7, 7, CRATE);
  block(8, widthPx - 15, 7, 1, CRATE_DARK);
  // the tail board's lamps and plate, the head board's amber markers
  for (const row of [2, widthPx - 4]) block(0, row, 2, 2, TAIL);
  block(0, mid - 2, 1, 5, '#e8e8e2');
  for (const row of [1, widthPx - 2]) block(bodyPx - 3, row, 1, 1, AMBER);
}
