// brands/clunk.mjs - ARNOLD CLUNK (a big dealer group): navy, a white car that goes CLUNK, and
// a check that is done by eye.
import { TONES, rampOf, rimStops, boardPlate, polyMask, fillMask, textMask, plate } from '../style.mjs';
import { FACES } from '../font.mjs';
import { carSide } from '../motifs.mjs';
import { SIZE, boardWords, letterSticker } from './placeboard.mjs';

const NAVY = rampOf(TONES.navy), WHITE = rampOf('#fbfcfe', 0.4), YELLOW = rampOf(TONES.yellow);
const RED = rampOf(TONES.red);

/** @returns the ARNOLD CLUNK sticker (18 x 10) */
export function sticker() {
  return letterSticker(TONES.navy, 'CLNK', '#f7c81e');
}

/** @returns the ARNOLD CLUNK board (312 x 42) */
export function board() {
  const { pic } = boardPlate(TONES.navy, rimStops(YELLOW));
  carSide(pic, 9, 12, 50, '#fbfcfe');
  boardWords(pic, 68, 'ARNOLD CLUNK', WHITE, 'CHECKED OVER (BY EYE)', YELLOW.hi);
  const corners = [];
  for (let i = 0; i < 16; i++) {
    const angle = Math.PI * i / 8, reach = i % 2 ? 13 : 19;
    corners.push([281 + Math.cos(angle) * reach, 21 + Math.sin(angle) * reach]);
  }
  plate(pic, polyMask(312, 42, corners), 0, YELLOW);
  fillMask(pic, textMask(FACES.big, 'CLUNK', SIZE, 266, 17, 1), RED.deep);
  return pic;
}
