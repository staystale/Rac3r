// menu/whstacks.ts - HOW A STACK IS DRAWN IN THE WAREHOUSE (?tyrewarehouse): the home rack's own
// stack painter (render/rackstack.ts: the same sprites, the car-style shadow, the lift and the
// slow turn), painted on a small pixel grid as the home's rack is and scaled up whole, so a tyre
// here is the same pixel art as the one on your rack; a stack that fits none of your cars is
// greyed (drawn once, the colour taken out, kept); a stack for another of your cars wears a small
// mark.
import { tyreOf } from '../cars.ts';
import { stackLook, HOME_STACK_TYRES } from '../game/hubrack.ts';
import { drawRackStack } from '../render/rackstack.ts';
import type { MakeSprite } from '../render/tyresprite.ts';
import type { RenderCone } from '../render/types.ts';

/** What a stack looks like on the floor. */
export interface StackLook {
  tyre: string;
  wear: number;   // 0 new .. 1 gone
  isGrey: boolean;   // fits none of your cars
  mark: boolean;   // fits another of your cars, not this one
  fade: number;   // 1 as it is, less when another brand is picked
  liftAt?: number;   // wall clock ms: picked, rising and turning from then
}

/** The scale a stack is drawn at: the context's own device px per css px, css px per art px. */
export interface StackScale { dpr: number; cssPerArt: number }

// the sprite cache the rack stack painter asks for
const sprites = new Map<string, { c: HTMLCanvasElement; size: number }>();
const make: MakeSprite = (key, size, paint) => {
  const name = key + '|' + size;
  let sprite = sprites.get(name);
  if (!sprite) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    paint(canvas.getContext('2d')!, size);
    sprite = { c: canvas, size };
    sprites.set(name, sprite);
  }
  return sprite;
};

// the greyed stacks, made once by tyre and scale
const greys = new Map<string, HTMLCanvasElement>();
// art px a stack and its shadow and lift fit in, across
export const STACK_BOX = 32;
// pixels of a stack's grid per art px: a tyre is about 18 px across, as the TYRE RACK screen shows
// it (at the phone's own sharpness it came out smooth, its brand's arc a hair thick)
const GRID_PER_ART = 1.5;
// the grid's side: odd, so the sprite's middle pixel stands on the grid's
const GRID_SIDE = Math.ceil(STACK_BOX * GRID_PER_ART) | 1;
// the one small canvas a stack is painted on before it is scaled up
let gridCanvas: HTMLCanvasElement | null = null;
// the small mark of a stack for another car: art px, its colour
const MARK_PX = 3, MARK = '#ffd23a';

/** @returns the cone the rack painter draws */
function coneOf(look: StackLook): RenderCone {
  const tyre = tyreOf(look.tyre);
  return { x: 0, y: 0, kind: 'tyrestack', down: 0, ang: 0, hx: 0, hy: 0, tyres: HOME_STACK_TYRES,
    wear: look.wear, liftAt: look.liftAt, ...stackLook(tyre) } as RenderCone;
}

/**
 * Draws one stack at a place on a canvas.
 * @param ctx the context, with no transform of its own beyond the clip
 * @param place where: the stack's middle in the canvas's own device px
 * @param place.x device px
 * @param place.y device px
 * @param scale the scale
 * @param look the stack
 */
function drawAt(ctx: CanvasRenderingContext2D, place: { x: number; y: number }, scale: StackScale,
  look: StackLook): void {
  if (!gridCanvas) {
    gridCanvas = document.createElement('canvas');
    gridCanvas.width = gridCanvas.height = GRID_SIDE;
  }
  const grid = gridCanvas.getContext('2d')!;
  grid.clearRect(0, 0, GRID_SIDE, GRID_SIDE);
  grid.imageSmoothingEnabled = false;
  grid.save();
  grid.translate(GRID_SIDE / 2, GRID_SIDE / 2);
  drawRackStack({ ctx: grid, dpr: 1 }, GRID_PER_ART, coneOf(look), make);
  grid.restore();
  const side = GRID_SIDE * scale.cssPerArt * scale.dpr / GRID_PER_ART;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(gridCanvas, Math.round(place.x - side / 2), Math.round(place.y - side / 2),
    side, side);
  ctx.restore();
}

