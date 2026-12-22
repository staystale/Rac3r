// brands/kum.mjs - KUM (tyres, orange): a big winking smiley beckoning with one finger. "Kum rain
// or shine."
import { TONES, rampOf, rimStops, ovalMask, lineMask, plate, fillMask, outline, newPic, boxMask, bevelFill, fieldPlate, fieldRim } from '../style.mjs';
import { layoutBoard } from '../motifs.mjs';

const YELLOW = rampOf(TONES.yellow), SKIN = rampOf(TONES.skin), INK = '#1a1008';

/**
 * The smiley: a yellow disc, one open eye, one wink, a wide grin.
 * @param pic the Pix
 * @param cx px
 * @param cy px
 * @param radius px
 */
function smiley(pic, cx, cy, radius) {
  plate(pic, ovalMask(pic.width, pic.height, cx, cy, radius, radius), 0, YELLOW);
  const unit = Math.max(1, Math.round(radius / 6));
  pic.rect(Math.round(cx - radius * 0.42), Math.round(cy - radius * 0.3), unit, unit * 2, INK);
  pic.line(Math.round(cx + radius * 0.22), Math.round(cy - radius * 0.2), Math.round(cx + radius * 0.5), Math.round(cy - radius * 0.2), INK, unit);
  pic.path([[cx - radius * 0.5, cy + radius * 0.15], [cx - radius * 0.3, cy + radius * 0.5], [cx + radius * 0.3, cy + radius * 0.5],
    [cx + radius * 0.5, cy + radius * 0.15]], INK, Math.max(1, unit));
}

/**
 * A hand with one finger crooked, beckoning.
 * @param pic the Pix
 * @param x px (the wrist)
 * @param y px
 * @param unit px of one drawing cell
 */
function beckon(pic, x, y, unit) {
  const w = pic.width, h = pic.height;
  const hand = ovalMask(w, h, x, y, unit * 2.2, unit * 1.8);
  const finger = lineMask(w, h, [[x + unit, y - unit, x + unit * 3.4, y - unit * 3.4, Math.max(2, unit * 1.2)],
    [x + unit * 3.4, y - unit * 3.4, x + unit * 2, y - unit * 5.2, Math.max(2, unit * 1.2)]]);
  const all = hand.plus(finger);
  outline(pic, all, INK);
  bevelFill(pic, all, SKIN);
}

/** @returns the KUM sticker (18 x 10) */
export const SHAPED = true;

export function sticker(pic = newPic(18, 10)) {
  fieldPlate(pic, rampOf('#e0603a'));
  smiley(pic, 9, 5, 4.2);
  return pic;
}

/** @returns the KUM board (312 x 42) */
export function board() {
  return layoutBoard({ base: '#e0603a', rim: rimStops(YELLOW), icon: (pic, a) => {
    smiley(pic, a.left + 19, a.top + a.height / 2, 16);
    beckon(pic, a.left + 46, a.top + a.height - 8, 3.2);
  }, name: 'KUM', nameRamp: rampOf('#fbfcfe', 0.4), slogan: 'KUM RAIN OR SHINE.',
  sloganRamp: rampOf('#fff0c0', 0.4) });
}
