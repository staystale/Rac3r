// render/crestsign.ts - THE CREST / DIP WARNING BOARD'S FACE (world/crestsigns.ts): a chevron
// board (render/objects.ts drawChevron) seen from above in warning yellow with a black mark: a
// HUMP for a crest, a TROUGH for a dip, a dot at each end. Drawn in the board's own frame (3.2 m
// wide, upright or lying flat once knocked), by the same block painter as the chevrons.
import type { RenderCone } from './types.ts';

type RectFn = (x: number, y: number, width: number, height: number, col: string) => void;

// the board's colours: the frame, the warning yellow (upright, knocked flat) and the mark's black
const FRAME = '#15171c', YELLOW = '#f2c21b', YELLOW_FLAT = '#b08c14', MARK = '#15171c';

/**
 * Draws the board's mark: a stepped hump (crest) or trough (dip) with a dot at each end.
 * @param rect the block painter
 * @param face 'crest' or 'dip'
 * @param top the mark's top edge, m (the board's frame)
 */
function drawMark(rect: RectFn, face: string, top: number) {
  const isCrest = face === 'crest';
  // the stepped shape: a wide bar and a narrow bar, the narrow one up for a hump, down for a trough
  rect(-0.85, top + (isCrest ? 0.2 : 0), 1.7, 0.2, MARK);
  rect(-0.45, top + (isCrest ? 0 : 0.2), 0.9, 0.2, MARK);
  rect(-1.3, top + 0.1, 0.2, 0.2, MARK);
  rect(1.1, top + 0.1, 0.2, 0.2, MARK);
}

/**
 * Draws a crest or dip board (the canvas is already scaled and rotated for a chevron board).
 * @param ctx the canvas context
 * @param cone the board (down: 0 upright .. 1 knocked flat; face)
 * @param ppm pixels per metre
 * @param rect the block painter (metres in the board's frame)
 */
export function drawCrestBoard(ctx: CanvasRenderingContext2D, cone: RenderCone, ppm: number,
  rect: RectFn) {
  const face = cone.face || 'crest';
  if (cone.down < 0.5) {
    ctx.fillStyle = 'rgba(10,12,16,0.32)';
    ctx.fillRect(-1.6 * ppm + 0.3 * ppm, -0.4 * ppm + 0.5 * ppm, 3.2 * ppm, 0.8 * ppm);
    rect(-1.6, -0.4, 3.2, 0.8, FRAME);
    rect(-1.5, -0.3, 3.0, 0.6, YELLOW);
    drawMark(rect, face, -0.2);
    return;
  }
  rect(-1.6, -0.5, 3.2, 1.0, FRAME);
  rect(-1.5, -0.4, 3.0, 0.8, YELLOW_FLAT);
  drawMark(rect, face, -0.2);
  // face up, its two posts
  rect(-1.5, 0.5, 0.15, 0.6, '#5a4632');
  rect(1.35, 0.5, 0.15, 0.6, '#5a4632');
}
