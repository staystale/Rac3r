// render/props/homeroofs.ts - THE ROOFS OF THE STORY HOMES seen from straight above (?storyhub;
// world/levels/homes/*.ts place them): a 1960s block of flats with its flat roof, tanks, vents,
// dishes and the balconies of its rear, and a pitched house (a terrace house, a semi, a detached
// house, a mansion's wings) with its tile rows, ridge, chimneys and hips, and a shed. Flat
// rectangles in the props' frame (x along the prop's rot, metres times ppm), the shadow falling
// down and to the right as the caravan's does; a taller building casts a longer one (prop.s).
import { hash2d } from '../../core/random.ts';
import { painterOf } from './parkbits.ts';
import type { Paint } from './parkbits.ts';
import type { Prop } from '../../world/types.ts';
import type { PropCtx } from './types.ts';

const SHADOW = 'rgba(10,12,16,0.35)';
// a flat roof: the parapet, the roofing felt, the balcony floor and its rail
const PARAPET = '#bdb9ae', FELT = '#6c7178', BALCONY = '#a9a69c', RAIL = '#5d6068';
// m: the balcony strip along the rear of a block and the parapet's width
const BALCONY_M = 1.8, PARAPET_M = 0.45;
// the roof palettes of a pitched house: the lit slope, the shaded slope, the eave, the ridge
const ROOFS: Record<string, [string, string, string, string]> = {
  tile: ['#b2604a', '#8f4a3a', '#6e382c', '#c47a60'],
  slate: ['#7d8794', '#5f6a78', '#464f5b', '#99a3ae'],
  stone: ['#a39d8d', '#85806f', '#6a6658', '#bcb6a4'],
};

/**
 * A shadow's offset in a prop's own frame: the world's down-and-right, turned back by the prop's
 * turn, so every roof casts its shadow the same way on the ground.
 * @param prop the prop (rot its turn)
 * @param tall the building's height factor
 * @returns the offset, m
 */
function shadowOffset(prop: Prop, tall: number): { x: number; y: number } {
  const cos = Math.cos(prop.rot ?? 0), sin = Math.sin(prop.rot ?? 0);
  return { x: (0.7 * cos + 1.0 * sin) * tall, y: (-0.7 * sin + 1.0 * cos) * tall };
}

/**
 * One balcony's furnishing, by luck: a dish, a washing airer, a bike, plants, junk or nothing.
 * @param paint the painter
 * @param left the balcony's left edge, m
 * @param top the balcony's top edge, m
 * @param draw the luck, 0..1 for each of the first three throws
 */
function furnishBalcony(paint: Paint, left: number, top: number, draw: number[]): void {
  const kind = Math.floor(draw[0] * 6);
  if (kind === 0) {
    paint(left + 2.1, top + 0.15, 0.7, 0.7, '#e8e8e4');
    paint(left + 2.3, top + 0.35, 0.3, 0.3, '#6a6e74');
  } else if (kind === 1) {
    paint(left + 0.5, top + 0.5, 1.6, 0.5, '#d8d4c8');
    for (let peg = 0; peg < 4; peg++) paint(left + 0.6 + peg * 0.4, top + 0.55, 0.3, 0.5,
      ['#d8453c', '#4a78c2', '#e8c43c', '#e8e2d0'][(peg + Math.floor(draw[1] * 4)) % 4]);
  } else if (kind === 2) {
    paint(left + 0.4, top + 0.3, 1.5, 0.12, '#3a3e46');
    paint(left + 0.4, top + 0.9, 1.5, 0.12, '#3a3e46');
  } else if (kind === 3) {
    paint(left + 0.4, top + 0.45, 0.45, 0.45, '#58a868');
    paint(left + 1.1, top + 0.45, 0.45, 0.45, '#d8453c');
  } else if (kind === 4) paint(left + 0.5, top + 0.3, 1.2, 0.9, '#8a7a62');
}

/**
 * The balconies along a block's rear: the floor, a wall between flats, a rail, the things on them.
 * @param paint the painter
 * @param halfL half the block's length, m
 * @param halfD half its depth, m
 * @param seed the block's own luck
 */
