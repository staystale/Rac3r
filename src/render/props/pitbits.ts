// render/props/pitbits.ts - THE PADDOCK'S OWN PARTS (?grassovals): a pop-up gazebo, a road grader
// and a catering cabin, seen from above in the props' frame (nose along +x), flat pixel squares as
// the other props.
import type { Prop } from '../../world/types.ts';
import type { PropCtx } from './types.ts';

// the shadow every prop here throws: how far down and across it falls, m
const SHADOW_X_M = 0.5, SHADOW_Y_M = 0.7;

/**
 * A fill of one box in the prop's frame.
 * @param propCtx the view and painter helpers
 * @param ppm pixels per metre
 * @returns the painter (x, y, length, width in m, then a colour)
 */
function painterOf(propCtx: PropCtx, ppm: number) {
  const ctx = propCtx.view.ctx;
  return (x: number, y: number, width: number, height: number, col: string): void => {
    ctx.fillStyle = col;
    ctx.fillRect(x * ppm, y * ppm, width * ppm, height * ppm);
  };
}

/**
 * Draws a pop-up gazebo: a square canvas roof in the prop's colour, its four slopes' light and
 * shade, a white valance round the edge and the ridge's cross.
 * @param propCtx the view and painter helpers
 * @param prop the prop (size m a side, col the canvas)
 * @param ppm pixels per metre
 */
export function drawGazebo(propCtx: PropCtx, prop: Prop, ppm: number): void {
  const paint = painterOf(propCtx, ppm), side = prop.size || 3, half = side / 2;
  paint(-half + SHADOW_X_M, -half + SHADOW_Y_M, side, side, 'rgba(10,12,16,0.32)');
  paint(-half, -half, side, side, '#eceae4');
  const canvas = prop.col || '#2b56b5', edge = side * 0.07, slope = side * 0.43;
  paint(-half + edge, -half + edge, side - 2 * edge, side - 2 * edge, canvas);
  // the sun-side slopes lit, the others shaded
  paint(-half + edge, -half + edge, side - 2 * edge, slope - edge, 'rgba(255,255,255,0.20)');
  paint(-half + edge, half - slope, side - 2 * edge, slope - edge, 'rgba(10,12,16,0.22)');
  paint(-0.12 * side, -half + edge, 0.24 * side, side - 2 * edge, 'rgba(255,255,255,0.12)');
  paint(-half + edge, -0.06 * side, side - 2 * edge, 0.12 * side, 'rgba(10,12,16,0.18)');
  paint(-0.07 * side, -0.07 * side, 0.14 * side, 0.14 * side, '#eceae4');
}

/**
 * Draws a road grader: the yellow body, its cab and engine, the long frame to the blade, the
 * steel blade across the front and the tyres.
 * @param propCtx the view and painter helpers
 * @param prop the prop (nose along +x)
 * @param ppm pixels per metre
 */
export function drawGrader(propCtx: PropCtx, prop: Prop, ppm: number): void {
  const paint = painterOf(propCtx, ppm), col = prop.col || '#e0ac1c';
  paint(-4.2 + SHADOW_X_M, -1.0 + SHADOW_Y_M, 8.4, 2, 'rgba(10,12,16,0.32)');
  for (const wheelX of [-3.3, -1.9, 3.0]) for (const side of [-1, 1])
    paint(wheelX - 0.7, side * 1.2 - 0.3, 1.4, 0.6, '#1c1d20');
  paint(-4.2, -0.9, 4.4, 1.8, col);
  paint(-4.0, -0.7, 1.8, 1.4, '#8a6a10');
  paint(-1.6, -0.9, 2.2, 1.8, '#c99a12');
  paint(-1.2, -0.65, 1.4, 1.3, '#2a3038');
  paint(0.2, -0.3, 3.2, 0.6, col);
  paint(2.9, -1.9, 0.5, 3.8, '#4b5058');
  paint(3.3, -1.9, 0.15, 3.8, '#9aa0a8');
}

/**
 * Draws a catering cabin (a food van or a portable toilet): a boxy roof in the prop's colour, a
 * dark windscreen at the nose, and (seed 1: a food van) a serving awning down one side.
 * @param propCtx the view and painter helpers
 * @param prop the prop (w long, h wide, col its paint, seed 1 an awning)
 * @param ppm pixels per metre
 */
export function drawCabin(propCtx: PropCtx, prop: Prop, ppm: number): void {
  const paint = painterOf(propCtx, ppm), length = prop.w || 4.5, width = prop.h || 2;
  const halfL = length / 2, halfW = width / 2, body = prop.col || '#e6e8eb';
  paint(-halfL + SHADOW_X_M, -halfW + SHADOW_Y_M, length, width, 'rgba(10,12,16,0.32)');
  paint(-halfL, -halfW, length, width, body);
  paint(-halfL + 0.15, -halfW + 0.15, length - 0.3, width - 0.3, 'rgba(255,255,255,0.22)');
  paint(halfL - 0.85, -halfW + 0.2, 0.55, width - 0.4, '#2a3038');
  if (prop.seed === 1) {
    paint(-halfL + 0.6, halfW, length * 0.5, 0.8, '#c8302c');
    paint(-halfL + 0.6, halfW + 0.5, length * 0.5, 0.3, '#eceae4');
  }
}
