// render/landing.ts - THE STORY FLY'S LANDING READIED (?flylive; game/hubscene.ts): the tiles of
// the landing's views planned, then painted and uploaded, and the new level's overview painted,
// a slice a frame while the old level's picture still covers the screen, so no frame of the
// landing shows ground tiles still to be painted.

/** What the fly readied before it started (read by the tools: tools/scratch/gf2-standin.mjs). */
export const FLY_PREP_STATS = {
  lateLifts: 0,      // lift-offs that found the overview not painted yet and painted it at once
  landings: 0,       // landings readied
  planned: 0,        // tiles planned for the last landing
  unpainted: 0,      // of them not painted when it started
  unuploaded: 0,     // painted but not on the GPU when it started
  overviewLeft: false, // the new level's overview was not painted when it started
  prepMs: 0,         // ms the landing waited for its readying
  isCapped: false,   // it started at the cap, not when ready
  overviewMs: 0,     // ms of work the last landing's overview, tiles and uploads took
  tilesMs: 0,
  uploadsMs: 0,
};

/** What the landing's helpers read of the renderer. */
interface LandingCtx {
  setLanding: (isOn: boolean) => void;
  FLY_HANDOVER: number;
  planFly: (views: { x: number; y: number; zoom: number }[], isLagged: boolean) => number;
  paintPlan: (most: number) => boolean;
  uploadPlan: (most: number) => boolean;
  warmOverview: (bands: number) => boolean;
  planLeft: () => { total: number; unpainted: number; unuploaded: number };
}

/**
 * The landing's calls.
 * @param ctx the renderer
 * @returns begin (plans the views), step (a slice of the work; true while some is left), end
 */
export function landingHelpers(ctx: LandingCtx) {
  let isOverviewWanted = true;
  const paintOverviewBand = (bands: number) => !isOverviewWanted || ctx.warmOverview(bands);
  return {
    stats: FLY_PREP_STATS,
    /**
     * Plans the tiles of the fly's views (at the tiles' zooms) and keeps them.
     * @param views the views (centre, m; zoom)
     * @param hasOverview the level's overview is readied too (?flyfields: not, it has its own)
     * @returns how many tiles the plan holds
     */
    begin(views: { x: number; y: number; zoom: number }[], hasOverview = true): number {
      isOverviewWanted = hasOverview;
      ctx.setLanding(true);
      Object.assign(FLY_PREP_STATS, { overviewMs: 0, tilesMs: 0, uploadsMs: 0 });
      // (a view wider than the tiles' hand-over is planned at the hand-over: the widest the tiles
      // draw, which holds every wider frame's tiles)
      return ctx.planFly(views.map((place) => ({ ...place,
        zoom: Math.max(place.zoom, ctx.FLY_HANDOVER) })), true);
    },
    /**
     * Does a slice of the work: half of it on the overview's bands, a quarter on painting tiles
     * and a quarter on uploading them (one of each at least).
     * @param sliceMs ms the slice may take
     * @returns true while some work is left
     */
    step(sliceMs: number): boolean {
      const began = performance.now(), half = sliceMs / 2, overviewUntil = began + half;
      let isOverviewLeft = !paintOverviewBand(1);
      while (isOverviewLeft && performance.now() < overviewUntil) {
        isOverviewLeft = !paintOverviewBand(1);
      }
      const tilesFrom = performance.now(), tilesUntil = tilesFrom + half / 2;
      const uploadsUntil = tilesUntil + half / 2;
      let isPaintLeft = ctx.paintPlan(1);
      while (isPaintLeft && performance.now() < tilesUntil) isPaintLeft = ctx.paintPlan(1);
      // (the uploads: one at least, then while the slice lasts)
      const uploadsFrom = performance.now();
      let isUploadLeft = ctx.uploadPlan(1);
      while (isUploadLeft && performance.now() < uploadsUntil) isUploadLeft = ctx.uploadPlan(1);
      FLY_PREP_STATS.overviewMs += tilesFrom - began;
      FLY_PREP_STATS.tilesMs += uploadsFrom - tilesFrom;
      FLY_PREP_STATS.uploadsMs += performance.now() - uploadsFrom;
      return isOverviewLeft || isPaintLeft || isUploadLeft;
    },
    /**
     * The readying is over (the landing starts now): what was left undone is noted.
     * @param prepMs ms it took
     * @param isCapped it stopped at the cap
     */
    finish(prepMs: number, isCapped: boolean): void {
      const left = ctx.planLeft();
      Object.assign(FLY_PREP_STATS, { landings: FLY_PREP_STATS.landings + 1, planned: left.total,
        unpainted: left.unpainted, unuploaded: left.unuploaded, prepMs: Math.round(prepMs),
        isCapped, overviewLeft: !paintOverviewBand(0) });
    },
    /** The landing is over: the plan is let go. */
    end(): void {
      ctx.setLanding(false);
    },
  };
}
