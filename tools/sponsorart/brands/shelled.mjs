// brands/shelled.mjs - SHELLED (the Shell parody): yellow and red, and the scallop shell has two
// googly eyes: it is alive and it has had enough.
import { TONES, rampOf, rimStops, polyMask, ovalMask, plate, fillMask, newPic, boxMask, outline, Mask, fieldPlate, fieldRim } from '../style.mjs';
import { layoutBoard } from '../motifs.mjs';

const YELLOW = rampOf(TONES.yellow), RED = rampOf(TONES.red);

/**
 * A scallop shell fanned out above its hinge, red ribs, and two googly eyes.
 * @param pic the Pix
 * @param cx px (the hinge)
 * @param bottom px (the hinge's row)
 * @param radius px
 */
function eyedShell(pic, cx, bottom, radius) {
  const w = pic.width, h = pic.height;
  const fan = ovalMask(w, h, cx, bottom - radius * 0.1, radius, radius).minus(new Mask(w, h, (x, y) => y > bottom));
  plate(pic, fan, 0, YELLOW);
  for (let rib = -2; rib <= 2; rib++) {
    const angle = -Math.PI / 2 + rib * 0.42;
    pic.line(cx, bottom, Math.round(cx + Math.cos(angle) * radius * 0.95), Math.round(bottom + Math.sin(angle) * radius * 0.95),
      YELLOW.deep, 1);
  }
  fillMask(pic, boxMask(w, h, Math.round(cx - radius * 0.3), bottom - 1, Math.round(radius * 0.6), 2, 0), YELLOW.dark);
  const eye = Math.max(1, Math.round(radius * 0.26));
  for (const side of [-1, 1]) {
    const ex = Math.round(cx + side * radius * 0.34), ey = Math.round(bottom - radius * 0.5);
    const ball = ovalMask(w, h, ex, ey, eye + 0.4, eye + 0.4);
    outline(pic, ball, '#0b0d12');
    fillMask(pic, ball, '#ffffff');
    fillMask(pic, ovalMask(w, h, ex + side * -0.5, ey + 0.6, Math.max(0.6, eye * 0.45), Math.max(0.6, eye * 0.45)), '#0b0d12');
  }
}

/** @returns the SHELLED sticker (18 x 10) */
export const SHAPED = true;

export function sticker(pic = newPic(18, 10)) {
  fieldPlate(pic, RED);
  eyedShell(pic, 9, 8, 7);
  return pic;
}

/** @returns the SHELLED board (312 x 42) */
export function board() {
  return layoutBoard({ base: TONES.red, rim: rimStops(YELLOW), icon: (pic, a) =>
    eyedShell(pic, a.left + a.width / 2, a.top + a.height - 2, 26),
  name: 'SHELLED', nameRamp: YELLOW, slogan: 'FUEL FOR THE HARD-SHELLED.', sloganRamp: rampOf('#fbfcfe', 0.4) });
}
