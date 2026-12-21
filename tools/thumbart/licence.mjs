// tools/thumbart/licence.mjs - the parody photocard DRIVING LICENCE for ACCOLADES, drawn by script
// into assets/accolades/licence-driving.png (128 x 80, hard pixels, the 1 px dark rim of the
// owner's painted icons). The NAME and the NUMBER are left empty: the game writes the Story name
// and the licence number at runtime (NAME_BOX, NUMBER_AT below). The helmet is drawn in two
// marker colours (HELMET, VISOR) that the game swaps for the player's picks (menu/licencecard.ts
// keeps the same two values). No real logo, flag or crest: a generic helmet head.
//   node tools/thumbart/licence.mjs [zoomed-preview-dir]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Pix } from './pixels.mjs';
import { encodePng } from '../lib/png.mjs';

const WIDTH = 128, HEIGHT = 80;
// where the game draws the Story name: left px, top px, width px, height px
export const NAME_BOX = { x: 46, y: 25, w: 76, h: 11 };
// where the licence number goes: left px, top px, width px
export const NUMBER_AT = { x: 54, y: 40, w: 70 };
// the recolourable helmet and visor: the game swaps exactly these two pixel colours
export const HELMET = '#5a3e68', VISOR = '#fcf2fc';
const INK = '#2a1a2e', RIM = '#3a2018', BODY = '#e6c4ee', BAND = '#f08cb8', BAND_LOW = '#c8648e';
const PALE = '#f8e6f8', WELL = '#fdf4fd', SHADE = '#c9a2d6', HEAD = '#7a5a88', HEAD_LOW = HELMET;
const HOLO = ['#7fe8ff', '#b890ff', '#ffe27a', '#8cffb0'];
const DIGITS = {
  0: '###|#.#|#.#|#.#|###', 1: '.#.|##.|.#.|.#.|###', 2: '##.|..#|.#.|#..|###',
  3: '##.|..#|.#.|..#|##.', 4: '#.#|#.#|###|..#|..#', 5: '###|#..|##.|..#|##.',
  6: '.##|#..|###|#.#|###', 7: '###|..#|.#.|.#.|.#.', 8: '###|#.#|###|#.#|###',
  9: '###|#.#|###|..#|##.',
};
const LETTERS = {
  A: '.#.|#.#|###|#.#|#.#', B: '##.|#.#|##.|#.#|##.', C: '.##|#..|#..|#..|.##',
  D: '##.|#.#|#.#|#.#|##.', E: '###|#..|##.|#..|###', G: '.##|#..|#.#|#.#|.##',
  I: '###|.#.|.#.|.#.|###', L: '#..|#..|#..|#..|###', N: '##.|#.#|#.#|#.#|#.#',
  R: '##.|#.#|##.|#.#|#.#', T: '###|.#.|.#.|.#.|.#.', V: '#.#|#.#|#.#|#.#|.#.', '-': '...|...|###|...|...',
  ' ': '...|...|...|...|...', '.': '...|...|...|...|.#.',
};
const GLYPHS = { ...DIGITS, ...LETTERS };

/**
 * Writes text in the 3 x 5 pixel face, one pixel a cell.
 * @param pic the picture
 * @param text the words
 * @param x left px
 * @param y top px
 * @param colour colour
 */
function write(pic, text, x, y, colour) {
  [...text].forEach((letter, index) => {
    (GLYPHS[letter] || GLYPHS[' ']).split('|').forEach((row, rowAt) => {
      [...row].forEach((cell, cellAt) => {
        if (cell === '#') pic.set(x + index * 4 + cellAt, y + rowAt, colour);
      });
    });
  });
}

/**
 * A big letter B, 2 px strokes (the category).
 * @param pic the picture
 * @param x left px
 * @param y top px
 */
function bigB(pic, x, y) {
  pic.rect(x, y, 2, 11, INK);
  pic.rect(x, y, 6, 2, INK);
  pic.rect(x, y + 4, 6, 2, INK);
  pic.rect(x, y + 9, 6, 2, INK);
  pic.rect(x + 5, y + 1, 2, 4, INK);
  pic.rect(x + 6, y + 6, 2, 4, INK);
}

/**
 * The portrait: a flat head and shoulders under a helmet, no face.
 * @param pic the picture
 */
function portrait(pic) {
  pic.rect(7, 17, 34, 42, RIM);
  pic.rect(8, 18, 32, 40, SHADE);
  pic.rect(8, 18, 32, 4, PALE);
  pic.ellipse(24, 62, 15, 11, HEAD);
  pic.ellipse(24, 38, 9, 11, HEAD);
  pic.ellipse(24, 33, 10, 10, HEAD_LOW);
  pic.rect(15, 35, 19, 5, VISOR);
  pic.rect(15, 41, 19, 1, HEAD_LOW);
  pic.rect(9, 52, 30, 5, SHADE);
  pic.rect(5, 58, 38, 21, BODY);
  pic.rect(7, 58, 34, 1, RIM);
}

/**
 * The hologram square and the tick.
 * @param pic the picture
 */
function hologram(pic) {
  pic.rect(101, 49, 20, 20, RIM);
  for (let y = 0; y < 18; y++) {
    for (let x = 0; x < 18; x++) {
      pic.set(102 + x, 50 + y, HOLO[(Math.floor(x / 3) + Math.floor(y / 3)) % HOLO.length]);
    }
  }
  pic.path([[106, 59], [110, 63], [117, 53]], RIM, 2);
}

/**
 * The whole card.
 * @returns the picture
 */
export function drawLicence() {
  const pic = new Pix(WIDTH, HEIGHT);
  pic.rect(0, 0, WIDTH, HEIGHT, RIM);
  pic.rect(1, 1, WIDTH - 2, HEIGHT - 2, BODY);
  pic.rect(1, 1, WIDTH - 2, 12, BAND);
  pic.rect(1, 12, WIDTH - 2, 1, BAND_LOW);
  write(pic, 'RAC3R DRIVING LICENCE', 4, 5, INK);
  portrait(pic);
  write(pic, '1.', 44, 19, INK);
  pic.rect(NAME_BOX.x - 1, NAME_BOX.y - 1, NAME_BOX.w + 2, NAME_BOX.h + 2, SHADE);
  pic.rect(NAME_BOX.x, NAME_BOX.y, NAME_BOX.w, NAME_BOX.h, WELL);
  write(pic, '4.', 44, 41, INK);
  write(pic, '9.', 44, 52, INK);
  bigB(pic, 54, 54);
  write(pic, 'CAT', 64, 59, INK);
  hologram(pic);
  pic.rect(7, 63, 34, 1, BAND_LOW);
  write(pic, 'RAC3R', 8, 66, BAND_LOW);
  return pic;
}

const here = path.dirname(fileURLToPath(import.meta.url));
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const pic = drawLicence();
  const out = path.join(here, '..', '..', 'assets', 'accolades');
  fs.mkdirSync(out, { recursive: true });
  const one = pic.toRgba(1);
  fs.writeFileSync(path.join(out, 'licence-driving.png'), encodePng(one.width, one.height, one.rgba));
  if (process.argv[2]) {
    for (const zoom of [2, 4]) {
      const big = pic.toRgba(zoom);
      fs.writeFileSync(path.join(process.argv[2], `licence-${zoom}x.png`),
        encodePng(big.width, big.height, big.rgba));
    }
  }
}
