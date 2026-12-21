// brands/cash4clunkers.mjs - CASH 4 CLUNKERS (local): green money and gold, and a car flattened
// under a big press plate with a banknote sticking out of it.
import { FACES } from '../font.mjs';
import { TONES, rampOf, rimStops, boardPlate, bevelText, textMask, outline, fillMask, newPic,
  boxMask, plate, GOLD } from '../style.mjs';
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

/** @returns the CASH 4 CLUNKERS sticker (18 x 10) */
export function sticker() {
  const pic = newPic(18, 10);
  plate(pic, boxMask(18, 10, 0, 0, 18, 10, 1), 0, GREEN);
  pressedCar(pic, 2, 2, 14);
  fillMask(pic, textMask(FACES.small, '4', { width: 18, height: 10 }, 7, 5, 1), GOLDR.hi);
  fillMask(pic, boxMask(18, 10, 2, 8, 14, 1, 0), GOLDR.mid);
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
