// brands/goodwrench.mjs - BF GOODWRENCH (tyres, black and chrome): a big chrome spanner. "Torque
// without the tears."
import { TONES, rampOf, rimStops, ovalMask, polyMask, lineMask, plate, fillMask, outline, newPic, boxMask, bevelFill, CHROME, Mask, fieldPlate, fieldRim } from '../style.mjs';
import { layoutBoard } from '../motifs.mjs';

const CHROMER = rampOf('#c8cfda'), RED = rampOf('#d8262d');

/**
 * An open-ended spanner lying diagonally: a jawed head up and right, a long handle, a hole.
 * @param pic the Pix
 * @param cx px (the middle)
 * @param cy px
 * @param length px
 */
function spanner(pic, cx, cy, length) {
  const w = pic.width, h = pic.height, half = length / 2;
  const ux = 0.9, uy = -0.43, thick = Math.max(2, length * 0.16);
  const head = [cx + ux * half, cy + uy * half], tail = [cx - ux * half, cy - uy * half];
  const handle = lineMask(w, h, [[tail[0], tail[1], head[0], head[1], thick]]);
  const headBlob = ovalMask(w, h, head[0], head[1], thick * 1.35, thick * 1.35);
  const jaw = polyMask(w, h, [[head[0] + ux * thick * 0.2, head[1] + uy * thick * 0.2], [head[0] + ux * thick * 2.2 - uy * thick * 0.7, head[1] + uy * thick * 2.2 + ux * thick * 0.7],
    [head[0] + ux * thick * 2.2 + uy * thick * 0.7, head[1] + uy * thick * 2.2 - ux * thick * 0.7]]);
  const eye = ovalMask(w, h, tail[0], tail[1], thick * 1.1, thick * 1.1);
  const tool = handle.plus(headBlob).plus(eye).minus(jaw);
  outline(pic, tool, '#0b0d12');
  bevelFill(pic, tool, CHROMER);
  fillMask(pic, ovalMask(w, h, tail[0], tail[1], thick * 0.5, thick * 0.5), '#14161a');
}

/** @returns the BF GOODWRENCH sticker (18 x 10) */
export const SHAPED = true;

export function sticker(pic = newPic(18, 10)) {
  fieldPlate(pic, RED);
  spanner(pic, 8.5, 5.2, 11);
  return pic;
}

/** @returns the BF GOODWRENCH board (312 x 42) */
export function board() {
  return layoutBoard({ base: '#1d2028', rim: CHROME, icon: (pic, a) => spanner(pic, a.left + a.width / 2, a.top + a.height / 2, 44),
    name: 'BF GOODWRENCH', nameRamp: rampOf('#fbfcfe', 0.4), slogan: 'TORQUE WITHOUT THE TEARS.', sloganRamp: RED });
}
