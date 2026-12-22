// brands/goodyeah.mjs - GOOD YEAH (tyres, blue and gold): a big golden thumbs-up with a starburst
// behind it. "Good. Yeah."
import { TONES, rampOf, rimStops, ovalMask, polyMask, plate, fillMask, outline, newPic, boxMask, bevelFill, sparkle, lay, fieldPlate, fieldRim } from '../style.mjs';
import { layoutBoard } from '../motifs.mjs';

const GOLDR = rampOf('#f4c84a'), BLUE = rampOf('#2c4fa8'), WHITE = rampOf('#fbfcfe', 0.4);

/**
 * A thumbs-up fist: a cuff, a fist with four finger bumps, the thumb straight up.
 * @param pic the Pix
 * @param left px
 * @param top px
 * @param width px
 * @param height px
 */
function thumbsUp(pic, left, top, width, height) {
  const w = pic.width, h = pic.height, x = (s) => Math.round(left + width * s), y = (s) => Math.round(top + height * s);
  const fist = boxMask(w, h, x(0.25), y(0.42), Math.round(width * 0.7), Math.round(height * 0.5), 2);
  const thumb = boxMask(w, h, x(0.28), y(0.02), Math.max(2, Math.round(width * 0.22)), Math.round(height * 0.5), 1);
  const cuff = boxMask(w, h, x(0), y(0.45), Math.round(width * 0.22), Math.round(height * 0.5), 0);
  const hand = fist.plus(thumb);
  outline(pic, hand.plus(cuff), '#0b0d12');
  bevelFill(pic, hand, GOLDR);
  bevelFill(pic, cuff, rampOf('#fbfcfe'));
  for (let finger = 1; finger < 4; finger++) {
    pic.line(x(0.25 + finger * 0.175), y(0.5), x(0.25 + finger * 0.175), y(0.86), '#a07a18', 1);
  }
}

/** @returns the GOOD YEAH sticker (18 x 10): a gold thumbs-up on blue */
export const SHAPED = true;

export function sticker(pic = newPic(18, 10)) {
  fieldPlate(pic, BLUE);
  lay(pic, ['...kggk.....', '...kggkkkk..', 'kkkkggggggk.', 'kwwkggggggk.', 'kwwkgdgdgdk.', 'kwwkggggggk.',
    '.kkkkkkkkk..'], 3, 1, { k: '#0b0d12', g: '#f4c84a', d: '#a07a18', w: '#fbfcfe' });
  sparkle(pic, 15, 2, '#fbfcfe');
  return pic;
}

/** @returns the GOOD YEAH board (312 x 42) */
export function board() {
  return layoutBoard({ base: '#2c4fa8', rim: rimStops(rampOf(TONES.gold)), icon: (pic, a) => {
    thumbsUp(pic, a.left + 6, a.top, 40, a.height);
    sparkle(pic, a.left + 50, a.top + 6, '#fbfcfe');
    sparkle(pic, a.left + 2, a.top + 8, '#fbfcfe');
  }, name: 'GOOD YEAH', nameRamp: rampOf(TONES.gold), slogan: 'GOOD. YEAH.', sloganRamp: WHITE, sloganScale: 1 });
}
