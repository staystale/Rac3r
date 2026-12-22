// brands/botch.mjs - BOTCH (the Bosch parody): a red disc, and wound round it a roll of silver
// duct tape: everything is held together with it.
import { TONES, rampOf, rimStops, ovalMask, plate, fillMask, newPic, boxMask, outline, bevelFill, polyMask, Mask, fieldPlate, fieldRim } from '../style.mjs';
import { layoutBoard, figure } from '../motifs.mjs';

const INK = '#0b0d12';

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

/** @returns the BOTCH sticker: a silver roll of duct tape on its cardboard core, a torn strip peeling off, die-cut */
export const SHAPED = true;
export const STICKER_SIZE = { width: 20, height: 14 };

export function sticker(pic = newPic(20, 14)) {
  const silver = '#c8ced8', dark = '#7a828f';
  figure(pic, 10, 7, 7, [
    { colour: silver, poly: [[9, 10.6], [19, 9.4], [18.2, 11.2], [19, 12.4], [18, 13], [9, 13]] },
    { colour: '#f2f5fa', line: [10, 11, 17.4, 10.4, 0.8] },
    { colour: silver, oval: [8, 7, 6.6, 6.2] },
    { colour: dark, oval: [8, 7, 4.2, 4] },
    { colour: '#b88c52', oval: [8, 7, 3.4, 3.2] },
    { colour: INK, oval: [8, 7, 1.9, 1.8] },
    { colour: '#f2f5fa', line: [4, 3.6, 6, 2.4, 0.9] },
  ]);
  return pic;
}

/** @returns the BOTCH board (312 x 42) */
export function board() {
  return layoutBoard({ base: TONES.red, rim: rimStops(TAPE), icon: (pic, a) =>
    tapeRoll(pic, a.left + 12, a.top + a.height / 2 - 2, 11),
  name: 'BOTCH', nameRamp: WHITE, slogan: "IT'LL DO. PROBABLY.", sloganRamp: rampOf('#ffd8d0', 0.4) });
}
