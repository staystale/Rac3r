// brands/halfwords.mjs - HALFWORDS (national, the Halfords parody): orange and black, and the joke
// is in the name: HALF is whole, WORDS has only its top half.
import { FACES } from '../font.mjs';
import { TONES, rampOf, rimStops, boardPlate, bevelText, textMask, newPic, boxMask, plate, Mask,
  fillMask } from '../style.mjs';

const ORANGE = rampOf('#f47b20'), BLACK = rampOf('#1a1a1e'), WHITE = rampOf('#fbfcfe', 0.4);
const SIZE = { width: 312, height: 42 };

/** @returns the HALFWORDS sticker (18 x 10): HALF whole, then a half-height row */
export function sticker() {
  const pic = newPic(18, 10);
  plate(pic, boxMask(18, 10, 0, 0, 18, 10, 1), 0, ORANGE);
  fillMask(pic, textMask(FACES.small, 'HALF', { width: 18, height: 10 }, 1, 1, 1), BLACK.mid);
  const words = textMask(FACES.small, 'WORDS', { width: 18, height: 10 }, 1, 6, 1);
  fillMask(pic, words.minus(new Mask(18, 10, (x, y) => y > 7)), BLACK.light);
  return pic;
}

/** @returns the HALFWORDS board (312 x 42) */
export function board() {
  const { pic } = boardPlate('#f47b20', rimStops(BLACK));
  bevelText(pic, textMask(FACES.big, 'HALF', SIZE, 12, 6, 3), BLACK, 2);
  const words = textMask(FACES.big, 'WORDS', SIZE, 94, 6, 3);
  const box = words.box(), cut = box.top + Math.round((box.bottom - box.top) * 0.68);
  bevelText(pic, words.minus(new Mask(312, 42, (x, y) => y > cut)), WHITE, 1);
  bevelText(pic, textMask(FACES.big, 'WE HAVE HALF OF WHAT YOU NEED.', SIZE, 12, 29, 1), BLACK, 1);
  return pic;
}
