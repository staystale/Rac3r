// render/horseboxsprite.ts - THE HORSE BOX, from above, in the car sprites' pixel style: a white
// glass-fibre roof (a lighter ridge, ribs, two louvred roof vents), the tack room's darker nose cap
// with its front window, the rear ramp's hinge seam and tail lamps, a stripe along each eave. Front
// = +x. The drawbar and the wheels are not here (render/caravansprite.ts, render/cars.ts).
import { shade } from '../render.ts';
import type { Pen } from './caravansprite.ts';

const GLASS = '#1d2733', GLASS_HI = '#5b7391', VENT = '#8a9099', VENT_SLIT = '#3d424b',
  TAIL = '#c8342a', AMBER = '#e2a02c';

/**
 * Paints the horse box's body.
 * @param pen the painting helpers
 * @param bodyPx the body's length, px
 * @param widthPx the body's width, px
 * @param colours the roof colour and the stripe's
 * @param colours.paint the roof colour
 * @param colours.stripe the stripe colour
 */
export function paintHorseBody(pen: Pen, bodyPx: number, widthPx: number,
  colours: { paint: string; stripe: string }): void {
  const { block, clear } = pen, mid = Math.round((widthPx - 1) / 2), { paint } = colours;
  const outline = shade(paint, 0.40), dark = shade(paint, 0.72), light = shade(paint, 1.06),
    ridge = shade(paint, 1.12), rib = shade(paint, 0.88);
  block(0, 0, bodyPx, widthPx, outline);
  block(1, 1, bodyPx - 2, widthPx - 2, paint);
  // the nose is cut at the corners, the tail square
  for (let row = 0; row < 4; row++) for (const edge of [0, widthPx - 1]) {
    for (let col = 0; col <= 3 - row; col++) {
      clear(bodyPx - 1 - col, edge === 0 ? row : widthPx - 1 - row);
    }
  }
  // the roof: darker eaves, a lighter ridge down the middle, a rib every 7 px
  block(2, 1, bodyPx - 8, 2, dark);
  block(2, widthPx - 3, bodyPx - 8, 2, dark);
  block(3, mid - 3, bodyPx - 14, 7, light);
  block(3, mid - 1, bodyPx - 14, 3, ridge);
  for (let col = 9; col < bodyPx - 12; col += 7) block(col, 3, 1, widthPx - 6, rib);
  // the rear ramp: a darker panel with its hinge seam, the tail lamps and the plate
  block(1, 2, 4, widthPx - 4, dark);
  block(5, 2, 1, widthPx - 4, outline);
  for (const row of [2, widthPx - 5]) block(0, row, 2, 3, TAIL);
  block(0, mid - 3, 1, 7, '#e8e8e2');
  // the tack room at the nose: a darker cap and a big front window with its glint
  block(bodyPx - 11, 3, 8, widthPx - 6, shade(paint, 0.93));
  block(bodyPx - 7, 6, 5, widthPx - 12, GLASS);
  block(bodyPx - 7, 6, 5, 1, GLASS_HI);
  block(bodyPx - 5, 7, 1, widthPx - 14, GLASS_HI);
  // two roof vents: a grey frame with dark louvre slits, nothing like a window
  for (const col of [Math.round(bodyPx * 0.3), Math.round(bodyPx * 0.58)]) {
    block(col - 3, mid - 3, 7, 7, VENT);
    for (const row of [mid - 2, mid, mid + 2]) block(col - 2, row, 5, 1, VENT_SLIT);
  }
  // the stripe along each eave and the amber markers at the front corners
  block(8, 4, bodyPx - 28, 1, colours.stripe);
  block(8, widthPx - 5, bodyPx - 28, 1, colours.stripe);
  for (const row of [1, widthPx - 2]) block(bodyPx - 8, row, 2, 1, AMBER);
}
