// menu/whfont.ts - THE HASH THE WAREHOUSE'S SCENERY USES IN PLACE OF A RANDOM NUMBER
// (?tyrewarehouse): the same place always paints the same, so a tile can be painted again alone.
// (The floor's lettering is the menu's own pixel face, painted in menu/whscene.ts.)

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

// THE FLOOR'S BLOCK LETTERS: 5 cells high, a cell is a few art px, a dark edge round it. The M and
// the W are wider than the rest and their notches are open (the face the menu uses fills them in at
// this size: MUD read as HUD, WET as UET). Rows top to bottom, X is paint.
const BLOCK_GLYPHS: Record<string, string[]> = {
  'A': ['.XXX.', 'X...X', 'XXXXX', 'X...X', 'X...X'],
  'D': ['XXXX.', 'X...X', 'X...X', 'X...X', 'XXXX.'],
  'E': ['XXXXX', 'X....', 'XXX..', 'X....', 'XXXXX'],
  'G': ['.XXXX', 'X....', 'X..XX', 'X...X', '.XXX.'],
  'H': ['X...X', 'X...X', 'XXXXX', 'X...X', 'X...X'],
  'I': ['XXX', '.X.', '.X.', '.X.', 'XXX'],
  'L': ['X....', 'X....', 'X....', 'X....', 'XXXXX'],
  'N': ['X...X', 'XX..X', 'X.X.X', 'X..XX', 'X...X'],
  'O': ['.XXX.', 'X...X', 'X...X', 'X...X', '.XXX.'],
  'P': ['XXXX.', 'X...X', 'XXXX.', 'X....', 'X....'],
  'R': ['XXXX.', 'X...X', 'XXXX.', 'X..X.', 'X...X'],
  'S': ['.XXXX', 'X....', '.XXX.', '....X', 'XXXX.'],
  'T': ['XXXXX', '..X..', '..X..', '..X..', '..X..'],
  'U': ['X...X', 'X...X', 'X...X', 'X...X', '.XXX.'],
  'V': ['X...X', 'X...X', 'X...X', '.X.X.', '..X..'],
  'X': ['X...X', '.X.X.', '..X..', '.X.X.', 'X...X'],
  'Y': ['X...X', 'X...X', '.XXX.', '..X..', '..X..'],
  '+': ['..X..', '..X..', 'XXXXX', '..X..', '..X..'],
  'M': ['X.......X', 'XX.....XX', 'X.X...X.X', 'X..X.X..X', 'X...X...X'],
  'W': ['X.......X', 'X.......X', 'X...X...X', 'X..X.X..X', '.XX...XX.'],
  '0': ['.XXX.', 'X..XX', 'X.X.X', 'XX..X', '.XXX.'],
  '1': ['..X..', '.XX..', '..X..', '..X..', '.XXX.'],
  '2': ['.XXX.', 'X...X', '..XX.', '.X...', 'XXXXX'],
  '3': ['XXXX.', '....X', '.XXX.', '....X', 'XXXX.'],
  '4': ['X..X.', 'X..X.', 'XXXXX', '...X.', '...X.'],
  '5': ['XXXXX', 'X....', 'XXXX.', '....X', 'XXXX.'],
  '6': ['.XXX.', 'X....', 'XXXX.', 'X...X', '.XXX.'],
  '7': ['XXXXX', '....X', '...X.', '..X..', '..X..'],
  '8': ['.XXX.', 'X...X', '.XXX.', 'X...X', '.XXX.'],
  '9': ['.XXX.', 'X...X', '.XXXX', '....X', '.XXX.'],
};

/** @returns the width of a word in block letters, art px (a cell is `cell` px, gap one cell) */
export function blockWidth(words: string, cell: number): number {
  let cells = 0;
  for (const letter of words) cells += (BLOCK_GLYPHS[letter]?.[0].length ?? 3) + 1;
  return (cells - 1) * cell;
}

/**
 * Paints a word in block letters: bright solid paint, a dark edge 1 art px wide round every cell
 * (the gap between two letters is edge, so the letters stay apart).
 * @param ctx the context, in art px
 * @param words the word (capitals, digits and +)
 * @param place where: the left (or the right, when isRight) and the top, and the cell's size
 * @param place.x left edge, or right edge with isRight
 * @param place.y top
 * @param place.cell art px a cell covers (2: capitals 10 px high)
 * @param place.isRight x is the word's right edge
 * @param colour the paint
 */
export function paintBlock(ctx: CanvasRenderingContext2D, words: string,
  place: { x: number; y: number; cell: number; isRight?: boolean }, colour: string): void {
  const left = place.isRight ? place.x - blockWidth(words, place.cell) : place.x;
  for (const pass of ['edge', 'paint'] as const) {
    ctx.fillStyle = pass === 'edge' ? '#0c0b10' : colour;
    const grow = pass === 'edge' ? 1 : 0;
    let across = left;
    for (const letter of words) {
      const rows = BLOCK_GLYPHS[letter] ?? [];
      rows.forEach((row, line) => {
        for (let column = 0; column < row.length; column++) {
          if (row[column] !== 'X') continue;
          ctx.fillRect(across + column * place.cell - grow, place.y + line * place.cell - grow,
            place.cell + 2 * grow, place.cell + 2 * grow);
        }
      });
      across += ((rows[0]?.length ?? 3) + 1) * place.cell;
    }
  }
}
