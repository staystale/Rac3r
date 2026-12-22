// brands/wreckaro.mjs - WRECKARO (the Recaro parody): a red bucket seat, battered: a crack down
// the back and a spring poking out of the top.
import { TONES, rampOf, rimStops, polyMask, plate, fillMask, newPic, boxMask, outline, bevelFill, lay, layScaled, fieldPlate, fieldRim } from '../style.mjs';
import { layoutBoard } from '../motifs.mjs';

const RED = rampOf(TONES.red), WHITE = rampOf('#fbfcfe', 0.4), STEEL = '#c4cad4';

/**
 * A bucket seat from the front: a high back with wings, a base, a crack and a spring.
 * @param pic the Pix
 * @param left px
 * @param top px
 * @param width px
 * @param height px
 */
function batteredSeat(pic, left, top, width, height) {
  const w = pic.width, h = pic.height, x = (s) => left + width * s, y = (s) => top + height * s;
  const head = boxMask(w, h, Math.round(x(0.32)), Math.round(y(0)), Math.round(width * 0.36), Math.round(height * 0.2), 1);
  const back = polyMask(w, h, [[x(0.2), y(0.2)], [x(0.8), y(0.2)], [x(0.9), y(0.55)], [x(0.8), y(0.7)],
    [x(0.2), y(0.7)], [x(0.1), y(0.55)]]);
  const base = boxMask(w, h, Math.round(x(0)), Math.round(y(0.68)), Math.round(width), Math.round(height * 0.32), 2);
  const seat = head.plus(back).plus(base);
  outline(pic, seat, '#0b0d12');
  bevelFill(pic, seat, RED);
  fillMask(pic, polyMask(w, h, [[x(0.3), y(0.28)], [x(0.7), y(0.28)], [x(0.72), y(0.62)], [x(0.28), y(0.62)]]), RED.dark);
  const thick = Math.max(1, Math.round(width / 16));
  pic.path([[x(0.5), y(0.2)], [x(0.42), y(0.4)], [x(0.56), y(0.52)], [x(0.46), y(0.8)]], '#0b0d12', thick);
  pic.path([[x(0.62), y(0)], [x(0.7), y(-0.08)], [x(0.6), y(-0.14)], [x(0.7), y(-0.22)]], STEEL, thick);
}

// the bucket seat from the side (12 x 9 cells): headrest, a cracked back, the cushion
const SEAT = ['.....kkk....', '....krrrk...', '....krkrk...', '...krrkrrk..', '..krrrkrrrk.', '.krrrrrkkkkk', 'krrrrrrrrrrk', 'krdrrrrrrrrk',
  '.kkkkkkkkkk.'];
const SEAT_KEY = { k: '#14161a', r: RED.mid, d: RED.dark };

/** @returns the WRECKARO sticker: a cracked red seat with arms and a spring poking out, die-cut */
export const SHAPED = true;
export const STICKER_SIZE = { width: 20, height: 14 };

export function sticker(pic = newPic(20, 14)) {
  lay(pic, ['....kkkkkkkk....', '...krrrrrrrrk...', '...krrrrkrrrrk..', '...krrrkrrrrrk..', '..kkrrrrkrrrrkk.',
    '.kkrrrrrrrrrrkk.', '.krrkrrrrrrkrrk.', '.krrkrrrrrrkrrk.', '.krrrdddddddrrrk', '.kkkkkkkkkkkkkk.',
    '..kk........kk..'], 2, 1, { k: '#14161a', r: RED.mid, d: RED.dark });
  lay(pic, ['.h.', 'h..', '.h.', 'h..'], 16, 0, { h: '#c4cad4' });
  return pic;
}

/** @returns the WRECKARO board (312 x 42) */
export function board() {
  return layoutBoard({ base: '#1d2028', rim: rimStops(RED), icon: (pic, a) => {
    layScaled(pic, SEAT, a.left + 8, a.top + 5, 3, SEAT_KEY);
    layScaled(pic, ['.h', 'h.', '.h'], a.left + 44, a.top + 1, 3, { h: '#c4cad4' });
  },
  name: 'WRECKARO', nameRamp: RED, slogan: 'SEATS FOR THE BRAVE. SPRINGS INCLUDED.', sloganRamp: WHITE });
}