function drawBalconies(paint: Paint, halfL: number, halfD: number, seed: number): void {
  const draw = hash2d(seed), top = halfD - BALCONY_M;
  paint(-halfL, top, halfL * 2, BALCONY_M, BALCONY);
  const flats = Math.floor(halfL * 2 / 3.4);
  for (let flat = 0; flat < flats; flat++) {
    const left = -halfL + flat * (halfL * 2 / flats);
    paint(left, top, 0.12, BALCONY_M, '#7d7a72');
    furnishBalcony(paint, left, top, [draw(flat, 1), draw(flat, 2), draw(flat, 3)]);
  }
  paint(-halfL, halfD - 0.12, halfL * 2, 0.12, RAIL);
}

/**
 * The things on a flat roof: stair and lift housings, a water tank, vents, dishes, a puddle, a
 * traffic cone and an armchair nobody explains.
 * @param paint the painter
 * @param box the roof's rectangle (left, top, width, depth), m
 * @param seed the block's own luck
 * @param tall the building's height factor
 */
function drawRoofKit(paint: Paint, box: [number, number, number, number], seed: number,
  tall: number): void {
  const [left, top, wide, deep] = box, draw = hash2d(seed + 5);
  const housing = (x: number, y: number, sizeX: number, sizeY: number) => {
    paint(x + 0.4 * tall, y + 0.5 * tall, sizeX, sizeY, SHADOW);
    paint(x, y, sizeX, sizeY, '#a8a498');
    paint(x + 0.2, y + 0.2, sizeX - 0.4, sizeY - 0.4, '#d6d2c4');
    paint(x + sizeX * 0.4, y + sizeY - 0.45, sizeX * 0.2, 0.3, '#3a3e46');
  };
  housing(left + wide * 0.22, top + 0.5, 3, 2.4);
  housing(left + wide * 0.74, top + 0.5, 3, 2.4);
  paint(left + wide * 0.47, top + deep * 0.45, 2.4, 2.4, '#7b858f');
  paint(left + wide * 0.47 + 0.3, top + deep * 0.45 + 0.3, 1.8, 1.8, '#a0aab4');
  for (let vent = 0; vent < Math.round(wide / 5); vent++) {
    const x = left + 1 + draw(vent, 1) * (wide - 2), y = top + 0.6 + draw(vent, 2) * (deep - 1.2);
    paint(x + 0.12, y + 0.15, 0.5, 0.5, SHADOW);
    paint(x, y, 0.5, 0.5, '#9aa0a8');
    paint(x + 0.1, y + 0.1, 0.3, 0.3, '#5a6068');
  }
  for (let dish = 0; dish < 3; dish++) {
    const x = left + 3 + draw(dish, 3) * (wide - 6), y = top + deep * 0.62 + draw(dish, 4) * 0.8;
    paint(x, y, 0.8, 0.8, '#e8e8e4');
    paint(x + 0.28, y + 0.28, 0.24, 0.24, '#6a6e74');
  }
  paint(left + wide * 0.3, top + deep * 0.55, 3, 1.5, 'rgba(150,170,190,0.45)');
  paint(left + wide * 0.86, top + deep * 0.62, 0.5, 0.5, '#e86a1c');
  paint(left + wide * 0.86 + 0.1, top + deep * 0.62 + 0.18, 0.3, 0.1, '#f0eee6');
  paint(left + wide * 0.12, top + deep * 0.6, 1.1, 1.1, '#7a4a32');
  paint(left + wide * 0.12, top + deep * 0.6, 1.1, 0.35, '#9a6a4c');
}

/**
 * Draws a BLOCK OF FLATS from above: its parapet, felt roof with seams and patches, the roof kit
 * and, along its +y side, the rear balconies. Solid (levels/homes/build.ts), not knockable.
 * @param propCtx the view and painter helpers
 * @param prop the prop (w, h its size; col its felt; s its height factor; seed its luck)
 * @param ppm pixels per metre
 */
