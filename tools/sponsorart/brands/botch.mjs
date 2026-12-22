// brands/botch.mjs - BOTCH (the Bosch parody): a red disc, and wound round it a roll of silver
// duct tape: everything is held together with it.
import { TONES, rampOf, rimStops, ovalMask, plate, fillMask, newPic, boxMask, outline, bevelFill, polyMask, Mask, fieldPlate, fieldRim } from '../style.mjs';
import { layoutBoard } from '../motifs.mjs';

const RED = rampOf(TONES.red), TAPE = rampOf('#aeb4bd'), WHITE = rampOf('#fbfcfe', 0.4);

/**
 * A roll of duct tape: a thick silver ring, a dark hole, a strip hanging off it.
 * @param pic the Pix
 * @param cx px
 * @param cy px
 * @param radius px
 */
function tapeRoll(pic, cx, cy, radius) {
  const w = pic.width, h = pic.height;
  const ring = ovalMask(w, h, cx, cy, radius, radius);
  const hole = ovalMask(w, h, cx, cy, radius * 0.45, radius * 0.45);
  const strip = polyMask(w, h, [[cx + radius * 0.1, cy + radius * 0.85], [cx + radius * 0.95, cy + radius * 0.6], [cx + radius * 1.05, cy + radius * 1.25], [cx + radius * 0.2, cy + radius * 1.3]]);
  outline(pic, ring.plus(strip), '#0b0d12');
  bevelFill(pic, ring.minus(hole), TAPE);
  fillMask(pic, strip, TAPE.light);
  outline(pic, ovalMask(w, h, cx, cy, radius * 0.72, radius * 0.72), TAPE.dark);
  fillMask(pic, hole, '#0b0d12');
}

/** @returns the BOTCH sticker (18 x 10) */
export const SHAPED = true;

export function sticker(pic = newPic(18, 10)) {
  fieldPlate(pic, RED);
  tapeRoll(pic, 8, 4.8, 3.8);
  return pic;
}

/** @returns the BOTCH board (312 x 42) */
export function board() {
  return layoutBoard({ base: TONES.red, rim: rimStops(TAPE), icon: (pic, a) =>
    tapeRoll(pic, a.left + a.width / 2 - 4, a.top + a.height / 2, 15),
  name: 'BOTCH', nameRamp: WHITE, slogan: "IT'LL DO. PROBABLY.", sloganRamp: rampOf('#ffd8d0', 0.4) });
}
