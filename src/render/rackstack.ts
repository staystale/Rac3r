// render/rackstack.ts - a HOME'S RACK STACK drawn round at its exact size on the screen, on whole
// pixels of the buffer it is drawn into (the stack sprite resampled at a fractional size made
// some stacks of a row look different from the others and the rows wobble).
import { FIX } from "../core/fixes.ts";
import { drawStackShadow } from './stackshadow.ts';
import { roundStackSprite } from './tyresprite.ts';
import type { MakeSprite } from './tyresprite.ts';
import type { RenderCone } from './types.ts';

// the ring round the stack the TYRE RACK looks at: the hub's highlight gold, device px thick and
// this far outside the stack
const PICK_RING = '#ffd23a', PICK_RING_PX = 2, PICK_GAP_PX = 3;

/**
 * Draws a rack stack at the origin (the context is already at the stack's place).
 * @param view the render view (its context and device pixel ratio)
 * @param unit screen css px per pixel of the 17 px stack sprite
 * @param cone the stack
 * @param make the sprite cache
 * @returns true (it was drawn)
 */
export function drawRackStack(view: { ctx: CanvasRenderingContext2D; dpr: number }, unit: number,
  cone: RenderCone, make: MakeSprite): boolean {
  // ?realtyres: the context's own scale (the world is drawn at the art buffer's resolution)
  const grid = FIX.realtyres ? view.ctx.getTransform().a || 1 : view.dpr;
  const sprite = roundStackSprite(make, cone, unit * grid);
  if (cone.tyres) drawStackShadow(view.ctx, unit, cone.tyres);
  const side = sprite.size / grid;
  view.ctx.drawImage(sprite.c, -side / 2, -side / 2, side, side);
  if (cone.picked) {
    view.ctx.strokeStyle = PICK_RING;
    view.ctx.lineWidth = PICK_RING_PX / grid;
    view.ctx.beginPath();
    view.ctx.arc(0, 0, side / 2 + PICK_GAP_PX / grid, 0, Math.PI * 2);
    view.ctx.stroke();
  }
  return true;
}
