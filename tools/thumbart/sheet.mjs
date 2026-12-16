// tools/thumbart/sheet.mjs - the contact sheet: pictures at 2x with their names under them, in a
// 3 x 5 pixel font (no text library here), for the review of a batch.
import { rgbOf } from './pixels.mjs';

// the glyphs: five rows of three cells, # set
const GLYPHS = {
  A: '.#.|#.#|###|#.#|#.#', B: '##.|#.#|##.|#.#|##.', C: '.##|#..|#..|#..|.##',
  D: '##.|#.#|#.#|#.#|##.', E: '###|#..|##.|#..|###', F: '###|#..|##.|#..|#..',
  G: '.##|#..|#.#|#.#|.##', H: '#.#|#.#|###|#.#|#.#', I: '###|.#.|.#.|.#.|###',
  J: '..#|..#|..#|#.#|.#.', K: '#.#|#.#|##.|#.#|#.#', L: '#..|#..|#..|#..|###',
  M: '#.#|###|###|#.#|#.#', N: '##.|#.#|#.#|#.#|#.#', O: '.#.|#.#|#.#|#.#|.#.',
  P: '##.|#.#|##.|#..|#..', Q: '.#.|#.#|#.#|##.|.##', R: '##.|#.#|##.|#.#|#.#',
  S: '.##|#..|.#.|..#|##.', T: '###|.#.|.#.|.#.|.#.', U: '#.#|#.#|#.#|#.#|###',
  V: '#.#|#.#|#.#|#.#|.#.', W: '#.#|#.#|###|###|#.#', X: '#.#|#.#|.#.|#.#|#.#',
  Y: '#.#|#.#|.#.|.#.|.#.', Z: '###|..#|.#.|#..|###', '.': '...|...|...|...|.#.',
  '-': '...|...|###|...|...', "'": '.#.|.#.|...|...|...', ' ': '...|...|...|...|...',
};
// the text's pixel size on the sheet, and the room under a picture for it
const TEXT_SCALE = 2, LABEL_H = 14, GAP = 6, BACKGROUND = [40, 40, 46];

/**
 * Writes a line of text into an RGBA sheet.
 * @param sheet { width, rgba }
 * @param text the words
 * @param x left px
 * @param y top px
 */
function writeText(sheet, text, x, y) {
  [...text.toUpperCase()].forEach((letter, index) => {
    const rows = (GLYPHS[letter] || GLYPHS[' ']).split('|');
    rows.forEach((row, rowAt) => {
      [...row].forEach((cell, cellAt) => {
        if (cell !== '#') return;
        for (let dy = 0; dy < TEXT_SCALE; dy++) {
          for (let dx = 0; dx < TEXT_SCALE; dx++) {
            const px = x + (index * 4 + cellAt) * TEXT_SCALE + dx;
            const at = ((y + rowAt * TEXT_SCALE + dy) * sheet.width + px) * 4;
            sheet.rgba.set(rgbOf('#f0ecdc'), at);
          }
        }
      });
    });
  });
}

/**
 * The sheet: the pictures in rows, each at 2x with its name under it.
 * @param entries [{ name, pic }] (pic a Pix)
 * @param columns pictures per row
 * @returns { width, height, rgba }
 */
export function contactSheet(entries, columns = 4) {
  const zoom = 2, cellW = 96 * zoom, cellH = 60 * zoom + LABEL_H;
  const rows = Math.ceil(entries.length / columns);
  const width = columns * (cellW + GAP) + GAP, height = rows * (cellH + GAP) + GAP;
  const rgba = Buffer.alloc(width * height * 4);
  for (let at = 0; at < rgba.length; at += 4) rgba.set([...BACKGROUND, 255], at);
  entries.forEach(({ name, pic }, index) => {
    const left = GAP + (index % columns) * (cellW + GAP);
    const top = GAP + Math.floor(index / columns) * (cellH + GAP);
    const big = pic.toRgba(zoom);
    for (let y = 0; y < big.height; y++) {
      big.rgba.copy(rgba, ((top + y) * width + left) * 4, y * big.width * 4,
        (y + 1) * big.width * 4);
    }
    writeText({ width, rgba }, name.slice(0, 23), left, top + big.height + 4);
  });
  return { width, height, rgba };
}
