// brands/firestoned.mjs - FIRESTONED (tyres, dark red and gold): a boulder on fire, cool in dark
// glasses. "Hot rubber. Cool head."
import { TONES, rampOf, rimStops, ovalMask, polyMask, plate, fillMask, outline, newPic, boxMask, bevelFill, GOLD, fieldPlate, fieldRim } from '../style.mjs';
import { layoutBoard } from '../motifs.mjs';

const ROCK = rampOf('#8a8f98'), GOLDR = rampOf(TONES.gold);

/**
 * A lumpy boulder with a crown of flames and dark glasses.
 * @param pic the Pix
 * @param left px
 * @param top px
 * @param width px
 * @param height px
 */
function flamingRock(pic, left, top, width, height) {
  const w = pic.width, h = pic.height, x = (s) => left + width * s, y = (s) => top + height * s;
  for (const [dx, tall, tone] of [[0.22, 0.5, '#e8501a'], [0.5, 0.62, '#f08a1a'], [0.78, 0.46, '#e8501a'], [0.5, 0.36, '#ffd24a']]) {
    const flame = polyMask(w, h, [[x(dx - 0.17), y(0.5)], [x(dx - 0.05), y(0.5 - tall * 0.6)], [x(dx), y(0.5 - tall)],
      [x(dx + 0.06), y(0.5 - tall * 0.55)], [x(dx + 0.17), y(0.5)]]);
    outline(pic, flame, '#7a1a08');
    fillMask(pic, flame, tone);
  }
  const rock = polyMask(w, h, [[x(0.02), y(0.8)], [x(0.08), y(0.5)], [x(0.3), y(0.38)], [x(0.7), y(0.38)], [x(0.94), y(0.5)],
    [x(1), y(0.82)], [x(0.8), y(1)], [x(0.2), y(1)]]);
  outline(pic, rock, '#0b0d12');
  bevelFill(pic, rock, ROCK);
  const bar = Math.max(1, Math.round(height * 0.14));
  fillMask(pic, boxMask(w, h, Math.round(x(0.16)), Math.round(y(0.6)), Math.round(width * 0.68), bar, 0), '#0b0d12');
  pic.set(Math.round(x(0.26)), Math.round(y(0.6)), '#8cc8ff');
  pic.set(Math.round(x(0.62)), Math.round(y(0.6)), '#8cc8ff');
  pic.line(Math.round(x(0.38)), Math.round(y(0.84)), Math.round(x(0.62)), Math.round(y(0.84)), '#14161a', 1);
}

/** @returns the FIRESTONED sticker (18 x 10) */
export const SHAPED = true;

export function sticker(pic = newPic(18, 10)) {
  fieldPlate(pic, rampOf('#8a1d1d'));
  flamingRock(pic, 3, 0, 12, 10);
  return pic;
}

/** @returns the FIRESTONED board (312 x 42) */
export function board() {
  return layoutBoard({ base: '#8a1d1d', rim: GOLD, icon: (pic, a) => flamingRock(pic, a.left + 2, a.top, 52, a.height),
    name: 'FIRESTONED', nameRamp: GOLDR, slogan: 'HOT RUBBER. COOL HEAD.', sloganRamp: rampOf('#ffe8c0', 0.4) });
}
