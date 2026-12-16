// render/keepleftpost.ts - A KEEP-LEFT BOLLARD seen from above (?tcexaminer; a loose 'tapepost'
// object with the face 'keepleft', standing on a splitter island): a white post with the blue
// disc and white arrow of the keep-left sign on its top; knocked flat it lies as a short white
// post with its blue end. Drawn in the object's frame, the canvas already translated.
import type { RenderCone } from './types.ts';

// m: the post's radius, the blue disc's, the arrow bar's half length and thickness
const POST_R_M = 0.2, DISC_R_M = 0.15, ARROW_HALF_M = 0.09, ARROW_THICK_M = 0.035;
// m: a knocked post's length and breadth
const LYING_LEN_M = 0.9, LYING_WIDE_M = 0.2;

/**
 * Draws the bollard.
 * @param ctx the canvas context (translated to the bollard, rotated)
 * @param cone the object (down: 0 standing .. 1 knocked flat)
 * @param ppm pixels per metre
 */
export function drawKeepLeftPost(ctx: CanvasRenderingContext2D, cone: RenderCone,
  ppm: number): void {
  if (cone.down >= 0.5) {
    ctx.fillStyle = '#e8e8e2';
    ctx.fillRect(-LYING_LEN_M / 2 * ppm, -LYING_WIDE_M / 2 * ppm, LYING_LEN_M * ppm,
      LYING_WIDE_M * ppm);
    ctx.fillStyle = '#1f5fb4';
    ctx.fillRect(LYING_LEN_M / 2 * ppm - 0.22 * ppm, -LYING_WIDE_M / 2 * ppm, 0.22 * ppm,
      LYING_WIDE_M * ppm);
    return;
  }
  ctx.fillStyle = 'rgba(10,12,16,0.3)';
  ctx.beginPath();
  ctx.arc(0.06 * ppm, 0.08 * ppm, POST_R_M * ppm, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e8e2';
  ctx.beginPath();
  ctx.arc(0, 0, POST_R_M * ppm, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1f5fb4';
  ctx.beginPath();
  ctx.arc(0, 0, DISC_R_M * ppm, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f4f4f0';
  ctx.rotate(Math.PI / 4);
  ctx.fillRect(-ARROW_HALF_M * ppm, -ARROW_THICK_M * ppm, ARROW_HALF_M * 2 * ppm,
    ARROW_THICK_M * 2 * ppm);
}
