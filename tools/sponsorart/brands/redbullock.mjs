// brands/redbullock.mjs - RED BULLOCK (top tier, the Red Bull parody): a yellow sun, and two red
// bullocks - the ones with the quiet life - politely facing each other. "Gives you moos."
import { TONES, rampOf, rimStops, polyMask, ovalMask, plate, fillMask, newPic, boxMask, outline, bevelFill, lay, layScaled, fieldPlate, fieldRim } from '../style.mjs';
import { layoutBoard } from '../motifs.mjs';

const RED = rampOf('#d8262d'), YELLOW = rampOf(TONES.yellow), WHITE = rampOf('#fbfcfe', 0.4);
const NAVY = rampOf('#1d2a5c');

/**
 * A round, calm bullock seen from the side, facing right (mirrored for the other): body, head
 * with small horns, a tiny eye, a little tail.
 * @param pic the Pix
 * @param cx px
 * @param cy px
 * @param size px (body length)
 * @param facing 1 faces right, -1 left
 */
function bullock(pic, cx, cy, size, facing) {
  const w = pic.width, h = pic.height, fx = (s) => cx + facing * size * s, y = (s) => cy + size * s;
  const body = ovalMask(w, h, fx(0), y(0.05), size * 0.46, size * 0.3)
    .plus(ovalMask(w, h, fx(0.46), y(-0.12), size * 0.2, size * 0.18))
    .plus(polyMask(w, h, [[fx(0.3), y(0.2)], [fx(0.3), y(0.5)], [fx(0.4), y(0.5)], [fx(0.4), y(0.2)]]))
    .plus(polyMask(w, h, [[fx(-0.34), y(0.2)], [fx(-0.34), y(0.5)], [fx(-0.24), y(0.5)], [fx(-0.24), y(0.2)]]));
  outline(pic, body, '#0b0d12');
  bevelFill(pic, body, RED);
  for (const dx of [0.4, 0.52]) {
    fillMask(pic, polyMask(w, h, [[fx(dx), y(-0.28)], [fx(dx + 0.05), y(-0.46)], [fx(dx + 0.1), y(-0.28)]]), '#f4f1e6');
  }
  pic.set(Math.round(fx(0.5)), Math.round(y(-0.14)), '#0b0d12');
  pic.line(Math.round(fx(-0.44)), Math.round(y(-0.05)), Math.round(fx(-0.58)), Math.round(y(0.25)), RED.dark, 1);
}

/**
 * The scene: a yellow sun disc and two bullocks facing each other.
 * @param pic the Pix
 * @param cx px
 * @param cy px
 * @param radius px
 */
function twoBullocks(pic, cx, cy, radius) {
  const w = pic.width, h = pic.height;
  const sun = ovalMask(w, h, cx, cy, radius, radius);
  outline(pic, sun, '#0b0d12');
  bevelFill(pic, sun, YELLOW);
  bullock(pic, cx - radius * 0.5, cy + radius * 0.12, radius * 0.72, 1);
  bullock(pic, cx + radius * 0.5, cy + radius * 0.12, radius * 0.72, -1);
}

// the bullock's head, front on, white horns (9 x 7 cells)
const BULLOCK_HEAD = ['w.......w', 'ww.rrr.ww', '.wrrrrrw.', '..rkrkr..', '..rrrrr..', '...rnr...', '...rrr...'];

/** @returns the RED BULLOCK sticker (18 x 10): a bullock's head with white horns on the yellow sun */
export const SHAPED = true;

export function sticker(pic = newPic(18, 10)) {
  fieldPlate(pic, NAVY);
  const sunDisc = ovalMask(18, 10, 9, 5, 5.4, 4.4);
  outline(pic, sunDisc, '#0b0d12');
  bevelFill(pic, sunDisc, YELLOW);
  lay(pic, BULLOCK_HEAD,
    4.5, 2, { w: '#fbfcfe', r: RED.mid, k: '#0b0d12', n: RED.deep });
  return pic;
}

/** @returns the RED BULLOCK board (312 x 42) */
export function board() {
  return layoutBoard({ base: '#1d2a5c', rim: rimStops(RED), icon: (pic, a) => {
    const sun = ovalMask(pic.width, pic.height, a.left + a.width / 2, a.top + a.height / 2, 17, 17);
    outline(pic, sun, '#0b0d12');
    bevelFill(pic, sun, YELLOW);
    layScaled(pic, BULLOCK_HEAD, a.left + 14, a.top + 7, 3, { w: '#fbfcfe', r: RED.mid, k: '#0b0d12', n: RED.deep });
  },
  name: 'RED BULLOCK', nameRamp: RED, slogan: 'GIVES YOU MOOS.', sloganRamp: WHITE, sloganScale: 2 });
}