export function drawFlats(propCtx: PropCtx, prop: Prop, ppm: number): void {
  const paint = painterOf(propCtx, ppm), seed = prop.seed ?? 1, tall = prop.s ?? 1;
  const long = prop.w ?? 44, deep = prop.h ?? 13, halfL = long / 2, halfD = deep / 2;
  const hasBalcony = !prop.nose;
  const roofDeep = deep - PARAPET_M - (hasBalcony ? BALCONY_M + 0.3 : PARAPET_M);
  const away = shadowOffset(prop, tall);
  paint(-halfL + away.x, -halfD + away.y, long, deep, SHADOW);
  paint(-halfL, -halfD, long, deep, PARAPET);
  paint(-halfL + PARAPET_M, -halfD + PARAPET_M, long - 2 * PARAPET_M, roofDeep, prop.col || FELT);
  const draw = hash2d(seed);
  for (let patch = 0; patch < 9; patch++) {
    paint(-halfL + 1 + draw(patch, 1) * (long - 5), -halfD + 0.7 + draw(patch, 2) * (roofDeep - 2),
      2 + draw(patch, 3) * 3, 1 + draw(patch, 4) * 1.5, 'rgba(20,22,28,0.16)');
  }
  for (let seam = 1; seam * 1.2 < roofDeep; seam++) paint(-halfL + PARAPET_M,
    -halfD + PARAPET_M + seam * 1.2, long - 2 * PARAPET_M, 0.06, 'rgba(255,255,255,0.1)');
  drawRoofKit(paint, [-halfL + PARAPET_M, -halfD + PARAPET_M, long - 2 * PARAPET_M, roofDeep],
    seed, tall);
  if (hasBalcony) drawBalconies(paint, halfL, halfD, seed);
}

/**
 * The chimney stacks along a ridge: brick, a pale cap, a pair of pots, a shadow.
 * @param paint the painter
 * @param stacks how many
 * @param halfL half the ridge's length, m
 * @param offset how far off the ridge's line they stand, m
 */
function drawChimneys(paint: Paint, stacks: number, halfL: number, offset: number): void {
  for (let stack = 0; stack < stacks; stack++) {
    const x = -halfL + (stack + 1) * (halfL * 2 / (stacks + 1)) - 0.45, y = -0.45 + offset;
    paint(x + 0.35, y + 0.5, 0.9, 0.9, SHADOW);
    paint(x, y, 0.9, 0.9, '#8a4a3a');
    paint(x + 0.1, y + 0.1, 0.7, 0.7, '#b06a52');
    paint(x + 0.2, y + 0.25, 0.2, 0.2, '#3a2a26');
    paint(x + 0.5, y + 0.25, 0.2, 0.2, '#3a2a26');
  }
}

/**
 * Draws a PITCHED HOUSE from above: eaves, the lit slope above the ridge and the shaded slope
 * below it, tile rows, bargeboards at the gables or hips at the ends, chimney stacks, a skylight
 * and a dish. A mansion's roof (prop.roof set) has a flat lead panel in its middle inside a
 * pale stone parapet. Solid, not knockable.
 * @param propCtx the view and painter helpers
 * @param prop the prop (w the ridge's length, h across; pal tile / slate / stone; look 'hip';
 *   n chimney stacks; s height factor; seed; roof the parapet colour of a flat middle)
 * @param ppm pixels per metre
 */
