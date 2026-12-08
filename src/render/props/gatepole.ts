// render/props/gatepole.ts - A DAKAR GATE'S POLE (?dakar, dakar.ts: gates must read from far): a
// tall pole seen from above is a long shadow and a big striped banner, much bigger than the small
// flags between. `s` scales it.
import type { Prop } from '../../world/types.ts';
import type { PropCtx } from './types.ts';
import { gatePoleBlink } from '../../game/gates.ts';
import { COL } from '../../world/colours.ts';

/**
 * Draws a gate pole: its long shadow, the pole's foot and a banner of orange and white stripes.
 * @param propCtx the view and painter helpers
 * @param prop the pole (s: its scale, col: its main colour)
 * @param ppm pixels per metre
 */
export function drawGatePole(propCtx: PropCtx, prop: Prop, ppm: number): void {
  const { view } = propCtx, scale = prop.s || 1, ctx = view.ctx;
  const paint = (x: number, y: number, width: number, height: number, col: string) => {
    ctx.fillStyle = col;
    ctx.fillRect(x * scale * ppm, y * scale * ppm, width * scale * ppm, height * scale * ppm);
  };
  paint(0.3, 0.2, 5.2, 1.6, 'rgba(10,12,16,0.30)');
  paint(-0.3, -0.3, 0.6, 0.6, '#2a2d33');
  // (?soundtwins: the crossed gate's two end poles blink green and white)
  const blink = gatePoleBlink(prop.x, prop.y);
  const stripes = 5, main = blink === null ? prop.col || '#e0701c' : blink ? '#ffffff' : COL.live;
  for (let stripe = 0; stripe < stripes; stripe++) {
    paint(0.3 + stripe * 0.9, -1.5, 0.9, 2.6, stripe % 2 ? '#f6f2e6' : main);
  }
  paint(0.3, -1.5, 4.5, 0.3, 'rgba(255,255,255,0.4)');
  paint(0.3, 1.0, 4.5, 0.12, 'rgba(0,0,0,0.25)');
}
