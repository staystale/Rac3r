// render/deckpieces.ts - THE LOAD'S OWN PIECES ON A FLATBED (?cargoloose; physics/cargodeck.ts).
// A flatbed's pipes, pallets and container and a timber trailer's logs are each a piece with a
// place on the deck: drawn one by one at that place (its slot plus how far it has slid or fallen
// across), over the bare deck, so a piece that comes loose moves and leaves while the rest stay.
// The looks are the baked loads' own (render/cargolooks.ts) split into pieces: wrapped pallets,
// steel pipes with their rusty ends, rough logs with pale cut ends, a 40 foot container. A piece
// with its strap on shows it; a loosened one does not.
import { FIX } from '../core/fixes.ts';
import type { CargoLoad, LoadPiece } from '../physics/cargoloose.ts';
import { SPRITE_PPM } from './shared.ts';

// the kinds drawn here (a car is deckcars.ts's; a box's and a curtainsider's freight is never seen)
const PIECE_KINDS = new Set(['pallet', 'palletstack', 'pipe', 'log', 'container']);

/** The cargo ids whose pieces are drawn one by one (their sprite is the bare deck). */
export const DYNAMIC_CARGO = /^(flatbed-pallets|flatbed-pipes|flatbed-container|haulage-logs)$/;

// m: a piece's width across the trailer
const WIDTH_M: Record<string, number> = { pallet: 1.2, palletstack: 1.2, pipe: 0.5, log: 0.75,
  container: 2.4 };
const STRAP_COLOUR = '#2a2d34';

/** Fills a rectangle centred on a piece, metres. */
type Fill = (alongM: number, acrossM: number, lengthM: number, widthM: number,
  colour: string) => void;

/**
 * Paints one piece's look.
 * @param piece the piece
 * @param index its place in the load (pallets alternate their wrap)
 * @param fill the rectangle painter, metres from the piece's middle
 */
function paintPiece(piece: LoadPiece, index: number, fill: Fill): void {
  const half = piece.len / 2, width = WIDTH_M[piece.kind] ?? 1;
  if (piece.kind === 'pallet' || piece.kind === 'palletstack') {
    fill(0, 0, piece.len, width, index % 2 ? '#d9d6c8' : '#cfcab8');
    fill(0, -width / 2 + 0.05, piece.len, 0.1, '#f3f1e8');
    fill(0, 0, 0.08, width, '#3a3d45');
    // (a stack is two high: the upper pallet a little inside the lower, its wrap lighter)
    if (piece.kind === 'palletstack') {
      fill(0, 0, piece.len * 0.84, width * 0.84, index % 2 ? '#e6e3d6' : '#dcd8c6');
      fill(0, -width * 0.42 + 0.04, piece.len * 0.84, 0.08, '#fbfaf3');
    }
  } else if (piece.kind === 'pipe') {
    fill(0, 0, piece.len, width, '#6f757e');
    fill(0, -width / 2 + 0.08, piece.len, 0.12, '#a9aeb6');
    for (const end of [-half + 0.06, half - 0.06]) fill(end, 0, 0.12, width, '#5a4030');
  } else if (piece.kind === 'log') {
    fill(0, 0, piece.len, width, '#6a4a2c');
    fill(0, -width / 2 + 0.1, piece.len, 0.14, '#8a6a42');
    for (const end of [-half + 0.07, half - 0.07]) fill(end, 0, 0.14, width, '#c9a46a');
  } else {
    fill(0, 0, piece.len, width, '#a8431f');
    for (let rib = -half + 0.3; rib < half - 0.2; rib += 0.5) fill(rib, 0, 0.1, width, '#8c3618');
    fill(0, -width / 2 + 0.05, piece.len, 0.1, '#c25a30');
    fill(half - 0.1, 0, 0.2, width, '#6a2a12');
  }
  // its strap, while it holds
  if (piece.strap > 0 && piece.kind !== 'container') fill(0.1, 0, 0.1, width + 0.1, STRAP_COLOUR);
}

/**
 * Draws a flatbed's pieces: the context is the trailer's (at its middle, turned to its heading).
 * @param ctx the canvas context
 * @param trailer the trailer being drawn (its load)
 */
export function drawDeckPieces(ctx: CanvasRenderingContext2D, trailer: object): void {
  const load = (trailer as { load?: CargoLoad }).load;
  if (!FIX.cargoloose || !load) return;
  load.pieces.forEach((piece, index) => {
    if (!piece.aboard || !PIECE_KINDS.has(piece.kind)) return;
    const centreX = (piece.along + piece.slide) * SPRITE_PPM;
    const centreY = (piece.across + (piece.cross ?? 0) * (piece.side ?? 1)) * SPRITE_PPM;
    const fill: Fill = (alongM, acrossM, lengthM, widthM, colour) => {
      ctx.fillStyle = colour;
      ctx.fillRect(centreX + (alongM - lengthM / 2) * SPRITE_PPM,
        centreY + (acrossM - widthM / 2) * SPRITE_PPM, lengthM * SPRITE_PPM, widthM * SPRITE_PPM);
    };
    paintPiece(piece, index, fill);
  });
}
