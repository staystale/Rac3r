// tools/sponsorart/font.mjs - the two pixel faces of the sponsor artwork: a 3 x 5 for stickers and
// a 5 x 7 for boards (a board scales it by a whole number). Flat pixels, no smoothing.

const FACE_3X5 = {
  A: '.#.|#.#|###|#.#|#.#', B: '##.|#.#|##.|#.#|##.', C: '.##|#..|#..|#..|.##',
  E: '###|#..|##.|#..|###', F: '###|#..|##.|#..|#..', J: '..#|..#|..#|#.#|.#.', H: '#.#|#.#|###|#.#|#.#', L: '#..|#..|#..|#..|###',
  M: '#..#|####|####|#..#|#..#', N: '##.|#.#|#.#|#.#|#.#', O: '.#.|#.#|#.#|#.#|.#.',
  P: '##.|#.#|##.|#..|#..', R: '##.|#.#|##.|#.#|#.#', S: '.##|#..|.#.|..#|##.',
  T: '###|.#.|.#.|.#.|.#.', U: '#.#|#.#|#.#|#.#|###', ' ': '...|...|...|...|...',
};

const FACE_5X7 = {
  A: '.###.|#...#|#...#|#####|#...#|#...#|#...#', B: '####.|#...#|#...#|####.|#...#|#...#|####.',
  C: '.###.|#...#|#....|#....|#....|#...#|.###.', D: '####.|#...#|#...#|#...#|#...#|#...#|####.',
  E: '#####|#....|#....|####.|#....|#....|#####', F: '#####|#....|#....|####.|#....|#....|#....',
  G: '.###.|#...#|#....|#.###|#...#|#...#|.###.', H: '#...#|#...#|#...#|#####|#...#|#...#|#...#',
  I: '#####|..#..|..#..|..#..|..#..|..#..|#####', J: '..###|...#.|...#.|...#.|...#.|#..#.|.##..',
  K: '#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#', L: '#....|#....|#....|#....|#....|#....|#####',
  M: '#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#', N: '#...#|##..#|##..#|#.#.#|#..##|#..##|#...#',
  O: '.###.|#...#|#...#|#...#|#...#|#...#|.###.', P: '####.|#...#|#...#|####.|#....|#....|#....',
  Q: '.###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#', R: '####.|#...#|#...#|####.|#.#..|#..#.|#...#', S: '.####|#....|#....|.###.|....#|....#|####.',
  T: '#####|..#..|..#..|..#..|..#..|..#..|..#..', U: '#...#|#...#|#...#|#...#|#...#|#...#|.###.',
  V: '#...#|#...#|#...#|#...#|#...#|.#.#.|..#..', W: '#...#|#...#|#...#|#.#.#|#.#.#|##.##|#...#',
  X: '#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#', Y: '#...#|#...#|.#.#.|..#..|..#..|..#..|..#..',
  Z: '#####|....#|...#.|..#..|.#...|#....|#####', '.': '.|.|.|.|.|.|#', '!': '#|#|#|#|#|.|#',
  "'": '#|#|.|.|.|.|.', '-': '...|...|...|###|...|...|...', ',': '..|..|..|.#|#.|..|..', '?': '.##.|#..#|...#|..#.|..#.|....|..#.', '+': '...|.#.|.#.|###|.#.|.#.|...',
  ' ': '...|...|...|...|...|...|...',
};

export const FACES = { small: FACE_3X5, big: FACE_5X7 };

/**
 * The width of a text, px.
 * @param face FACES.small or FACES.big
 * @param text the words
 * @param scale whole-number zoom
 * @returns px
 */
export function textWidth(face, text, scale = 1) {
  let total = 0;
  for (const letter of text) total += ((face[letter] || face[' ']).indexOf('|') + 1) * scale;
  return total - scale;
}

/**
 * Writes text in a face; a letter's pixels are scale x scale blocks.
 * @param pic the Pix
 * @param face FACES.small or FACES.big
 * @param text the words
 * @param left px
 * @param top px
 * @param colour '#rrggbb'
 * @param scale whole-number zoom
 */
export function writeText(pic, face, text, left, top, colour, scale = 1) {
  let cursor = left;
  for (const letter of text) {
    const rows = (face[letter] || face[' ']).split('|');
    rows.forEach((row, rowAt) => [...row].forEach((cell, cellAt) => {
      if (cell === '#') pic.rect(cursor + cellAt * scale, top + rowAt * scale, scale, scale, colour);
    }));
    cursor += (rows[0].length + 1) * scale;
  }
}

/**
 * Writes text with a one-block drop shadow (the shadow behind, down and right).
 * @param pic the Pix
 * @param face the face
 * @param text the words
 * @param left px
 * @param top px
 * @param colours { ink, shadow }
 * @param scale whole-number zoom
 */
export function writeShadowed(pic, face, text, left, top, colours, scale = 1) {
  const drop = Math.max(1, Math.floor(scale / 2));
  writeText(pic, face, text, left + drop, top + drop, colours.shadow, scale);
  writeText(pic, face, text, left, top, colours.ink, scale);
}
