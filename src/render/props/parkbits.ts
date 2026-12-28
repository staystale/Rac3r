// render/props/parkbits.ts - THE LITTLE THINGS OF A HOLIDAY PARK (?storyhub; world/levels/
// storyhubdress.ts places them): a wheelie bin, a pair of gas bottles, a picnic table and a
// washing line with its pegged clothes, seen from above in the props' frame (x along the prop's
// rot, metres times ppm). Flat rectangles, as the other props.
import type { Prop } from '../../world/types.ts';
import type { PropCtx } from './types.ts';

/** The painter every bit shares: a filled rectangle in metres. */
export type Paint = (x: number, y: number, width: number, height: number, col: string) => void;

/**
 * The painter of a prop: rectangles in metres from the prop's middle.
 * @param propCtx the view
 * @param ppm pixels per metre
 * @returns the painter
 */
export function painterOf(propCtx: PropCtx, ppm: number): Paint {
  const ctx = propCtx.view.ctx;
  return (x, y, width, height, col) => {
    ctx.fillStyle = col;
    ctx.fillRect(x * ppm, y * ppm, width * ppm, height * ppm);
  };
}

// the shadow every bit casts, a little down and to the right
const SHADOW = 'rgba(10,12,16,0.35)';
// the clothes' colours, in the order they hang along the line
const CLOTHES = ['#d8453c', '#e8e2d0', '#4a78c2', '#e8c43c', '#58a868', '#c88ad0'];

/**
 * Draws a wheelie bin: a green body, a darker lid, the hinge edge.
 * @param propCtx the view and painter helpers
 * @param prop the prop (col: the body's colour)
 * @param ppm pixels per metre
 */
export function drawBin(propCtx: PropCtx, prop: Prop, ppm: number): void {
  const paint = painterOf(propCtx, ppm);
  paint(-0.35 + 0.15, -0.4 + 0.2, 0.7, 0.8, SHADOW);
  paint(-0.35, -0.4, 0.7, 0.8, prop.col || '#2f5d3a');
  paint(-0.35, -0.4, 0.7, 0.28, '#1d3a25');
  paint(-0.3, 0.05, 0.6, 0.06, 'rgba(255,255,255,0.18)');
}

/**
 * Draws two gas bottles side by side: red cylinders with a lighter top.
 * @param propCtx the view and painter helpers
 * @param prop the prop
 * @param ppm pixels per metre
 */
export function drawGas(propCtx: PropCtx, prop: Prop, ppm: number): void {
  const paint = painterOf(propCtx, ppm);
  for (const side of [-0.28, 0.28]) {
    paint(side - 0.2 + 0.1, -0.2 + 0.15, 0.4, 0.4, SHADOW);
    paint(side - 0.2, -0.2, 0.4, 0.4, prop.col || '#c8302c');
    paint(side - 0.1, -0.1, 0.2, 0.2, '#e8c43c');
  }
}

/**
 * Draws a picnic table: the top, a bench each side.
 * @param propCtx the view and painter helpers
 * @param prop the prop
 * @param ppm pixels per metre
 */
export function drawBench(propCtx: PropCtx, prop: Prop, ppm: number): void {
  const paint = painterOf(propCtx, ppm);
  paint(-0.9 + 0.25, -0.95 + 0.35, 1.8, 1.9, SHADOW);
  paint(-0.9, -0.95, 1.8, 0.4, '#8a6a42');
  paint(-0.9, 0.55, 1.8, 0.4, '#8a6a42');
  paint(-0.9, -0.5, 1.8, 1.0, '#a8825a');
  paint(-0.9, -0.05, 1.8, 0.1, '#7c5c38');
}

/**
 * Draws a washing line: two poles, the line, the clothes hung along it.
 * @param propCtx the view and painter helpers
 * @param prop the prop (w: its length, m)
 * @param ppm pixels per metre
 */
export function drawWashLine(propCtx: PropCtx, prop: Prop, ppm: number): void {
  const paint = painterOf(propCtx, ppm);
  const long = prop.w ?? 5, half = long / 2;
  paint(-half, -0.04, long, 0.08, '#d8d4c8');
  for (let i = 0; i < Math.floor(long / 0.9); i++) {
    const colour = CLOTHES[(i + (prop.seed ?? 0)) % CLOTHES.length], left = -half + 0.5 + i * 0.9;
    paint(left + 0.12, 0.1, 0.55, 0.7, SHADOW);
    paint(left, -0.1, 0.55, 0.7 + (i % 3) * 0.12, colour);
  }
  for (const end of [-half, half]) paint(end - 0.1, -0.1, 0.2, 0.2, '#4a4f58');
}

/**
 * Draws a STATIC CARAVAN seen from above (about 11 x 3.8 m): a pale roof with a ridge, panel
 * lines, eaves, a roof vent, a gas cage at one end, the door on its +y side; yours has decking
 * with steps on the door side. Solid (world/barriers.ts), not knockable.
 * @param propCtx the view and painter helpers
 * @param prop the prop (w, h its size; col its roof; deck: the decking and steps)
 * @param ppm pixels per metre
 */
export function drawStatic(propCtx: PropCtx, prop: Prop, ppm: number): void {
  const paint = painterOf(propCtx, ppm);
  const long = prop.w ?? 11, wide = prop.h ?? 3.8, halfL = long / 2, halfW = wide / 2;
  paint(-halfL + 0.5, -halfW + 0.7, long, wide, SHADOW);
  if (prop.deck) {
    // decking on the door side: boards, a rail along its far edge, the steps down
    paint(-2.4, halfW, 4.8, 2.4, '#9a7a52');
    for (let i = 1; i < 6; i++) paint(-2.4 + i * 0.8, halfW, 0.06, 2.4, '#7c5c38');
    paint(-2.4, halfW + 2.3, 4.8, 0.14, '#5a4630');
    paint(-0.7, halfW + 2.4, 1.4, 0.7, '#7c5c38');
  }
  paint(-halfL, -halfW, long, wide, '#5a5f66');
  paint(-halfL + 0.15, -halfW + 0.15, long - 0.3, wide - 0.3, '#b9b2a0');
  paint(-halfL + 0.15, -halfW + 0.5, long - 0.3, wide - 1.0, prop.col || '#e8e2d2');
  paint(-halfL + 0.15, -0.1, long - 0.3, 0.2, '#c9c2ae');
  for (let lineX = -halfL + 2.2; lineX < halfL - 1; lineX += 2.2) {
    paint(lineX, -halfW + 0.5, 0.07, wide - 1.0, 'rgba(60,60,70,0.2)');
  }
  paint(1.8, -0.7, 0.9, 0.9, '#9aa0a8');
  paint(1.95, -0.55, 0.6, 0.6, '#7c828a');
  // the door and its two windows on the +y eave, the gas cage at the -x end
  paint(-0.5, halfW - 0.5, 1.0, 0.4, '#7a5a3a');
  paint(-halfL + 1.0, halfW - 0.45, 1.6, 0.3, '#2a3340');
  paint(halfL - 2.6, halfW - 0.45, 1.6, 0.3, '#2a3340');
  paint(-halfL - 0.5, -0.5, 0.5, 1.0, '#5a6270');
}
