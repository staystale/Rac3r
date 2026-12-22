// brands/mishlin.mjs - MISHLIN (tyres, blue and yellow): a wobbly stack of three white tyres
// that has grown googly eyes and stick arms. "Stacks of grip."
import { TONES, rampOf, rimStops, ovalMask, plate, fillMask, outline, newPic, boxMask, bevelFill, lay, fieldPlate, fieldRim } from '../style.mjs';
import { layoutBoard } from '../motifs.mjs';

const WHITE = rampOf('#f4f6fa', 0.5), YELLOW = rampOf(TONES.yellow), BLUE = rampOf('#2a56c8');

/**
 * Three fat tyres stacked and leaning, the top one with eyes, two stick arms.
 * @param pic the Pix
 * @param cx px
 * @param bottom px
 * @param width px of the widest tyre
 */
function tyreStack(pic, cx, bottom, width) {
  const w = pic.width, h = pic.height, tall = width * 0.36;
  const shifts = [0, 0.12, -0.1];
  shifts.forEach((shift, level) => {
    const y = bottom - tall * 0.5 - level * tall * 0.78, x = cx + shift * width;
    const ring = ovalMask(w, h, x, y, width * 0.5 - level * width * 0.04, tall * 0.5);
    outline(pic, ring, '#0b0d12');
    bevelFill(pic, ring, WHITE);
    fillMask(pic, ovalMask(w, h, x, y, width * 0.2, tall * 0.2), '#2c3442');
    if (width > 20) for (let groove = -2; groove <= 2; groove += 1) pic.set(Math.round(x + groove * width * 0.17), Math.round(y - tall * 0.38), '#9aa1ad');
  });
  const x = cx + shifts[2] * width, y = bottom - tall * 0.5 - 2 * tall * 0.78;
  const eye = Math.max(1, Math.round(width * 0.07));
  for (const side of [-1, 1]) {
    const ball = ovalMask(w, h, x + side * width * 0.16, y - tall * 0.1, eye + 0.3, eye + 0.3);
    outline(pic, ball, '#0b0d12');
    fillMask(pic, ball, '#ffffff');
    pic.set(Math.round(x + side * width * 0.16 + side * 0.4), Math.round(y - tall * 0.1), '#0b0d12');
  }
  for (const side of [-1, 1]) pic.path([[cx + side * width * 0.45, bottom - tall * 1.2], [cx + side * width * 0.7, bottom - tall * 1.8]], '#0b0d12', 1);
}

/** @returns the MISHLIN sticker: three white tyres stacked side-on, the top with googly eyes, die-cut */
export const SHAPED = true;
export const STICKER_SIZE = { width: 20, height: 14 };

export function sticker(pic = newPic(20, 14)) {
  [[2, 9, 16], [3.5, 5, 15], [1.5, 1, 15]].forEach(([left, top, width], level) => {
    const tyre = boxMask(20, 14, left, top, width, 5, 2);
    outline(pic, tyre, '#0b0d12');
    bevelFill(pic, tyre, rampOf('#f4f6fa', 0.5));
    for (let x = Math.ceil(left) + 2; x < left + width - 2; x += 3) pic.set(x, top + 3, '#9aa1ad');
    if (level === 2) {
      for (const dx of [4, 9]) {
        fillMask(pic, boxMask(20, 14, left + dx, top + 1, 3, 3, 1), '#ffffff');
        pic.set(left + dx + 1, top + 2, '#0b0d12');
      }
    }
  });
  return pic;
}

/** @returns the MISHLIN board (312 x 42) */
export function board() {
  return layoutBoard({ base: '#2a56c8', rim: rimStops(YELLOW), icon: (pic, a) =>
    tyreStack(pic, a.left + a.width / 2, a.top + a.height + 1, 40),
  name: 'MISHLIN', nameRamp: YELLOW, slogan: 'STACKS OF GRIP.', sloganRamp: rampOf('#fbfcfe', 0.4) });
}
