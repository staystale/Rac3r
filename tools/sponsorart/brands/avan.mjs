// brands/avan.mjs - AVAN (tyres, blue and red): "a van": a chubby white van with a blue stripe,
// grinning, on fat wheels. "A van. A tyre. A-OK."
import { TONES, rampOf, rimStops, ovalMask, polyMask, plate, fillMask, outline, newPic, boxMask, bevelFill, lay, fieldPlate, fieldRim } from '../style.mjs';
import { layoutBoard } from '../motifs.mjs';

const VAN = rampOf('#f4f1e6', 0.5), BLUE = rampOf('#2a56c8'), RED = rampOf(TONES.red);

/**
 * A van side on, facing right: a tall body, a sloping bonnet, a windscreen, a stripe, two wheels.
 * @param pic the Pix
 * @param left px
 * @param top px
 * @param width px
 */
function van(pic, left, top, width) {
  const w = pic.width, h = pic.height, tall = width * 0.62, x = (s) => left + width * s, y = (s) => top + tall * s;
  const body = polyMask(w, h, [[x(0), y(0.1)], [x(0.66), y(0.1)], [x(0.74), y(0.1)], [x(0.9), y(0.46)], [x(1), y(0.52)], [x(1), y(0.86)], [x(0), y(0.86)]]);
  outline(pic, body, '#0b0d12');
  bevelFill(pic, body, VAN);
  fillMask(pic, polyMask(w, h, [[x(0.7), y(0.18)], [x(0.8), y(0.18)], [x(0.9), y(0.44)], [x(0.7), y(0.44)]]), '#9fd3ee');
  fillMask(pic, boxMask(w, h, Math.round(x(0.02)), Math.round(y(0.5)), Math.round(width * 0.96), Math.max(1, Math.round(tall * 0.12)), 0), BLUE.mid);
  fillMask(pic, boxMask(w, h, Math.round(x(0.02)), Math.round(y(0.62)), Math.round(width * 0.96), Math.max(1, Math.round(tall * 0.05)), 0), RED.mid);
  const wheel = Math.max(2, width * 0.13);
  for (const s of [0.22, 0.78]) {
    const ring = ovalMask(w, h, x(s), y(0.88), wheel, wheel);
    outline(pic, ring, '#0b0d12');
    fillMask(pic, ring, '#2c2f37');
    fillMask(pic, ovalMask(w, h, x(s), y(0.88), wheel * 0.5, wheel * 0.5), '#aab0ba');
  }
}

/** @returns the AVAN sticker (18 x 10): a white van with a blue stripe on blue */
export const SHAPED = true;

export function sticker(pic = newPic(18, 10)) {
  fieldPlate(pic, BLUE);
  lay(pic, ['.kkkkkkkkkk....', '.kwwwwwwwwkk...', '.kwwwwwwwwkgk..', '.kbbbbbbbbbbgk.', '.kwwwwwwwwwwwk.',
    '.kkkkkkkkkkkkk.', '..kdk...kdk....'], 1.5, 1, { k: '#0b0d12', w: '#f4f1e6', g: '#9fd3ee', b: '#d8262d', d: '#aab0ba' });
  return pic;
}

/** @returns the AVAN board (312 x 42) */
export function board() {
  return layoutBoard({ base: '#2a56c8', rim: rimStops(RED), icon: (pic, a) => van(pic, a.left + 3, a.top + 2, 50),
    name: 'AVAN', nameRamp: rampOf('#fbfcfe', 0.4), slogan: 'A VAN. A TYRE. A-OK.', sloganRamp: rampOf('#ffd8d0', 0.4) });
}
