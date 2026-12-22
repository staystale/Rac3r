// brands/hankuk.mjs - HANKUK (tyres, blue and red): Hank, a cowboy with a big hat, a red bandana
// and a bigger moustache. "Howdy, grip."
import { TONES, rampOf, rimStops, ovalMask, polyMask, plate, fillMask, outline, newPic, boxMask, bevelFill, lay, fieldPlate, fieldRim } from '../style.mjs';
import { layoutBoard } from '../motifs.mjs';

const SKIN = rampOf(TONES.skin), HAT = rampOf('#8a5a2a'), RED = rampOf('#d8262d'), STASH = rampOf('#4a2c14');

/**
 * Hank's head: a big brown hat with a band, a squinting face, a moustache, a red bandana.
 * @param pic the Pix
 * @param cx px
 * @param cy px (the face)
 * @param radius px
 */
function hank(pic, cx, cy, radius) {
  const w = pic.width, h = pic.height, r = radius;
  const bandana = polyMask(w, h, [[cx - r * 0.8, cy + r * 0.6], [cx + r * 0.8, cy + r * 0.6], [cx, cy + r * 1.35]]);
  outline(pic, bandana, '#0b0d12');
  bevelFill(pic, bandana, RED);
  const face = ovalMask(w, h, cx, cy, r * 0.8, r * 0.85);
  outline(pic, face, '#0b0d12');
  bevelFill(pic, face, SKIN);
  const brim = ovalMask(w, h, cx, cy - r * 0.55, r * 1.45, r * 0.28);
  const crown = polyMask(w, h, [[cx - r * 0.7, cy - r * 0.6], [cx - r * 0.55, cy - r * 1.35], [cx + r * 0.55, cy - r * 1.35], [cx + r * 0.7, cy - r * 0.6]]);
  outline(pic, brim.plus(crown), '#0b0d12');
  bevelFill(pic, brim.plus(crown), HAT);
  fillMask(pic, boxMask(w, h, Math.round(cx - r * 0.7), Math.round(cy - r * 0.85), Math.round(r * 1.4), Math.max(1, Math.round(r * 0.18)), 0), '#c8302a');
  const eye = Math.max(1, Math.round(r * 0.14));
  for (const side of [-1, 1]) pic.rect(Math.round(cx + side * r * 0.32 - eye), Math.round(cy - r * 0.18), eye * 2, Math.max(1, Math.round(eye * 0.6)), '#14161a');
  const stash = polyMask(w, h, [[cx - r * 0.6, cy + r * 0.25], [cx, cy + r * 0.12], [cx + r * 0.6, cy + r * 0.25], [cx + r * 0.45, cy + r * 0.5], [cx, cy + r * 0.32], [cx - r * 0.45, cy + r * 0.5]]);
  outline(pic, stash, '#1a1008');
  fillMask(pic, stash, STASH.mid);
}

/** @returns the HANKUK sticker (18 x 10): a cowboy hat, squinting eyes, a big moustache */
export const SHAPED = true;

export function sticker(pic = newPic(18, 10)) {
  fieldPlate(pic, rampOf('#1d3f9a'));
  lay(pic, ['....hhhh....', '...hhhhhh...', '...rrrrrr...', 'BBBBBBBBBBBB', '..ssxssxss..', '..mmmmmmmm..',
    '...ssmmss...', '....rrrr....'], 3, 1, { h: '#a8743a', B: '#6a4220', r: '#d8262d', s: '#f0b890', x: '#14161a', m: '#3a2010' });
  return pic;
}

/** @returns the HANKUK board (312 x 42) */
export function board() {
  return layoutBoard({ base: '#1d3f9a', rim: rimStops(RED), icon: (pic, a) =>
    hank(pic, a.left + a.width / 2, a.top + 19, 13),
  name: 'HANKUK', nameRamp: rampOf('#fbfcfe', 0.4), slogan: 'HOWDY, GRIP.', sloganRamp: rampOf('#ffd8d0', 0.4) });
}
