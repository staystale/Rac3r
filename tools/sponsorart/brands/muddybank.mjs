// brands/muddybank.mjs - MUDDY BANK (local): a stone bank front, up to its steps in mud, with mud
// splats on its columns. "Stuck as wellies."
import { FACES } from '../font.mjs';
import { TONES, rampOf, rimStops, ovalMask, polyMask, boardPlate, bevelText, textMask, outline,
  fillMask, newPic, boxMask, plate, lay, fieldPlate, fieldRim } from '../style.mjs';

const MUD = rampOf('#6b4a2a'), STONE = rampOf('#d8cfb8'), WHITE = rampOf('#fbfcfe', 0.4);
const GOLDR = rampOf(TONES.gold), SIZE = { width: 312, height: 42 };

/**
 * A bank front: a pediment, four columns, steps, then mud lapping over the bottom and a splat.
 * @param pic the Pix
 * @param left px
 * @param top px
 * @param width px
 * @param height px
 */
function mudBank(pic, left, top, width, height) {
  const w = pic.width, h = pic.height, x = (s) => left + width * s, y = (s) => top + height * s;
  plate(pic, polyMask(w, h, [[x(0), y(0.3)], [x(0.5), y(0)], [x(1), y(0.3)]]), 0, STONE);
  plate(pic, boxMask(w, h, x(0.04), y(0.32), width * 0.92, height * 0.1, 0), 0, STONE);
  for (const s of [0.1, 0.34, 0.58, 0.8]) {
    plate(pic, boxMask(w, h, x(s), y(0.44), Math.max(2, width * 0.1), height * 0.4, 0), 0, STONE);
  }
  plate(pic, boxMask(w, h, x(0), y(0.84), width, height * 0.16, 0), 0, STONE);
  const mud = polyMask(w, h, [[x(-0.05), y(0.7)], [x(0.2), y(0.6)], [x(0.35), y(0.7)], [x(0.55), y(0.58)],
    [x(0.75), y(0.7)], [x(1.05), y(0.62)], [x(1.05), y(1.05)], [x(-0.05), y(1.05)]]);
  outline(pic, mud, MUD.line);
  fillMask(pic, mud, MUD.mid);
  fillMask(pic, mud.minus(mud.shifted(0, 1)), MUD.light);
  for (const [sx, sy, r] of [[0.28, 0.36, 0.07], [0.7, 0.5, 0.06], [0.5, 0.22, 0.05]]) {
    fillMask(pic, ovalMask(w, h, x(sx), y(sy), Math.max(1, width * r), Math.max(1, width * r)), MUD.mid);
  }
}

/** @returns the MUDDY BANK sticker: a stone bank front sinking into a mud mound, die-cut */
export const SHAPED = true;

export function sticker(pic = newPic(18, 10)) {
  lay(pic, ['......kk......', '....kkssk.....', '..kkssssssk...', '.kssssssssssk.', '.ksskssksskss.',
    '.ksskssksskss.', 'kmmmsmmmmmsmmmk', 'kmmmmmmmmmmmmmk', '.kdddddddddddk.'], 2, 0,
  { s: STONE.hi, m: MUD.light, d: MUD.dark, k: '#2a1a0a' });
  return pic;
}

/** @returns the MUDDY BANK board (312 x 42) */
export function board() {
  const { pic } = boardPlate('#8a6a3a', rimStops(MUD));
  mudBank(pic, 10, 5, 52, 31);
  bevelText(pic, textMask(FACES.big, 'MUDDY BANK', SIZE, 76, 8, 3), WHITE, 2);
  bevelText(pic, textMask(FACES.big, 'SAFE AS HOUSES. STUCK AS WELLIES.', SIZE, 76, 29, 1), GOLDR, 1);
  return pic;
}
