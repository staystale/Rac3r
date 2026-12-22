// brands/dunflop.mjs - DUNFLOP (tyres, blue): a big white wing on a tyre that has gone flat.
// "Flat out. Literally."
import { TONES, rampOf, rimStops, ovalMask, polyMask, plate, fillMask, outline, newPic, boxMask, bevelFill, lay, fieldPlate, fieldRim } from '../style.mjs';
import { layoutBoard } from '../motifs.mjs';

const BLUE = rampOf('#4c8fd4'), WHITE = rampOf('#fbfcfe', 0.4), RUBBER = rampOf('#2c2f37');

/**
 * A wing: four long rounded feathers fanned out from a root, each a smooth white leaf with a
 * navy edge, the longest on top.
 * @param pic the Pix
 * @param x px (the root)
 * @param y px
 * @param size px (the longest feather)
 */
function wing(pic, x, y, size) {
  const w = pic.width, h = pic.height;
  [-1.35, -1.05, -0.78, -0.52].forEach((angle, index) => {
    const length = size * (0.7 + index * 0.1), half = size * 0.13;
    const points = [];
    for (let step = 0; step <= 14; step++) {
      const t = step / 14 * Math.PI, along = (1 - Math.cos(t)) / 2;
      points.push([x + Math.cos(angle) * length * along - Math.sin(angle) * half * Math.sin(t) * (1 - along * 0.3),
        y + Math.sin(angle) * length * along + Math.cos(angle) * half * Math.sin(t) * (1 - along * 0.3)]);
    }
    for (let step = 14; step >= 0; step--) {
      const t = step / 14 * Math.PI, along = (1 - Math.cos(t)) / 2;
      points.push([x + Math.cos(angle) * length * along + Math.sin(angle) * half * Math.sin(t) * (1 - along * 0.3),
        y + Math.sin(angle) * length * along - Math.cos(angle) * half * Math.sin(t) * (1 - along * 0.3)]);
    }
    const leaf = polyMask(w, h, points);
    outline(pic, leaf, '#27406a');
    if (size > 14) bevelFill(pic, leaf, WHITE); else fillMask(pic, leaf, '#fbfcfe');
  });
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
export const SHAPED = true;

export function sticker(pic = newPic(18, 10)) {
  wing(pic, 3, 6, 12);
  const tyre = ovalMask(18, 10, 9, 7.5, 7.5, 2.4);
  outline(pic, tyre, '#0b0d12');
  fillMask(pic, tyre, '#2c2f37');
  fillMask(pic, ovalMask(18, 10, 9, 7.5, 3, 1.2), BLUE.mid);
  return pic;
}

/** @returns the DUNFLOP board (312 x 42) */
export function board() {
  return layoutBoard({ base: '#4c8fd4', rim: rimStops(WHITE), icon: (pic, a) => {
    wing(pic, a.left + 12, a.top + 23, 30);
    flat(pic, a.left + 28, a.top + 28, 22);
  }, name: 'DUNFLOP', nameRamp: WHITE, slogan: 'FLAT OUT. LITERALLY.', sloganRamp: rampOf('#dff0ff', 0.4) });
}
