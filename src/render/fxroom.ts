// render/fxroom.ts - ROOM FOR 20 CARS' EFFECTS (passed 11-04; owner: "smoke dust and other
// things still seem to pop out / vanish sometimes"). MEASURED (tools/scratch/_puffwatch.mjs,
// _fxpools.mjs, Knobhill 60 s): 5 AI never filled the puff pool; 19 AI sat at its 640 and cut 1796
// puffs short (360 on your screen), and filled the 400 crash chips (2730 cut short, 97 by you).
// The pools grow (render/particles.ts: puffs 1600, chips 1200); the puffs are drawn for less, and
// a full chip pool lets go of the chip farthest from the camera - faded out if you can see it.
import { fxRandom } from './shared.ts';
import { airMove, windNow } from './airflow.ts';
import { isStillOnLiquid } from './watersplash.ts';
import {
  markPuffPass, noteFrameDt, notePuffFade, notePuffPass, notePuffRemoved,
} from './puffstat.ts';
import type { Chip, Puff } from './types.ts';
import type { ParticleCtx } from './particles.ts';

// chips a full pool may hold over its size while the ones making room fade, and how
// long that fade is, s (a chip on the screen fades out, never pops)
const CHIP_SPARE = 200, CHIP_OUT_S = 1;
// the pixel style fades a puff in 4 steps
const PUFF_FADE_STEPS = 4;
// a live ripple or bow puff's ground is looked at every this many seconds of its life (so at 60 fps
// every third frame, each at its own moment): one that has lost its liquid fades out
const LIQUID_RECHECK_S = 0.05;

// THE SMOKE FADE (passed 12-08; owner 12-07: "smoke / exhaust trail still seems to pop /
// completely vanish sometimes"): a puff never goes from visible to gone in one frame. Its last
// PUFF_TAIL_S fade to nothing (the 4 steps ended at 0.125 of its opacity and then cut), and a full
// pool lets the
// FAINTEST puff go - fading out over PUFF_OUT_S - instead of deleting one outright (a pool may hold
// PUFF_SPARE over its size while they fade).
const PUFF_TAIL_S = 0.25, PUFF_OUT_S = 0.2, PUFF_SPARE = 200;
// water puffs (ripples, droplets, the bow wave) are many and short: a full pool may hold this many
// over its size while they fade out
const WATER_SPARE = 800;

/**
 * The pool size from the page's `?puffmax=N` (a test dial: a small pool forces the cap), else the
 * default.
 * @param fallback the default
 * @returns the size
 */
export function puffMaxAtLoad(fallback: number): number {
  const where = (globalThis as { location?: { search?: string } }).location;
  const count = Number(new URLSearchParams((where && where.search) || '').get('puffmax'));
  return Number.isFinite(count) && count >= 50 ? Math.floor(count) : fallback;
}

/**
 * How visible a puff is now, as drawn: its fade step, half, its own opacity (and with
 * the tail's fade to nothing).
 * @param puff the puff
 * @returns the alpha 0..0.5
 */
export function puffAlpha(puff: Puff): number {
  const fade = Math.min(puff.age / puff.life, 0.999);
  const steps = Math.ceil((1 - fade) * PUFF_FADE_STEPS) / PUFF_FADE_STEPS;
  let alpha = steps * 0.5 * (puff.alpha ?? 1);
  const left = Math.max(0, puff.life - puff.age);
  alpha *= puff.out ? left / PUFF_OUT_S : Math.min(1, left / PUFF_TAIL_S);
  return alpha;
}

/**
 * How visible a water puff (ripple, droplet, bow wave) is now: full at birth, smoothly to nothing
 * over its own span - never a step - and, let go of early by a full pool, from where it is to
 * nothing over its last PUFF_OUT_S. Its growth runs on the same span (puffGrowth), so cutting its
 * life never changes its size.
 * @param puff the puff
 * @returns the alpha 0..1
 */
export function waterAlpha(puff: Puff): number {
  // (a span of 0 would make NaN, which the canvas ignores: the last alpha stayed)
  const span = Math.max(1e-3, puff.span ?? puff.life);
  // (puff.alpha: a faint one, as the bow ripple's dots)
  const own = Math.max(0, 1 - puff.age / span) * (puff.alpha ?? 1);
  if (!puff.out) return own;
  return Math.min(own, Math.max(0, (puff.life - puff.age) / PUFF_OUT_S));
}

/**
 * How far through its growth a puff is: its age over its own span.
 * @param puff the puff
 * @returns 0..1
 */
export function puffGrowth(puff: Puff): number {
  return Math.min(1, puff.age / Math.max(1e-3, puff.span ?? puff.life));
}

