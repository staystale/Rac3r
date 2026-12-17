// marktrack.ts - THE MARKS LAYER'S SIDE OF THE TYRE-TRACK STORE (?tracks; world/trackline.ts):
// - LIVE wheels write their marks into the store as well as their tile (a point a metre), so the
//   tracks far from the player are kept;
// - a tile coming into view, or made again after the cap dropped it, is DRAWN FROM THE STORE's
//   chunks in it, each mark at the fade its own pass time has reached (oldest first; a mark of age
//   A has done floor((A / stretch - from) / step) + 1 fade steps, gone at `steps`, today's AGED_*
//   rates with the age cut by the mark's STRETCH: rubber on tarmac 3 x as long, a rut in loose
//   ground 8 x - the owner 12-17: marks may stay longer than the real fade if it is cheap);
// - the store is swept (what has faded and has no wear left) on the fade tick.
// The tile caps' farthest-first drop and the store sweep are the tiles' own hooks (marktiles.ts).

import { COL } from './world/colours.ts';
import type { Mark } from './world/types.ts';
import {
  type TrackStore, type TrackPass, type TrackChunk, createTrackStore, clearTrackStore, kindOf,
  beginPass, addPoint, endPass, hasLiveMarks, sweepTrackStore, POINT_STEP_M, KIND_SPAN,
} from './world/trackline.ts';
import { MARK_GOUGE } from './world/metalscrape.ts';
import {
  type MarkTile, type MarkTiles, type TileFade, TILE_PX, keyOf, noteStoredCells,
} from './marktiles.ts';
import type { MarkWheel } from './markwheels.ts';

// m a live wheel may leave between two marks and still be one pass (a pen lifted point joins them)
const PASS_BREAK_SQ = 0.5 * 0.5;
// m a mark beyond your reach is laid (kept) at: the store's point step, not the layer's 0.1 m
export const FAR_MARK_STEP_M = POINT_STEP_M;
// m (squared: 25 m): past this the next mark is a new pass
const PASS_BRIDGE_SQ = 25 * 25;
// px past a stroke its fade cells reach (a rubber ball's room: marks.ts noteMarked)
const CELL_REACH_PX = 3;
// a mark nearly gone is not drawn
const MIN_ALPHA = 0.01;

// m between two stamps of the marks layer at a car's pace (the painted tracks' own, 0.25 m): the
// alpha of a stored point is what that many round-capped strokes lay over each other
const NOMINAL_STAMP_M = 0.25;
// how many times the aged fade's life a mark lasts: rubber on tarmac (a skid, a gouge) 3 x (450 s),
// a rut in loose ground (gravel, dirt, mud, sand, salt, snow, grass) 8 x (20 min): a Dakar stage's
// field, 30 s apart, keeps its tracks for the length of the stage
const TARMAC_STRETCH = 3, LOOSE_STRETCH = 8;
// the most a stored alpha may be
const MAX_STORED_ALPHA = 0.97;

/** The state of the marks layer the store reads. */
export interface MarkClock { shiftX: number; shiftY: number; clock?: number }

/** One live wheel's pass being written. */
interface LivePass {
  pass: TrackPass; mark: Mark | null | undefined; width: number; kind: number;
  endX: number; endY: number;   // the last mark's end
  storedX: number; storedY: number;   // the last stored point
  alphaSum: number; alphaCount: number;
}

/** The tyre-track store and the marks layer's ways in and out of it. */
export interface MarkTracks {
  store: TrackStore;
  ppm: number; tileM: number;
  /** A live mark: the wheel's stroke from `last`, at `alpha`. */
  liveMark(wheel: MarkWheel, last: { x: number; y: number }, alpha: number): void;
  /** Hooks a level's tiles up to the store. */
  link(tiles: MarkTiles): void;
  /** The look of a mark (a kind id of the store). */
  kindFor(mark: Mark | null | undefined, widthM: number): number;
  /** How many times the base life a mark lasts (1 when the store is off: the plain fade). */
  stretchOf(mark: Mark | null | undefined): number;
  /** What a stroke's alpha comes to once the strokes of a wheel's stamps overlap on the line. */
  laidAlpha(alpha: number, kind: number): number;
  /** The tile key of a world point. */
  keyAt(x: number, y: number): number;
  clear(): void;
  now(): number;
}

