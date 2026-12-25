// menu/tyreflicker.ts - THE FLICKER (?tyrescreens): what has just been picked on the tyre screen,
// a car or a tyre stack, blinks in a chunky white pixel outline - nothing inside it - five hard
// on / off blinks that speed up as they go out, then it is gone. Never a fade, and the phone's
// Reduce Motion setting does not change it (it is a flash, not a movement). It follows the
// thing it outlines frame by frame (the camera may still be easing), on requestAnimationFrame.

/** A screen point, css px. */
export interface Spot { x: number; y: number }

/** What is outlined, in screen css px: a car's corners (in order round it) or a ring. */
export type FlickerShape = { corners: Spot[] } | { ring: Spot; radius: number }
  | { many: FlickerShape[] } | null;

// ms, lit then dark then lit ...: each blink shorter than the one before; 17 ms is one frame
// at 60 Hz
export const FLICKER_MS = [34, 25, 25, 17, 17, 17, 17, 17, 17];
// css px: one chunk of the outline (the canvas is drawn at 1/CHUNK and shown CHUNK times bigger)
const CHUNK_PX = 3;
// css px: how far outside a car's own outline, and a stack's own edge, the white sits
const OUTSET_PX = 5;

/** A flicker layer: one canvas over the screen that outlines. */
export interface FlickerLayer {
  canvas: HTMLCanvasElement;
  play: (shape: () => FlickerShape) => void;
}

/**
 * @returns whether the blink at this time is lit: the n-th phase, lit on the even ones, none
 * (false) after the last
 */
export function isLit(elapsedMs: number): boolean {
  let left = elapsedMs;
  for (let phase = 0; phase < FLICKER_MS.length; phase++) {
    if (left < FLICKER_MS[phase]) return phase % 2 === 0;
    left -= FLICKER_MS[phase];
  }
  return false;
}

/** @returns the total length of the flicker, ms */
export const flickerLengthMs = (): number => FLICKER_MS.reduce((sum, each) => sum + each, 0);

/** Fills the pixels of a line between two points (in chunk cells). */
function plotLine(ctx: CanvasRenderingContext2D, from: Spot, end: Spot): void {
  const reach = Math.max(Math.abs(end.x - from.x), Math.abs(end.y - from.y));
  const steps = Math.max(1, Math.ceil(reach));
  for (let step = 0; step <= steps; step++) {
    const along = step / steps;
    ctx.fillRect(Math.round(from.x + (end.x - from.x) * along - 0.5),
      Math.round(from.y + (end.y - from.y) * along - 0.5), 1, 1);
  }
}

/** Fills the pixels of a ring of one chunk's thickness (in chunk cells). */
function plotRing(ctx: CanvasRenderingContext2D, middle: Spot, radius: number): void {
  const reach = Math.ceil(radius) + 1;
  for (let row = -reach; row <= reach; row++) {
    for (let column = -reach; column <= reach; column++) {
      const gap = Math.hypot(column + 0.5, row + 0.5);
      if (gap >= radius - 0.75 && gap < radius + 0.45) {
        ctx.fillRect(Math.floor(middle.x) + column, Math.floor(middle.y) + row, 1, 1);
      }
    }
  }
}

/** @returns the car's corners pushed OUTSET_PX out from its middle, as chunk cells */
function outsetCorners(corners: Spot[]): Spot[] {
  const middle = { x: corners.reduce((sum, each) => sum + each.x, 0) / corners.length,
    y: corners.reduce((sum, each) => sum + each.y, 0) / corners.length };
  return corners.map((corner) => {
    const reach = Math.hypot(corner.x - middle.x, corner.y - middle.y) || 1;
    const push = (reach + OUTSET_PX) / reach;
    return { x: (middle.x + (corner.x - middle.x) * push) / CHUNK_PX,
      y: (middle.y + (corner.y - middle.y) * push) / CHUNK_PX };
  });
}

/** Paints one frame of a shape (the canvas is cleared first). */
function paintShape(canvas: HTMLCanvasElement, shape: FlickerShape): void {
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!shape) return;
  ctx.fillStyle = '#fff';
  paintOutline(ctx, shape);
}

/** Fills the pixels of one car outline or ring. */
function paintOutline(ctx: CanvasRenderingContext2D, shape: FlickerShape): void {
  if (!shape) return;
  if ('many' in shape) {
    for (const each of shape.many) paintOutline(ctx, each);
    return;
  }
  if ('corners' in shape) {
    const points = outsetCorners(shape.corners);
    points.forEach((point, index) => plotLine(ctx, point, points[(index + 1) % points.length]));
    return;
  }
  plotRing(ctx, { x: shape.ring.x / CHUNK_PX, y: shape.ring.y / CHUNK_PX },
    (shape.radius + OUTSET_PX) / CHUNK_PX);
}

/**
 * Makes the flicker layer over the whole screen: it takes no taps and shows nothing until played.
 * @param host the element it goes into
 * @param isAlive false once the screen is gone (a flicker in the air stops)
 * @returns the layer
 */
export function addFlickerLayer(host: HTMLElement, isAlive: () => boolean): FlickerLayer {
  const canvas = document.createElement('canvas');
  canvas.className = 'tflash';
  canvas.setAttribute('aria-hidden', 'true');
  host.appendChild(canvas);
  let turn = 0;
  const size = () => {
    canvas.width = Math.ceil(innerWidth / CHUNK_PX);
    canvas.height = Math.ceil(innerHeight / CHUNK_PX);
    canvas.style.width = canvas.width * CHUNK_PX + 'px';
    canvas.style.height = canvas.height * CHUNK_PX + 'px';
  };
  const play = (shape: () => FlickerShape): void => {
    const mine = ++turn;
    size();
    const began = performance.now();
    const frame = (now: number) => {
      if (mine !== turn || !isAlive()) return;
      const lit = isLit(now - began);
      paintShape(canvas, lit ? shape() : null);
      canvas.hidden = !lit && now - began >= flickerLengthMs();
      if (now - began < flickerLengthMs()) requestAnimationFrame(frame);
    };
    canvas.hidden = false;
    requestAnimationFrame(frame);
  };
  return { canvas, play };
}
