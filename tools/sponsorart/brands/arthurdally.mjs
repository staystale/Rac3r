// brands/arthurdally.mjs - ARTHUR DALLY MOTORS (local, old and respectable): racing green and
// gold, and a snail in a top hat - he dallies.
import { FACES } from '../font.mjs';
import { TONES, rampOf, rimStops, ovalMask, polyMask, boardPlate, bevelText, textMask, outline,
  fillMask, newPic, boxMask, plate, GOLD, lineMask } from '../style.mjs';

const GREEN = rampOf('#1f6a45'), GOLDR = rampOf(TONES.gold), CREAM = rampOf('#fbf3d8', 0.4);
const SIZE = { width: 312, height: 42 };

/**
 * A snail in a top hat: a spiral shell, a long soft body, two eye stalks, a black hat.
 * @param pic the Pix
 * @param left px
 * @param top px
 * @param unit px of a drawing cell (the snail is 13 cells wide, 9 tall)
 */
function hatSnail(pic, left, top, unit) {
  const w = pic.width, h = pic.height, at = (cells) => Math.round(cells * unit);
  const body = ovalMask(w, h, left + at(6.2), top + at(7.4), at(6.3), at(1.7))
    .plus(ovalMask(w, h, left + at(11.4), top + at(5.6), at(1.7), at(2.4)));
  plate(pic, body, 0, rampOf('#c8d98a'));
  const shell = ovalMask(w, h, left + at(4.2), top + at(4.6), at(3.4), at(3.4));
  plate(pic, shell, 0, rampOf('#c9822a'));
  const spiral = lineMask(w, h, [[left + at(4.2), top + at(4.6), left + at(5.2), top + at(4.6), Math.max(1, at(0.7))],
    [left + at(5.2), top + at(4.6), left + at(5.2), top + at(3.2), Math.max(1, at(0.7))],
    [left + at(5.2), top + at(3.2), left + at(3), top + at(3.2), Math.max(1, at(0.7))],
    [left + at(3), top + at(3.2), left + at(3), top + at(6), Math.max(1, at(0.7))]]);
  fillMask(pic, spiral, '#6b3a10');
  fillMask(pic, boxMask(w, h, left + at(11.6), top + at(2.6), Math.max(1, at(0.6)), at(1.6), 0), '#c8d98a');
  fillMask(pic, boxMask(w, h, left + at(12.4), top + at(2.6), Math.max(1, at(0.6)), at(1.6), 0), '#c8d98a');
  pic.set(left + at(11.8), top + at(5.4), '#16161a');
  const hat = boxMask(w, h, left + at(10.2), top + at(0.2), at(2.6), at(2.4), 0);
  plate(pic, hat, 0, rampOf('#1b1b1f'));
  fillMask(pic, boxMask(w, h, left + at(9.6), top + at(2.4), at(3.8), Math.max(1, at(0.6)), 0), '#16161a');
}

/** @returns the ARTHUR DALLY sticker (18 x 10) */
export function sticker() {
  const pic = newPic(18, 10);
  plate(pic, boxMask(18, 10, 0, 0, 18, 10, 1), 0, GREEN);
  outline(pic, boxMask(18, 10, 1, 1, 16, 8, 0), GOLDR.mid);
  hatSnail(pic, 2, 0, 1);
  return pic;
}

/** @returns the ARTHUR DALLY board (312 x 42) */
export function board() {
  const { pic } = boardPlate('#1f6a45', GOLD);
  hatSnail(pic, 10, 3, 3.5);
  bevelText(pic, textMask(FACES.big, 'ARTHUR DALLY', SIZE, 70, 8, 2), GOLDR, 1);
  bevelText(pic, textMask(FACES.big, 'MOTORS', SIZE, 70, 24, 2), CREAM, 1);
  bevelText(pic, textMask(FACES.big, 'SERVICE WITH', SIZE, 190, 22, 1), CREAM, 1);
  bevelText(pic, textMask(FACES.big, 'NO HURRY.', SIZE, 190, 30, 1), CREAM, 1);
  return pic;
}
