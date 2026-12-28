// render/framesafe.ts - ONE THROW MUST NOT BREAK THE FRAMES AFTER IT. The frame is drawn in
// stages (the world, the effects, the sharp car layers, the blit and the camera's put-back); a
// stage that threw used to leave its save()s unpopped, skip the stages after it (the car's
// layer, the blit, the camera's restore) and, as the same throw came again every frame, hid the
// car and the HUD until the cause aged out. Now each stage runs on its own: a throw pops the saves
// the stage made (no more: the caller's own stay), puts a context back to its base state when
// the stage began at the bottom of the stack, and goes on to the next stage; the error is still
// reported (as a page error, at most once a REPORT_GAP_MS for each message).

import { markCarExpected } from './cardrawstat.ts';
import { beginPuffFrame, noteStageThrow } from './puffstat.ts';

// ms between two reports of the same message
const REPORT_GAP_MS = 2000;
const LAST_REPORT = new Map<string, number>();

/** A context with its count of saves not yet restored. */
interface Counted { depth: number }
const COUNTED = new WeakMap<CanvasRenderingContext2D, Counted>();

/** The two 2D contexts of the renderer, and the scales their base transforms hold. */
interface FrameContexts {
  mainCtx: CanvasRenderingContext2D;
  pctx: CanvasRenderingContext2D;
  view: { dpr: number };
  state: { realDpr: number };
  camState: { fly: unknown };
}

/**
 * The save count of a context, counted from now on (its save and restore are wrapped, once).
 * @param target the context
 * @returns its count
 */
function countedSaves(target: CanvasRenderingContext2D): Counted {
  let count = COUNTED.get(target);
  if (count) return count;
  const record: Counted = { depth: 0 };
  const save = target.save.bind(target), restore = target.restore.bind(target);
  target.save = () => { record.depth++; save(); };
  target.restore = () => { if (record.depth > 0) record.depth--; restore(); };
  COUNTED.set(target, record);
  count = record;
  return count;
}

/**
 * Puts a context back after a throw: the saves the stage made popped; from the bottom of the
 * stack, its base scale as well; opaque, source-over.
 * @param target the context
 * @param began the save count when the stage began
 * @param scale its base scale (the device px a css px)
 */
function recoverContext(target: CanvasRenderingContext2D, began: number, scale: number) {
  const count = countedSaves(target);
  while (count.depth > began) target.restore();
  if (began === 0) target.setTransform(scale, 0, 0, scale, 0, 0);
  target.globalAlpha = 1;
  target.globalCompositeOperation = 'source-over';
  target.beginPath();
}

/**
 * Reports a stage's error as a page error (ui/pageerrors.ts), not more than once for each message
 * in REPORT_GAP_MS.
 * @param error what was thrown
 */
function reportStageError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  const now = performance.now();
  if (now - (LAST_REPORT.get(message) ?? -Infinity) < REPORT_GAP_MS) return;
  LAST_REPORT.set(message, now);
  setTimeout(() => { throw error; });
}

/**
 * Runs the stages of a frame, each on its own.
 * @param ctx the renderer's contexts
 * @param stages the stages, in order
 */
export function guardStages(ctx: FrameContexts, stages: (() => void)[]) {
  const art = countedSaves(ctx.pctx), screen = countedSaves(ctx.mainCtx);
  // (the player's car is not meant to be drawn in the fly-in: its frames are not counted)
  markCarExpected(!ctx.camState.fly);
  // (and the puff pass is expected: render/puffstat.ts)
  beginPuffFrame();
  // (the base transforms, every frame: a browser that drops a context gives back one without them)
  if (art.depth === 0) {
    ctx.pctx.setTransform(ctx.view.dpr, 0, 0, ctx.view.dpr, 0, 0);
    ctx.pctx.imageSmoothingEnabled = false;
  }
  if (screen.depth === 0) {
    ctx.mainCtx.setTransform(ctx.state.realDpr, 0, 0, ctx.state.realDpr, 0, 0);
  }
  for (const [number, stage] of stages.entries()) {
    const artBegan = art.depth, screenBegan = screen.depth;
    try {
      stage();
    } catch (error) {
      recoverContext(ctx.pctx, artBegan, ctx.view.dpr);
      recoverContext(ctx.mainCtx, screenBegan, ctx.state.realDpr);
      noteStageThrow(number, error instanceof Error ? error.message : String(error));
      reportStageError(error);
    }
  }
}