export function drawHouse(propCtx: PropCtx, prop: Prop, ppm: number): void {
  const paint = painterOf(propCtx, ppm), tall = prop.s ?? 1, seed = prop.seed ?? 1;
  const long = prop.w ?? 9, deep = prop.h ?? 5.2, halfL = long / 2, halfD = deep / 2;
  const [lit, dark, eave, ridge] = ROOFS[prop.pal || 'tile'] ?? ROOFS.tile;
  const away = shadowOffset(prop, tall);
  paint(-halfL + away.x, -halfD + away.y, long, deep, SHADOW);
  paint(-halfL, -halfD, long, deep, eave);
  paint(-halfL + 0.15, -halfD + 0.15, long - 0.3, halfD - 0.15, lit);
  paint(-halfL + 0.15, 0, long - 0.3, halfD - 0.15, dark);
  for (let row = 1; row * 0.45 < halfD - 0.2; row++) {
    paint(-halfL + 0.15, -halfD + 0.15 + row * 0.45, long - 0.3, 0.05, 'rgba(0,0,0,0.13)');
    paint(-halfL + 0.15, halfD - 0.15 - row * 0.45, long - 0.3, 0.05, 'rgba(0,0,0,0.18)');
  }
  paint(-halfL + 0.15, -0.14, long - 0.3, 0.28, ridge);
  if (prop.look === 'hip') drawHips(propCtx, halfL, halfD, [lit, dark], ppm);
  else {
    paint(-halfL, -halfD, 0.18, deep, '#ece6d6');
    paint(halfL - 0.18, -halfD, 0.18, deep, '#ece6d6');
  }
  if (prop.roof) drawLeadMiddle(paint, halfL, halfD, prop.roof);
  drawRoofBits(paint, { halfL, seed, hasRoof: !!prop.roof });
  drawChimneys(paint, prop.n ?? 0, halfL, prop.roof ? -halfD * 0.5 : 0);
  if (prop.doors) drawGarageDoors(propCtx, { halfL, halfD, count: prop.doors }, ppm);
}

// a garage's doors: the panel and its slat lines, the frame, the dark floor behind (m deep)
const DOOR_PANEL = '#d3d7da', DOOR_SLAT = '#9aa1a8', DOOR_FRAME = '#33373d', DOOR_DEEP_M = 0.95;

/**
 * The doors of a garage along the front of its roof (the +y side, towards the cars): a frame, a
 * row of roller doors with slat lines and a dark gap between them, and on the roof a tyre.
 * @param propCtx the view and painter helpers
 * @param shape the roof's half length and half depth (m) and how many doors
 * @param ppm pixels per metre
 */
