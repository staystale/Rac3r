// render/flyview.ts - WHAT THE STORY FLY SHOWS OVER ENDLESS FIELDS (?flyfields; game/flyfields.ts,
// docs/specs/story-fly.md): the ground from the fly's height as SHEETS (a piece of the world
// painted flat by the ground painters, a band at a time, one art pixel to an art pixel at the
// peak), which the live game draws in place of its tiles while it is that far out; and STRIPS, one
// screen of land each: the game's own whole frame (ground, hedges, trees, night) drawn at a place
// of the land and copied, so a strip is what the live game shows there.
import { startOverviewJob, paintNextBand } from './overviewjob.ts';
import { trackCanvas } from '../core/memorybudget.ts';
import { FIX } from '../core/fixes.ts';
import { dropFarShade } from './farshade.ts';
import { clearNaturalCache } from '../world/terrain.ts';
import { flightLook, lookMs } from './ground/flylook.ts';
import type { OverviewJob, PaintBand } from './overviewjob.ts';
import type { GroundSink } from './glground.ts';
import type { GroundPatch } from './glpaint.ts';
import type { Cam, CamState, Overview, RenderGame, View } from './types.ts';

// art px: the rows of a frame left out of a strip at its top and bottom (the frame's last
// sub-pixel shift bares its very edge), and the rows two strips share (no line where they meet)
const EDGE_ROWS = 2, SHARED_ROWS = 1;
// px: the longest side of a sheet, and the rows of it painted at a time
const SHEET_MAX_PX = 4096;
export const SHEET_BAND_PX = 96;
// px: the rows painted at a time over the level come to (?flyworld: a band there holds up the
// frame, and no strip waits for it)
const LIVE_BAND_PX = 40;
// (a sheet painted ahead can be three times as wide)
const AHEAD_BAND_PX = 12;

/** What the fly's view reads of the renderer. */
interface FlyViewCtx {
  view: View;
  cam: Cam;
  camState: CamState;
  canvas: HTMLCanvasElement;
  gpu: { canvas: HTMLCanvasElement; active: boolean;
    warmField: (rect: Box) => number; warmShade: (rect: Box) => boolean;
    isFieldShown: () => boolean;
    makeAhead: (rect: Box, until: number, isCoverDue: boolean) => boolean; dropAhead: () => void;
    forgetLand: () => void; inFarLand: (paint: () => void) => void; dropFarLand: () => void;
    enterFarLand: () => void;
    bakeNext: (patches: GroundPatch[], count: number, lookup: Uint32Array) => boolean;
    sink: GroundSink };
  state: { blockPx: number; isStrip?: boolean };
  paintFlat: PaintBand;
  listGroundPatches: (list: GroundPatch[]) => number;
  groundPatches: GroundPatch[];
  paletteLUT: () => Uint32Array;
  drawRainOn: (target: CanvasRenderingContext2D, wallDt: number, rain: number, snow: number)
    => void;
}

/** A place of the camera: its centre (world m) and zoom. */
export interface FlyPlace { x: number; y: number; zoom: number }

/** The sizes of the strips at a zoom. */
export interface StripSize {
  /** m of land from one strip to the next, and shown by the screen across and down */
  stepM: number; wideM: number; highM: number;
  /** a strip's picture, device px */
  widthPx: number; heightPx: number;
  /** css px: its size, how far its middle lies below the camera's place, and where on the screen
   * the camera's place is */
  cssWide: number; cssHigh: number; cssShift: number; cssCentre: number;
  /** css px (as the finished frame is shown) and art px a metre */
  cssPerM: number; artPerM: number;
}

/**
 * The strips' sizes for the screen now at a zoom.
 * @param ctx the renderer
 * @param zoom the zoom
 * @returns the sizes
 */
