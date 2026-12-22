// brands/cash4clunkers.mjs - CASH 4 CLUNKERS (local): green money and gold, and a car flattened
// under a big press plate with a banknote sticking out of it.
import { FACES } from '../font.mjs';
import { TONES, rampOf, rimStops, boardPlate, bevelText, textMask, outline, fillMask, newPic, boxMask, plate, GOLD, fieldPlate, fieldRim, ovalMask, bevelFill } from '../style.mjs';
import { carSide } from '../motifs.mjs';

const GREEN = rampOf(TONES.green), GOLDR = rampOf(TONES.gold), WHITE = rampOf('#fbfcfe', 0.4);
const SIZE = { width: 312, height: 42 };

/**
 * A squashed car: a flat slab of a car with its wheels splayed, under a steel press plate.
 * @param pic the Pix
 * @param left px
 * @param top px (the plate)
 * @param width px
 */
function pressedCar(pic, left, top, width) {
  const plateMask = boxMask(pic.width, pic.height, left, top, width, Math.max(2, Math.round(width * 0.12)), 0);
  plate(pic, plateMask, 0, rampOf(TONES.steel));
  const slab = boxMask(pic.width, pic.height, left + 1, top + Math.round(width * 0.14), width - 2,
    Math.max(2, Math.round(width * 0.16)), 1);
  plate(pic, slab, 0, rampOf(TONES.red));
  const wheel = Math.max(2, Math.round(width * 0.14));
  for (const share of [0.04, 0.72]) {
    fillMask(pic, boxMask(pic.width, pic.height, left + Math.round(width * share),
      top + Math.round(width * 0.3), wheel, Math.max(1, Math.round(wheel / 2)), 0), '#2a2d34');
  }
}

/** @returns the CASH 4 CLUNKERS sticker: a big gold pound coin with a flattened car in front, die-cut */
export const SHAPED = true;
export const STICKER_SIZE = { width: 20, height: 14 };

export function sticker(pic = newPic(20, 14)) {
  const coin = ovalMask(20, 14, 11, 6, 6, 6);
  outline(pic, coin, '#5a3a08');
  bevelFill(pic, coin, rampOf('#f2c030'));
  outline(pic, ovalMask(20, 14, 11, 6, 4.4, 4.4), '#b8861a');
  fillMask(pic, textMask(FACES.big, '£', { width: 20, height: 14 }, 8, 2, 1), '#8a5a08');
  const slab = boxMask(20, 14, 1, 9, 14, 4, 1);
  outline(pic, slab, '#0b0d12');
  bevelFill(pic, slab, rampOf('#d8262d'));
  fillMask(pic, boxMask(20, 14, 3, 9, 8, 1, 0), '#b9dcf2');
  for (const x of [1, 12]) fillMask(pic, boxMask(20, 14, x, 12, 3, 2, 0), '#2a2d34');
  return pic;
}

/** @returns the CASH 4 CLUNKERS board (312 x 42) */
export function board() {
  const { pic } = boardPlate(TONES.green, GOLD);
  pressedCar(pic, 10, 7, 60);
  bevelText(pic, textMask(FACES.big, 'CASH 4 CLUNKERS', SIZE, 82, 7, 2), GOLDR, 1);
  bevelText(pic, textMask(FACES.big, 'ANY CAR. ANY STATE. PAID IN COINS.', SIZE, 82, 26, 1), WHITE, 1);
  const note = boxMask(312, 42, 270, 8, 32, 22, 1);
  plate(pic, note, 0, rampOf('#e9d78a'));
  fillMask(pic, textMask(FACES.big, '£5', SIZE, 275, 14, 2), GREEN.deep);
  return pic;
}
