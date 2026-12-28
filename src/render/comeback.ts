// render/comeback.ts - the renderer's part of coming back to the page (game/comeback.ts): the
// screen sized and its contexts set afresh, the ground painted again whole in the next frame.
import { noteRedrawn, onPicturesLost } from '../core/comeback.ts';
import { dropFlySets } from './flylayers.ts';
import type { Tile } from './types.ts';

/** What it reads of the renderer. */
interface ComeBackCtx {
  canvas: HTMLCanvasElement;
  pcanvas: HTMLCanvasElement;
  view: { W: number; H: number };
  gpu: { dropPictures: () => void };
  tiles: Map<string, Tile>;
  tileState: { isRepaintDue: boolean };
  paintPlan: (most: number) => boolean;
  dropTextures: () => void;
}

/**
 * The renderer's calls for a return to the page.
 * @param ctx the renderer
 * @param resize sizes the canvases to the screen and sets their contexts (render.ts)
 * @returns the calls
 */
export function comeBackHelpers(ctx: ComeBackCtx, resize: () => void) {
  const { canvas, view } = ctx;
  noteRedrawn(canvas);
  noteRedrawn(ctx.pcanvas);
  onPicturesLost(() => {
    ctx.tiles.clear();
    ctx.dropTextures();
    dropFlySets();
  });
  // (iOS may give no size for a moment as the page is seen again: the old one is kept then)
  const hasSize = () => canvas.clientWidth > 0 && canvas.clientHeight > 0;
  return {
    resize,
    /** Sizes the canvases to the screen as it is now and sets their contexts afresh. */
    refit(): void {
      if (hasSize()) resize();
    },
    /** @returns true when the screen's size is not the one drawn at */
    hasNewSize: (): boolean => hasSize()
      && (canvas.clientWidth !== view.W || canvas.clientHeight !== view.H),
    /**
     * After the pictures were lost: every tile in view is painted in the next frame, and a
     * fly-in's planned ones now.
     * @param isLate the GPU ground may have been handed wiped pictures since: they go too
     */
    repaintGround(isLate: boolean): void {
      if (isLate) ctx.gpu.dropPictures();
      ctx.tileState.isRepaintDue = true;
      ctx.paintPlan(Infinity);
    },
  };
}
