// brands/yokohammer.mjs - YOKOHAMMER (tyres, red and black): a big mallet bringing it down with
// a spark. "Nail it."
import { TONES, rampOf, rimStops, polyMask, lineMask, plate, fillMask, outline, newPic, boxMask, bevelFill, sparkle, CHROME, fieldPlate, fieldRim } from '../style.mjs';
import { layoutBoard } from '../motifs.mjs';

const STEEL = rampOf('#aeb6c4'), RED = rampOf('#d8262d'), WOOD = rampOf('#9a6a30');

/**
 * A mallet on the diagonal: a long wooden handle, a heavy steel head with a red band.
 * @param pic the Pix
 * @param cx px
 * @param cy px
 * @param length px
 */
function mallet(pic, cx, cy, length) {
  const w = pic.width, h = pic.height, half = length / 2, ux = 0.7, uy = -0.7, thick = Math.max(2, length * 0.1);
  const grip = [cx - ux * half, cy - uy * half], neck = [cx + ux * half * 0.35, cy + uy * half * 0.35];
  const handle = lineMask(w, h, [[grip[0], grip[1], neck[0], neck[1], thick]]);
  outline(pic, handle, '#0b0d12');
  bevelFill(pic, handle, WOOD);
  const hx = cx + ux * half * 0.7, hy = cy + uy * half * 0.7, big = length * 0.3, side = length * 0.16;
  const head = polyMask(w, h, [[hx - ux * side - uy * big, hy - uy * side + ux * big], [hx + ux * side - uy * big, hy + uy * side + ux * big],
    [hx + ux * side + uy * big, hy + uy * side - ux * big], [hx - ux * side + uy * big, hy - uy * side - ux * big]]);
  outline(pic, head, '#0b0d12');
  bevelFill(pic, head, STEEL);
  fillMask(pic, polyMask(w, h, [[hx - ux * side * 0.2 - uy * big, hy - uy * side * 0.2 + ux * big], [hx + ux * side * 0.2 - uy * big, hy + uy * side * 0.2 + ux * big],
    [hx + ux * side * 0.2 + uy * big, hy + uy * side * 0.2 - ux * big], [hx - ux * side * 0.2 + uy * big, hy - uy * side * 0.2 - ux * big]]), RED.mid);
}

/** @returns the YOKOHAMMER sticker (18 x 10) */
export const SHAPED = true;

export function sticker(pic = newPic(18, 10)) {
  fieldPlate(pic, RED);
  mallet(pic, 8, 5.5, 15);
  sparkle(pic, 15, 8, '#fff2a0');
  return pic;
}

/** @returns the YOKOHAMMER board (312 x 42) */
export function board() {
  return layoutBoard({ base: '#b01820', rim: CHROME, icon: (pic, a) => {
    mallet(pic, a.left + 26, a.top + 18, 44);
    sparkle(pic, a.left + 48, a.top + 30, '#fff2a0');
  }, name: 'YOKOHAMMER', nameRamp: rampOf('#fbfcfe', 0.4), slogan: 'NAIL IT.', sloganRamp: rampOf('#ffd8d0', 0.4) });
}
