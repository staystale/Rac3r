// brands/essno.mjs - ESSNO (the Esso parody): a blue oval with a white rim and red letters - and
// the answer is NO.
import { FACES } from '../font.mjs';
import { TONES, rampOf, rimStops, ovalMask, plate, fillMask, newPic, boxMask, chromeRim, outline, bevelFill, bevelText, textMask, fieldPlate, fieldRim } from '../style.mjs';
import { layoutBoard } from '../motifs.mjs';

const BLUE = rampOf('#1d3f9a'), RED = rampOf(TONES.red), WHITE = rampOf('#fbfcfe', 0.4);

/**
 * The blue oval with a white rim.
 * @param pic the Pix
 * @param cx px
 * @param cy px
 * @param rx px
 * @param ry px
 * @param rim px of white rim
 * @returns the oval's Mask
 */
function blueOval(pic, cx, cy, rx, ry, rim) {
  const whole = ovalMask(pic.width, pic.height, cx, cy, rx, ry);
  outline(pic, whole, '#0b0d12');
  fillMask(pic, whole, '#f4f6fa');
  bevelFill(pic, whole.eroded(rim), BLUE);
  return whole.eroded(rim);
}

/** @returns the ESSNO sticker: a bigger blue oval with a big white NO, die-cut */
export const SHAPED = true;
export const STICKER_SIZE = { width: 20, height: 14 };

export function sticker(pic = newPic(20, 14)) {
  blueOval(pic, 9.5, 6.5, 9.6, 6.6, 1);
  const size = { width: 20, height: 14 };
  fillMask(pic, textMask(FACES.big, 'NO', size, 4, 3, 1).shifted(1, 1), '#0b1d5a');
  fillMask(pic, textMask(FACES.big, 'NO', size, 4, 3, 1), '#ffffff');
  return pic;
}

/** @returns the ESSNO board (312 x 42) */
export function board() {
  return layoutBoard({ base: '#f4f6fa', rim: rimStops(BLUE), icon: (pic, a) => {
    const inner = blueOval(pic, a.left + a.width / 2, a.top + a.height / 2, 28, 16, 2);
    void inner;
    bevelText(pic, textMask(FACES.big, 'NO', { width: 312, height: 42 }, a.left + 15, a.top + 10, 2), RED, 1);
  }, name: 'ESSNO', nameRamp: RED, slogan: 'THE ANSWER IS NO.', sloganRamp: BLUE });
}