/**
 * How visible a puff is drawn now, whatever its kind.
 * @param puff the puff
 * @returns 0..1
 */
export function shownAlpha(puff: Puff): number {
  return puff.water ? waterAlpha(puff) : puffAlpha(puff);
}

/**
 * Let a puff go from a full pool: a water puff on the screen fades out over PUFF_OUT_S (always,
 * as every puff now), up to PUFF_SPARE of them at a time; any other, or past the spare,
 * is removed.
 * @param puffs the pool
 * @param index the puff's index
 * @param fading how many puffs are fading out now
 */
export function retirePuff(puffs: Puff[], index: number, fading: number): void {
  const puff = puffs[index];
  if (puff.water && !puff.out && fading < WATER_SPARE) {
    puff.out = true;
    puff.life = Math.min(puff.life, puff.age + PUFF_OUT_S);
    notePuffFade();
    return;
  }
  notePuffRemoved('retireCut', shownAlpha(puff), puff);
  puffs.splice(index, 1);
}

/**
 * Make room in a full pool: the oldest puff of the new one's kind, else the oldest (one already
 * fading out is not let go of again: it is on its way).
 * @param puffs the pool, oldest first
 * @param rgb the new puff's colour (its kind)
 * @param fading how many puffs are fading out now
 */
export function dropOldest(puffs: Puff[], rgb: string, fading: number): void {
  let index = puffs.findIndex((puff) => puff.rgb === rgb && !puff.out);
  if (index < 0) index = puffs.findIndex((puff) => !puff.out);
  retirePuff(puffs, index < 0 ? 0 : index, fading);
}

/**
 * Make room in a full pool by fading the faintest puff out (it stays PUFF_OUT_S);
 * past the spare the faintest goes at once.
 * @param puffs the pool
 * @returns true when a puff is fading or gone (room is made), false when none could be let go
 */
export function fadeFaintest(puffs: Puff[]): boolean {
  let weakAt = -1, weak = Infinity, fading = 0;
  for (let i = 0; i < puffs.length; i++) {
    if (puffs[i].out) { fading++; continue; }
    const alpha = puffAlpha(puffs[i]);
    if (alpha < weak) { weak = alpha; weakAt = i; }
  }
  if (weakAt < 0) return false;
  if (fading >= PUFF_SPARE) {
    notePuffRemoved('faintestCut', weak, puffs[weakAt]);
    puffs.splice(weakAt, 1);
    return true;
  }
  const puff = puffs[weakAt];
  notePuffFade();
  puff.out = true;
  puff.life = Math.min(puff.life, puff.age + PUFF_OUT_S);
  return true;
}

/**
 * Make room in a full chip pool: the chip farthest from the camera (the oldest may lie right by
 * you) - gone at once off the screen, faded out over CHIP_OUT_S on it.
 * @param ctx particle context (the camera, the screen)
 * @param chips the pool, oldest first
 * @param maxChips the pool's size (particles.ts MAX_CHIPS)
 */
export function dropChip(ctx: ParticleCtx, chips: Chip[], maxChips: number): void {
  let far = -1, farAt = -1;
  for (let i = 0; i < chips.length; i++) {
    if (chips[i].out) continue;
    const dist = (chips[i].x - ctx.cam.x) ** 2 + (chips[i].y - ctx.cam.y) ** 2;
    if (dist > far) { far = dist; farAt = i; }
  }
  if (farAt < 0 || chips.length >= maxChips + CHIP_SPARE) { chips.shift(); return; }
  const chip = chips[farAt], chipX = ctx.toScreenX(chip.x), chipY = ctx.toScreenY(chip.y);
  if (chipX < 0 || chipY < 0 || chipX > ctx.view.W || chipY > ctx.view.H) {
    chips.splice(farAt, 1);
    return;
  }
  chip.out = true;
  chip.life = Math.min(chip.life, chip.age + CHIP_OUT_S);
}

/**
 * The puffs, drawn for less - the device transform set once a pass (was a
 * save / setTransform / restore a puff), the colour string set only when it changes, and a puff
 * off the screen moved and aged but not drawn.
 * @param ctx particle context
 * @param frameDt wall-clock frame time
 * @param puffs the pool
 * @param air the wind this frame (airflow.ts windNow)
 */
/**
 * A ripple: a square ring one pixel thick.
 * @param target the canvas (device px)
 * @param pixelX centre x
 * @param pixelY centre y
 * @param radius half side, px
 * @param alpha opacity
 */
