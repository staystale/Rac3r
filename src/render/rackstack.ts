// render/rackstack.ts - a HOME'S RACK STACK drawn round at its exact size on the screen, on whole
// pixels of the buffer it is drawn into (the stack sprite resampled at a fractional size made
// some stacks of a row look different from the others and the rows wobble).
import { FIX } from "../core/fixes.ts";
import { drawRackShadow, drawStackShadow } from './stackshadow.ts';
import { drawHomeTrophy } from './trophyprop.ts';
import { roundStackSprite } from './tyresprite.ts';
import type { MakeSprite } from './tyresprite.ts';
import type { RenderCone } from './types.ts';

// the ring round the stack the TYRE RACK looks at: the hub's highlight gold, device px thick and
// this far outside the stack
const PICK_RING = '#ffd23a', PICK_RING_PX = 2, PICK_GAP_PX = 3;

// a picked stack's lift: ms it takes, how much bigger it looks raised, and how much further its
// shadow falls, sprite px
const LIFT_MS = 160, LIFT_GROW = 0.14, LIFT_SHADOW_PX = 3.5;
// its turn: ms a round, in this many steps (pixel art turns in steps)
const ROUND_MS = 1800, ROUND_STEPS = 24;

/**
 * How far a stack is raised now.
 * @param cone the stack
 * @param now the wall clock, ms
 * @returns 0 on the ground .. 1 fully raised
 */
function raisedShare(cone: RenderCone, now: number): number {
  if (cone.liftAt !== undefined) {
    const share = Math.max(0, Math.min(1, (now - cone.liftAt) / LIFT_MS));
    return share * (2 - share);
  }
  return cone.dropAt === undefined ? 0 : Math.max(0, 1 - (now - cone.dropAt) / LIFT_MS);
}

/**
 * Draws a rack stack at the origin (the context is already at the stack's place); a home's
 * trophy (?trophyhome) is drawn the same way, as it stands beside the stacks.
 * @param view the render view (its context and device pixel ratio)
 * @param unit screen css px per pixel of the 17 px stack sprite
 * @param cone the stack
 * @param make the sprite cache
 * @returns true (it was drawn)
 */
export function drawRackStack(view: { ctx: CanvasRenderingContext2D; dpr: number }, unit: number,
  cone: RenderCone, make: MakeSprite): boolean {
  if (cone.kind === 'trophy') return drawHomeTrophy(view.ctx, unit, cone, make);
  // ?realtyres: the context's own scale (the world is drawn at the art buffer's resolution)
  const grid = FIX.realtyres ? view.ctx.getTransform().a || 1 : view.dpr;
  const now = performance.now(), raised = raisedShare(cone, now);
  const sprite = roundStackSprite(make, cone, unit * grid);
  const flat = sprite.size / grid, side = flat * (1 + LIFT_GROW * raised);
  if (FIX.tyrescreens) {
    drawRackShadow(view.ctx, { radius: flat / 2, unit, heading: cone.ang || 0,
      raisedPx: LIFT_SHADOW_PX * raised });
  } else if (cone.tyres) drawStackShadow(view.ctx, unit, cone.tyres);
  view.ctx.save();
  if (cone.liftAt !== undefined && now > cone.liftAt) {
    const step = Math.floor((now - cone.liftAt) / ROUND_MS * ROUND_STEPS) % ROUND_STEPS;
    view.ctx.rotate(step / ROUND_STEPS * Math.PI * 2);
  }
  view.ctx.drawImage(sprite.c, -side / 2, -side / 2, side, side);
  view.ctx.restore();
  if (cone.picked) {
    view.ctx.strokeStyle = PICK_RING;
    view.ctx.lineWidth = PICK_RING_PX / grid;
    view.ctx.beginPath();
    view.ctx.arc(0, 0, side / 2 + PICK_GAP_PX / grid, 0, Math.PI * 2);
    view.ctx.stroke();
  }
  return true;
}