function drawGarageDoors(propCtx: PropCtx, shape: { halfL: number; halfD: number;
  count: number }, ppm: number): void {
  const paint = painterOf(propCtx, ppm), { halfL, halfD, count } = shape;
  const left = -halfL + 0.5, wide = (halfL - 0.5) * 2, top = halfD - DOOR_DEEP_M - 0.1;
  paint(left - 0.12, top - 0.12, wide + 0.24, DOOR_DEEP_M + 0.24, DOOR_FRAME);
  const each = wide / count;
  for (let door = 0; door < count; door++) {
    const from = left + door * each + 0.1;
    paint(from, top, each - 0.2, DOOR_DEEP_M, DOOR_PANEL);
    for (let slat = 1; slat < 5; slat++) paint(from, top + slat * DOOR_DEEP_M / 5, each - 0.2,
      0.06, DOOR_SLAT);
  }
  const ctx = propCtx.view.ctx, radius = Math.min(1.25, halfD * 0.3) * ppm;
  const middleX = 0, middleY = -halfD * 0.45;
  for (const [size, tone] of [[1, '#23252a'], [0.62, '#4b5058'], [0.3, '#bfc4ca']]) {
    ctx.fillStyle = tone as string;
    ctx.beginPath();
    ctx.arc(middleX * ppm, middleY * ppm, radius * (size as number), 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * A skylight and a dish on a pitched roof, by luck.
 * @param paint the painter
 * @param shape half the ridge's length (m), the house's luck, whether it has a lead middle
 */
function drawRoofBits(paint: Paint, shape: { halfL: number; seed: number; hasRoof: boolean }):
  void {
  const draw = hash2d(shape.seed), halfL = shape.halfL;
  if (draw(1, 1) > 0.45 && !shape.hasRoof) {
    paint(-halfL * 0.3, 0.7, 0.8, 0.6, '#cfd8e0');
    paint(-halfL * 0.3 + 0.1, 0.78, 0.6, 0.44, '#8fa4b6');
  }
  if (draw(2, 2) > 0.5) {
    paint(halfL * 0.35, 0.8, 0.7, 0.7, '#e8e8e4');
    paint(halfL * 0.35 + 0.25, 1.05, 0.2, 0.2, '#6a6e74');
  }
}

/**
 * The hips of a hipped roof: a triangle at each end, shaded between the two slopes.
 * @param propCtx the view and painter helpers
 * @param halfL half the ridge's length, m
 * @param halfD half the depth, m
 * @param tones the lit and the shaded slope's colours
 * @param ppm pixels per metre
 */
function drawHips(propCtx: PropCtx, halfL: number, halfD: number, tones: [string, string],
  ppm: number): void {
  const ctx = propCtx.view.ctx, reach = halfD * 0.95;
  for (const end of [-1, 1]) {
    ctx.fillStyle = tones[0];
    ctx.beginPath();
    ctx.moveTo(end * halfL * ppm, -halfD * ppm);
    ctx.lineTo(end * (halfL - reach) * ppm, 0);
    ctx.lineTo(end * halfL * ppm, 0);
    ctx.fill();
    ctx.fillStyle = tones[1];
    ctx.beginPath();
    ctx.moveTo(end * halfL * ppm, halfD * ppm);
    ctx.lineTo(end * (halfL - reach) * ppm, 0);
    ctx.lineTo(end * halfL * ppm, 0);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.moveTo(end * halfL * ppm, -halfD * ppm);
    ctx.lineTo(end * (halfL - reach) * ppm, 0);
    ctx.lineTo(end * halfL * ppm, halfD * ppm);
    ctx.lineTo(end * (halfL - 0.15) * ppm, halfD * ppm);
    ctx.lineTo(end * (halfL - reach - 0.1) * ppm, 0);
    ctx.lineTo(end * (halfL - 0.15) * ppm, -halfD * ppm);
    ctx.fill();
  }
}

/**
 * A mansion's flat lead middle: a pale stone parapet round a grey-green panel, a balustrade's
 * posts along its edge and a glazed lantern in the middle.
 * @param paint the painter
 * @param halfL half the roof's length, m
 * @param halfD half its depth, m
 * @param stone the parapet's colour
 */
function drawLeadMiddle(paint: Paint, halfL: number, halfD: number, stone: string): void {
  const wide = halfL * 1.1, high = halfD * 0.9;
  paint(-wide, -high, wide * 2, high * 2, stone);
  paint(-wide + 0.4, -high + 0.4, wide * 2 - 0.8, high * 2 - 0.8, '#7f8c86');
  for (let post = 0; post < wide * 2 / 1.2; post++) {
    paint(-wide + post * 1.2, -high, 0.3, 0.3, '#e6e0d0');
    paint(-wide + post * 1.2, high - 0.3, 0.3, 0.3, '#e6e0d0');
  }
  paint(-1.6, -0.8, 3.2, 1.6, stone);
  paint(-1.3, -0.5, 2.6, 1.0, '#a8c2d4');
}

/**
 * Draws a SHED or a lock-up: a felt mono-pitch roof with plank lines, a pale rim, a vent.
 * @param propCtx the view and painter helpers
 * @param prop the prop (w, h its size; col its roof)
 * @param ppm pixels per metre
 */
export function drawShed(propCtx: PropCtx, prop: Prop, ppm: number): void {
  const paint = painterOf(propCtx, ppm), long = prop.w ?? 2.4, deep = prop.h ?? 1.8;
  paint(-long / 2 + 0.3, -deep / 2 + 0.4, long, deep, SHADOW);
  paint(-long / 2, -deep / 2, long, deep, '#6e5a42');
  paint(-long / 2 + 0.1, -deep / 2 + 0.1, long - 0.2, deep - 0.2, prop.col || '#59616a');
  for (let plank = 1; plank * 0.4 < long; plank++) paint(-long / 2 + plank * 0.4, -deep / 2 + 0.1,
    0.04, deep - 0.2, 'rgba(0,0,0,0.18)');
  paint(long * 0.2, -deep * 0.2, 0.3, 0.3, '#8a9098');
}