function drawRing(target: CanvasRenderingContext2D, pixelX: number, pixelY: number,
  radius: number, alpha: number): void {
  const thick = Math.max(1, Math.round(radius / 5));
  target.globalAlpha = alpha;
  target.fillRect(pixelX - radius, pixelY - radius, radius * 2, thick);
  target.fillRect(pixelX - radius, pixelY + radius - thick, radius * 2, thick);
  target.fillRect(pixelX - radius, pixelY - radius, thick, radius * 2);
  target.fillRect(pixelX + radius - thick, pixelY - radius, thick, radius * 2);
}

/**
 * A puff's drawn opacity as of the frame before this one (its age less the frame).
 * @param puff the puff
 * @param wallDt the frame's wall time, s
 * @returns 0..1
 */
function lastAlpha(puff: Puff, wallDt: number): number {
  const age = puff.age;
  puff.age = Math.max(0, age - wallDt);
  const alpha = shownAlpha(puff);
  puff.age = age;
  return alpha;
}

/**
 * Looks at the ground under a live ripple or bow puff every LIQUID_RECHECK_S; one that lost its
 * liquid fades out.
 * @param puffs the pool
 * @param index the puff's index
 * @param growth how far through its growth the puff is, 0..1
 */
function checkLiquid(puffs: Puff[], index: number, growth: number): void {
  const puff = puffs[index];
  if (!puff.liq || puff.out || puff.age - (puff.chk ?? 0) < LIQUID_RECHECK_S) return;
  puff.chk = puff.age;
  if (!isStillOnLiquid(puff.x, puff.y, puff.r0 + growth * puff.grow, puff.liq)) {
    retirePuff(puffs, index, 0);
  }
}

/**
 * Whether a puff is to be let go: its life is over, or its place is not a number (nothing could
 * be drawn at it, and the ground cannot be asked about it).
 * @param puff the puff
 * @returns true when it goes
 */
const isGone = (puff: Puff) => puff.age >= puff.life || !Number.isFinite(puff.x + puff.y);

export function drawPuffsCheap(ctx: ParticleCtx, frameDt: number, puffs: Puff[],
  air: ReturnType<typeof windNow>) {
  // (a frame stamped before the last gives a negative time: sqrt of it is NaN, which made every
  // puff in the pool vanish at once; it moves, ages and stirs nothing)
  const wallDt = Math.max(0, frameDt);
  const { view, PPMz, toScreenX, toScreenY } = ctx, ppm = PPMz(), dpr = view.dpr;
  const target = view.ctx, wide = view.W * dpr, high = view.H * dpr;
  let style = '', drawn = 0, offscreen = 0;
  const over = puffs === ctx.state.overPuffs ? 1 : 0;
  markPuffPass(over);
  if (!over) noteFrameDt(frameDt);
  target.save(); target.setTransform(1, 0, 0, 1, 0, 0);
  // (the restore holds through a throw: a later frame is not left a half-drawn state)
  try {
    for (let i = puffs.length - 1; i >= 0; i--) {
      const puff = puffs[i];
      puff.age += wallDt;
      // (a puff whose place is not a number is let go: nothing could be drawn at it)
      if (isGone(puff)) {
        const finite = Number.isFinite(puff.x + puff.y);
        notePuffRemoved(finite ? 'ended' : 'notNumber', finite ? lastAlpha(puff, wallDt) : 1,
          puff);
        puffs.splice(i, 1);
        continue;
      }
      const fade = puffGrowth(puff);
      puff.x += puff.vx * wallDt; puff.y += puff.vy * wallDt;
      checkLiquid(puffs, i, fade);
      airMove(puff, wallDt, air, ctx.state.airCars, fxRandom);
      const radius = Math.max(1, Math.round((puff.r0 + fade * puff.grow) * ppm * dpr));
      const pixelX = Math.round(toScreenX(puff.x) * dpr);
      const pixelY = Math.round(toScreenY(puff.y) * dpr);
      if (pixelX + radius < 0 || pixelY + radius < 0 || pixelX - radius > wide
        || pixelY - radius > high) {
        offscreen++;
        continue;
      }
      drawn++;
      if (puff.rgb !== style) { style = puff.rgb; target.fillStyle = `rgb(${style})`; }
      if (puff.ring) drawRing(target, pixelX, pixelY, radius, waterAlpha(puff));
      else {
        target.globalAlpha = shownAlpha(puff);
        target.fillRect(pixelX - radius, pixelY - radius, radius * 2, radius * 2);
      }
    }
  } finally {
    notePuffPass(drawn, offscreen, puffs.length, over);
    target.restore();
    target.globalAlpha = 1;
  }
}
