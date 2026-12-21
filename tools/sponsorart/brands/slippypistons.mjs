// brands/slippypistons.mjs - SLIPPY PISTONS (local): a black garage sign with an oily rainbow
// sheen, and a piston that has just stepped on a banana skin.
import { FACES } from '../font.mjs';
import { TONES, rampOf, rimStops, polyMask, ovalMask, boardPlate, bevelText, textMask, outline,
  fillMask, newPic, boxMask, plate, lay } from '../style.mjs';

const YELLOW = rampOf(TONES.yellow), STEEL = rampOf(TONES.steel), WHITE = rampOf('#fbfcfe', 0.4);
const SLICK = ['#8a3fd0', '#2fb6d8', '#4ed07a', '#f0d030', '#e8603a'];
const SIZE = { width: 312, height: 42 };

/**
 * A piston tipping over: a steel head with rings, a rod, leaning off a banana skin.
 * @param pic the Pix
 * @param left px
 * @param top px
 * @param unit px of a drawing cell (about 12 cells wide, 10 tall)
 */
function slippingPiston(pic, left, top, unit) {
  const w = pic.width, h = pic.height, at = (cells) => Math.round(cells * unit);
  const peel = polyMask(w, h, [[left + at(1), top + at(9)], [left + at(3), top + at(7.6)],
    [left + at(8), top + at(7.8)], [left + at(11.4), top + at(9)], [left + at(9), top + at(10)],
    [left + at(4), top + at(10)]]);
  plate(pic, peel, 0, YELLOW);
  const head = polyMask(w, h, [[left + at(2), top + at(1.4)], [left + at(7), top + at(0)],
    [left + at(8.4), top + at(4)], [left + at(3.4), top + at(5.4)]]);
  plate(pic, head, 0, STEEL);
  for (const share of [0.3, 0.55, 0.8]) {
    const a = [left + at(2 + 1.4 * share), top + at(1.4 + 4 * share)];
    const b = [left + at(7 + 1.4 * share), top + at(0 + 4 * share)];
    pic.line(a[0], a[1], b[0], b[1], STEEL.line, 1);
  }
  pic.line(left + at(3.2), top + at(5), left + at(1.2), top + at(7.4), STEEL.dark, Math.max(1, at(0.9)));
}

/** @returns the SLIPPY PISTONS sticker (18 x 10): a steel piston above a banana skin */
export function sticker() {
  const pic = newPic(18, 10);
  plate(pic, boxMask(18, 10, 0, 0, 18, 10, 1), 0, rampOf('#1b1d24'));
  lay(pic, ['....hhhhhh....', '...hSSSSSSd...', '...hSddSSSd...', '...hSSSSSSd...',
    '....dddddd....', '.....bb.......'], 2, 1, { h: STEEL.hi, S: STEEL.mid, d: STEEL.deep, b: STEEL.dark });
  lay(pic, ['yyyyyyyyyyyyyy', '.yyyyyyyyyyyy.'], 2, 7, { y: YELLOW.mid });
  for (let i = 0; i < 14; i++) pic.set(2 + i, 9, SLICK[Math.floor(i / 14 * SLICK.length)]);
  return pic;
}

/** @returns the SLIPPY PISTONS board (312 x 42) */
export function board() {
  const { pic } = boardPlate('#1b1d24', rimStops(YELLOW));
  slippingPiston(pic, 12, 6, 2.6);
  for (let x = 6; x < 306; x++) {
    pic.rect(x, 34, 1, 2, SLICK[Math.floor((x * 5 / 300 + Math.sin(x / 9)) % SLICK.length + SLICK.length) % SLICK.length]);
  }
  bevelText(pic, textMask(FACES.big, 'SLIPPY PISTONS', SIZE, 58, 8, 2), YELLOW, 1);
  bevelText(pic, textMask(FACES.big, 'OIL CHANGES. MOSTLY ON THE FLOOR.', SIZE, 58, 25, 1), WHITE, 1);
  return pic;
}
