// brands/gulp.mjs - GULP (top tier, a colour nod to the Gulf blue and orange): a pale blue fish
// with its mouth wide open, gulping, on an orange disc.
import { TONES, rampOf, rimStops, polyMask, ovalMask, plate, fillMask, newPic, boxMask, outline, bevelFill, Mask, fieldPlate, fieldRim } from '../style.mjs';
import { layoutBoard } from '../motifs.mjs';

const BLUE = rampOf('#8fc4e8'), ORANGE = rampOf('#f47b20'), NAVY = rampOf('#1d3f6a');

/**
 * A fish seen from the side facing right, mouth wide open, a big eye, a tail.
 * @param pic the Pix
 * @param cx px
 * @param cy px
 * @param size px (body length)
 */
function gulper(pic, cx, cy, size) {
  const w = pic.width, h = pic.height, fx = (s) => cx + size * s, y = (s) => cy + size * s;
  const body = ovalMask(w, h, fx(-0.05), y(0), size * 0.42, size * 0.3)
    .plus(polyMask(w, h, [[fx(-0.35), y(0)], [fx(-0.62), y(-0.28)], [fx(-0.62), y(0.28)]]));
  outline(pic, body, '#0b0d12');
  bevelFill(pic, body, BLUE);
  const mouth = polyMask(w, h, [[fx(0.12), y(-0.2)], [fx(0.46), y(-0.02)], [fx(0.12), y(0.2)]]);
  fillMask(pic, mouth, '#1a0f14');
  fillMask(pic, polyMask(w, h, [[fx(0.16), y(0.12)], [fx(0.3), y(0.04)], [fx(0.16), y(0.18)]]), '#e8607a');
  const eye = ovalMask(w, h, fx(0.02), y(-0.12), Math.max(1, size * 0.09), Math.max(1, size * 0.09));
  outline(pic, eye, '#0b0d12');
  fillMask(pic, eye, '#ffffff');
  pic.set(Math.round(fx(0.04)), Math.round(y(-0.11)), '#0b0d12');
}

/** @returns the GULP sticker (18 x 10) */
export const SHAPED = true;

export function sticker(pic = newPic(18, 10)) {
  fieldPlate(pic, ORANGE);
  gulper(pic, 9, 5, 12);
  fillMask(pic, ovalMask(18, 10, 14.5, 2, 1, 1), BLUE.hi);
  return pic;
}

/** @returns the GULP board (312 x 42) */
export function board() {
  return layoutBoard({ base: '#8fc4e8', rim: rimStops(ORANGE), icon: (pic, a) => {
    const disc = ovalMask(pic.width, pic.height, a.left + a.width / 2, a.top + a.height / 2, 17, 17);
    outline(pic, disc, '#0b0d12');
    bevelFill(pic, disc, ORANGE);
    gulper(pic, a.left + a.width / 2 + 2, a.top + a.height / 2, 34);
  }, name: 'GULP', nameRamp: ORANGE, slogan: 'DOWN IN ONE.', sloganRamp: NAVY, sloganScale: 2 });
}
