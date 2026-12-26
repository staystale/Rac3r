// menu/whfont.ts - THE WAREHOUSE FLOOR'S PAINTED LETTERS (?tyrewarehouse): a 3 x 5 pixel stencil
// font for the bay names and signs painted on the floor, and the hash the scenery uses in place of
// a random number (the same place always paints the same, so a tile can be painted again alone).

// each letter: 15 cells, row by row, 1 = paint
const GLYPHS: Record<string, string> = {
  A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110',
  E: '111100110100111', F: '111100110100100', G: '011100101101011', H: '101101111101101',
  I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111',
  M: '101111111101101', N: '110101101101101', O: '010101101101010', P: '110101110100100',
  Q: '010101101111011', R: '110101110101101', S: '011100010001110', T: '111010010010010',
  U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101',
  Y: '101101010010010', Z: '111001010100111', '+': '000010111010000', '/': '001001010100100',
  '0': '111101101101111', '1': '010110010010111', '2': '110001010100111', '3': '110001010001110',
  '4': '101101111001001', '5': '111100110001110', '6': '011100111101111', '7': '111001010010010',
  '8': '111101111101111', '9': '111101111001110', ' ': '000000000000000',
};

/**
 * A repeatable number from a place.
 * @param x a whole number
 * @param y a whole number
 * @returns 0 up to (not including) 1
 */
export function hashOf(x: number, y: number): number {
  let value = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  value = Math.imul(value ^ (value >>> 13), 1274126177);
  return ((value ^ (value >>> 16)) >>> 0) / 4294967296;
}

/** @returns the width of a word painted at this scale, art px */
export const wordWidth = (words: string, scale: number): number => words.length * 4 * scale
  - scale;

/**
 * Paints a word of the floor font.
 * @param ctx the context (its units are art px)
 * @param words the word (capitals, digits, + and /)
 * @param place the top left corner and the size of one cell, art px
 * @param place.x left
 * @param place.y top
 * @param place.scale art px a cell of a letter covers
 * @param colour the paint
 */
export function paintWord(ctx: CanvasRenderingContext2D, words: string,
  place: { x: number; y: number; scale: number }, colour: string): void {
  ctx.fillStyle = colour;
  let left = place.x;
  for (const letter of words) {
    const bits = GLYPHS[letter] ?? GLYPHS[' '];
    for (let cell = 0; cell < 15; cell++) {
      if (bits[cell] === '1') {
        ctx.fillRect(left + (cell % 3) * place.scale, place.y + Math.floor(cell / 3) * place.scale,
          place.scale, place.scale);
      }
    }
    left += 4 * place.scale;
  }
}
