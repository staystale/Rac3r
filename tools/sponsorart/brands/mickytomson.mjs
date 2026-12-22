// brands/mickytomson.mjs - MICKY TOMSON (drag tyres, red): a big grey mouse's head with huge round
// ears, buck teeth and whiskers. "Drag strip for mice."
import { TONES, rampOf, rimStops, ovalMask, plate, fillMask, outline, newPic, boxMask, bevelFill, fieldPlate, fieldRim } from '../style.mjs';
import { layoutBoard } from '../motifs.mjs';

const GREY = rampOf('#9aa1ad'), PINK = '#f0a0b0', RED = rampOf('#d8453c'), INK = '#14161a';

/**
 * A mouse's head: two big ears with pink insides, a round face, eyes, a nose, teeth, whiskers.
 * @param pic the Pix
 * @param cx px
 * @param cy px
 * @param radius px of the face
 */
function mouse(pic, cx, cy, radius) {
  const w = pic.width, h = pic.height;
  for (const side of [-1, 1]) {
    const ear = ovalMask(w, h, cx + side * radius * 0.85, cy - radius * 0.8, radius * 0.55, radius * 0.55);
    outline(pic, ear, INK);
    bevelFill(pic, ear, GREY);
    fillMask(pic, ovalMask(w, h, cx + side * radius * 0.85, cy - radius * 0.8, radius * 0.3, radius * 0.3), PINK);
  }
  const face = ovalMask(w, h, cx, cy + radius * 0.1, radius, radius * 0.92);
  outline(pic, face, INK);
  bevelFill(pic, face, GREY);
  const unit = Math.max(1, Math.round(radius / 7));
  for (const side of [-1, 1]) pic.rect(Math.round(cx + side * radius * 0.38 - unit / 2), Math.round(cy - radius * 0.2), unit, Math.max(2, unit * 2), INK);
  fillMask(pic, ovalMask(w, h, cx, cy + radius * 0.2, Math.max(1, radius * 0.16), Math.max(1, radius * 0.13)), PINK);
  fillMask(pic, boxMask(w, h, Math.round(cx - unit), Math.round(cy + radius * 0.42), unit * 2, Math.max(1, unit), 0), '#fbfcfe');
  if (radius > 8) {
    for (const side of [-1, 1]) for (const dy of [-0.05, 0.12]) {
      pic.line(Math.round(cx + side * radius * 0.4), Math.round(cy + radius * 0.3 + dy * radius), Math.round(cx + side * radius * 1.25), Math.round(cy + radius * (0.2 + dy * 2)), '#e8eef2', 1);
    }
  }
}

/** @returns the MICKY TOMSON sticker (18 x 10) */
export const SHAPED = true;

export function sticker(pic = newPic(18, 10)) {
  fieldPlate(pic, RED);
  mouse(pic, 9, 6, 4);
  return pic;
}

/** @returns the MICKY TOMSON board (312 x 42) */
export function board() {
  return layoutBoard({ base: '#d8453c', rim: rimStops(rampOf('#2a2d34')), icon: (pic, a) =>
    mouse(pic, a.left + a.width / 2, a.top + a.height / 2 + 4, 13),
  name: 'MICKY TOMSON', nameRamp: rampOf('#fbfcfe', 0.4), slogan: 'DRAG STRIP FOR MICE.', sloganRamp: rampOf('#ffd8d0', 0.4) });
}
