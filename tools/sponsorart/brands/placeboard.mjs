// brands/placeboard.mjs - shared parts of the boards of the places to buy a car (?buycars): the
// 18 x 10 box sticker with a few letters, and a board's title and slogan lines in the house
// style (bevelled big letters, a small slogan under). Each place's own file draws its one joke
// picture in the left or right of the board and calls these for the words.
import { FACES } from '../font.mjs';
import { rampOf, boxMask, bevelText, textMask, fillMask, newPic, plate } from '../style.mjs';

/** The size of a board. */
export const SIZE = { width: 312, height: 42 };

/**
 * A box sticker: a plate in the brand's colour with a few letters.
 * @param base the plate's colour
 * @param text up to four letters
 * @param ink the letters' colour
 * @returns the Pix (18 x 10)
 */
export function letterSticker(base, text, ink) {
  const pic = newPic(18, 10);
  plate(pic, boxMask(18, 10, 0, 0, 18, 10, 1), 0, rampOf(base));
  fillMask(pic, textMask(FACES.small, text, { width: 18, height: 10 }, 1, 3, 1), ink);
  return pic;
}

/**
 * A board's words: the name big, the slogan small under it.
 * @param pic the board's Pix
 * @param left px where both lines start
 * @param title the name (scale 2 letters, 12 px each)
 * @param titleRamp a rampOf() ramp for the name
 * @param slogan the slogan (scale 1 letters, 6 px each)
 * @param sloganInk the slogan's colour
 */
export function boardWords(pic, left, title, titleRamp, slogan, sloganInk) {
  bevelText(pic, textMask(FACES.big, title, SIZE, left, 7, 2), titleRamp, 1);
  fillMask(pic, textMask(FACES.big, slogan, SIZE, left, 27, 1), sloganInk);
}
