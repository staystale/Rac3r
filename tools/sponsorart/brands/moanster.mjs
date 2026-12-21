// brands/moanster.mjs - MOANSTER (energy drink; the Monster parody): black and neon green, claw
// slashes, and a monster that cannot be bothered: a yawn with a tongue.
import { FACES } from '../font.mjs';
import { TONES, rampOf, rimStops, ovalMask, lineMask, badgePart, boardPlate, bevelText, textMask,
  bevelFill, outline, fillMask, newPic, boxMask, plate } from '../style.mjs';

const NEON = rampOf(TONES.neon), WHITE = rampOf('#fbfcfe', 0.4), BLACK = rampOf('#1b2118');
const SIZE = { width: 312, height: 42 };

/**
 * The monster's head: a neon blob, heavy-lidded white eyes, a yawn with a red tongue.
 * @param pic the Pix
 * @param cx px
 * @param cy px
 * @param rx px
 * @param ry px
 */
function yawn(pic, cx, cy, rx, ry) {
  const head = ovalMask(pic.width, pic.height, cx, cy, rx, ry);
  plate(pic, head, 0, NEON);
  const unit = Math.max(1, Math.round(rx / 7));
  for (const side of [-1, 1]) {
    const ex = Math.round(cx + side * rx * 0.42 - unit);
    const ey = Math.round(cy - ry * 0.42);
    pic.rect(ex, ey, unit * 2, unit * 2, '#f6faee');
    pic.rect(ex + (side > 0 ? 0 : unit), ey + unit, unit, unit, '#10140c');
    pic.rect(ex - 1, ey - 1, unit * 2 + 2, Math.max(1, unit), NEON.deep);
  }
  const mouth = ovalMask(pic.width, pic.height, cx, cy + ry * 0.38, rx * 0.5, ry * 0.42);
  outline(pic, mouth, NEON.line);
  fillMask(pic, mouth, '#10140c');
  fillMask(pic, ovalMask(pic.width, pic.height, cx, cy + ry * 0.62, rx * 0.3, ry * 0.2), '#d6403a');
}

/** @returns the MOANSTER sticker (18 x 10): the yawning face alone, big */
export function sticker() {
  const pic = newPic(18, 10);
  plate(pic, boxMask(18, 10, 0, 0, 18, 10, 1), 0, BLACK);
  outline(pic, boxMask(18, 10, 1, 1, 16, 8, 0), NEON.mid);
  yawn(pic, 9, 5, 6, 4);
  return pic;
}

/** @returns the MOANSTER board (312 x 42) */
export function board() {
  const { pic } = boardPlate('#161c13', rimStops(NEON));
  const claws = lineMask(312, 42, [[22, 6, 14, 35, 6], [36, 6, 28, 35, 6], [50, 6, 42, 35, 6]]);
  badgePart(pic, claws, TONES.neon);
  bevelText(pic, textMask(FACES.big, 'MOANSTER', SIZE, 60, 7, 3), NEON, 2);
  for (const [x, depth] of [[66, 7], [102, 4], [140, 9]]) {
    const drip = boxMask(312, 42, x, 30, 3, depth, 1);
    fillMask(pic, drip, NEON.mid);
  }
  bevelText(pic, textMask(FACES.big, 'ENERGY', SIZE, 210, 6, 2), WHITE, 1);
  bevelText(pic, textMask(FACES.big, '(EVENTUALLY)', SIZE, 210, 23, 1), NEON, 1);
  yawn(pic, 293, 21, 13, 14);
  return pic;
}