/** @returns the stack drawn once with its colour taken out */
function greyOf(look: StackLook, scale: StackScale): HTMLCanvasElement {
  const side = Math.ceil(STACK_BOX * scale.cssPerArt * scale.dpr);
  const key = look.tyre + '|' + Math.round(look.wear * 4) + '|' + side;
  let grey = greys.get(key);
  if (grey) return grey;
  grey = document.createElement('canvas');
  grey.width = grey.height = side;
  const ctx = grey.getContext('2d')!;
  drawAt(ctx, { x: side / 2, y: side / 2 }, scale, { ...look, liftAt: undefined });
  const image = ctx.getImageData(0, 0, side, side), data = image.data;
  for (let cell = 0; cell < data.length; cell += 4) {
    const level = (data[cell] * 0.3 + data[cell + 1] * 0.59 + data[cell + 2] * 0.11) * 0.85;
    data[cell] = data[cell + 1] = data[cell + 2] = level;
  }
  ctx.putImageData(image, 0, 0);
  greys.set(key, grey);
  return grey;
}

/**
 * Draws a stack as it stands on the floor.
 * @param ctx a tile's context (device px, no transform)
 * @param place the stack's middle in the tile's device px
 * @param place.x device px
 * @param place.y device px
 * @param scale the scale
 * @param look the stack
 */
export function drawFloorStack(ctx: CanvasRenderingContext2D, place: { x: number; y: number },
  scale: StackScale, look: StackLook): void {
  ctx.globalAlpha = look.fade;
  if (look.isGrey) {
    const grey = greyOf(look, scale);
    ctx.drawImage(grey, Math.round(place.x - grey.width / 2),
      Math.round(place.y - grey.height / 2));
    drawCross(ctx, place, scale);
  } else {
    drawAt(ctx, place, scale, look);
    if (look.mark) drawMark(ctx, place, scale);
  }
  ctx.globalAlpha = 1;
}

/** Draws the red cross of a stack that fits none of your cars (a corner of its cell). */
function drawCross(ctx: CanvasRenderingContext2D, place: { x: number; y: number },
  scale: StackScale): void {
  const unit = scale.cssPerArt * scale.dpr, left = Math.round(place.x + 4 * unit);
  const top = Math.round(place.y - 8 * unit);
  ctx.fillStyle = '#ff3a2a';
  for (let step = 0; step < 4; step++) {
    ctx.fillRect(left + step * unit, top + step * unit, unit, unit);
    ctx.fillRect(left + (3 - step) * unit, top + step * unit, unit, unit);
  }
}

/** Draws the small mark of a stack that fits another car of yours (a corner of its cell). */
function drawMark(ctx: CanvasRenderingContext2D, place: { x: number; y: number },
  scale: StackScale): void {
  const unit = scale.cssPerArt * scale.dpr, left = Math.round(place.x + 4 * unit);
  const top = Math.round(place.y - 8 * unit);
  ctx.fillStyle = '#000';
  ctx.fillRect(left - unit, top - unit, (MARK_PX + 2) * unit, (MARK_PX + 2) * unit);
  ctx.fillStyle = MARK;
  ctx.fillRect(left, top, MARK_PX * unit, MARK_PX * unit);
}

/**
 * Draws the picked stack (rising and turning) on its own small canvas, cleared first.
 * @param canvas the picked stack's canvas (STACK_BOX art px square)
 * @param scale the scale
 * @param look the stack
 */
export function drawPickedStack(canvas: HTMLCanvasElement, scale: StackScale,
  look: StackLook): void {
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawAt(ctx, { x: canvas.width / 2, y: canvas.height / 2 }, scale, look);
}
