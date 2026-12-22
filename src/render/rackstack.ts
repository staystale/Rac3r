// render/rackstack.ts - a HOME'S RACK STACK drawn round at its exact size on the screen, on whole
// device pixels (the stack sprite resampled at a fractional size made some stacks of a row look
// different from the others and the rows wobble).
import { drawStackShadow } from './stackshadow.ts';
import { roundStackSprite } from './tyresprite.ts';
import type { MakeSprite } from './tyresprite.ts';
import type { RenderCone } from './types.ts';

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
  const sprite = roundStackSprite(make, cone, unit * view.dpr);
  if (cone.tyres) drawStackShadow(view.ctx, unit, cone.tyres);
  const side = sprite.size / view.dpr;
  view.ctx.drawImage(sprite.c, -side / 2, -side / 2, side, side);
  return true;
}
