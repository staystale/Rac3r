// brands/botch.mjs - BOTCH (the Bosch parody): a red disc, and wound round it a roll of silver
// duct tape: everything is held together with it.
import { TONES, rampOf, rimStops, ovalMask, plate, fillMask, newPic, boxMask, outline, bevelFill, polyMask, Mask, fieldPlate, fieldRim } from '../style.mjs';
import { layoutBoard } from '../motifs.mjs';

const RED = rampOf(TONES.red), TAPE = rampOf('#aeb4bd'), WHITE = rampOf('#fbfcfe', 0.4);

/**
 * A roll of duct tape: a silver ring with a dark hole, and a strip unrolling to the right with a
 * torn, jagged end.
 * @param pic the Pix
 * @param cx px (the ring)
 * @param cy px
 * @param radius px
 */
function tapeRoll(pic, cx, cy, radius) {
  const w = pic.width, h = pic.height;
  const ring = ovalMask(w, h, cx, cy, radius, radius);
  const hole = ovalMask(w, h, cx, cy, radius * 0.45, radius * 0.45);
  const top = Math.round(cy + radius * 0.2), thick = Math.max(2, Math.round(radius * 0.7));
  const reach = Math.round(radius * 3.4), tooth = Math.max(1, Math.round(radius * 0.35));
  const strip = new Mask(w, h, (x, y) => x >= cx && x <= cx + reach - (y % (tooth * 2) < tooth ? 0 : tooth) && y >= top && y < top + thick);
  outline(pic, ring.plus(strip), '#0b0d12');
  fillMask(pic, strip, TAPE.light);
  fillMask(pic, boxMask(w, h, Math.round(cx), top, reach, 1, 0).minus(new Mask(w, h, (x) => x > cx + reach - tooth)), TAPE.hi);
  bevelFill(pic, ring.minus(hole), TAPE);
  fillMask(pic, hole, '#0b0d12');
}

/** @returns the BOTCH sticker: a fat silver roll of tape with a torn tab, die-cut */
export const SHAPED = true;
export const STICKER_SIZE = { width: 20, height: 14 };

export function sticker(pic = newPic(20, 14)) {
  const ring = ovalMask(20, 14, 9.5, 6.8, 6.6, 6.2);
  const hole = ovalMask(20, 14, 9.5, 6.8, 2.7, 2.5);
  const tab = polyMask(20, 14, [[12, 11], [18, 9], [19, 13], [14, 13]]);
  outline(pic, ring.plus(tab), '#0b0d12');
  fillMask(pic, tab, TAPE.light);
  bevelFill(pic, ring.minus(hole), TAPE);
  outline(pic, ovalMask(20, 14, 9.5, 6.8, 4.6, 4.2), TAPE.dark);
  fillMask(pic, hole, '#0b0d12');
  return pic;
}

/** @returns the BOTCH board (312 x 42) */
export function board() {
  return layoutBoard({ base: TONES.red, rim: rimStops(TAPE), icon: (pic, a) =>
    tapeRoll(pic, a.left + 12, a.top + a.height / 2 - 2, 11),
  name: 'BOTCH', nameRamp: WHITE, slogan: "IT'LL DO. PROBABLY.", sloganRamp: rampOf('#ffd8d0', 0.4) });
}
