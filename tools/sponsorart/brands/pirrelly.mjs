// brands/pirrelly.mjs - PIRRELLY (tyres, yellow): a black tricorn pirate hat with a skull and
// crossbones. "Grip fit for a pirate."
import { TONES, rampOf, rimStops, ovalMask, polyMask, lineMask, plate, fillMask, outline, newPic, boxMask, bevelFill, lay, fieldPlate, fieldRim } from '../style.mjs';
import { layoutBoard } from '../motifs.mjs';

const YELLOW = rampOf(TONES.yellow), RED = rampOf(TONES.red), HAT = rampOf('#1b1b22'), BONE = '#f4f1e6';

/**
 * A tricorn hat with a gold trim, a skull and crossed bones on it.
 * @param pic the Pix
 * @param left px
 * @param top px
 * @param width px
 * @param height px
 */
function pirateHat(pic, left, top, width, height) {
  const w = pic.width, h = pic.height, x = (s) => left + width * s, y = (s) => top + height * s;
  const hat = polyMask(w, h, [[x(0), y(0.85)], [x(0.08), y(0.4)], [x(0.3), y(0.3)], [x(0.4), y(0)], [x(0.6), y(0)],
    [x(0.7), y(0.3)], [x(0.92), y(0.4)], [x(1), y(0.85)], [x(0.5), y(0.7)]]);
  outline(pic, hat, '#000000');
  bevelFill(pic, hat, HAT);
  pic.path([[x(0.04), y(0.8)], [x(0.12), y(0.46)], [x(0.32), y(0.36)]], '#d8a82a', 1);
  pic.path([[x(0.96), y(0.8)], [x(0.88), y(0.46)], [x(0.68), y(0.36)]], '#d8a82a', 1);
  const skull = ovalMask(w, h, x(0.5), y(0.34), width * 0.1, height * 0.17);
  fillMask(pic, skull, BONE);
  fillMask(pic, boxMask(w, h, Math.round(x(0.46)), Math.round(y(0.46)), Math.max(1, Math.round(width * 0.08)), Math.max(1, Math.round(height * 0.08)), 0), BONE);
  for (const side of [-1, 1]) pic.rect(Math.round(x(0.5) + side * width * 0.04 - 0.5), Math.round(y(0.3)), Math.max(1, Math.round(width * 0.04)), Math.max(1, Math.round(height * 0.07)), '#000000');
  pic.line(Math.round(x(0.3)), Math.round(y(0.62)), Math.round(x(0.7)), Math.round(y(0.5)), BONE, Math.max(1, Math.round(height * 0.07)));
  pic.line(Math.round(x(0.3)), Math.round(y(0.5)), Math.round(x(0.7)), Math.round(y(0.62)), BONE, Math.max(1, Math.round(height * 0.07)));
}

/** @returns the PIRRELLY sticker (18 x 10): a black tricorn hat with a skull */
export const SHAPED = true;

export function sticker(pic = newPic(18, 10)) {
  fieldPlate(pic, YELLOW);
  lay(pic, ['......kkkk......', '...khhhhhhhhk...', '.kkkkkwwwwkkkkk.', 'kkkkkkwkkwkkkkkk',
    'kkkkkkkwwkkkkkkk', '.kkkkkkkkkkkkkk.', '..ykkkkkkkkkky..', '....yyyyyyyy....'], 1, 1,
  { k: '#14141a', h: '#3a3a46', w: '#f4f1e6', y: '#d8a82a' });
  return pic;
}

/** @returns the PIRRELLY board (312 x 42) */
export function board() {
  return layoutBoard({ base: TONES.yellow, rim: rimStops(RED), icon: (pic, a) =>
    pirateHat(pic, a.left, a.top, a.width, a.height),
  name: 'PIRRELLY', nameRamp: rampOf('#23232b'), slogan: 'GRIP FIT FOR A PIRATE.', sloganRamp: rampOf('#7a1a1a', 0.4) });
}
