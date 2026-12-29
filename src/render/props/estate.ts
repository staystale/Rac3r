// render/props/estate.ts - THE GROUNDS OF THE STORY HOMES seen from straight above (?storyhub;
// world/levels/homes/*.ts place them): a bin store, a trampoline, a fountain, a pond and a moat,
// a greenhouse, a stone gate pillar and portico, flower beds and the small rubbish of a block's car
// park, and the castle's keep, round towers, curtain wall and drawbridge. Flat rectangles and
// plain discs in the props' frame (metres times ppm), the shadow falling down and to the right as
// the caravan's does.
import { hash2d } from '../../core/random.ts';
import { painterOf } from './parkbits.ts';
import { DIGITS } from '../carsprite.ts';
import type { Prop } from '../../world/types.ts';
import type { PropCtx } from './types.ts';

const SHADOW = 'rgba(10,12,16,0.35)';
const STONE = '#a9a89f', STONE_LIGHT = '#cdc8b6', STONE_DARK = '#7f7d76';

/**
 * Fills a disc.
 * @param ctx the canvas
 * @param x the centre's x, m
 * @param y the centre's y, m
 * @param radius the radius, m
 * @param ppm pixels per metre
 * @param colour the fill
 */
function disc(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, ppm: number,
  colour: string): void {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(x * ppm, y * ppm, Math.max(0.5, radius * ppm), 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Draws a BIN STORE: a brick enclosure open to the sky, its wheelie bins' lids in a row, a
 * dark gap in the front wall.
 * @param propCtx the view and painter helpers
 * @param prop the prop (w, h its size, m). Solid.
 * @param ppm pixels per metre
 */
export function drawBinStore(propCtx: PropCtx, prop: Prop, ppm: number): void {
  const paint = painterOf(propCtx, ppm), long = prop.w ?? 6, deep = prop.h ?? 4;
  paint(-long / 2 + 0.5, -deep / 2 + 0.7, long, deep, SHADOW);
  paint(-long / 2, -deep / 2, long, deep, '#8e5a46');
  paint(-long / 2 + 0.35, -deep / 2 + 0.35, long - 0.7, deep - 0.7, '#5d5f64');
  const lids = ['#7d838c', '#2f5d3a', '#3a4a8c', '#7d838c', '#a8302c'];
  const count = Math.max(2, Math.floor((long - 1) / 1.3));
  for (let bin = 0; bin < count; bin++) {
    const x = -long / 2 + 0.6 + bin * 1.3;
    paint(x + 0.1, -deep / 2 + 0.7, 1.0, 1.2, lids[bin % lids.length]);
    paint(x + 0.1, -deep / 2 + 0.7, 1.0, 0.25, 'rgba(255,255,255,0.2)');
  }
  paint(-1, deep / 2 - 0.35, 2, 0.35, '#2a2d33');
}

/**
 * Draws a TRAMPOLINE: a round frame, the net's rim, the mat and the springs.
 * @param propCtx the view and painter helpers
 * @param prop the prop (s the diameter, m)
 * @param ppm pixels per metre
 */
export function drawTrampoline(propCtx: PropCtx, prop: Prop, ppm: number): void {
  const ctx = propCtx.view.ctx, radius = (prop.s ?? 3.6) / 2;
  disc(ctx, 0.4, 0.5, radius, ppm, SHADOW);
  disc(ctx, 0, 0, radius, ppm, '#2a2e36');
  disc(ctx, 0, 0, radius - 0.25, ppm, '#3d6ba8');
  disc(ctx, 0, 0, radius - 0.7, ppm, '#1d2026');
  for (let spring = 0; spring < 12; spring++) {
    const angle = spring / 12 * Math.PI * 2;
    disc(ctx, Math.cos(angle) * (radius - 0.5), Math.sin(angle) * (radius - 0.5), 0.07, ppm,
      '#c8ccd2');
  }
}

/**
 * Draws a FOUNTAIN: a stone basin, water with rings, a pedestal and the jet.
 * @param propCtx the view and painter helpers
 * @param prop the prop (s the basin's diameter, m)
 * @param ppm pixels per metre
 */
export function drawFountain(propCtx: PropCtx, prop: Prop, ppm: number): void {
  const ctx = propCtx.view.ctx, radius = (prop.s ?? 14) / 2;
  disc(ctx, 0.6, 0.8, radius, ppm, SHADOW);
  disc(ctx, 0, 0, radius, ppm, STONE_LIGHT);
  disc(ctx, 0, 0, radius - 0.7, ppm, STONE_DARK);
  disc(ctx, 0, 0, radius - 0.95, ppm, '#5f9cc0');
  disc(ctx, 0, 0, radius * 0.66, ppm, '#74aece');
  disc(ctx, 0, 0, radius * 0.36, ppm, '#5f9cc0');
  disc(ctx, 0, 0, 1.5, ppm, STONE_LIGHT);
  disc(ctx, 0, 0, 0.9, ppm, '#e8f2f8');
  disc(ctx, -0.2, -0.2, 0.35, ppm, '#ffffff');
}

/**
 * Draws WATER: a pond (an ellipse with a muddy bank and lily pads) or, look 'moat', a stone-banked
 * rectangle.
 * @param propCtx the view and painter helpers
 * @param prop the prop (w, h its size, m; look 'moat'; seed the pads' luck)
 * @param ppm pixels per metre
 */
export function drawWater(propCtx: PropCtx, prop: Prop, ppm: number): void {
  const ctx = propCtx.view.ctx, paint = painterOf(propCtx, ppm);
  const wide = prop.w ?? 8, high = prop.h ?? 5, draw = hash2d(prop.seed ?? 1);
  if (prop.look === 'moat') {
    paint(-wide / 2, -high / 2, wide, high, '#8a8470');
    paint(-wide / 2 + 0.5, -high / 2 + 0.5, wide - 1, high - 1, '#4b7f9e');
    const length = Math.max(wide, high);
    for (let ripple = 0; ripple < length / 2.5; ripple++) {
      const along = (ripple + draw(ripple, 1)) * 2.5 - length / 2;
      if (wide > high) paint(along, (draw(ripple, 2) - 0.5) * (high - 2), 1.4, 0.12,
        'rgba(255,255,255,0.22)');
      else paint((draw(ripple, 2) - 0.5) * (wide - 2), along, 0.12, 1.4,
        'rgba(255,255,255,0.22)');
    }
    return;
  }
  ctx.fillStyle = '#6a6246';
  ctx.beginPath();
  ctx.ellipse(0, 0, wide / 2 * ppm, high / 2 * ppm, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4f88a6';
  ctx.beginPath();
  ctx.ellipse(0, 0, (wide / 2 - 0.45) * ppm, (high / 2 - 0.45) * ppm, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let pad = 0; pad < 5; pad++) disc(ctx, (draw(pad, 1) - 0.5) * wide * 0.6,
    (draw(pad, 2) - 0.5) * high * 0.6, 0.35, ppm, '#5f9a52');
}

/**
 * Draws a HOUSE NUMBER PLATE on its post: a white panel with a dark rim, the race number in the
 * cars' own 3x5 digits (render/carsprite.ts DIGITS), a post's shadow beside it.
 * @param propCtx the view and painter helpers
 * @param prop the prop (label the digits, s one digit dot's size, m)
 * @param ppm pixels per metre
 */
export function drawHousePlate(propCtx: PropCtx, prop: Prop, ppm: number): void {
  const paint = painterOf(propCtx, ppm), dot = prop.s ?? 0.3, digits = [...(prop.label ?? '')];
  const wide = (digits.length * 4 - 1 + 2) * dot, high = 7 * dot;
  paint(-wide / 2 + dot, -high / 2 + dot * 1.5, wide, high, SHADOW);
  paint(-wide / 2 - dot * 0.5, -high / 2 - dot * 0.5, wide + dot, high + dot, '#14161b');
  paint(-wide / 2, -high / 2, wide, high, '#f2f2ee');
  digits.forEach((digit, col) => DIGITS[Number(digit)].forEach((row, rowIndex) => {
    for (let bit = 0; bit < 3; bit++) {
      if (row & (4 >> bit)) paint(-wide / 2 + dot * (1 + col * 4 + bit), -high / 2 + dot
        * (1 + rowIndex), dot, dot, '#14161b');
    }
  }));
}

/**
 * Draws a CLIPPED HEDGE: a dark green band with a lighter top and a few leaves, a shadow beside it.
 * @param propCtx the view and painter helpers
 * @param prop the prop (w, h its size, m; seed the leaves' luck)
 * @param ppm pixels per metre
 */
export function drawHedge(propCtx: PropCtx, prop: Prop, ppm: number): void {
  const paint = painterOf(propCtx, ppm), long = prop.w ?? 10, thick = prop.h ?? 1.2;
  const draw = hash2d(prop.seed ?? 1);
  paint(-long / 2 + 0.4, -thick / 2 + 0.5, long, thick, SHADOW);
  paint(-long / 2, -thick / 2, long, thick, '#2c5a38');
  paint(-long / 2 + 0.1, -thick / 2 + 0.1, long - 0.2, thick - 0.3, '#3d7a4a');
  for (let leaf = 0; leaf < long * 1.5; leaf++) paint(-long / 2 + draw(leaf, 1) * (long - 0.3),
    -thick / 2 + 0.1 + draw(leaf, 2) * (thick - 0.4), 0.25, 0.25,
    draw(leaf, 3) > 0.5 ? '#54945a' : '#27502f');
}

/**
 * Draws a GREENHOUSE: a glass roof with its bars and the plants showing through.
 * @param propCtx the view and painter helpers
 * @param prop the prop (w, h its size, m)
 * @param ppm pixels per metre
 */
export function drawGreenhouse(propCtx: PropCtx, prop: Prop, ppm: number): void {
  const paint = painterOf(propCtx, ppm), long = prop.w ?? 3.6, deep = prop.h ?? 2.4;
  paint(-long / 2 + 0.3, -deep / 2 + 0.4, long, deep, SHADOW);
  paint(-long / 2, -deep / 2, long, deep, '#e6ece8');
  paint(-long / 2 + 0.1, -deep / 2 + 0.1, long - 0.2, deep - 0.2, '#a9c8c4');
  for (let bar = 1; bar * 0.6 < long; bar++) paint(-long / 2 + bar * 0.6, -deep / 2 + 0.1, 0.05,
    deep - 0.2, '#e6ece8');
  paint(-long / 2 + 0.3, -deep / 4, long - 0.6, 0.12, '#e6ece8');
  for (let plant = 0; plant < 5; plant++) paint(-long / 2 + 0.4 + plant * (long - 1) / 5, 0.1,
    0.4, 0.4, '#4f9a4a');
}

/**
 * Draws a GATE PILLAR: a square stone post with a cap and a ball on top.
 * @param propCtx the view and painter helpers
 * @param prop the prop (s its width, m)
 * @param ppm pixels per metre
 */
export function drawPillar(propCtx: PropCtx, prop: Prop, ppm: number): void {
  const paint = painterOf(propCtx, ppm), size = prop.s ?? 1.4;
  paint(-size / 2 + 0.3, -size / 2 + 0.4, size, size, SHADOW);
  paint(-size / 2, -size / 2, size, size, STONE_DARK);
  paint(-size / 2 + 0.1, -size / 2 + 0.1, size - 0.2, size - 0.2, STONE_LIGHT);
  disc(propCtx.view.ctx, 0, 0, size * 0.28, ppm, '#e8e2d0');
}

/**
 * Draws a PORTICO: a pale stone slab over the front door on four columns, its steps.
 * @param propCtx the view and painter helpers
 * @param prop the prop (w, h its size, m)
 * @param ppm pixels per metre
 */
export function drawPortico(propCtx: PropCtx, prop: Prop, ppm: number): void {
  const paint = painterOf(propCtx, ppm), long = prop.w ?? 9, deep = prop.h ?? 4;
  paint(-long / 2 + 0.5, -deep / 2 + 0.8, long, deep, SHADOW);
  paint(-long / 2, -deep / 2, long, deep, '#d8d2bf');
  paint(-long / 2 + 0.3, -deep / 2 + 0.3, long - 0.6, deep - 0.6, '#c8c2ae');
  for (let column = 0; column < 4; column++) paint(-long / 2 + 0.7 + column * (long - 2) / 3,
    deep / 2 - 0.8, 0.7, 0.7, '#f0ece0');
  paint(-long * 0.3, deep / 2, long * 0.6, 0.5, '#b8b29e');
}

/**
 * Draws a FLOWER BED: dark soil, its flowers in the beds' colours.
 * @param propCtx the view and painter helpers
 * @param prop the prop (w, h its size, m; seed the colours' luck)
 * @param ppm pixels per metre
 */
export function drawFlowerBed(propCtx: PropCtx, prop: Prop, ppm: number): void {
  const paint = painterOf(propCtx, ppm), wide = prop.w ?? 4, high = prop.h ?? 1.6;
  const draw = hash2d(prop.seed ?? 1), tones = ['#d8453c', '#e8c43c', '#c88ad0', '#f0eee6'];
  paint(-wide / 2, -high / 2, wide, high, '#4a3a2c');
  for (let flower = 0; flower < wide * high * 1.2; flower++) paint(-wide / 2 + 0.1
    + draw(flower, 1) * (wide - 0.4), -high / 2 + 0.1 + draw(flower, 2) * (high - 0.4), 0.3, 0.3,
  tones[Math.floor(draw(flower, 3) * tones.length)]);
}

/**
 * Draws the small rubbish of a car park by its prop kind (kind 'trolley': a shopping trolley,
 * 'sofa': a fly-tipped settee).
 * @param propCtx the view and painter helpers
 * @param prop the prop
 * @param ppm pixels per metre
 */
export function drawTip(propCtx: PropCtx, prop: Prop, ppm: number): void {
  const paint = painterOf(propCtx, ppm);
  if (prop.kind === 'trolley') {
    paint(-0.3 + 0.12, -0.55 + 0.15, 0.6, 1.1, SHADOW);
    paint(-0.3, -0.55, 0.6, 1.1, '#aeb4bc');
    paint(-0.22, -0.45, 0.44, 0.9, '#7d848c');
    paint(-0.3, 0.45, 0.6, 0.1, '#d8453c');
    return;
  }
  paint(-1 + 0.3, -0.45 + 0.3, 2, 0.9, SHADOW);
  paint(-1, -0.45, 2, 0.9, '#6e4a38');
  paint(-0.85, -0.3, 0.8, 0.6, '#8a6248');
  paint(0.05, -0.3, 0.8, 0.6, '#8a6248');
  paint(-1, -0.45, 2, 0.2, '#5a3a2c');
}

/**
 * Draws a CASTLE KEEP: a crenellated stone roof with a lead panel, a turret on each corner and a
 * flagpole with its pennant. Solid.
 * @param propCtx the view and painter helpers
 * @param prop the prop (w, h its size, m; s height factor)
 * @param ppm pixels per metre
 */
export function drawKeep(propCtx: PropCtx, prop: Prop, ppm: number): void {
  const paint = painterOf(propCtx, ppm), long = prop.w ?? 30, deep = prop.h ?? 30;
  const tall = prop.s ?? 1.5, turret = 3.4;
  paint(-long / 2 + 1.0 * tall, -deep / 2 + 1.4 * tall, long, deep, SHADOW);
  paint(-long / 2, -deep / 2, long, deep, STONE);
  for (let merlon = 0; merlon * 1.6 < long; merlon++) {
    paint(-long / 2 + merlon * 1.6, -deep / 2, 0.9, 0.9, STONE_DARK);
    paint(-long / 2 + merlon * 1.6, deep / 2 - 0.9, 0.9, 0.9, STONE_DARK);
  }
  for (let merlon = 0; merlon * 1.6 < deep; merlon++) {
    paint(-long / 2, -deep / 2 + merlon * 1.6, 0.9, 0.9, STONE_DARK);
    paint(long / 2 - 0.9, -deep / 2 + merlon * 1.6, 0.9, 0.9, STONE_DARK);
  }
  paint(-long / 2 + 1.2, -deep / 2 + 1.2, long - 2.4, deep - 2.4, '#7f8782');
  paint(-long / 2 + 1.5, -deep / 2 + 1.5, long - 3, deep - 3, '#8e968f');
  for (let slab = 1; slab * 3 < long - 3; slab++) paint(-long / 2 + 1.5 + slab * 3, -deep / 2 + 1.5,
    0.08, deep - 3, 'rgba(0,0,0,0.12)');
  for (const [cornerX, cornerY] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const x = cornerX * (long / 2 - turret / 2 - 0.4), y = cornerY * (deep / 2 - turret / 2 - 0.4);
    paint(x - turret / 2 + 0.5, y - turret / 2 + 0.7, turret, turret, SHADOW);
    paint(x - turret / 2, y - turret / 2, turret, turret, STONE_LIGHT);
    paint(x - turret / 2 + 0.4, y - turret / 2 + 0.4, turret - 0.8, turret - 0.8, '#6a7380');
  }
  paint(-0.1, -2.5, 0.2, 2.5, '#3a3e46');
  paint(0.1, -2.5, 2.2, 1.0, '#c8302c');
  paint(0.1, -1.7, 2.2, 0.35, '#f0eee6');
}

/**
 * Draws a ROUND TOWER: a stone ring with merlons, a conical slate roof in slices and its flag.
 * Solid.
 * @param propCtx the view and painter helpers
 * @param prop the prop (s its diameter, m)
 * @param ppm pixels per metre
 */
export function drawRoundTower(propCtx: PropCtx, prop: Prop, ppm: number): void {
  const ctx = propCtx.view.ctx, radius = (prop.s ?? 10) / 2;
  disc(ctx, 1.2, 1.6, radius, ppm, SHADOW);
  disc(ctx, 0, 0, radius, ppm, STONE);
  const merlons = Math.round(radius * 3.2);
  for (let merlon = 0; merlon < merlons; merlon++) {
    const angle = merlon / merlons * Math.PI * 2;
    disc(ctx, Math.cos(angle) * (radius - 0.5), Math.sin(angle) * (radius - 0.5), 0.45, ppm,
      STONE_DARK);
  }
  const slices = 10, cone = radius * 0.78;
  for (let slice = 0; slice < slices; slice++) {
    ctx.fillStyle = slice % 2 ? '#5f6978' : '#76808f';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, cone * ppm, slice / slices * Math.PI * 2, (slice + 1) / slices * Math.PI * 2);
    ctx.fill();
  }
  disc(ctx, 0, 0, 0.35, ppm, '#c8302c');
}

/**
 * Draws a stretch of CURTAIN WALL: stone with a merlon row along both edges.
 * @param propCtx the view and painter helpers
 * @param prop the prop (w its length, h its thickness, m)
 * @param ppm pixels per metre
 */
export function drawStoneWall(propCtx: PropCtx, prop: Prop, ppm: number): void {
  const paint = painterOf(propCtx, ppm), long = prop.w ?? 20, thick = prop.h ?? 2.6;
  paint(-long / 2 + 0.7, -thick / 2 + 1.0, long, thick, SHADOW);
  paint(-long / 2, -thick / 2, long, thick, STONE);
  paint(-long / 2, -thick / 2 + 0.7, long, thick - 1.4, '#8a8a82');
  for (let merlon = 0; merlon * 1.4 < long; merlon++) {
    paint(-long / 2 + merlon * 1.4, -thick / 2, 0.8, 0.7, STONE_DARK);
    paint(-long / 2 + merlon * 1.4, thick / 2 - 0.7, 0.8, 0.7, STONE_DARK);
  }
}

/**
 * Draws a DRAWBRIDGE: timber planks across its width, two chains, the hinge end heavier.
 * @param propCtx the view and painter helpers
 * @param prop the prop (w across, h its length, m)
 * @param ppm pixels per metre
 */
export function drawDrawbridge(propCtx: PropCtx, prop: Prop, ppm: number): void {
  const paint = painterOf(propCtx, ppm), wide = prop.w ?? 6, long = prop.h ?? 9;
  // (look 'beams': the deck's planks are the ground's own art, the prop is only its side beams)
  if (prop.look !== 'beams') {
    paint(-wide / 2 + 0.2, -long / 2 + 0.3, wide, long, SHADOW);
    paint(-wide / 2, -long / 2, wide, long, '#6b4a2c');
    for (let plank = 0; plank * 0.7 < long; plank++) paint(-wide / 2 + 0.2, -long / 2 + plank * 0.7,
      wide - 0.4, 0.55, plank % 2 ? '#8a6a42' : '#9a7a50');
  }
  paint(-wide / 2, -long / 2, 0.3, long, '#3a2a1c');
  paint(wide / 2 - 0.3, -long / 2, 0.3, long, '#3a2a1c');
}
