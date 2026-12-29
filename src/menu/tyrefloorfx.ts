// menu/tyrefloorfx.ts - WHAT MOVES ON THE TYRE FLOOR (?tyresimple): the car picked has its
// headlights on and its exhaust puffing (as the car at home has), and the stack picked rises and
// turns (the home rack's own timings, render/rackstack.ts). Pure drawing helpers for
// menu/tyrefloor.ts; all of it is a function of the clock, so a repaint each frame animates it.
import { LIFT_GROW, LIFT_MS, ROUND_MS, ROUND_STEPS } from '../render/rackstack.ts';

/** A box on the floor, css px. */
export interface FloorBox { x: number; y: number; w: number; h: number }

// ms an exhaust puff lives, how many are in the air, and how far one drifts (css px)
const PUFF_MS = 1100, PUFF_COUNT = 3, PUFF_DRIFT_PX = 26;
// the headlights' glow: pale yellow, as a share of the car's length, and its strength
const BEAM_COL = '255,244,190', BEAM_LENGTH = 0.9, BEAM_ALPHA = 0.5;

/**
 * How raised and how turned the picked stack is.
 * @param startMs when it starts to rise (wall clock)
 * @param nowMs the wall clock
 * @returns raised 0 (down) to 1, its size grown by LIFT_GROW at 1, and the angle, radians
 */
export function liftOf(startMs: number, nowMs: number): { raised: number; angle: number } {
  const share = Math.max(0, Math.min(1, (nowMs - startMs) / LIFT_MS));
  const step = nowMs > startMs ? Math.floor((nowMs - startMs) / ROUND_MS * ROUND_STEPS)
    % ROUND_STEPS : 0;
  return { raised: share * (2 - share), angle: step / ROUND_STEPS * Math.PI * 2 };
}

/** @returns how much bigger a stack looks at this raise */
export const growOf = (raised: number): number => 1 + LIFT_GROW * raised;

/** Draws the two beams ahead of a car (nose up upright, nose to the right on its side). */
function paintBeams(ctx: CanvasRenderingContext2D, car: FloorBox, isTall: boolean): void {
  const length = (isTall ? car.h : car.w) * BEAM_LENGTH, radius = length * 0.55;
  for (const side of [-1, 1]) {
    const nose = isTall ? { x: car.x + car.w / 2 + side * car.w * 0.3, y: car.y }
      : { x: car.x + car.w, y: car.y + car.h / 2 + side * car.h * 0.3 };
    const middle = isTall ? { x: nose.x, y: nose.y - radius * 0.7 }
      : { x: nose.x + radius * 0.7, y: nose.y };
    const glow = ctx.createRadialGradient(middle.x, middle.y, 0, middle.x, middle.y, radius);
    glow.addColorStop(0, `rgba(${BEAM_COL},${BEAM_ALPHA})`);
    glow.addColorStop(1, `rgba(${BEAM_COL},0)`);
    ctx.fillStyle = glow;
    ctx.fillRect(middle.x - radius, middle.y - radius, radius * 2, radius * 2);
  }
}

/** Draws the exhaust: a few grey puffs rising from the car's tail, fading as they go. */
function paintExhaust(ctx: CanvasRenderingContext2D, car: FloorBox, isTall: boolean,
  nowMs: number): void {
  const tail = isTall ? { x: car.x + car.w * 0.72, y: car.y + car.h }
    : { x: car.x, y: car.y + car.h * 0.72 };
  for (let puff = 0; puff < PUFF_COUNT; puff++) {
    const age = ((nowMs / PUFF_MS) + puff / PUFF_COUNT) % 1;
    const drift = age * PUFF_DRIFT_PX, size = 2 + age * 5;
    ctx.fillStyle = `rgba(190,190,196,${0.55 * (1 - age)})`;
    ctx.fillRect(Math.round((isTall ? tail.x + drift * 0.3 : tail.x - drift) - size / 2),
      Math.round((isTall ? tail.y + drift : tail.y - drift * 0.3) - size / 2),
      Math.round(size), Math.round(size));
  }
}

/**
 * Draws the picked car's headlights and exhaust, over the car.
 * @param ctx the floor's context
 * @param car the car as drawn, css px
 * @param style whether the floor is upright, and the wall clock, ms
 * @param style.isTall the floor is upright (the car's nose is up), else on its side (nose right)
 * @param style.nowMs the wall clock
 */
export function paintCarEffects(ctx: CanvasRenderingContext2D, car: FloorBox,
  style: { isTall: boolean; nowMs: number }): void {
  paintBeams(ctx, car, style.isTall);
  paintExhaust(ctx, car, style.isTall, style.nowMs);
}