function stripSize(ctx: FlyViewCtx, zoom: number): StripSize {
  const { view, canvas, state } = ctx, block = state.blockPx;
  const artPerM = view.PPM * zoom * view.dpr;
  const stepRows = Math.floor(canvas.height / block) - 2 * EDGE_ROWS;
  const heightPx = (stepRows + 2 * SHARED_ROWS) * block;
  // (the art buffer is a whole number of art px, so the frame's middle is not quite the screen's)
  const cssPerPx = view.H / canvas.height, centrePx = view.H / 2 * view.dpr * block;
  const cssPerM = artPerM * block * cssPerPx;
  return { stepM: stepRows / artPerM, wideM: view.W / cssPerM, highM: view.H / cssPerM,
    widthPx: canvas.width, heightPx, cssWide: view.W, cssHigh: heightPx * cssPerPx,
    cssShift: (stripTop(canvas.height, heightPx) + heightPx / 2 - centrePx) * cssPerPx,
    cssCentre: centrePx * cssPerPx, cssPerM, artPerM };
}

/** @returns the first device row of a frame that its strip takes */
const stripTop = (frameHigh: number, stripHigh: number): number =>
  Math.floor((frameHigh - stripHigh) / 2);

/** @returns a fresh canvas, counted with the game's own */
function blankCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = trackCanvas(document.createElement('canvas'));
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

/**
 * A sheet to be painted: a rectangle round a centre, a whole number of art px each way.
 * @param centre its centre, world m
 * @param centre.x x
 * @param centre.y y
 * @param wideM m across
 * @param highM m down
 * @param artPerM art px a metre at the fly's height
 * @returns the job (paintSheet)
 */
function startSheet(centre: { x: number; y: number }, wideM: number, highM: number,
  artPerM: number): OverviewJob {
  const wide = Math.ceil(wideM * artPerM), high = Math.ceil(highM * artPerM);
  const halfW = wide / artPerM / 2, halfH = high / artPerM / 2;
  const job = startOverviewJob({ level: null, layout: 0, s0: 0 }, [{ size: wide,
    rect: [centre.x - halfW, centre.y - halfH, centre.x + halfW, centre.y + halfH] }],
  SHEET_MAX_PX);
  const [{ overview }] = job.pictures;
  overview.isMean = FIX.flyworld;
  // (kept by the CPU, as the tiles are: its patterns are, and each fill of one would move it)
  if (FIX.flyworld) overview.c.getContext('2d', { willReadFrequently: true });
  return job;
}

/** When a sheet is painted: under the fields, between live frames, or while the menu idles. */
export type PaintTime = 'covered' | 'live' | 'ahead';
const BAND_ROWS: Record<PaintTime, number> = { covered: SHEET_BAND_PX, live: LIVE_BAND_PX,
  ahead: AHEAD_BAND_PX };

// ?flyworld: the rows a band may have now (ground with much on it takes thinner ones), and the ms
// a band should take
let rowsNow = SHEET_BAND_PX;
const BAND_MS = 6;

/** Paints the next band of a sheet (?flylook: its fields are laid with their patterns). */
function paintBand(job: OverviewJob, paint: PaintBand, when: PaintTime): void {
  flightLook.isOn = FIX.flylook;
  const began = performance.now(), most = BAND_ROWS[when];
  try {
    paintNextBand(job, paint, FIX.flyworld ? Math.min(most, rowsNow) : most);
    const took = performance.now() - began;
    if (took > BAND_MS * 1.5) rowsNow = Math.max(AHEAD_BAND_PX, Math.min(most, rowsNow) >> 1);
    else if (took < BAND_MS / 2) rowsNow = Math.min(SHEET_BAND_PX, rowsNow * 2);
  } finally {
    flightLook.isOn = false;
    FLY_VIEW_STATS.lookMs = { ...lookMs };
  }
}

/** A rectangle of the world, m. */
interface Box { x0: number; y0: number; x1: number; y1: number }

/**
 * The calls that make the land's fields and shading on the GPU.
 * @param gpu the GPU ground
 * @returns the calls
 */
