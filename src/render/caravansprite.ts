// render/caravansprite.ts - THE TOURING CARAVAN, from above, in the car sprites' pixel style (a
// 1 px dark outline, a flat body, a top light band and a bottom shade, rounded corners, black
// glass): the body, its roof light and vent, windows, a thin stripe, tail lamps, and the A-frame
// drawbar with its coupling head, gas locker and jockey wheel. Front = +x. The wheels are not
// here: the game draws them under the body (render/cars.ts drawCarWheels) so they stay on the
// axle's place. The sprite is body + drawbar long; render/cars.ts shifts it forward by the
// drawbar's half (spec.tow.drawAheadM) so the body sits on the body's centre of gravity.
import { shade } from '../render.ts';
import { SPRITE_PPM } from './shared.ts';
import { trackCanvas } from '../core/memorybudget.ts';
import { paintBoatBody } from './boatsprite.ts';
import { paintBoxBody } from './boxtrailersprite.ts';
import { paintCarFlatBody } from './carflatsprite.ts';
import { paintHorseBody } from './horseboxsprite.ts';
import { paintLivestockBody } from './livestocksprite.ts';
import { paintTipperBody } from './tippersprite.ts';
import type { CarSprite, RenderCarSpec } from './types.ts';

const GLASS = '#15171d', GLASS_HI = '#3d4658', STEEL = '#3b4048', STEEL_HI = '#6b7380',
  LOCKER = '#4a5360', LOCKER_HI = '#8b98a5', TYRE = '#16171c', TAIL = '#c8342a',
  AMBER = '#e2a02c', HATCH_FRAME = '#7e848e', HATCH = '#d9dde3', HATCH_SEAM = '#aab0ba',
  FAN_FRAME = '#8d939d', FAN = '#cfd3d9';

/** The painting helpers over one canvas: a block on the art grid (x from the rear, y a side). */
export interface Pen {
  block: (x: number, y: number, width: number, height: number, col: string) => void;
  clear: (x: number, y: number) => void;
}

/**
 * Paints the A-frame drawbar, the coupling head, the gas locker and the jockey wheel.
 * @param pen the painting helpers
 * @param bodyPx the body's length, px
 * @param barPx the drawbar's length, px
 * @param mid the centre row
 * @param locker the caravan's gas locker and jockey wheel (the other bodies have a bare frame)
 */
function paintDrawbar(pen: Pen, bodyPx: number, barPx: number, mid: number,
  locker = true): void {
  const { block } = pen, tipX = bodyPx + barPx - 3, steps = tipX - bodyPx;
  for (const startY of [mid - 12, mid + 12]) {
    for (let i = 0; i <= steps; i++) {
      const row = Math.round(startY + (mid - startY) * (i / steps));
      block(bodyPx - 1 + i, row, 1, 1, STEEL);
      block(bodyPx - 1 + i, row + (startY < mid ? -1 : 1), 1, 1, STEEL_HI);
    }
  }
  block(tipX - 1, mid - 2, 4, 5, STEEL);
  block(tipX, mid - 1, 2, 3, STEEL_HI);
  if (!locker) return;
  block(bodyPx + 1, mid - 3, 5, 7, LOCKER);
  block(bodyPx + 2, mid - 2, 3, 5, LOCKER_HI);
  block(bodyPx + 9, mid - 2, 3, 2, TYRE);
  block(bodyPx + 9, mid + 1, 3, 2, TYRE);
  block(bodyPx + 10, mid - 1, 1, 2, STEEL_HI);
}

/**
 * Paints the body: outline, fill, rounded corners, light and shade, the moulded nose cap, the
 * stripe, windows, roof light, fan vent and lamps.
 * @param pen the painting helpers
 * @param bodyPx the body's length, px
 * @param widthPx the body's width, px
 * @param colours the roof colour and the stripe's
 * @param colours.paint the body colour
 * @param colours.stripe the stripe colour
 */
