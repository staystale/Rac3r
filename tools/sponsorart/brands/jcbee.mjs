// brands/jcbee.mjs - JCBEE (the JCB parody): the black and yellow banner, with a bee in a hard hat
// for the joke. JC in yellow, BEE in white.
import { FACES } from '../font.mjs';
import { TONES, rampOf, rimStops, ovalMask, polyMask, boardPlate, bevelText, textMask, outline,
  fillMask, newPic, plate, bevelFill, boxMask, Mask } from '../style.mjs';

const YELLOW = rampOf(TONES.yellow), BLACK = rampOf('#1b1b1f'), WHITE = rampOf('#fbfcfe', 0.4);
const SIZE = { width: 312, height: 42 };

/**
 * A bee in a hard hat, side on, flying left to right: striped body, two wings, a round face with an
 * eye, a yellow hat with a brim, a stinger.
 * @param pic the Pix
 * @param left px
 * @param top px
 * @param unit px of one drawing cell (the bee is about 14 cells wide)
 */
function hardHatBee(pic, left, top, unit) {
  const w = pic.width, h = pic.height, at = (cells) => Math.round(cells * unit);
  for (const [dx, dy, rx, ry] of [[2.2, 0.2, 2.6, 1.6], [4.6, -0.3, 2.2, 1.4]]) {
    const wing = ovalMask(w, h, left + at(dx + 2), top + at(dy + 2.4), at(rx), at(ry));
    outline(pic, wing, '#5b6a78');
    fillMask(pic, wing, '#d9eef2');
  }
  const body = ovalMask(w, h, left + at(5), top + at(7.2), at(4.4), at(2.8));
  outline(pic, body, '#0b0d12');
  bevelFill(pic, body, YELLOW);
  const stripes = new Mask(w, h, (x, y) => body.has(x, y)
    && [[3.6, 4.9], [6.1, 7.4]].some(([from, to]) => x >= left + at(from) && x < left + at(to)));
  fillMask(pic, stripes, '#16161a');
  const head = ovalMask(w, h, left + at(10.2), top + at(6.4), at(2.4), at(2.3));
  outline(pic, head, '#0b0d12');
  bevelFill(pic, head, YELLOW);
  pic.rect(left + at(11), top + at(5.6), Math.max(1, at(0.8)), Math.max(1, at(1)), '#16161a');
  const hat = polyMask(w, h, [[left + at(7.6), top + at(5)], [left + at(8.4), top + at(3.2)],
    [left + at(10.2), top + at(2.6)], [left + at(12), top + at(3.4)], [left + at(12.6), top + at(5)]]);
  outline(pic, hat, '#0b0d12');
  bevelFill(pic, hat, rampOf('#f08a10'));
  fillMask(pic, boxMask(w, h, left + at(7.2), top + at(4.8), at(6), Math.max(1, at(0.7)), 0), '#c25f08');
  pic.rect(left + at(4), top + at(10.1), Math.max(1, at(0.8)), Math.max(1, at(1.3)), '#16161a');
}

/** @returns the JCBEE sticker (18 x 10) */
export function sticker() {
  const pic = newPic(18, 10);
  const banner = boxMask(18, 10, 0, 0, 18, 10, 1);
  plate(pic, banner, 0, BLACK);
  outline(pic, boxMask(18, 10, 1, 1, 16, 8, 0), YELLOW.mid);
  hardHatBee(pic, 1, 0, 0.62);
  fillMask(pic, textMask(FACES.small, 'BEE', SIZE, 6, 3, 1), WHITE.mid);
  return pic;
}

/** @returns the JCBEE board (312 x 42) */
export function board() {
  const { pic } = boardPlate('#1b1b1f', rimStops(YELLOW));
  hardHatBee(pic, 10, 3, 2.7);
  bevelText(pic, textMask(FACES.big, 'JC', SIZE, 66, 8, 3), YELLOW, 2);
  bevelText(pic, textMask(FACES.big, 'BEE', SIZE, 108, 8, 3), WHITE, 2);
  bevelText(pic, textMask(FACES.big, 'BUZZ OFF.', SIZE, 188, 6, 2), YELLOW, 1);
  bevelText(pic, textMask(FACES.big, "WE'RE DIGGING.", SIZE, 188, 22, 1), WHITE, 1);
  return pic;
}
