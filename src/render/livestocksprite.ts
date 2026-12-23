// render/livestocksprite.ts - THE LIVESTOCK TRAILER, from above, in the car sprites' pixel style: a
// galvanised aluminium roof with lengthwise corrugations, a central ridge with three roof hatches
// and a row of dark ventilation slits along each eave, a darker nose cap, the rear gate's hinge
// seam and tail lamps, and a green stripe. Front = +x. The drawbar and the wheels are not here
// (render/caravansprite.ts, render/cars.ts).
import { shade } from '../render.ts';
import type { Pen } from './caravansprite.ts';

const SLIT = '#2c3037', HATCH_FRAME = '#6d737c', HATCH = '#c9ced6', TAIL = '#c8342a',
  AMBER = '#e2a02c';

/**
 * Paints the livestock trailer's body.
 * @param pen the painting helpers
 * @param bodyPx the body's length, px
 * @param widthPx the body's width, px
 * @param colours the roof's colour and the stripe's
 * @param colours.paint the roof's galvanised aluminium
 * @param colours.stripe the stripe
 */
export function paintLivestockBody(pen: Pen, bodyPx: number, widthPx: number,
  colours: { paint: string; stripe: string }): void {
  const { block, clear } = pen, mid = Math.round((widthPx - 1) / 2), { paint, stripe } = colours;
  const outline = shade(paint, 0.4), dark = shade(paint, 0.78), light = shade(paint, 1.1);
  block(0, 0, bodyPx, widthPx, outline);
  block(1, 1, bodyPx - 2, widthPx - 2, paint);
  for (let row = 0; row < 3; row++) for (const edge of [0, widthPx - 1]) {
    for (let col = 0; col <= 2 - row; col++) {
      clear(bodyPx - 1 - col, edge === 0 ? row : widthPx - 1 - row);
    }
  }
  // the corrugations run the length of the roof, a lighter band on its ridge
  for (let row = 3; row < widthPx - 3; row += 3) block(2, row, bodyPx - 14, 1, dark);
  block(2, mid - 2, bodyPx - 14, 5, light);
  // the ventilation slits along each eave, in pairs
  for (let col = 8; col < bodyPx - 18; col += 5) {
    block(col, 2, 3, 1, SLIT);
    block(col, widthPx - 3, 3, 1, SLIT);
  }
  // three roof hatches down the ridge
  for (const share of [0.22, 0.45, 0.68]) {
    const col = Math.round(bodyPx * share);
    block(col - 3, mid - 3, 7, 7, HATCH_FRAME);
    block(col - 2, mid - 2, 5, 5, HATCH);
    block(col, mid - 2, 1, 5, HATCH_FRAME);
  }
  // the rear gate: a darker panel and its hinge seam; the nose cap
  block(1, 2, 4, widthPx - 4, dark);
  block(5, 2, 1, widthPx - 4, outline);
  block(bodyPx - 11, 3, 8, widthPx - 6, shade(paint, 0.9));
  // the stripe along each eave, the tail lamps and the amber front markers
  block(8, 5, bodyPx - 28, 1, stripe);
  block(8, widthPx - 6, bodyPx - 28, 1, stripe);
  for (const row of [2, widthPx - 5]) block(0, row, 2, 3, TAIL);
  block(0, mid - 3, 1, 7, '#e8e8e2');
  for (const row of [1, widthPx - 2]) block(bodyPx - 8, row, 2, 1, AMBER);
}