function landCalls(gpu: FlyViewCtx['gpu']) {
  return {
    /** ?flysharp: makes cover field chunks over a rectangle (m); returns how many are left. */
    warmField: (rect: Box): number => gpu.warmField(rect),
    /** Whether any water, snow or ice shows on the level's land now. */
    isFieldShown: (): boolean => gpu.isFieldShown(),
    /** ?flyworld: makes hill shading over a rectangle, then the water or snow lying on it (if any
     * is); true when none is missing. */
    warmLand: (rect: Box): boolean => gpu.warmShade(rect)
      && (!gpu.isFieldShown() || !gpu.warmField(rect)),
    /** ?flyworld: makes a rectangle's shading and cover on the CPU; true when none is missing. */
    makeAhead: (rect: Box, until: number, isCoverDue: boolean): boolean =>
      gpu.makeAhead(rect, until, isCoverDue),
    dropAhead: (): void => gpu.dropAhead(),
    /** ?flyworld: other land lies at the same places now: its heights and chunks are made anew. */
    newLand: (): void => {
      clearNaturalCache();
      dropFarShade();
      gpu.forgetLand();
    },
    /** ?flyworld: runs a painter of land far from the live view. */
    inFarLand: (paint: () => void): void => {
      if (FIX.flyworld) gpu.inFarLand(paint);
      else paint();
    },
    /** ?flyworld: the live view comes to the strips' land: what was made for them is its. */
    enterFarLand: (): void => {
      if (gpu.active) gpu.enterFarLand();
    },
    dropFarLand: (): void => {
      if (gpu.active) gpu.dropFarLand();
    },
  };
}

/**
 * The fly's calls of the renderer.
 * @param ctx the renderer
 * @param drawFrame draws one frame of the game, no time passing
 * @returns the calls
 */
export function flyViewHelpers(ctx: FlyViewCtx, drawFrame: (game: RenderGame) => void) {
  const { camState } = ctx;
  return {
    stats: FLY_VIEW_STATS,
    size: (zoom: number) => stripSize(ctx, zoom),
    /** false while the GPU ground's context is lost (no strip can be painted) */
    canPaint: () => ctx.gpu.active,
    ...landCalls(ctx.gpu),
    /** Puts the next surface of the level's ground on the GPU; false: all of them are there. */
    bakeNext: (): boolean => ctx.gpu.bakeNext(ctx.groundPatches,
      ctx.listGroundPatches(ctx.groundPatches), ctx.paletteLUT()),
    startSheet,
    /** Paints a sheet's next band (a thinner one between live frames); true when it is whole. */
    paintSheet(job: OverviewJob, when: PaintTime = 'covered'): boolean {
      if (!job.isDone) paintBand(job, ctx.paintFlat, when);
      return job.isDone;
    },
    /**
     * The camera of the next frames: at a world place, or between it and the view it has.
     * @param place the place (m) and zoom
     * @param sheets the ground from this height (linked by their `under`), or null: the tiles
     * @param blend how much of the view's own camera is taken, 0..1 each way, and m added south
     * @param blend.shareX the share across
     * @param blend.shareY the share down
     * @param blend.south m
     * @param veil how much of the sheets still lies over the live ground, 0..1 (?flysharp)
     */
    hold(place: FlyPlace, sheets: Overview | null,
      blend: { shareX: number; shareY: number; south: number }, veil = 0): void {
      const lift = camState.lift ??= { x: 0, y: 0, zoom: 1, ov: null };
      const hold = lift.hold ??= { x: 0, y: 0, shareX: 0, shareY: 0 };
      hold.x = place.x;
      hold.y = place.y;
      hold.shareX = blend.shareX;
      hold.shareY = blend.shareY;
      lift.x = 0;
      lift.y = blend.south;
      lift.zoom = place.zoom;
      lift.ov = sheets;
      lift.isShaded = FIX.flyworld;
      lift.veil = veil;
    },
    /** ?flywarm: puts a picture on the GPU now (true: uploaded); sets those kept there */
    warmNow: (picture: HTMLCanvasElement) => ctx.gpu.sink.preload(picture, true),
    setWarm: (pictures?: HTMLCanvasElement[]) => camState.lift && (camState.lift.warm = pictures),
    /**
     * Paints a strip: a frame of the game at a place, copied.
     * @param game the game
     * @param place the strip's middle (m) and zoom
     * @param sheet the ground there
     * @param target the strip's canvas (stripSize widthPx x heightPx)
     */
    paintStrip(game: RenderGame, place: FlyPlace, sheet: Overview,
      target: HTMLCanvasElement): void {
      const kept = camState.lift, { canvas, gpu, state } = ctx;
      camState.lift = { x: 0, y: 0, zoom: place.zoom, ov: sheet, warm: kept?.warm,
        isShaded: FIX.flyworld, hold: { x: place.x, y: place.y, shareX: 0, shareY: 0 } };
      state.isStrip = true;
      try {
        drawFrame(game);
      } finally {
        state.isStrip = false;
        camState.lift = kept;
      }
      const c2d = target.getContext('2d', { alpha: false })!;
      const top = stripTop(canvas.height, target.height);
      const { width, height } = target;
      c2d.drawImage(gpu.canvas, 0, top, width, height, 0, 0, width, height);
      c2d.drawImage(canvas, 0, top, width, height, 0, 0, width, height);
    },
    /** @returns a fresh canvas for a strip */
    newStrip: (size: StripSize) => blankCanvas(size.widthPx, size.heightPx),
    /** @returns a canvas of the art buffer's size for the rain over the strips */
    newRain: () => blankCanvas(Math.ceil(ctx.canvas.width / ctx.state.blockPx),
      Math.ceil(ctx.canvas.height / ctx.state.blockPx)),
    drawRainOn: ctx.drawRainOn,
  };
}

