// render/landing.ts - THE STORY FLY'S LANDING READIED (?flylive; game/hubscene.ts): the tiles of
// the landing's views planned, then painted and uploaded, and the new level's overview painted,
// a slice a frame while the old level's picture still covers the screen, so no frame of the
// landing shows ground tiles still to be painted.

/** What the landing's helpers read of the renderer. */
interface LandingCtx {
  setLanding: (isOn: boolean) => void;
  FLY_HANDOVER: number;
  planFly: (views: { x: number; y: number; zoom: number }[]) => number;
  paintPlan: (most: number) => boolean;
  uploadPlan: (most: number) => boolean;
  warmOverview: (bands: number) => boolean;
}

/**
 * The landing's calls.
 * @param ctx the renderer
 * @returns begin (plans the views), step (a slice of the work; true while some is left), end
 */
export function landingHelpers(ctx: LandingCtx) {
  return {
    /**
     * Plans the tiles of the landing's views (those at the tiles' zooms) and keeps them.
     * @param views the views (centre, m; zoom)
     * @returns how many tiles the plan holds
     */
    begin(views: { x: number; y: number; zoom: number }[]): number {
      ctx.setLanding(true);
      return ctx.planFly(views.filter((place) => place.zoom >= ctx.FLY_HANDOVER));
    },
    /**
     * Does a slice of the work: half of it on the overview's bands, half on the tiles (one of
     * each at least), then a couple of uploads.
     * @param sliceMs ms the slice may take
     * @returns true while some work is left
     */
    step(sliceMs: number): boolean {
      const half = sliceMs / 2, overviewUntil = performance.now() + half;
      let isOverviewLeft = !ctx.warmOverview(1);
      while (isOverviewLeft && performance.now() < overviewUntil) {
        isOverviewLeft = !ctx.warmOverview(1);
      }
      const tilesUntil = performance.now() + half;
      let isPaintLeft = ctx.paintPlan(1);
      while (isPaintLeft && performance.now() < tilesUntil) isPaintLeft = ctx.paintPlan(1);
      const isUploadLeft = ctx.uploadPlan(2);
      return isOverviewLeft || isPaintLeft || isUploadLeft;
    },
    /** The landing is over: the plan is let go. */
    end(): void {
      ctx.setLanding(false);
    },
  };
}