/**
 * Builds the track store of a marks layer.
 * @param ppm marks px per metre
 * @param extentM the marks layer's half extent, m
 * @param fade the aged fade's timing
 * @param clockOf the marks layer's state (its clock and the player's place)
 * @returns the tracks
 */
export function createMarkTracks(ppm: number, extentM: number, fade: TileFade,
  clockOf: MarkClock): MarkTracks {
  const tileM = TILE_PX / ppm, store = createTrackStore(tileM, extentM, keyOf,
    fade.fromS + (fade.steps - 1) * fade.stepS), focus = [0, 0];
  const livePasses = new Map<string, LivePass>();
  const now = () => clockOf.clock || 0;
  const stretchOf = (mark: Mark | null | undefined) => !mark || mark.rgb === COL.mark
    || mark === MARK_GOUGE ? TARMAC_STRETCH : LOOSE_STRETCH;
  const kindFor = (mark: Mark | null | undefined, widthM: number) => kindOf(store,
    mark ? mark.rgb : COL.mark, Math.max(2 / ppm, widthM * (mark ? mark.widen : 1)),
    stretchOf(mark));
  const keyAt = (x: number, y: number) => keyOf(Math.floor((x + extentM) / tileM),
    Math.floor((y + extentM) / tileM));
  const laidAlpha = (alpha: number, kind: number) => Math.min(MAX_STORED_ALPHA, 1 - Math.pow(
    1 - alpha, store.kinds[kind].widthM / NOMINAL_STAMP_M + 1));
  const tracks: MarkTracks = {
    store, ppm, tileM, kindFor, stretchOf, keyAt, now, laidAlpha,
    liveMark: (wheel, last, alpha) => noteLiveMark(tracks, livePasses, wheel, last, alpha),
    clear: () => {
      clearTrackStore(store);
      livePasses.clear();
    },
    link: (tiles) => {
      tiles.focus = focus;
      tiles.stored = (key) => hasLiveMarks(store, key, now());
      tiles.onMake = (tile) => drawStored(tracks, tile, fade);
      tiles.onTick = (clock) => {
        focus[0] = clockOf.shiftX + extentM * ppm;
        focus[1] = clockOf.shiftY + extentM * ppm;
        sweepTrackStore(store, clock);
      };
    },
  };
  return tracks;
}

/**
 * A live wheel's mark goes into its pass: a point every POINT_STEP_M, the alpha of the marks
 * since the last.
 * @param tracks the tracks
 * @param livePasses the live passes by wheel key
 * @param wheel the wheel
 * @param last where this mark started
 * @param alpha the mark's alpha
 */
function noteLiveMark(tracks: MarkTracks, livePasses: Map<string, LivePass>, wheel: MarkWheel,
  last: { x: number; y: number }, alpha: number): void {
  const { store } = tracks, time = tracks.now();
  let live = livePasses.get(wheel.key);
  const gap = live ? (last.x - live.endX) ** 2 + (last.y - live.endY) ** 2 : 0;
  if (live && gap > PASS_BRIDGE_SQ) {
    endPass(store, live.pass);
    live = undefined;
  }
  if (!live) {
    const pass = beginPass(parseInt(wheel.key, 10), 0, true);
    live = { pass, mark: wheel.mark, width: wheel.width, kind: tracks.kindFor(wheel.mark,
      wheel.width), endX: last.x, endY: last.y, storedX: last.x, storedY: last.y, alphaSum: 0,
    alphaCount: 0 };
    livePasses.set(wheel.key, live);
    addPoint(store, pass, last.x, last.y, time, 0, live.kind);
  } else if (gap > PASS_BREAK_SQ) {
    // (a skip: the pen lifted to where this mark starts)
    addPoint(store, live.pass, last.x, last.y, time, 0, live.kind);
    live.storedX = last.x;
    live.storedY = last.y;
    live.alphaSum = 0;
    live.alphaCount = 0;
  }
  if (live.mark !== wheel.mark || live.width !== wheel.width) {
    live.mark = wheel.mark;
    live.width = wheel.width;
    live.kind = tracks.kindFor(wheel.mark, wheel.width);
  }
  live.endX = wheel.x;
  live.endY = wheel.y;
  live.alphaSum += tracks.laidAlpha(alpha, live.kind);
  live.alphaCount++;
  if ((wheel.x - live.storedX) ** 2 + (wheel.y - live.storedY) ** 2 < POINT_STEP_M ** 2) return;
  addPoint(store, live.pass, wheel.x, wheel.y, time, live.alphaSum / live.alphaCount, live.kind);
  live.storedX = wheel.x;
  live.storedY = wheel.y;
  live.alphaSum = 0;
  live.alphaCount = 0;
}