function paintBody(pen: Pen, bodyPx: number, widthPx: number,
  colours: { paint: string; stripe: string }): void {
  const { block, clear } = pen, { paint, stripe } = colours, mid = Math.round((widthPx - 1) / 2);
  const outline = shade(paint, 0.40), dark = shade(paint, 0.70), light = shade(paint, 1.08),
    cap = shade(paint, 0.95);
  block(0, 0, bodyPx, widthPx, outline);
  block(1, 1, bodyPx - 2, widthPx - 2, paint);
  for (const [x, y] of [[0, 0], [0, widthPx - 1], [bodyPx - 1, 0], [bodyPx - 1, widthPx - 1],
    [bodyPx - 2, 0], [bodyPx - 2, widthPx - 1], [bodyPx - 1, 1], [bodyPx - 1, widthPx - 2],
    [bodyPx - 3, 0], [bodyPx - 3, widthPx - 1], [bodyPx - 1, 2], [bodyPx - 1, widthPx - 3]]) {
    clear(x, y);
  }
  block(2, 1, bodyPx - 6, 2, light);
  block(2, widthPx - 3, bodyPx - 4, 2, dark);
  block(bodyPx - 9, 3, 7, widthPx - 6, cap);
  block(1, 3, 3, widthPx - 6, dark);
  block(6, 6, bodyPx - 20, 1, stripe);
  block(6, widthPx - 7, bodyPx - 20, 1, stripe);
  block(5, 6, 1, widthPx - 12, stripe);
  for (const y of [4, widthPx - 6]) {
    block(13, y, 12, 2, GLASS);
    block(14, y, 10, 1, GLASS_HI);
    block(34, y, 10, 2, GLASS);
    block(35, y, 8, 1, GLASS_HI);
  }
  block(bodyPx - 8, 9, 5, widthPx - 18, GLASS);
  block(bodyPx - 8, 9, 5, 1, GLASS_HI);
  block(4, 11, 3, widthPx - 22, GLASS);
  const hatchX = Math.round(bodyPx * 0.5), fanX = Math.round(bodyPx * 0.22);
  block(hatchX - 4, mid - 5, 9, 11, HATCH_FRAME);
  block(hatchX - 3, mid - 4, 7, 9, HATCH);
  block(hatchX, mid - 4, 1, 9, HATCH_SEAM);
  block(hatchX - 3, mid - 1, 7, 1, HATCH_SEAM);
  block(fanX - 2, mid - 2, 5, 5, FAN_FRAME);
  block(fanX - 1, mid - 1, 3, 3, FAN);
  for (const y of [3, widthPx - 6]) block(0, y, 2, 3, TAIL);
  block(0, mid - 3, 1, 7, '#e8e8e2');
  for (const y of [1, widthPx - 2]) block(bodyPx - 6, y, 2, 1, AMBER);
}

// each towed body's painter by its look (the caravan's own is paintBody)
type BodyPainter = (pen: Pen, bodyPx: number, widthPx: number,
  colours: { paint: string; stripe: string }) => void;
const BODY_PAINTERS: Record<string, BodyPainter> = { horsebox: paintHorseBody,
  boxtrailer: paintBoxBody, boat: paintBoatBody, carflat: paintCarFlatBody,
  livestock: paintLivestockBody, tipper: paintTipperBody };

/**
 * Draws the drawbar and coupling flat, in a context at the body's middle turned to its heading
 * (1 unit a sprite px): the A-frame from the body's front corners to the pin, whatever the body's
 * tilt - so the hitch always shows and stays on the car's ball (or lies where the pin let go).
 * @param ctx the context, at the body's centre of gravity, turned, scaled to sprite px
 * @param spec the towed body's spec (len, wid: the body; tow.drawAheadM: half the drawbar, m)
 */
export function drawFlatDrawbar(ctx: CanvasRenderingContext2D, spec: RenderCarSpec): void {
  const tow = (spec as RenderCarSpec & { tow: { drawAheadM: number; look?: string } }).tow;
  const bodyPx = Math.round(spec.len * SPRITE_PPM), barPx = Math.round(2 * tow.drawAheadM
    * SPRITE_PPM), mid = Math.round((Math.round(spec.wid * SPRITE_PPM) | 1) / 2 - 0.5);
  const pen: Pen = {
    block: (x, y, width, height, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(x) - bodyPx / 2, Math.round(y) - mid, Math.round(width),
        Math.round(height));
    },
    clear: () => undefined,
  };
  paintDrawbar(pen, bodyPx, barPx, mid, tow.look === 'caravan');
}

/**
 * The caravan's sprite: its body and drawbar on one canvas.
 * @param spec the towed body's spec (len, wid: the body; tow.drawAheadM: half the drawbar, m)
 * @returns the sprite, body plus drawbar long
 */
export function paintCaravanSprite(spec: RenderCarSpec): CarSprite {
  const tow = (spec as RenderCarSpec & { tow: { drawAheadM: number } }).tow;
  const bodyPx = Math.round(spec.len * SPRITE_PPM), barPx = Math.round(2 * tow.drawAheadM
    * SPRITE_PPM), widthPx = Math.round(spec.wid * SPRITE_PPM) | 1;
  const canvas = trackCanvas(document.createElement('canvas'));
  canvas.width = bodyPx + barPx + 4;
  canvas.height = widthPx + 4;
  const ctx = canvas.getContext('2d')!;
  const pen: Pen = {
    block: (x, y, width, height, col) => {
      if (width <= 0 || height <= 0) return;
      ctx.fillStyle = col;
      ctx.fillRect(2 + Math.round(x), 2 + Math.round(y), Math.round(width), Math.round(height));
    },
    clear: (x, y) => ctx.clearRect(2 + x, 2 + y, 1, 1),
  };
  const look = (spec as RenderCarSpec & { tow: { look?: string } }).tow.look;
  paintDrawbar(pen, bodyPx, barPx, Math.round((widthPx - 1) / 2), look === 'caravan');
  // (each towed body paints its own roof; the drawbar is the same A-frame)
  const body = BODY_PAINTERS[look ?? ''] ?? paintBody;
  body(pen, bodyPx, widthPx, { paint: spec.paint, stripe: spec.trim });
  return { c: canvas, Lp: bodyPx + barPx, Wp: widthPx };
}
