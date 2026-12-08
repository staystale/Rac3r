// render/lightning.ts - THE LIGHTNING'S LOOK (?soundtwins, the thunder's twin; its steps are
// world/daylight.ts lightningLevel): at night and dusk a flash lets part of the dark through (the
// night layer, render/light.ts, draws darkNow()); by day the view is washed white by a little.
import { DAYLIGHT, lightningLevel } from '../world/daylight.ts';
import { FIX } from '../core/fixes.ts';

// the share of the dark a full flash lets through, and the day's white wash at a full flash (a lift
// of the day, not a flash of white)
const BOLT_DARK_LIFT = 0.75, BOLT_DAY_WASH = 0.22;
let boltNow = 0;

/**
 * The dark now: the world's, a flash letting some of it through.
 * @returns darkness, 0..1
 */
export const darkNow = (): number => DAYLIGHT.darkness * (1 - BOLT_DARK_LIFT * boltNow);

/**
 * Takes the lightning's level for this frame and washes the view white by it.
 * @param mainCtx the main canvas context
 */
export function stepLightning(mainCtx: CanvasRenderingContext2D): void {
  boltNow = FIX.soundtwins ? lightningLevel(performance.now()) : 0;
  if (boltNow <= 0) return;
  mainCtx.save();
  mainCtx.setTransform(1, 0, 0, 1, 0, 0);
  mainCtx.fillStyle = 'rgba(255,255,255,' + (BOLT_DAY_WASH * boltNow).toFixed(3) + ')';
  mainCtx.fillRect(0, 0, mainCtx.canvas.width, mainCtx.canvas.height);
  mainCtx.restore();
}
