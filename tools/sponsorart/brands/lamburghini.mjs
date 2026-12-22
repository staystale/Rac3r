// brands/lamburghini.mjs - LAMBURGHINI (the Lamborghini parody): the gold-rimmed black shield, but
// the beast is a RAM (not a bull): a gold ram's head with big curled horns. "RAM-PANT".
import { FACES } from '../font.mjs';
import { TONES, rampOf, rimStops, GOLD, shieldMask, ovalMask, lineMask, boardPlate, bevelText,
  textMask, outline, fillMask, newPic, plate, bevelFill, polyMask, Mask, fieldPlate, fieldRim } from '../style.mjs';

const GOLDR = rampOf(TONES.gold), BLACK = rampOf('#1a1b20'), SIZE = { width: 312, height: 42 };

/**
 * A ram's head, front on: a pale muzzle and face, two big curled horns, dark eyes and nostrils.
 * @param pic the Pix
 * @param cx px
 * @param cy px
 * @param unit px of one drawing cell (the head is 12 cells wide)
 */
function ramHead(pic, cx, cy, unit) {
  const w = pic.width, h = pic.height;
  for (const side of [-1, 1]) {
    // the horn: a spiral that starts beside the forehead and curls outward and down, 1.5 turns
    const segments = [];
    let prev = null;
    for (let step = 0; step <= 14; step++) {
      const t = step / 14, angle = (side > 0 ? -0.9 : Math.PI + 0.9) + side * t * 4.3;
      const radius = unit * (4.6 - 3.2 * t);
      const hx = cx + side * unit * 3.2, hy = cy - unit * 0.2;
      const point = [hx + Math.cos(angle) * radius, hy + Math.sin(angle) * radius];
      if (prev) segments.push([prev[0], prev[1], point[0], point[1], Math.max(1, Math.round(unit * (1.5 - t)))]);
      prev = point;
    }
    const horn = lineMask(w, h, segments);
    outline(pic, horn, GOLDR.line);
    bevelFill(pic, horn, GOLDR);
  }
  const face = polyMask(w, h, [[cx - unit * 2.4, cy - unit * 3.2], [cx + unit * 2.4, cy - unit * 3.2],
    [cx + unit * 2.9, cy - unit * 1.2], [cx + unit * 1.5, cy + unit * 1.8],
    [cx + unit * 1.2, cy + unit * 3.8], [cx - unit * 1.2, cy + unit * 3.8],
    [cx - unit * 1.5, cy + unit * 1.8], [cx - unit * 2.9, cy - unit * 1.2]]);
  outline(pic, face, GOLDR.line);
  bevelFill(pic, face, rampOf('#f3dc8a'));
  fillMask(pic, ovalMask(w, h, cx, cy + unit * 2.7, unit * 1.15, unit * 1.1), '#fff6d6');
  fillMask(pic, polyMask(w, h, [[cx - unit * 2.4, cy - unit * 1.9], [cx + unit * 2.4, cy - unit * 1.9],
    [cx + unit * 2.4, cy - unit * 1.1], [cx - unit * 2.4, cy - unit * 1.1]]), '#c9a444');
  for (const side of [-1, 1]) {
    const eye = Math.max(1, Math.round(unit * 0.7));
    pic.rect(Math.round(cx + side * unit * 1.3 - eye / 2), Math.round(cy - unit * 0.6), eye, eye, '#1a1b20');
    pic.rect(Math.round(cx + side * unit * 0.5 - 0.5), Math.round(cy + unit * 3), Math.max(1, Math.round(unit * 0.5)),
      Math.max(1, Math.round(unit * 0.5)), '#6b4220');
  }
}

/** @returns the LAMBURGHINI sticker (18 x 10) */
export const SHAPED = true;

export function sticker(pic = newPic(18, 10)) {
  const shield = shieldMask(18, 10, 4.5, 0, 9, 10);
  plate(pic, shield, 1, BLACK, GOLD);
  ramHead(pic, 9, 5, 1);
  return pic;
}

/** @returns the LAMBURGHINI board (312 x 42) */
export function board() {
  const { pic } = boardPlate('#1a1b20', GOLD);
  const shield = shieldMask(312, 42, 14, 4, 34, 36);
  plate(pic, shield, 2, BLACK, GOLD);
  ramHead(pic, 31, 19, 3);
  bevelText(pic, textMask(FACES.big, 'LAMBURGHINI', SIZE, 62, 7, 3), GOLDR, 2);
  bevelText(pic, textMask(FACES.big, 'RAM-PANT SINCE FOREVER', SIZE, 62, 30, 1), rampOf('#fbfcfe', 0.4), 1);
  return pic;
}