/** The Story fly's phases in the order the phone report numbers them (0: no fly). */
export const FLY_PHASE_NAMES = ['', 'ready', 'climb', 'cruise', 'leaving', 'look', 'joining',
  'over', 'landing'];

/** Where the Story fly over the fields is and what it used (written there, read by the tools). */
export const FLY_VIEW_STATS = { phase: '', way: 0, metres: 0, x: 0, y: 0, ppm: 0, isCovered: false,
  trips: 0, dropped: 0, stripMs: 0, stripsPainted: 0, sheetMs: 0, waits: 0, slowed: 0, lateLooks: 0,
  mostStripMb: 0, mostSheetMb: 0, sideSlackM: 0, denseMb: 0, denseDraws: 0, denseMissed: 0,
  denseSkipped: 0, southSlackM: Infinity, veil: 0, fieldMissing: -1,
  // (the phone's report: css px a metre as shown now, ms of the pieces of work between frames)
  shownPpm: 0, pieceMs: 0,
  // (the tools: slices of work, the longest, and the longest single piece of each kind)
  pieces: 0, pieceMost: 0, sheetMost: 0, stripMost: 0, landMs: 0, landMost: 0,
  fieldMissingAtVeil: -1,
  // ?flyworld: sheets the menu had painted ahead, and ms spent on that since the page began
  ahead: 0, aheadMs: 0, aheadMost: 0,
  // ?flyhand: frames the live game has run under the layer (0: none), the frame lag used (ms),
  // the layer's lead over the live place (css px), frames at the end of the last hand-over,
  // capped ones, and whether the layer is up over the live game
  handFrame: 0, handLagMs: 0, handOffsetPx: 0, handFrames: 0, handCapped: 0, handUp: false,
  // ?flylook: ms spent on its parts in the sheets (render/ground/flylook.ts lookMs)
  lookMs: { ground: 0, tone: 0, loose: 0, hedge: 0 } };

/** The kinds of the fly's pieces of work: their sums and longest are in the stats. */
const KINDS = { piece: ['pieceMs', 'pieceMost'], sheet: ['sheetMs', 'sheetMost'],
  strip: ['stripMs', 'stripMost'], land: ['landMs', 'landMost'],
  ahead: ['aheadMs', 'aheadMost'] } as const;

/**
 * Notes a piece of the fly's work that ends now.
 * @param kind its kind
 * @param began performance.now() when it began
 */
export function noteWork(kind: keyof typeof KINDS, began: number): void {
  const took = performance.now() - began, [sum, most] = KINDS[kind];
  FLY_VIEW_STATS[sum] += took;
  if (kind === 'piece') FLY_VIEW_STATS.pieces++;
  FLY_VIEW_STATS[most] = Math.max(FLY_VIEW_STATS[most], took);
}

export type FlyView = ReturnType<typeof flyViewHelpers>;