/**
 * How many fade steps a mark of an age has done (0 before it starts to fade).
 * @param age s since it was laid
 * @param fade the fade's timing
 * @param stretch how many times the base life the mark lasts
 * @returns the steps
 */
const stepsDone = (age: number, fade: TileFade, stretch: number) => age < fade.fromS * stretch ? 0
  : Math.floor((age / stretch - fade.fromS) / fade.stepS) + 1;

/**
 * Draws one chunk's marks into a tile, each segment at the alpha its age has left it, runs of the
 * same alpha in one path; notes the fade cells with each mark's own time and steps.
 * @param tracks the tracks
 * @param tile the tile
 * @param chunk the chunk
 * @param fade the fade's timing
 */
function drawChunk(tracks: MarkTracks, tile: MarkTile, chunk: TrackChunk, fade: TileFade): void {
  const { ppm } = tracks, ctx = tile.ctx, data = chunk.data, clock = tracks.now();
  const tileX = tile.tileX * TILE_PX, tileY = tile.tileY * TILE_PX;
  const offX = tileX - tracks.store.originM * ppm, offY = tileY - tracks.store.originM * ppm;
  let runAlpha = -1, runKind = -1, drawing = false;
  const finish = () => {
    if (drawing) ctx.stroke();
    drawing = false;
    runAlpha = -1;
    runKind = -1;
  };
  for (let seg = 1; seg < chunk.n; seg++) {
    const base = seg * 4, packed = data[base + 3], kindId = Math.floor(packed / KIND_SPAN);
    const stretch = tracks.store.kinds[kindId].stretch;
    const steps = stepsDone(clock - data[base + 2], fade, stretch);
    const alpha = steps >= fade.steps ? 0 : (packed - kindId * KIND_SPAN)
      * Math.pow(1 - fade.alpha, steps);
    if (alpha < MIN_ALPHA) {
      finish();
      continue;
    }
    const fromX = data[base - 4] * ppm - offX, fromY = data[base - 3] * ppm - offY;
    const destX = data[base] * ppm - offX, destY = data[base + 1] * ppm - offY;
    const level = Math.round(alpha * 100);
    if (level !== runAlpha || kindId !== runKind) {
      finish();
      const kind = tracks.store.kinds[kindId];
      ctx.lineWidth = kind.widthM * ppm;
      ctx.strokeStyle = `rgba(${kind.rgb},${(level / 100).toFixed(2)})`;
      runKind = kindId;
      ctx.beginPath();
      ctx.moveTo(fromX, fromY);
      runAlpha = level;
      drawing = true;
    }
    ctx.lineTo(destX, destY);
    const reach = ctx.lineWidth + CELL_REACH_PX;
    noteStoredCells(tile, [Math.min(fromX, destX) - reach + tileX, Math.min(fromY, destY) - reach
      + tileY, Math.max(fromX, destX) + reach + tileX, Math.max(fromY, destY) + reach + tileY],
    data[base + 2], steps, stretch);
  }
  finish();
}

/**
 * A tile made: its marks drawn from the store's chunks in it.
 * @param tracks the tracks
 * @param tile the tile (empty)
 * @param fade the fade's timing
 */
function drawStored(tracks: MarkTracks, tile: MarkTile, fade: TileFade): void {
  const entry = tracks.store.byTile.get(keyOf(tile.tileX, tile.tileY));
  if (!entry) return;
  tile.ctx.lineCap = 'round';
  tile.ctx.lineJoin = 'round';
  for (const chunk of entry.chunks) if (tracks.now() < chunk.goneAt) {
    drawChunk(tracks, tile, chunk, fade);
  }
}
