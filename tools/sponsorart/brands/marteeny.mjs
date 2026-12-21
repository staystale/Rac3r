// brands/marteeny.mjs - MARTEENY (the Martini parody; the red, white and blue stripes are a colour
// nod): a cocktail glass that is a bit too small - with an olive on a stick the same size as it.
import { TONES, rampOf, rimStops, polyMask, ovalMask, plate, fillMask, newPic, boxMask, outline, bevelFill } from '../style.mjs';
import { layoutBoard } from '../motifs.mjs';

const RED = rampOf('#d8262d'), BLUE = rampOf('#1d3f9a'), WHITE = rampOf('#fbfcfe', 0.4);
const GREEN = rampOf('#5a9a2a');

/**
 * A cocktail glass (a triangle on a stem), a green olive on a stick.
 * @param pic the Pix
 * @param cx px
 * @param top px
 * @param width px
 * @param height px
 */
function tinyGlass(pic, cx, top, width, height) {
  const w = pic.width, h = pic.height, r = width / 2;
  const bowl = polyMask(w, h, [[cx - r, top], [cx + r, top], [cx, top + height * 0.55]]);
  const stem = boxMask(w, h, Math.round(cx - Math.max(0.5, width * 0.04)), Math.round(top + height * 0.55),
    Math.max(1, Math.round(width * 0.1)), Math.round(height * 0.35), 0);
  const foot = boxMask(w, h, Math.round(cx - r * 0.5), Math.round(top + height * 0.9), Math.round(r), Math.max(1, Math.round(height * 0.1)), 0);
  const glass = bowl.plus(stem).plus(foot);
  outline(pic, glass, '#0b0d12');
  fillMask(pic, glass, '#e8f4fa');
  fillMask(pic, bowl.minus(boxMask(w, h, 0, 0, w, Math.round(top + height * 0.12), 0)), '#bfe3f0');
  pic.line(Math.round(cx + r * 0.2), Math.round(top - height * 0.1), Math.round(cx - r * 0.3), Math.round(top + height * 0.35), '#6a4a20', 1);
  const olive = ovalMask(w, h, cx - r * 0.3, top + height * 0.35, Math.max(1, width * 0.11), Math.max(1, width * 0.11));
  outline(pic, olive, '#0b0d12');
  fillMask(pic, olive, GREEN.mid);
}

/** @returns the MARTEENY sticker (18 x 10) */
export function sticker() {
  const pic = newPic(18, 10);
  plate(pic, boxMask(18, 10, 0, 0, 18, 10, 1), 0, BLUE);
  fillMask(pic, boxMask(18, 10, 1, 1, 16, 2, 0), RED.mid);
  fillMask(pic, boxMask(18, 10, 1, 3, 16, 1, 0), WHITE.mid);
  tinyGlass(pic, 9, 3, 6, 6);
  return pic;
}

/** @returns the MARTEENY board (312 x 42) */
export function board() {
  return layoutBoard({ base: '#1d3f9a', rim: rimStops(RED), icon: (pic, a) =>
    tinyGlass(pic, a.left + a.width / 2, a.top + 3, 36, 30),
  name: 'MARTEENY', nameRamp: WHITE, slogan: 'SHAKEN. NOT SIPPED.', sloganRamp: rampOf('#ffd8d0', 0.4) });
}
