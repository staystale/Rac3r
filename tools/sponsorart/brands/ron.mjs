// brands/ron.mjs - HONEST RON'S CAR SALES (a local dodgy dealer): yellow and red, bunting, a grin
// under a moustache, and small print that says the quiet part.
import { FACES } from '../font.mjs';
import { TONES, rampOf, rimStops, ovalMask, polyMask, badgePart, boardPlate, bevelText, textMask,
  bevelFill, outline, fillMask, newPic, boxMask, plate } from '../style.mjs';

const YELLOW = rampOf(TONES.yellow), RED = rampOf(TONES.red), SKIN = rampOf(TONES.skin);
const BROWN = rampOf(TONES.brown), WHITE = rampOf('#fffdf2', 0.4), GREEN = rampOf(TONES.green);
const INK = '#2a1a14', SIZE = { width: 312, height: 42 };

/**
 * Ron's face: skin, hair, shifty eyes, a thick moustache, a grin of teeth.
 * @param pic the Pix
 * @param cx px
 * @param cy px
 * @param width px
 * @param height px
 */
function ronFace(pic, cx, cy, width, height) {
  const unit = Math.max(1, Math.round(width / 12));
  const face = ovalMask(pic.width, pic.height, cx, cy, width / 2, height / 2);
  plate(pic, face, 0, SKIN);
  fillMask(pic, boxMask(pic.width, pic.height, Math.round(cx - width / 2 + unit), Math.round(cy - height / 2),
    Math.round(width - unit * 2), unit * 2, 0).minus(face.eroded(unit)), BROWN.mid);
  for (const side of [-1, 1]) {
    const ex = Math.round(cx + side * width * 0.24);
    pic.rect(ex - unit, Math.round(cy - height * 0.12), unit * 2 + 1, unit * 2, '#fffdf2');
    pic.rect(ex + (side > 0 ? 0 : -unit), Math.round(cy - height * 0.12) + (unit > 1 ? 1 : 0), unit, unit,
      INK);
  }
  const grin = Math.round(cy + height * 0.22);
  pic.rect(Math.round(cx - width * 0.22), grin, Math.round(width * 0.44), unit * 2, '#fffdf2');
  const moustache = Math.round(cy + height * 0.08);
  bevelFill(pic, boxMask(pic.width, pic.height, Math.round(cx - width * 0.36), moustache,
    Math.round(width * 0.72), Math.max(2, unit * 2), 1), BROWN);
}

/** @returns the RON sticker (18 x 10) */
export function sticker() {
  const pic = newPic(18, 10);
  plate(pic, boxMask(18, 10, 0, 0, 18, 10, 1), 0, YELLOW);
  outline(pic, boxMask(18, 10, 1, 1, 16, 8, 0), RED.mid);
  fillMask(pic, textMask(FACES.small, 'RON', SIZE, 2, 2, 1), RED.deep);
  pic.rect(14, 3, 3, 3, SKIN.mid);
  pic.set(14, 4, INK);
  pic.set(16, 4, INK);
  pic.rect(14, 5, 3, 1, BROWN.mid);
  pic.rect(2, 7, 14, 1, RED.mid);
  return pic;
}

/**
 * A line of bunting: small triangle flags in red, white and green with a dark outline.
 * @param pic the Pix
 */
function bunting(pic) {
  const colours = [RED.mid, '#f4f1e6', GREEN.mid];
  for (let at = 0; at < 300; at += 12) {
    const flag = polyMask(pic.width, pic.height, [[5 + at, 4], [16 + at, 4], [10.5 + at, 11]]);
    outline(pic, flag, INK);
    fillMask(pic, flag, colours[(at / 12) % 3]);
  }
}

/** @returns the RON board (312 x 42) */
export function board() {
  const { pic } = boardPlate(TONES.yellow, rimStops(RED));
  bunting(pic);
  bevelText(pic, textMask(FACES.big, "HONEST RON'S", SIZE, 9, 12, 2), RED, 1);
  bevelText(pic, textMask(FACES.big, 'CAR SALES', SIZE, 158, 12, 2), rampOf('#3a2a22'), 1);
  const tag = boxMask(312, 42, 9, 29, 62, 9, 1);
  outline(pic, tag, INK);
  fillMask(pic, tag, RED.mid);
  fillMask(pic, textMask(FACES.big, 'TRUST ME!', SIZE, 12, 30, 1), '#fffdf2');
  fillMask(pic, textMask(FACES.big, 'NO REFUNDS', SIZE, 82, 30, 1), RED.deep);
  fillMask(pic, textMask(FACES.big, 'NO QUESTIONS', SIZE, 150, 30, 1), RED.deep);
  ronFace(pic, 285, 24, 30, 28);
  return pic;
}
