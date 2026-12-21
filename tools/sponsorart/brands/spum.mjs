// brands/spum.mjs - SPUM (budget tyres and oil, already in the game as grey with a yellow accent):
// foam on top, and a tyre that is nearly round.
import { FACES } from '../font.mjs';
import { TONES, rampOf, rimStops, ovalMask, badgePart, boardPlate, bevelText, textMask, bevelFill,
  outline, fillMask, newPic, boxMask, plate, polyMask } from '../style.mjs';

const GREY = rampOf(TONES.grey), YELLOW = rampOf(TONES.yellow), INK = rampOf('#2a2f37');
const SIZE = { width: 312, height: 42 };

/**
 * A bubble of foam: a white ball with a shine and a dark outline.
 * @param pic the Pix
 * @param cx px
 * @param cy px
 * @param radius px
 */
function bubble(pic, cx, cy, radius) {
  const ball = ovalMask(pic.width, pic.height, cx, cy, radius, radius);
  outline(pic, ball, GREY.line);
  fillMask(pic, ball, '#f4f7fa');
  fillMask(pic, ovalMask(pic.width, pic.height, cx + radius * 0.3, cy + radius * 0.3, radius * 0.6,
    radius * 0.6), '#c9d2dc');
  pic.set(Math.round(cx - radius * 0.4), Math.round(cy - radius * 0.4), '#ffffff');
}

/** @returns the SPUM sticker (18 x 10) */
export function sticker() {
  const pic = newPic(18, 10);
  plate(pic, boxMask(18, 10, 0, 0, 18, 10, 1), 0, GREY);
  pic.rect(1, 1, 16, 2, YELLOW.mid);
  pic.rect(1, 1, 16, 1, YELLOW.hi);
  for (const [x, y] of [[3, 1], [8, 2], [12, 1], [15, 2]]) pic.set(x, y, '#ffffff');
  fillMask(pic, textMask(FACES.small, 'SPUM', { width: 18, height: 10 }, 1, 3, 1), INK.mid);
  pic.rect(1, 8, 16, 1, YELLOW.mid);
  return pic;
}

/**
 * The nearly round tyre: a lumpy ring wider than it is tall, a chrome hub.
 * @param pic the Pix
 * @param cx px
 * @param cy px
 */
function lumpyTyre(pic, cx, cy) {
  const tyre = ovalMask(pic.width, pic.height, cx, cy, 18, 16)
    .plus(ovalMask(pic.width, pic.height, cx - 14, cy + 2, 6, 5));
  badgePart(pic, tyre, '#2a2d34');
  for (let step = 0; step < 6; step++) pic.rect(cx - 14 + step * 6, cy - 16, 2, 2, '#4a4e58');
  const hub = ovalMask(pic.width, pic.height, cx + 1, cy, 9, 8);
  badgePart(pic, hub, TONES.steel, 2);
  fillMask(pic, ovalMask(pic.width, pic.height, cx + 1, cy, 3, 3), '#2c3442');
}

/** @returns the SPUM board (312 x 42) */
export function board() {
  const { pic } = boardPlate(TONES.grey, rimStops(YELLOW));
  for (const [x, y, r] of [[70, 6, 3], [86, 5, 4], [104, 6, 3], [120, 5, 3], [140, 6, 4],
    [158, 5, 3], [180, 6, 3], [204, 5, 4], [226, 6, 3], [250, 5, 3], [274, 6, 4], [296, 6, 3]]) {
    bubble(pic, x, y, r);
  }
  lumpyTyre(pic, 29, 22);
  bevelText(pic, textMask(FACES.big, 'SPUM', SIZE, 52, 9, 4), YELLOW, 2);
  fillMask(pic, boxMask(312, 42, 150, 10, 3, 24, 0), INK.mid);
  bevelText(pic, textMask(FACES.big, 'NEARLY ROUND', SIZE, 158, 11, 2), INK, 1);
  fillMask(pic, textMask(FACES.big, 'TYRES AND OIL. PROBABLY.', SIZE, 158, 29, 1), INK.deep);
  return pic;
}
