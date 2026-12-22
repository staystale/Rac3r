// brands/dunflop.mjs - DUNFLOP (tyres, blue): a big white wing on a tyre that has gone flat.
// "Flat out. Literally."
import { TONES, rampOf, rimStops, ovalMask, polyMask, plate, fillMask, outline, newPic, boxMask, bevelFill, lay } from '../style.mjs';
import { layoutBoard } from '../motifs.mjs';

const BLUE = rampOf('#4c8fd4'), WHITE = rampOf('#fbfcfe', 0.4), RUBBER = rampOf('#2c2f37');

/**
 * A wing of feathers fanning up and to the right from a root point.
 * @param pic the Pix
 * @param x px (the root)
 * @param y px
 * @param size px (the wing's span)
 */
function wing(pic, x, y, size) {
  const w = pic.width, h = pic.height;
  for (let feather = 0; feather < 5; feather++) {
    const angle = -Math.PI * (0.62 - feather * 0.13), length = size * (1 - Math.abs(feather - 1.5) * 0.08);
    const tip = [x + Math.cos(angle) * length, y + Math.sin(angle) * length];
    const half = size * 0.12;
    const a = [x + Math.cos(angle - 1.45) * half, y + Math.sin(angle - 1.45) * half];
    const b = [x + Math.cos(angle + 1.45) * half, y + Math.sin(angle + 1.45) * half];
    const mid = [x + Math.cos(angle) * length * 0.55 + Math.cos(angle + 1.6) * half * 1.3,
      y + Math.sin(angle) * length * 0.55 + Math.sin(angle + 1.6) * half * 1.3];
    const shape = polyMask(w, h, [a, mid, tip, b]);
    outline(pic, shape, '#27406a');
    bevelFill(pic, shape, WHITE);
  }
}

/**
 * A flat tyre: a squashed black ring, a puddle of a hub, a sad slump.
 * @param pic the Pix
 * @param cx px
 * @param cy px
 * @param rx px
 */
function flat(pic, cx, cy, rx) {
  const w = pic.width, h = pic.height, ry = rx * 0.34;
  const tyre = ovalMask(w, h, cx, cy, rx, ry);
  outline(pic, tyre, '#0b0d12');
  if (rx > 9) bevelFill(pic, tyre, RUBBER); else fillMask(pic, tyre, RUBBER.mid);
  fillMask(pic, ovalMask(w, h, cx, cy, rx * 0.5, ry * 0.55), BLUE.mid);
}

/** @returns the DUNFLOP sticker (18 x 10): a white wing over a flat tyre */
export function sticker() {
  const pic = newPic(18, 10);
  plate(pic, boxMask(18, 10, 0, 0, 18, 10, 1), 0, BLUE);
  lay(pic, ['.......wwww...', '....wwwwwwww..', '..wwwwwwwwwww.', '.wwwwwwwwwwkk.', 'wwwwwwwwkkk...',
    '.kkkkkkkkkkk..', 'kddddbbbbdddk.', '.kkkkkkkkkkk..'], 2, 1,
  { w: '#fbfcfe', k: '#0b0d12', d: '#3a3e48', b: '#4c8fd4' });
  return pic;
}

/** @returns the DUNFLOP board (312 x 42) */
export function board() {
  return layoutBoard({ base: '#4c8fd4', rim: rimStops(WHITE), icon: (pic, a) => {
    wing(pic, a.left + 12, a.top + 23, 30);
    flat(pic, a.left + 28, a.top + 28, 22);
  }, name: 'DUNFLOP', nameRamp: WHITE, slogan: 'FLAT OUT. LITERALLY.', sloganRamp: rampOf('#dff0ff', 0.4) });
}
