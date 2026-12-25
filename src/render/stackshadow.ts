// render/stackshadow.ts: a tyre stack's height, seen from above (stacks are 1-4 tyres high,
// cones/coneConsts.ts heightenStack). From above a stack shows only its top tyre, so its
// height is in its shadow: the taller, the further the shadow falls down-right, as a car's ride
// height moves its shadow (render/cars.ts).
import { trackCanvas } from '../core/memorybudget.ts';
import { FIX } from '../core/fixes.ts';
import { TYRE_DIA_M } from '../core/tyresize.ts';
import { SPRITE_PPM } from './shared.ts';

// sprite px: the stack sprite's size and its outer disc (render/tyresprite.ts); ?realtyres: the
// real tyre's
const STACK_SIZE = FIX.realtyres ? 15 : 17;
const STACK_RADIUS = FIX.realtyres ? TYRE_DIA_M / 2 * SPRITE_PPM : 8.2;
// sprite px the shadow falls per tyre of height (a tyre ~0.2 m: ~3.5 px a metre up)
const SHADOW_PX_PER_TYRE = 1.5;
// how dark the shadow is
const SHADOW_ALPHA = 0.35;

// a car's shadow (render/cars.ts, cardamage.ts silhouette): its colour, how dark, and how far it
// falls along and across the car, sprite px
const CAR_SHADOW = '#14121c', CAR_ALPHA = 0.3, CAR_OFFSET_PX = 3;

let shadowSprite: HTMLCanvasElement | null = null;

/**
 * The shadow's pixel disc, made once.
 * @returns the sprite
 */
function shadowDisc(): HTMLCanvasElement {
  if (shadowSprite) return shadowSprite;
  const canvas = trackCanvas(document.createElement('canvas'));
  canvas.width = canvas.height = STACK_SIZE;
  const ctx = canvas.getContext('2d')!, mid = (STACK_SIZE - 1) / 2;
  ctx.fillStyle = '#000';
  for (let y = 0; y < STACK_SIZE; y++) for (let x = 0; x < STACK_SIZE; x++) {
    if ((x - mid) ** 2 + (y - mid) ** 2 <= STACK_RADIUS ** 2) ctx.fillRect(x, y, 1, 1);
  }
  shadowSprite = canvas;
  return canvas;
}

/**
 * Draws a tyre stack's shadow under it, before the stack (the context at the stack's middle, not
 * yet turned: the shadow falls the same way however the stack lies).
 * @param ctx the screen context
 * @param unit screen px per sprite px
 * @param tyres the stack's height in tyres
 */
export function drawStackShadow(ctx: CanvasRenderingContext2D, unit: number, tyres: number) {
  const offset = tyres * SHADOW_PX_PER_TYRE, size = STACK_SIZE * unit;
  ctx.globalAlpha = SHADOW_ALPHA;
  ctx.drawImage(shadowDisc(), (offset - STACK_SIZE / 2) * unit, (offset - STACK_SIZE / 2) * unit,
    size, size);
  ctx.globalAlpha = 1;
}

/**
 * Draws a home rack stack's shadow as the cars parked beside it have theirs: the same colour,
 * darkness and way; further off the higher the stack is raised.
 * @param ctx the screen context, at the stack's middle
 * @param look the shadow's size and place
 * @param look.radius the stack's radius, screen px
 * @param look.unit screen px per sprite px
 * @param look.heading the way the parked cars face, rad
 * @param look.raisedPx how far the stack is raised, sprite px
 */
export function drawRackShadow(ctx: CanvasRenderingContext2D,
  look: { radius: number; unit: number; heading: number; raisedPx: number }): void {
  const fall = (CAR_OFFSET_PX + look.raisedPx) * look.unit;
  const cos = Math.cos(look.heading), sin = Math.sin(look.heading);
  ctx.globalAlpha = CAR_ALPHA;
  ctx.fillStyle = CAR_SHADOW;
  ctx.beginPath();
  ctx.arc(fall * (cos - sin), fall * (sin + cos), look.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}
