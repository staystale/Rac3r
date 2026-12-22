// brands/brembro.mjs - BREMBRO (the Brembo parody): a red brake caliper clamped on a drilled
// disc - wearing sunglasses. Stop, bro.
import { TONES, rampOf, rimStops, ovalMask, plate, fillMask, newPic, boxMask, outline, bevelFill, fieldPlate, fieldRim } from '../style.mjs';
import { layoutBoard } from '../motifs.mjs';

const RED = rampOf(TONES.red), DISC = rampOf('#9aa1ad'), WHITE = rampOf('#fbfcfe', 0.4);

/**
 * A drilled disc with a red caliper over its right side, in shades.
 * @param pic the Pix
 * @param cx px (the disc)
 * @param cy px
 * @param radius px
 */
function coolCaliper(pic, cx, cy, radius) {
  const w = pic.width, h = pic.height;
  const disc = ovalMask(w, h, cx, cy, radius, radius);
  outline(pic, disc, '#0b0d12');
  bevelFill(pic, disc, DISC);
  for (let i = 0; i < 6; i++) {
    const angle = i * Math.PI / 3 + 0.3;
    fillMask(pic, ovalMask(w, h, cx + Math.cos(angle) * radius * 0.62, cy + Math.sin(angle) * radius * 0.62,
      Math.max(0.6, radius * 0.1), Math.max(0.6, radius * 0.1)), '#2c3442');
  }
  fillMask(pic, ovalMask(w, h, cx, cy, radius * 0.22, radius * 0.22), '#2c3442');
  const body = boxMask(w, h, Math.round(cx + radius * 0.05), Math.round(cy - radius * 0.62), Math.round(radius * 0.95),
    Math.round(radius * 1.24), 2);
  outline(pic, body, '#0b0d12');
  bevelFill(pic, body, RED);
  const shade = Math.max(1, Math.round(radius * 0.16));
  const sx = Math.round(cx + radius * 0.14), sw = Math.round(radius * 0.77), sy = Math.round(cy - radius * 0.3);
  fillMask(pic, boxMask(w, h, sx, sy, sw, shade * 2, 0), '#0b0d12');
  fillMask(pic, boxMask(w, h, sx + 1, sy, Math.max(1, shade), 1, 0), '#8cc8ff');
  fillMask(pic, boxMask(w, h, sx + Math.round(sw * 0.55), sy, Math.max(1, shade), 1, 0), '#8cc8ff');
}

/** @returns the BREMBRO sticker (18 x 10): a red caliper in sunglasses over a grey disc */
export const SHAPED = true;

export function sticker(pic = newPic(18, 10)) {
  fieldPlate(pic, rampOf('#1d2028'));
  const disc = ovalMask(18, 10, 6, 5, 4.4, 4.4);
  outline(pic, disc, '#0b0d12');
  bevelFill(pic, disc, DISC);
  const body = boxMask(18, 10, 7, 1, 9, 8, 2);
  outline(pic, body, '#0b0d12');
  bevelFill(pic, body, RED);
  fillMask(pic, boxMask(18, 10, 8, 3, 7, 2, 0), '#0b0d12');
  pic.set(9, 3, '#8cc8ff');
  pic.set(13, 3, '#8cc8ff');
  return pic;
}

/** @returns the BREMBRO board (312 x 42) */
export function board() {
  return layoutBoard({ base: '#1d2028', rim: rimStops(RED), icon: (pic, a) =>
    coolCaliper(pic, a.left + a.width / 2 - 4, a.top + a.height / 2, 16),
  name: 'BREMBRO', nameRamp: RED, slogan: 'STOP, BRO.', sloganRamp: WHITE, sloganScale: 2 });
}
