// brands/osrum.mjs - OSRUM (the Osram parody): a light bulb, orange, and it is half full of rum.
import { TONES, rampOf, rimStops, polyMask, ovalMask, plate, fillMask, newPic, boxMask, outline, bevelFill, Mask, fieldPlate, fieldRim } from '../style.mjs';
import { layoutBoard } from '../motifs.mjs';

const ORANGE = rampOf(TONES.orange), RUM = rampOf('#c26a14'), WHITE = rampOf('#fbfcfe', 0.4);
const GLASS = '#dcebf2';

/**
 * A bulb with a screw base, a filament, and rum filling its lower half.
 * @param pic the Pix
 * @param cx px
 * @param top px
 * @param width px
 * @param height px
 */
function rumBulb(pic, cx, top, width, height) {
  const w = pic.width, h = pic.height, r = width / 2;
  const glass = ovalMask(w, h, cx, top + r, r, r).plus(polyMask(w, h, [[cx - r * 0.7, top + r * 1.4],
    [cx + r * 0.7, top + r * 1.4], [cx + r * 0.4, top + height * 0.82], [cx - r * 0.4, top + height * 0.82]]));
  outline(pic, glass, '#0b0d12');
  fillMask(pic, glass, GLASS);
  const level = top + height * 0.42;
  fillMask(pic, glass.minus(new Mask(w, h, (x, y) => y < level)).eroded(0), RUM.mid);
  fillMask(pic, glass.minus(new Mask(w, h, (x, y) => y < level || y > level + 1)), RUM.hi);
  const thick = Math.max(1, Math.round(width / 14));
  pic.path([[cx - r * 0.4, top + height * 0.75], [cx - r * 0.4, top + r * 0.9], [cx - r * 0.15, top + r * 0.6],
    [cx + r * 0.15, top + r * 0.9], [cx + r * 0.4, top + r * 0.6], [cx + r * 0.4, top + height * 0.75]], '#6a4a20', thick);
  const base = boxMask(w, h, Math.round(cx - r * 0.45), Math.round(top + height * 0.82), Math.round(r * 0.9), Math.round(height * 0.18), 0);
  outline(pic, base, '#0b0d12');
  bevelFill(pic, base, rampOf('#8a93a3'));
  fillMask(pic, ovalMask(w, h, cx - r * 0.2, level + height * 0.18, Math.max(0.7, width * 0.05), Math.max(0.7, width * 0.05)), RUM.hi);
}

/** @returns the OSRUM sticker (18 x 10) */
export const SHAPED = true;

export function sticker(pic = newPic(18, 10)) {
  fieldPlate(pic, ORANGE);
  rumBulb(pic, 9, 1, 7, 8);
  return pic;
}

/** @returns the OSRUM board (312 x 42) */
export function board() {
  return layoutBoard({ base: TONES.orange, rim: rimStops(rampOf('#2a2d34')), icon: (pic, a) =>
    rumBulb(pic, a.left + a.width / 2, a.top, 30, 34),
  name: 'OSRUM', nameRamp: WHITE, slogan: 'BRIGHT IDEAS. DIM MORNINGS.', sloganRamp: rampOf('#2a1a10', 0.4) });
}
