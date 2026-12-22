// brands/kwikfib.mjs - KWIK FIB (national, the Kwik Fit parody): blue and yellow, and a face with a
// very long nose, because a fib grows it. "Fitted in 5 minutes*".
import { FACES } from '../font.mjs';
import { TONES, rampOf, rimStops, ovalMask, polyMask, boardPlate, bevelText, textMask, outline,
  fillMask, newPic, boxMask, plate, fieldPlate, fieldRim } from '../style.mjs';

const YELLOW = rampOf(TONES.yellow), BLUE = rampOf('#1f4fb0'), RED = rampOf(TONES.red);
const NOSE = rampOf('#f08a3a'), SIZE = { width: 312, height: 42 };

/**
 * The fibber: a round yellow face, two eyes glancing sideways, a smirk, and a long orange nose.
 * @param pic the Pix
 * @param cx px
 * @param cy px
 * @param radius px
 * @param nose px of nose beyond the face
 */
function fibber(pic, cx, cy, radius, nose) {
  const w = pic.width, h = pic.height, unit = Math.max(1, Math.round(radius / 6));
  plate(pic, polyMask(w, h, [[cx + radius * 0.4, cy - radius * 0.28], [cx + radius + nose, cy + radius * 0.05],
    [cx + radius * 0.4, cy + radius * 0.3]]), 0, NOSE);
  plate(pic, ovalMask(w, h, cx, cy, radius, radius), 0, YELLOW);
  for (const side of [-1, 1]) {
    const ex = Math.round(cx + side * radius * 0.38 + radius * 0.1);
    pic.rect(ex - unit, Math.round(cy - radius * 0.42), unit * 2, unit * 2, '#fbfcfe');
    pic.rect(ex, Math.round(cy - radius * 0.42) + (unit > 1 ? 1 : 0), unit, unit, '#16161a');
  }
  pic.line(Math.round(cx - radius * 0.4), Math.round(cy + radius * 0.5), Math.round(cx + radius * 0.35),
    Math.round(cy + radius * 0.4), '#7a2a10', Math.max(1, unit - 1));
  pic.set(Math.round(cx + radius * 0.4), Math.round(cy + radius * 0.35), '#7a2a10');
}

/** @returns the KWIK FIB sticker (18 x 10) */
export const SHAPED = true;

export function sticker(pic = newPic(18, 10)) {
  fieldPlate(pic, BLUE);
  fibber(pic, 6, 5, 3.6, 7);
  return pic;
}

/** @returns the KWIK FIB board (312 x 42) */
export function board() {
  const { pic } = boardPlate('#1f4fb0', rimStops(YELLOW));
  fibber(pic, 32, 21, 14, 26);
  bevelText(pic, textMask(FACES.big, 'KWIK FIB', SIZE, 92, 6, 3), YELLOW, 2);
  const tag = boxMask(312, 42, 92, 30, 130, 8, 1);
  outline(pic, tag, '#0b0d12');
  fillMask(pic, tag, RED.mid);
  fillMask(pic, textMask(FACES.big, 'FITTED IN 5 MINUTES*', SIZE, 96, 31, 1), '#fbfcfe');
  fillMask(pic, textMask(FACES.big, '*10', SIZE, 228, 31, 1), YELLOW.hi);
  return pic;
}
