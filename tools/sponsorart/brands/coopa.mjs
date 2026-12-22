// brands/coopa.mjs - COOPA (tyres, maroon and cream): a plump white hen. "No fowl play."
import { TONES, rampOf, rimStops, ovalMask, polyMask, plate, fillMask, outline, newPic, boxMask, bevelFill, fieldPlate, fieldRim } from '../style.mjs';
import { layoutBoard } from '../motifs.mjs';

const HEN = rampOf('#f6f1e2', 0.5), CREAM = rampOf('#f4ecd0', 0.4), MAROON = rampOf('#7a2a1a');

/**
 * A hen side on, facing right: a round body with a tail, a head with a red comb, wattle, a beak.
 * @param pic the Pix
 * @param cx px (the body)
 * @param cy px
 * @param size px (the body's length)
 */
function hen(pic, cx, cy, size) {
  const w = pic.width, h = pic.height, s = size, x = (d) => cx + s * d, y = (d) => cy + s * d;
  const tail = polyMask(w, h, [[x(-0.35), y(0)], [x(-0.62), y(-0.3)], [x(-0.52), y(-0.02)], [x(-0.66), y(0.06)], [x(-0.36), y(0.22)]]);
  const body = ovalMask(w, h, x(0), y(0.05), s * 0.42, s * 0.32).plus(ovalMask(w, h, x(0.3), y(-0.28), s * 0.17, s * 0.17)).plus(tail);
  outline(pic, body, '#14161a');
  bevelFill(pic, body, HEN);
  const comb = Math.max(1, Math.round(s * 0.08));
  for (const dx of [0.24, 0.3, 0.36]) fillMask(pic, ovalMask(w, h, x(dx), y(-0.47), comb, comb), '#d8262d');
  fillMask(pic, polyMask(w, h, [[x(0.44), y(-0.3)], [x(0.6), y(-0.25)], [x(0.44), y(-0.2)]]), '#f08a1a');
  fillMask(pic, ovalMask(w, h, x(0.42), y(-0.14), comb * 0.8, comb), '#d8262d');
  pic.set(Math.round(x(0.36)), Math.round(y(-0.3)), '#14161a');
  fillMask(pic, ovalMask(w, h, x(0.02), y(0.08), s * 0.22, s * 0.14), '#dcd4bc');
  for (const dx of [-0.05, 0.1]) pic.line(Math.round(x(dx)), Math.round(y(0.34)), Math.round(x(dx)), Math.round(y(0.5)), '#f08a1a', Math.max(1, Math.round(s * 0.05)));
}

/** @returns the COOPA sticker (18 x 10) */
export const SHAPED = true;

export function sticker(pic = newPic(18, 10)) {
  fieldPlate(pic, MAROON);
  hen(pic, 8, 5, 12);
  return pic;
}

/** @returns the COOPA board (312 x 42) */
export function board() {
  return layoutBoard({ base: '#7a2a1a', rim: rimStops(CREAM), icon: (pic, a) => hen(pic, a.left + 26, a.top + 19, 38),
    name: 'COOPA', nameRamp: CREAM, slogan: 'NO FOWL PLAY.', sloganRamp: rampOf('#ffe0c8', 0.4) });
}
