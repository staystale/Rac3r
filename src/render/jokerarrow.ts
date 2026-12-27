// render/jokerarrow.ts - the joker lane's arrow (and the Test Centre's, ?cleartests): a
// translucent white arrow outlined dark, rotated to its heading, drawn by render/road.ts.
import type { LEVEL } from '../world/state.ts';
import { testArrows } from '../world/testmarks.ts';
import { bentArrowOutline } from './bentarrow.ts';
// (what the arrow needs of the road context: the canvas and the world-to-screen helpers)
interface RoadCtx {
  view: { ctx: CanvasRenderingContext2D };
  toScreenX: (worldX: number) => number;
  toScreenY: (worldY: number) => number;
}

type JokerArrow = NonNullable<NonNullable<typeof LEVEL.joker>['arrows']>[number];

/**
 * Draws one joker arrow: a translucent white outlined arrow, rotated to its heading.
 * @param ctx the road context
 * @param arrow the arrow (x, y, rot, len)
 * @param alpha the pulse alpha
 * @param pxPerM pixels per metre
 */
export function drawJokerArrow(ctx: RoadCtx, arrow: NonNullable<JokerArrow> & { bend?: number },
  alpha: number, pxPerM: number) {
  const { view, toScreenX, toScreenY } = ctx;
  const arrowLen = arrow!.len || 7;
  view.ctx.save(); view.ctx.translate(toScreenX(arrow!.x),
    toScreenY(arrow!.y)); view.ctx.rotate(arrow!.rot);
  view.ctx.fillStyle = `rgba(255,255,255,${alpha.toFixed(3)})`;
  view.ctx.beginPath();
  if (arrow.bend) {
    // (a bent arrow, ?clearlessons: render/bentarrow.ts)
    bentArrowOutline(arrowLen, arrow.bend).forEach(([offX, offY], i) => {
      if (i) view.ctx.lineTo(offX * pxPerM, offY * pxPerM);
      else view.ctx.moveTo(offX * pxPerM, offY * pxPerM);
    });
  } else {
    view.ctx.moveTo(arrowLen * 0.5 * pxPerM, 0);
    view.ctx.lineTo(0, -arrowLen * 0.42 * pxPerM);
    view.ctx.lineTo(0, -arrowLen * 0.16 * pxPerM);
    view.ctx.lineTo(-arrowLen * 0.5 * pxPerM, -arrowLen * 0.16 * pxPerM);
    view.ctx.lineTo(-arrowLen * 0.5 * pxPerM, arrowLen * 0.16 * pxPerM);
    view.ctx.lineTo(0, arrowLen * 0.16 * pxPerM);
    view.ctx.lineTo(0, arrowLen * 0.42 * pxPerM);
  }
  view.ctx.closePath();
  view.ctx.fill();
  view.ctx.strokeStyle = `rgba(20,22,28,${(alpha * 0.8).toFixed(3)})`;
  view.ctx.lineWidth = Math.max(1.5, 0.25 * pxPerM);
  view.ctx.lineJoin = "miter";
  view.ctx.stroke();
  view.ctx.restore();
}

/**
 * The tests' arrows (?cleartests): the joker's arrow, pulsing as it does.
 * @param ctx the road context
 * @param wallT the wall-clock time in seconds
 * @param pxPerM pixels per metre
 */
export function drawTestArrows(ctx: RoadCtx, wallT: number, pxPerM: number) {
  const alpha = 0.45 + 0.35 * (0.5 + 0.5 * Math.sin(wallT * 3.2));
  for (const arrow of testArrows) drawJokerArrow(ctx, arrow, alpha, pxPerM);
}
