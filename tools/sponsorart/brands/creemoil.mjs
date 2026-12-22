// brands/creemoil.mjs - CREEM OIL (national, already in the game as a sky blue): cream and blue, and
// a can of oil with a soft-serve swirl on top.
import { FACES } from '../font.mjs';
import { TONES, rampOf, rimStops, ovalMask, polyMask, boardPlate, bevelText, textMask, outline, fillMask, newPic, boxMask, plate, fieldPlate, fieldRim } from '../style.mjs';

const BLUE = rampOf(TONES.sky), CREAM = rampOf('#fff1c8', 0.55), NAVY = rampOf('#1d4f8a');
const SIZE = { width: 312, height: 42 };

/**
 * An oil can with a soft-serve swirl: three cream coils and a curl on a blue can.
 * @param pic the Pix
 * @param left px
 * @param top px
 * @param width px
 * @param height px
 */
function swirlCan(pic, left, top, width, height) {
  const w = pic.width, h = pic.height, cx = left + width / 2;
  const can = boxMask(w, h, left + width * 0.1, top + height * 0.5, width * 0.8, height * 0.5, 1);
  plate(pic, can, 0, NAVY);
  fillMask(pic, boxMask(w, h, left + width * 0.18, top + height * 0.66, width * 0.64, height * 0.16, 0),
    CREAM.light);
  for (const [i, share] of [[0, 0.82], [1, 0.62], [2, 0.42]].map(([n, s]) => [n, s])) {
    const coil = ovalMask(w, h, cx, top + height * (0.4 - i * 0.14), width * (0.4 - i * 0.08),
      height * 0.1);
    outline(pic, coil, '#9a8a60');
    fillMask(pic, coil, CREAM.mid);
    fillMask(pic, coil.minus(coil.shifted(0, 1)), CREAM.hi);
    void share;
  }
  plate(pic, polyMask(w, h, [[cx - width * 0.08, top + height * 0.1], [cx + width * 0.14, top],
    [cx + width * 0.08, top + height * 0.16]]), 0, CREAM);
}

/** @returns the CREEM OIL sticker: a big cone of soft-serve, die-cut */
export const SHAPED = true;
export const STICKER_SIZE = { width: 20, height: 14 };

export function sticker(pic = newPic(20, 14)) {
  const cone = polyMask(20, 14, [[5, 8], [15, 8], [10, 14]]);
  outline(pic, cone, '#6a4a14');
  fillMask(pic, cone, '#e0a850');
  for (const [x1, y1, x2, y2] of [[7, 8, 11, 13], [10, 8, 12, 11], [13, 8, 9, 13], [10, 8, 7, 11]]) pic.line(x1, y1, x2, y2, '#a8742a', 1);
  for (const [y, half] of [[7, 5.6], [4.6, 4.4], [2.6, 3]]) {
    const coil = ovalMask(20, 14, 10, y, half, 1.9);
    outline(pic, coil, '#8a7a50');
    fillMask(pic, coil, CREAM.mid);
    fillMask(pic, coil.minus(coil.shifted(0, 1)), CREAM.hi);
  }
  fillMask(pic, polyMask(20, 14, [[9, 1], [11, 1], [10.6, -1], [10, 0]]), CREAM.mid);
  return pic;
}

/** @returns the CREEM OIL board (312 x 42) */
export function board() {
  const { pic } = boardPlate(TONES.sky, rimStops(NAVY));
  swirlCan(pic, 10, 3, 44, 36);
  bevelText(pic, textMask(FACES.big, 'CREEM OIL', SIZE, 68, 7, 3), CREAM, 2);
  bevelText(pic, textMask(FACES.big, 'SMOOTH. VERY SMOOTH.', SIZE, 68, 29, 1), NAVY, 1);
  return pic;
}
