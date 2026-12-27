// render/flyveil.ts - THE FLY'S SHEET FADING OUT OVER THE LIVE GROUND (?flysharp; game/flyfields.ts
// stepLanding): from the zoom the live tiles take over at, the sheet the fly came down on stays
// drawn over the ground - over the tiles AND their hill shading and field, so the stripes, the
// water and the snow come up as it fades - on the GPU canvas, under the 2D canvas that holds the
// cars, props and HUD (nothing of them is doubled).
import type { GroundSink } from './glground.ts';
import type { CamState, Overview } from './types.ts';

/** What the veil reads of the renderer. */
interface VeilCtx {
  gpu: { sink: GroundSink };
  camState: CamState;
  PPMz: () => number;
  toScreenX: (worldX: number) => number;
  toScreenY: (worldY: number) => number;
}

/**
 * Draws the lift's sheets over the ground at the veil's opacity (nothing when there is none).
 * @param ctx the renderer
 */
export function drawFlyVeil(ctx: VeilCtx): void {
  const { lift } = ctx.camState, { sink } = ctx.gpu;
  if (!lift?.veil || !lift.ov) return;
  // (the one picture alone: it holds the whole screen's ground, and the sheets under it would
  // veil twice where they overlap)
  const picture: Overview = lift.ov;
  sink.setOpacity(lift.veil);
  sink.image(picture.c, ctx.toScreenX(picture.x0), ctx.toScreenY(picture.y0),
    (picture.x1 - picture.x0) * ctx.PPMz(), (picture.y1 - picture.y0) * ctx.PPMz());
  sink.setOpacity(1);
}
