// brands/castrait.mjs - CASTRAIT (oil; the Castrol parody, the name sounds like "castrate"): green
// and red with white letters; the comic touch is a wincing oil drop and scissors closing in.
import { Pix } from '../../thumbart/pixels.mjs';
import { FACES } from '../font.mjs';
import { TONES, rampOf, ovalMask, polyMask, lineMask, badgePart, boardPlate, bevelText, textMask,
  bevelFill, outline, fillMask, newPic, boxMask, Mask, fieldPlate, fieldRim } from '../style.mjs';

const GREEN = rampOf(TONES.green), RED = rampOf(TONES.red), AMBER = rampOf(TONES.amber);
const WHITE = rampOf('#fbfcfe', 0.4), STEEL = rampOf(TONES.steel);
const INK = '#10161a';

/**
 * The oil drop with a wincing face: > < eyes, a wobbly mouth, a bead of sweat.
 * @param pic the Pix
 * @param left px
 * @param top px
 * @param size px: the drop is size wide and 1.25 size tall
 */
function wincingDrop(pic, left, top, size) {
  const half = size / 2, cx = left + half, bodyTop = top + size * 0.45;
  const mask = polyMask(pic.width, pic.height, [[cx, top], [left + size * 0.92, bodyTop + half * 0.7],
    [left + size * 0.08, bodyTop + half * 0.7]])
    .plus(ovalMask(pic.width, pic.height, cx, bodyTop + half * 0.9, half * 0.98, half * 0.9));
  badgePart(pic, mask, TONES.amber);
  const eyeY = Math.round(bodyTop + half * 0.7), mouthY = Math.round(bodyTop + half * 1.25);
  const arm = Math.max(1, Math.round(size * 0.1)), thick = Math.max(1, Math.round(size / 13));
  for (const side of [-1, 1]) {
    const ex = Math.round(cx + side * half * 0.45);
    // > on the left eye, < on the right: squeezed shut
    pic.path([[ex - side * arm, eyeY - arm], [ex + side * arm, eyeY], [ex - side * arm, eyeY + arm]],
      INK, thick);
  }
  pic.path([[cx - arm * 1.6, mouthY], [cx - arm * 0.5, mouthY - arm * 0.6], [cx + arm * 0.5, mouthY],
    [cx + arm * 1.6, mouthY - arm * 0.6]], INK, thick);
  pic.rect(Math.round(left + size * 0.2), Math.round(bodyTop + half * 0.5), 2, Math.round(size * 0.25),
    AMBER.hi);
}

/**
 * Scissors open to the left: two bevelled blades crossing at a pivot, two red rings.
 * @param pic the Pix
 * @param left px (the blade tips)
 * @param top px
 * @param length px
 * @param thick px blade width
 */
function scissors(pic, left, top, length, thick) {
  const spread = length * 0.28, pivotX = left + length * 0.62, midY = top + spread + thick;
  const blades = lineMask(pic.width, pic.height, [
    [left, midY - spread, left + length - thick * 2, midY + spread, thick],
    [left, midY + spread, left + length - thick * 2, midY - spread, thick]]);
  badgePart(pic, blades, TONES.steel);
  const ringW = thick * 2.2, ringH = thick * 1.9;
  for (const side of [-1, 1]) {
    const ring = ovalMask(pic.width, pic.height, left + length - ringW * 0.6,
      midY - side * (spread + ringH * 0.2), ringW, ringH);
    badgePart(pic, ring, TONES.red);
    fillMask(pic, ovalMask(pic.width, pic.height, left + length - ringW * 0.6,
      midY - side * (spread + ringH * 0.2), ringW * 0.45, ringH * 0.4), RED.line);
  }
  pic.rect(Math.round(pivotX) - 1, Math.round(midY) - 1, 3, 3, STEEL.line);
}

// the sticker's drop (7 x 8): a = amber body
const STICKER_DROP = ['...a...', '..aaa..', '..aaa..', '.aaaaaa'.slice(0, 7), 'aaaaaaa', 'aaaaaaa', 'aaaaaaa',
  '.aaaaa.'];

/** @returns the CASTRAIT sticker (18 x 10) */
export const SHAPED = true;

export function sticker(pic = newPic(18, 10)) {
  const drop = new Mask(18, 10);
  STICKER_DROP.forEach((row, rowAt) => [...row].forEach((cell, at) => {
    if (cell === 'a') drop.add(1 + at, 1 + rowAt);
  }));
  outline(pic, drop, AMBER.line);
  bevelFill(pic, drop, AMBER);
  pic.set(2, 5, INK);
  pic.set(6, 5, INK);
  pic.rect(3, 7, 3, 1, INK);
  // the scissors: two chunky crossed blades with dark edges and red rings
  const blades = lineMask(18, 10, [[10, 1, 15, 8, 2], [10, 8, 15, 1, 2]]);
  outline(pic, blades, '#0b0d12');
  fillMask(pic, blades, '#e6ebf1');
  for (const y of [0, 7]) {
    pic.rect(14, y, 3, 3, '#0b0d12');
    pic.rect(15, y + 1, 1, 1, RED.mid);
    pic.rect(14, y, 3, 1, RED.mid);
  }
  return pic;
}

/** @returns the CASTRAIT board (312 x 42) */
export function board() {
  const { pic } = boardPlate(TONES.green);
  pic.rect(5, 34, 302, 2, RED.mid);
  pic.rect(5, 34, 302, 1, RED.hi);
  wincingDrop(pic, 9, 5, 26);
  const size = { width: 312, height: 42 };
  bevelText(pic, textMask(FACES.big, 'CASTRAIT', size, 46, 8, 3), WHITE, 2);
  scissors(pic, 194, 7, 40, 3);
  bevelText(pic, textMask(FACES.big, 'A CUT', size, 244, 6, 2), rampOf(TONES.amber), 1);
  bevelText(pic, textMask(FACES.big, 'ABOVE', size, 244, 21, 2), rampOf(TONES.amber), 1);
  return pic;
}
