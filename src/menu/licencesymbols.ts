// menu/licencesymbols.ts - THE LICENCES' SMALL PIXEL SYMBOLS (?licflow): a card for the driving
// licence, a stamp for the advanced one, a certificate for ARDS. They sit at the end of a row the
// way the small cups sit on an event's row (menu/trophy.ts), one for each licence HELD. The
// stamp is also what the driving licence's card carries once the four lessons are passed.

/** The licences that have a symbol. */
export type LicenceKind = 'driving' | 'advanced' | 'ards';

// the art, a letter a pixel: k outline and ink, a space nothing, '.' the paper (stamp), the rest
// named in INKS
const CARD_ART = [
  'kkkkkkkkkkkkkk',
  'kppppppppppppk',
  'kbbbbbbbbbbbbk',
  'kbkkkkbwwwwwbk',
  'kbkhhkbbbbbbbk',
  'kbkhhkbwwwwbbk',
  'kbkkkkbbbbbgbk',
  'kbbbbbbbbbbbbk',
  'kkkkkkkkkkkkkk'];
const CERTIFICATE_ART = [
  'kkkkkkkkkkkkkk',
  'kyyyyyyyyyyyyk',
  'kykkkkkkkkkkyk',
  'kyyyyyyyyyyyyk',
  'kykkkkkkkyyyyk',
  'kyyyyyyyyyyyyk',
  'kyyyyyyyyrrryk',
  'kykkkkkyyrrryk',
  'kyyyyyyyyryryk',
  'kkkkkkkkkkkkkk'];
// the stamp's three letters, 3 by 5 art pixels each
const GLYPHS: Record<string, string[]> = {
  A: ['.k.', 'k.k', 'kkk', 'k.k', 'k.k'],
  D: ['kk.', 'k.k', 'k.k', 'k.k', 'kk.'],
  V: ['k.k', 'k.k', 'k.k', 'k.k', '.k.'],
};
const STAMP_WORD = 'ADV';

/** @returns the stamp's art: a frame, the letters ADV, a pixel of paper round them */
function stampArt(): string[] {
  const width = 15, rows: string[] = [];
  rows.push('k'.repeat(width));
  rows.push('k' + '.'.repeat(width - 2) + 'k');
  for (let line = 0; line < 5; line++) {
    const letters = [...STAMP_WORD].map((letter) => GLYPHS[letter][line]).join('.');
    rows.push('k..' + letters + '..k');
  }
  rows.push('k' + '.'.repeat(width - 2) + 'k');
  rows.push('k'.repeat(width));
  return rows;
}
const STAMP_ART = stampArt();

// by letter: pink header, card lilac, white field, photo, tick green, paper, seal red
const INKS: Record<string, string> = { k: '#1a1218', p: '#f08cb4', b: '#e8c4f0', w: '#fff0ff',
  h: '#a070b8', g: '#58c868', y: '#fff0c8', r: '#d04040', '.': '#fff8f0' };
// the stamp's ink on the licence card itself: the card's own pink-dark of its small print
const CARD_STAMP_INK = '#c85a8c';
// where the stamp sits on the licence card (card pixels): right of B CAT, under the number
const CARD_STAMP_AT = { x: 81, y: 56 };

/**
 * Paints art into a context one art pixel at a time.
 * @param ctx the context
 * @param art the rows
 * @param origin where the top left goes, in context pixels
 * @param ink the colour of an art letter, or null to leave the pixel
 */
function paintArt(ctx: CanvasRenderingContext2D, art: string[], origin: { x: number; y: number },
  ink: ((mark: string) => string | null)): void {
  art.forEach((line, row) => [...line].forEach((mark, column) => {
    const colour = ink(mark);
    if (!colour) return;
    ctx.fillStyle = colour;
    ctx.fillRect(origin.x + column, origin.y + row, 1, 1);
  }));
}

/**
 * The ADVANCED stamp on the driving licence card: its frame and letters in the card's ink, the
 * paper showing through; in the empty place right of B CAT.
 * @param ctx the card's context, one card pixel a unit
 */
export function drawCardStamp(ctx: CanvasRenderingContext2D): void {
  paintArt(ctx, STAMP_ART, CARD_STAMP_AT, (mark) => (mark === 'k' ? CARD_STAMP_INK : null));
}

/**
 * A licence's small symbol at the end of a row or a value.
 * @param parent the row's button
 * @param kind which licence
 * @param scale screen pixels an art pixel
 */
export function addLicenceSymbol(parent: HTMLElement, kind: LicenceKind, scale: number): void {
  const art = kind === 'driving' ? CARD_ART : kind === 'advanced' ? STAMP_ART : CERTIFICATE_ART;
  const canvas = document.createElement('canvas');
  canvas.width = art[0].length;
  canvas.height = art.length;
  canvas.dataset.licence = kind;
  canvas.style.cssText = `width:${canvas.width * scale}px;height:${canvas.height * scale}px;`
    + 'image-rendering:pixelated;flex:none;vertical-align:middle;margin-left:6px;';
  const ctx = canvas.getContext('2d');
  if (ctx) paintArt(ctx, art, { x: 0, y: 0 }, (mark) => INKS[mark] ?? null);
  parent.appendChild(canvas);
}

/**
 * The symbols of the licences held, in order, at the end of a row.
 * @param parent the row's button
 * @param held the licences held (a save's licences)
 * @param scale screen pixels an art pixel
 */
export function addLicenceSymbols(parent: HTMLElement, held: string[], scale: number): void {
  for (const kind of ['driving', 'advanced', 'ards'] as LicenceKind[]) {
    if (held.includes(kind)) addLicenceSymbol(parent, kind, scale);
  }
}
