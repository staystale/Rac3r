// marks.ts — the world-space skid-mark layer. THE SHOWCASE.
//
// ONE offscreen canvas in world space, stamped into once per physics step and blitted whole. Never
// re-stroke old marks per frame (CLAUDE.md §8: this is the one unbounded array in the design, and
// the frame cost must not climb as the floor fills).
//
// 604 m at 4.2 px/m is 2537 x 2537 (~26 MB). Stamps outside the bounds are CLAMPED OUT
// explicitly, not silently dropped off the edge of an array. createMarks keeps the buffer state
// (the previous wheel positions, the stamp count and the layer origin) in ONE state object and
// returns the public layer; every step is a module-level function that takes that context.

import { FENCE, FX0, FX1, FY0, FY1, RUNOFF_W } from "./world/bounds.ts";
import { COL } from "./world/colours.ts";
import { fxRandom } from "./render/shared.ts";
import { LEVEL } from "./world/state.ts";
import { MARK_WET, SURFACES } from "./world/surfaces.ts";
import { WEATHER } from "./world/weather.ts";
// this file's wheel order is the damage corners' (front -y, front +y, rear -y, rear +y)
import {
  CORNER_OF_WHEEL, halfTrackAt, wheelGone, metalCorner, hasOwnWheelWear, trailerAxleX,
  trailerHalfTrack,
} from "./world/wheels.ts";
import { MARK_GOUGE } from "./world/metalscrape.ts";
import { dragReach } from "./world/debris.ts";
import { addTrailPoint, clearWetTrails } from "./wettrail.ts";
import { acrossOf, alongOf } from "./world/crossinggeo.ts";
import type { Crossing, Mark, Spray, Surface, WheelGround } from './world/types.ts';
import { trackCanvas } from './core/memorybudget.ts';
import {
  type MarkTiles, type MarkTile, createMarkTiles, clearMarkTiles, strokeTiles, dotTiles, noteTiles,
  fadeTiles, forTilesIn, TILE_PX,
} from './marktiles.ts';

// EXTENT is the FENCE, not the floor, so what happens in the run-off (gravel tracks) is
// recorded too. The resolution is kept at 4.2 px/m so memory stays flat: a finer layer over this
// extent is more than a phone should be handed.
let nextMarkId = 0;
export const MARK_PPM = 4.2;                     // px per metre in the marks layer
export const MARK_EXTENT = FENCE;                // m half-extent the layer covers
const SIZE = Math.ceil(MARK_EXTENT * 2 * MARK_PPM);

// Tolerance floor (CLAUDE.md rule 8 applied to feedback): below this much slip, stamp NOTHING.
// Without it every gentle corner smears the floor and the marks stop meaning anything.
export const SLIP_FLOOR = 2.2;                   // m/s. MEASURED against the real game:
// at 1.5, ordinary cornering smeared the floor (18 stamps in a pulsed-lock corner at 25 km/h that
// should have left nothing); at 2.2, gentle cornering leaves 0 while a handbrake turn still lays
// 163, a full-pedal stop 390 and a muscle power-on 280. Below this, marks stop meaning anything.

// Minimum distance a wheel must travel before it stamps again. Decouples mark density from speed
// and from the physics rate, so darkness means SLIP and nothing else.
const STAMP_STEP = 0.10;                         // m

/** The buffer state of one marks layer. */
interface MarkState {
  prev: Map<string, { x: number; y: number }>;   // wheel key -> world position last step
  stamps: number;   // how many stamps were laid since the last clear
  shiftX: number; shiftY: number;   // layer px the window has moved (0 on a level that fits)
  wraps: boolean;   // true once the window follows the car (a wrap-around buffer)
  fadeT?: number;   // s since the last fade tick
  clock?: number;   // s of marks time (the aged fade)
  cellT?: Float64Array;   // each fade cell's newest mark, marks s (the aged fade)
  cellStep?: Uint8Array;   // each fade cell's fade steps done (the aged fade)
  live?: Set<number>;   // the fade cells holding marks (the aged fade)
  // a big level's marks in tiles (marktiles.ts), not the layer
  tiles?: MarkTiles | null;
  tilesOn?: boolean;   // this level is drawn in tiles (decided on its first step)
}

/**
 * What every marks function takes. A bridge's or tunnel's own layer (world/crossings.ts) maps a
 * world point into it (map): it never moves, keeps no wet trails and has no aged fade.
 */
interface MarkCtx {
  layer: HTMLCanvasElement; ctx: CanvasRenderingContext2D; state: MarkState;
  map?: (worldX: number, worldY: number) => number[];
}

/** One wheel this step: where, how hard it slips, how wide, what it marks and throws, its heat. */
export interface MarkWheel {
  key: string; x: number; y: number; slip: number; width: number;
  mark?: Mark | null;   // set only by loose surfaces (undefined = ordinary skid marks), or a rim
  spray?: Spray | null; heat: number;
  liquid?: string | null; under?: string;   // standing liquid under it (render/watersplash.ts)
  front: boolean;   // on the front axle (render/tyresmoke.ts)
}

/** What the marks read of a car. */
/** The ground as the marks read it (the car's, cars.ts, or a level's). */
type MarkSurface = WheelGround & { id?: string; under?: string };

interface MarkCar {
  x: number; y: number; heading: number;
  spec: { lf: number; lr: number; trackWidth: number; trackR?: number; tyreWidth: number;
    wid?: number };
  t: { slipSpeedF: number; slipSpeedR: number };
  surface: MarkSurface; wheelSurf?: (MarkSurface | null)[] | null;   // the ground under each wheel
  tyreT?: number[]; rimSparks?: boolean[]; wheelOff?: boolean[]; onRim?: boolean[];
  suspOff?: number[];
  // a trailer's six wheels' slip speeds (?trailwheels: physics/trailer.ts)
  wheelSlip?: number[];
  _markId?: number;
}

// WRAP-AROUND LAYER. A world point is at layer px u = (x + MARK_EXTENT) * MARK_PPM (v for y),
// stored at u mod SIZE; the layer holds the window u in [shiftX, shiftX + SIZE). On a level that
// fits, the shift stays 0 and this is the plain mapping. On the endless road and the lab
// rectangle the window follows the car a whole px at a time, and only the strip of new ground
// entering it is cleared: nothing is ever copied or allocated. MEASURED (the owner's phone,
// ?report=1): re-centring by copying the whole 26 MB layer into a new canvas each time the car
// was 136 m (0.45 x MARK_EXTENT) from its centre stalled one frame ~12 ms, outside our JS, every
// 136 m - the highway and lab judder.

/**
 * The remainder of value / period, from 0 up to period (also for negative values).
 * @param value the value
 * @param period the period
 * @returns the remainder
 */
const wrapPx = (value: number, period: number) => ((value % period) + period) % period;

/**
 * Converts a world position to an (unwrapped) pixel position in the layer.
 *
 * @param worldX world x in metres
 * @param worldY world y in metres
 * @returns the [u, v] pixel position
 */
function toPx(worldX: number, worldY: number) {
  return [(worldX + MARK_EXTENT) * MARK_PPM, (worldY + MARK_EXTENT) * MARK_PPM];
}

/**
 * Does the whole level, fence included, fit the layer around the world origin? (Then the layer
 * never moves.)
 * @returns true when it fits
 */
function levelFitsLayer() {
  return -FX0 + RUNOFF_W <= MARK_EXTENT && FX1 + RUNOFF_W <= MARK_EXTENT
    && -FY0 + RUNOFF_W <= MARK_EXTENT && FY1 + RUNOFF_W <= MARK_EXTENT;
}

/**
 * Clears a band of whole columns or rows of the layer.
 * @param ctx the layer's context
 * @param start the first column / row
 * @param count how many
 * @param isColumns true for columns (an x move), false for rows
 */
function clearBand(ctx: CanvasRenderingContext2D, start: number, count: number,
  isColumns: boolean) {
  if (isColumns) ctx.clearRect(start, 0, count, SIZE);
  else ctx.clearRect(0, start, SIZE, count);
}

/**
 * Clears what a window move from one shift to another hands over to new ground: the columns
 * (or rows) between the two shifts, wrapped into the layer.
 * @param ctx the layer's context
 * @param fromShift the old shift, layer px
 * @param toShift the new shift, layer px
 * @param isColumns true for an x move, false for a y move
 */
function clearEnteringStrip(ctx: CanvasRenderingContext2D, fromShift: number, toShift: number,
  isColumns: boolean) {
  const count = Math.abs(toShift - fromShift);
  if (count === 0) return;
  if (count >= SIZE) {
    ctx.clearRect(0, 0, SIZE, SIZE);
    return;
  }
  const start = wrapPx(Math.min(fromShift, toShift), SIZE);
  const first = Math.min(count, SIZE - start);
  clearBand(ctx, start, first, isColumns);
  if (first < count) clearBand(ctx, 0, count - first, isColumns);
}

/**
 * Moves the layer's window to stay centred on a position (the player car), clearing only the
 * ground that enters it.
 *
 * ONLY WHEN THE LEVEL DOES NOT FIT (requirement: top left corner of knob hill... it seems to forget
 * / cut of tyre marks in a clean line, some stay but most go; tools/_markedge.mjs). A square
 * level's whole fence (+-FLOOR + RUNOFF_W) IS the layer, so it never needs to move; only the
 * endless road and levels outside the square (the lab rectangle, a long straight) follow.
 *
 * @param markCtx the marks context
 * @param x world x to follow
 * @param y world y to follow
 */
function followMarks(markCtx: MarkCtx, x: number, y: number) {
  const { ctx, state } = markCtx;
  if (useTiles(markCtx)) {
    // (the tiles never move: the shift only says where the player is, for stampWheel's reach)
    state.shiftX = Math.round(x * MARK_PPM);
    state.shiftY = Math.round(y * MARK_PPM);
    return;
  }
  if (!LEVEL.endless && !state.wraps && levelFitsLayer()) return;
  state.wraps = true;
  const shiftX = Math.round(x * MARK_PPM), shiftY = Math.round(y * MARK_PPM);
  clearEnteringStrip(ctx, state.shiftX, shiftX, true);
  clearEnteringStrip(ctx, state.shiftY, shiftY, false);
  state.shiftX = shiftX;
  state.shiftY = shiftY;
}

/**
 * Wipes the layer and resets its state.
 *
 * @param markCtx the marks context
 */
function clearMarks(markCtx: MarkCtx) {
  // the bridges' and tunnels' own layers go with them (a restart, a new level)
  CROSSING_MARKS.clear();
  const { ctx, state } = markCtx;
  ctx.clearRect(0, 0, SIZE, SIZE);
  state.shiftX = 0;
  state.shiftY = 0;
  state.wraps = false;
  state.prev.clear();
  state.stamps = 0;
  if (state.live) state.live.clear();
  if (state.tiles) clearMarkTiles(state.tiles);
  state.tilesOn = false;
  clearWetTrails();
}

/**
 * Is this level's ground marked in tiles (a big level, not the endless road)? Decided
 * on the level's first step; the big layer is shrunk while the tiles hold the marks, and made
 * again for a level that fits.
 * @param markCtx the marks context
 * @returns true when the marks go in tiles
 */
function useTiles(markCtx: MarkCtx): boolean {
  const { layer, state } = markCtx;
  if (state.tilesOn) return true;
  if (markCtx.map) return false;
  if (!LEVEL.endless && !levelFitsLayer()) {
    state.tilesOn = true;
    if (!state.tiles) state.tiles = createMarkTiles();
    state.clock = state.clock || 0;
    if (layer.width !== 1) {
      layer.width = 1;
      layer.height = 1;
    }
    return true;
  }
  state.tiles = null;
  if (layer.width !== SIZE) {
    layer.width = SIZE;
    layer.height = SIZE;
    markCtx.ctx.lineCap = 'round';
  }
  return false;
}

// MARKS FADE OLDEST FIRST (owner 11-01: "oldest first and small bits at once" - the old fade
// took ~100 m panels at random; before that an alpha too small to fade at all). The layer is
// cut into FADE_CELL px cells
// (~1.9 m); each remembers when its NEWEST mark was laid. A cell starts fading AGED_FROM_S after
// that, one gentle AGED_ALPHA step every AGED_STEP_S (owner 11-02: 3.8 m cells in 40 % steps
// still looked chunky), and is cleared at the last step: gone ~2.6 min after its last mark. A
// mark laid in one go fades in one go; ground still being driven (a rutted line) keeps its marks
// until it is left alone.
const FADE_CELL = 8, CELLS = Math.ceil(SIZE / FADE_CELL);
const AGED_FROM_S = 90, AGED_STEP_S = 4, AGED_STEPS = 16, AGED_ALPHA = 0.15, AGED_TICK_S = 0.25;
// the same fade for the tiles (marktiles.ts)
const TILE_FADE = { fromS: AGED_FROM_S, stepS: AGED_STEP_S, steps: AGED_STEPS, alpha: AGED_ALPHA };

/**
 * Notes a stroke's cells as just marked (the aged fade).
 * @param markCtx the marks context
 * @param from the [x, y] layer px of the start (as drawn)
 * @param dest the [x, y] layer px of the end
 * @param reach px round the segment the drawing can reach
 */
function noteMarked(markCtx: MarkCtx, from: number[], dest: number[], reach: number) {
  const { state } = markCtx;
  if (state.tiles) {
    noteTiles(state.tiles, [Math.min(from[0], dest[0]) - reach, Math.min(from[1], dest[1]) - reach,
      Math.max(from[0], dest[0]) + reach, Math.max(from[1], dest[1]) + reach], state.clock || 0);
    return;
  }
  if (!state.cellT) {
    state.cellT = new Float64Array(CELLS * CELLS);
    state.cellStep = new Uint8Array(CELLS * CELLS);
    state.live = new Set();
    state.clock = state.clock || 0;
  }
  const cell = (layerPx: number) => (state.wraps ? Math.floor(wrapPx(layerPx, SIZE) / FADE_CELL)
    : Math.max(0, Math.min(CELLS - 1, Math.floor(layerPx / FADE_CELL))));
  const lowX = Math.min(from[0], dest[0]) - reach, highX = Math.max(from[0], dest[0]) + reach;
  const lowY = Math.min(from[1], dest[1]) - reach, highY = Math.max(from[1], dest[1]) + reach;
  for (let y = lowY; ; y = Math.min(y + FADE_CELL, highY)) {
    for (let x = lowX; ; x = Math.min(x + FADE_CELL, highX)) {
      const index = cell(y) * CELLS + cell(x);
      state.cellT[index] = state.clock!;
      state.cellStep![index] = 0;
      state.live!.add(index);
      if (x >= highX) break;
    }
    if (y >= highY) break;
  }
}

/**
 * Every AGED_TICK_S: each cell whose newest mark is old enough fades one step (the last clears).
 * @param markCtx the marks context
 * @param dt the step in seconds
 */
function fadeAged(markCtx: MarkCtx, dt: number) {
  const { ctx, state } = markCtx;
  state.clock = (state.clock || 0) + dt;
  state.fadeT = (state.fadeT || 0) + dt;
  if (state.tiles && state.fadeT >= AGED_TICK_S) {
    state.fadeT -= AGED_TICK_S;
    fadeTiles(state.tiles, state.clock, TILE_FADE);
    return;
  }
  if (state.fadeT < AGED_TICK_S || !state.live) return;
  state.fadeT -= AGED_TICK_S;
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = `rgba(0,0,0,${AGED_ALPHA})`;
  for (const index of state.live) {
    const step = state.cellStep![index];
    if (state.clock - state.cellT![index] < AGED_FROM_S + step * AGED_STEP_S) continue;
    const x = (index % CELLS) * FADE_CELL, y = Math.floor(index / CELLS) * FADE_CELL;
    if (step + 1 >= AGED_STEPS) {
      ctx.clearRect(x, y, FADE_CELL, FADE_CELL);
      state.live.delete(index);
    } else {
      ctx.fillRect(x, y, FADE_CELL, FADE_CELL);
      state.cellStep![index] = step + 1;
    }
  }
  ctx.restore();
}

/**
 * Fades the marks, oldest first by cell.
 *
 * @param markCtx the marks context
 * @param dt the step in seconds
 */
function fadeMarks(markCtx: MarkCtx, dt: number) {
  fadeAged(markCtx, dt);
}

// ?spinmarks=1 (owner: "wheel spinning even with cold tyres should lay down some rubber"): the
// share of a warm tyre's mark a stone-cold slipping tyre still lays (it was 0 below 35 C)
const COLD_MARK = 0.35;
/**
 * Strokes one mark segment from a wheel's previous position to its current one.
 *
 * alpha ramps from the tolerance floor up over ~6 m/s of slip, per PLAN.md
 * alpha is per-stamp and marks still overlap somewhat, so this is deliberately low; a hard
 * slide lays many stamps and DEEPENS, which is what makes a heavy mark read as heavy.
 * TYRE TEMPERATURE you can SEE: a cold tyre lays a FAINT rubber mark —
 * it is not soft enough to leave much of itself behind — and reaches full strength in its
 * working window (~65 C). Ruts in loose ground do not care about tyre temperature.
 * REVISED (requirement: maybe cold tyres don't really leave skid marks): nothing below 35 C, full
 * from ~90 C. MEASURED: a locked stop from 86 km/h heats cold fronts 18 -> 59 C within
 * the stop (a skidding tyre gets hot fast, as in life), so 25..70 still drew 2/3 of a warm
 * tyre's marks; 35..90 leaves only a faint tail.
 *
 * @param markCtx the marks context
 * @param wheel the wheel { x, y, slip, width, heat }
 * @param loose the loose-surface mark of the wheel, if any
 * @param from the [x, y] layer pixel of the previous position
 * @param dest the [x, y] layer pixel of the current position
 */
function strokeMark(markCtx: MarkCtx, wheel: MarkWheel, loose: Mark | null | undefined,
  from: number[], dest: number[]) {
  const { ctx, state } = markCtx;
  const heatShare = Math.pow(Math.max(0, Math.min(1, (wheel.heat - 35) / 55)), 1.5);
  // a cold tyre slipping still lays rubber, COLD_MARK of a warm one's at most
  const warm = loose ? 1 : COLD_MARK + (1 - COLD_MARK) * heatShare;
  const alpha = loose
    // a rut, deepened by scrabbling
    ? loose.alpha * (0.6 + 0.4 * Math.min(1, wheel.slip / 6))
    : (0.05 + 0.30 * Math.min(1, (wheel.slip - SLIP_FLOOR) / 6)) * warm;
  ctx.strokeStyle = `rgba(${loose ? loose.rgb : COL.mark},${alpha.toFixed(3)})`;
  // a rut is WIDER than the tyre: the wheel displaces gravel to either side of itself
  ctx.lineWidth = Math.max(2, wheel.width * (loose ? loose.widen : 1) * MARK_PPM);
  strokeSegment(markCtx, from, dest);
  state.stamps++;
}

// a wrap-around layer draws a stroke again one whole layer over where it crosses an edge, so a
// seam never cuts a mark in half
const WRAP_OFFSETS = [0, -SIZE, SIZE];

/**
 * Does a span of layer px, widened by `reach`, touch the layer once moved by `offset`?
 * @param low the span's low end
 * @param high the span's high end
 * @param offset the move, layer px
 * @param reach the half width to add, layer px
 * @returns true when it touches
 */
function touchesLayer(low: number, high: number, offset: number, reach: number) {
  return high + offset + reach >= 0 && low + offset - reach <= SIZE;
}

/**
 * Strokes the segment with the context's current style, plus its wrapped copies on a
 * wrap-around layer.
 * @param markCtx the marks context
 * @param from the [x, y] layer pixel of the start, inside the layer
 * @param dest the [x, y] layer pixel of the end
 */
function strokeSegment(markCtx: MarkCtx, from: number[], dest: number[]) {
  const { ctx, state } = markCtx;
  if (state.tiles && !markCtx.map) {
    strokeTiles(state.tiles, ctx, from, dest);
    return;
  }
  if (!state.wraps) {
    ctx.beginPath();
    ctx.moveTo(from[0], from[1]);
    ctx.lineTo(dest[0], dest[1]);
    ctx.stroke();
    return;
  }
  const reach = ctx.lineWidth;
  const lowX = Math.min(from[0], dest[0]), highX = Math.max(from[0], dest[0]);
  const lowY = Math.min(from[1], dest[1]), highY = Math.max(from[1], dest[1]);
  for (const offX of WRAP_OFFSETS) {
    if (!touchesLayer(lowX, highX, offX, reach)) continue;
    for (const offY of WRAP_OFFSETS) {
      if (!touchesLayer(lowY, highY, offY, reach)) continue;
      ctx.beginPath();
      ctx.moveTo(from[0] + offX, from[1] + offY);
      ctx.lineTo(dest[0] + offX, dest[1] + offY);
      ctx.stroke();
    }
  }
}

/**
 * Sometimes drops a ball of rubber just off the line of a hard-worked warm tyre.
 *
 * RUBBER BALLING ("marbles") in the working window: a hard-worked warm tyre sheds little
 * balls of rubber that collect just off the line. Drawn into this same layer, so they fade
 * with the marks. REVISED (requirement: rubber balling is a bit obvious): 0.35 -> 0.08 chance,
 * smaller and fainter.
 *
 * @param markCtx the marks context
 * @param wheel the wheel { slip, width, heat, mark }
 * @param from the [x, y] layer pixel of the previous position
 * @param dest the [x, y] layer pixel of the current position
 */
function dropRubberBall(markCtx: MarkCtx, wheel: MarkWheel, from: number[], dest: number[]) {
  const { ctx } = markCtx;
  const [fromX, fromY] = from, [toX, toY] = dest;
  if (!wheel.mark && wheel.heat > 65 && wheel.heat < 120 && wheel.slip > 1.2
    && fxRandom() < 0.08) {
    const side = (fxRandom() < 0.5 ? -1 : 1)
      * (wheel.width * 1.2 + fxRandom() * 0.6) * MARK_PPM;
    const dx = toY - fromY, dy = fromX - toX, len = Math.hypot(dx, dy) || 1;
    const ballX = toX + (dx / len) * side, ballY = toY + (dy / len) * side;
    const radius = Math.max(0.8, 0.04 * MARK_PPM);
    if (markCtx.state.tiles && !markCtx.map) {
      dotTiles(markCtx.state.tiles, 'rgba(28,26,30,0.30)', [ballX, ballY], radius);
      return;
    }
    ctx.fillStyle = 'rgba(28,26,30,0.30)';
    ctx.beginPath();
    ctx.arc(ballX, ballY, radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

// m a wheel moves in one step that is a teleport, not driving (world/wear.ts uses 3)
const JUMP_M = 3;

/**
 * Where a wheel's mark this step starts, or null when it lays none: it did not slip (or rolls on a
 * wet road: a trail, wettrail.ts), has not moved far enough, or jumped. Moves its last place on.
 *
 * @param markCtx the marks context
 * @param wheel the wheel { key, x, y, slip, width, mark }
 * @returns the last place to stroke from, or null
 */
function strokeStart(markCtx: MarkCtx, wheel: MarkWheel): { x: number; y: number } | null {
  const { prev } = markCtx.state;
  const last = prev.get(wheel.key);
  // A LOOSE SURFACE MARKS WHETHER YOU SLIP OR NOT — a rolling wheel still cuts a rut through
  // gravel. The wheel's mark comes off the surface itself (lab.ts), so this file has no idea what
  // gravel is; a surface without one behaves exactly as before, which is the rule-6 no-op
  // default.
  const loose = wheel.mark;
  // WET TRAIL: a wheel on a wet road lays a short fading trail (wettrail.ts), not a mark in this
  // layer (none on a bridge's or tunnel's own layer)
  if (last && loose === MARK_WET && !markCtx.map)
    addTrailPoint(wheel.key, wheel.x, wheel.y, wheel.width * MARK_WET.widen);
  if (!last || loose === MARK_WET || (!loose && !(wheel.slip > SLIP_FLOOR))) {
    prev.set(wheel.key, { x: wheel.x, y: wheel.y });
    return null;
  }
  // not far enough yet: keep prev
  const moved = Math.hypot(wheel.x - last.x, wheel.y - last.y);
  if (moved < STAMP_STEP) return null;
  // (passed 11-04; owner: a mark "appeared after I reset my car") a wheel that JUMPED (a reset,
  // a relocate: farther than any wheel goes in a step) starts a new mark there - it was stroked
  // from where it had been, across the ground in between (the wear has the same 3 m guard)
  prev.set(wheel.key, { x: wheel.x, y: wheel.y });
  return moved > JUMP_M ? null : last;
}

/**
 * Stamps one wheel's mark for this step, if it slipped and moved far enough.
 *
 * @param markCtx the marks context
 * @param wheel the wheel { key, x, y, slip, width, mark, heat }
 */
function stampWheel(markCtx: MarkCtx, wheel: MarkWheel) {
  const last = strokeStart(markCtx, wheel);
  if (!last) return;
  // guard: a NaN here paints nothing but throws in some engines (rule 20)
  if (!Number.isFinite(wheel.x) || !Number.isFinite(wheel.y)
    || !Number.isFinite(last.x)) return;
  // A3: clamp to the layer. Past the fence the mark simply is not recorded — an explicit
  // decision at a known boundary rather than a silent no-op.
  const { state, map } = markCtx;
  if (!map && (Math.abs(wheel.x - state.shiftX / MARK_PPM) > MARK_EXTENT
    || Math.abs(wheel.y - state.shiftY / MARK_PPM) > MARK_EXTENT)) return;

  const from = (map || toPx)(last.x, last.y);
  const dest = (map || toPx)(wheel.x, wheel.y);
  if (state.wraps) {
    // into the layer: the end inside it, the start moved by the same whole layers
    const baseX = Math.floor(dest[0] / SIZE) * SIZE, baseY = Math.floor(dest[1] / SIZE) * SIZE;
    from[0] -= baseX; dest[0] -= baseX;
    from[1] -= baseY; dest[1] -= baseY;
  }
  strokeMark(markCtx, wheel, wheel.mark, from, dest);
  dropRubberBall(markCtx, wheel, from, dest);
  // the stroke's width plus how far off it a rubber ball may land
  if (!map) noteMarked(markCtx, from, dest, markCtx.ctx.lineWidth + (wheel.width * 1.2 + 0.7)
    * MARK_PPM);
}

// m round a crossing's way its marks layer reaches (a wheel over the edge of its road)
export const CROSSING_MARK_MARGIN_M = 2;
// each bridge's and tunnel's own marks layer, made when its first mark is laid
const CROSSING_MARKS = new Map<Crossing, MarkCtx>();

/**
 * A crossing's marks layer: px x along its way from end A (less the margin), y across it from
 * its least wall (less the margin).
 * @param way the crossing
 * @returns its marks context
 */
function crossingLayer(way: Crossing): MarkCtx {
  let markCtx = CROSSING_MARKS.get(way);
  if (markCtx) return markCtx;
  const margin = CROSSING_MARK_MARGIN_M, layer = trackCanvas(document.createElement('canvas'));
  layer.width = Math.ceil((way.length + 2 * margin) * MARK_PPM);
  layer.height = Math.ceil((way.maxAcross - way.minAcross + 2 * margin) * MARK_PPM);
  const ctx = layer.getContext('2d')!;
  ctx.lineCap = 'round';
  markCtx = { layer, ctx, state: { prev: new Map(), stamps: 0, shiftX: 0, shiftY: 0,
    wraps: false }, map: (worldX, worldY) => [
    (alongOf(way, worldX, worldY) + margin) * MARK_PPM,
    (acrossOf(way, worldX, worldY) - way.minAcross + margin) * MARK_PPM] };
  CROSSING_MARKS.set(way, markCtx);
  return markCtx;
}

/**
 * Stamps a car's wheels on the bridge or tunnel it is on (its own layer: drawn over the deck and
 * ramps, a tunnel's only in its open cuts - render/screen.ts).
 * @param way the crossing
 * @param wheels the car's wheels (listWheels)
 */
export function stampCrossingMarks(way: Crossing, wheels: MarkWheel[]): void {
  stampMarks(crossingLayer(way), wheels);
}

/**
 * Calls draw for each crossing that has marks.
 * @param draw draws one crossing's layer (px: MARK_PPM a metre, from the margin before end A and
 * its least wall)
 */
export function forEachCrossingMarks(draw: (way: Crossing, layer: HTMLCanvasElement) => void) {
  for (const [way, markCtx] of CROSSING_MARKS) draw(way, markCtx.layer);
}

/**
 * Stamps the marks of every wheel for one fixed physics step.
 *
 * Called once per FIXED PHYSICS STEP (sim time — a mark is world bookkeeping, not an
 * animation).
 *
 * MEASURED BUG, (photographed): stamping EVERY step painted marks that looked like
 * thick black ink scribbles. At 120 Hz a wheel moves ~6 cm per step, so consecutive segments
 * overlapped by ~97% and the alpha compounded to solid black within a few frames — and worse,
 * the darkness then depended on SPEED and STEP RATE rather than on how hard the tyre was
 * actually slipping, which is the one thing a mark is supposed to communicate. Marks are now
 * gated on DISTANCE TRAVELLED, so a given metre of floor receives the same number of stamps
 * however fast it was crossed.
 *
 * @param markCtx the marks context
 * @param wheels the wheels [{ key, x, y, slip, width }]
 */
function stampMarks(markCtx: MarkCtx, wheels: MarkWheel[]) {
  useTiles(markCtx);
  for (const wheel of wheels) stampWheel(markCtx, wheel);
}

/**
 * Where a wheel is in world space, and how hard it is slipping.
 *
 * Four contact points from the axle positions and the track width. The slip figure comes
 * straight out of the vehicle telemetry — vehicle.js computes it from the contact patch, so
 * there is exactly one derivation of it. EACH CAR'S OWN WHEEL KEYS (requirement: AI share tyre
 * tracks? it gets messy quick): the keys were just fl/fr/rl/rr, so with AI cars the stamp joined
 * one car's wheel to ANOTHER car's same wheel — long lines criss-crossing
 * the track. Now prefixed by a per-car id.
 *
 * @param car the car
 * @returns the four wheels { key, x, y, slip, width, mark, heat }
 */
/**
 * The ground under one wheel: stepWear's sample, else the car's own.
 * @param car the car
 * @param under car.wheelSurf
 * @param slot the wheel's place in car.wheelSurf
 * @returns the surface
 */
function surfaceOfWheel(car: MarkCar, under: (MarkSurface | null)[] | null | undefined,
  slot: number) {
  return (under && under[slot]) || car.surface;
}

// WET TRAILS ONLY IN A PUDDLE OR HEAVY RAIN (owner 11-01): damp hard ground
// (world/wet.ts buildDamp) lays the wet trail only while it rains at least this hard (light
// rain 0.45, heavy 1: world/weather.ts); otherwise the dry ground's own mark - rubber where a
// tyre slips. Look only: the damp grip is unchanged.
const HEAVY_TRAIL_RAIN = 0.7;
/**
 * The mark a wheel lays on a surface.
 * @param surface the ground under the wheel
 * @returns the mark (undefined = ordinary skid marks)
 */
function markOf(surface: MarkSurface) {
  if (surface.mark !== MARK_WET || surface.id === 'puddle' || surface.id === 'wet'
    || WEATHER.rain >= HEAVY_TRAIL_RAIN) return surface.mark;
  const dry = (SURFACES as Record<string, Surface>)[surface.id!];
  return dry ? dry.mark : undefined;
}

/**
 * A wheel that lays no mark here (it still throws its spray): a rim or a hub off hard
 * ground (no rubber, no rut); a wheel in a standing bush - the bush is drawn under this
 * layer, so its marks lay over the leaves (owner 11-03); flattened, it is long grass and marks.
 * @param car the car
 * @param corner the damage corner
 * @param ground the ground under the wheel
 * @returns true when it marks nothing
 */
function marksNothing(car: MarkCar, corner: number, ground: MarkSurface): boolean {
  return metalCorner(car, corner) || ground.id === 'bush';
}

/**
 * How far across the car a wheel's mark lies: its wheel's place, or a torn-off
 * wheel's score from its snapped arm, in from the hub (world/debris.ts dragReach).
 * @param car the car
 * @param corner the damage corner
 * @param side m across the car of its wheel (signed)
 * @param gone its wheel is gone
 * @returns m across (signed)
 */
function markAcross(car: MarkCar, corner: number, side: number, gone: boolean): number {
  return gone ? Math.sign(side) * dragReach(car, corner) : side;
}

/**
 * The standing liquid under a wheel: puddle or oil (render/watersplash.ts).
 * @param ground the ground under the wheel
 * @returns its id, or null
 */
function liquidIdOf(ground: MarkSurface): string | null {
  return ground.id === 'puddle' || ground.id === 'oil' || ground.id === 'fuel'
    || ground.id === 'milk' ? ground.id : null;
}

/** One wheel of a body: its key, its place along and across, its slip, its corner, its ground. */
type WheelRow = [key: string, along: number, side: number, slip: number, corner: number,
  under: number];

/**
 * The wheels a body is marked on: a car's four corners, or (?trailwheels) a trailer's six, where
 * they are drawn (world/wheels.ts), each with its own slip and its own ground's slot.
 * @param car the body
 * @returns its wheels
 */
function wheelRowsOf(car: MarkCar): WheelRow[] {
  const spec = car.spec, telem = car.t;
  if (hasOwnWheelWear(car)) {
    const half = trailerHalfTrack(spec);
    const rows: WheelRow[] = [];
    for (let i = 0; i < 6; i++) rows.push([`a${i >> 1}${i & 1 ? 'r' : 'l'}`,
      trailerAxleX(spec, i >> 1), i & 1 ? -half : half, car.wheelSlip ? car.wheelSlip[i] : 0,
      i & 1 ? 2 : 3, i]);
    return rows;
  }
  const halfTrack = halfTrackAt(spec, false), halfRear = halfTrackAt(spec, true);
  return [
    ['fl', spec.lf, -halfTrack, telem.slipSpeedF, 0, CORNER_OF_WHEEL[0]],
    ['fr', spec.lf, halfTrack, telem.slipSpeedF, 1, CORNER_OF_WHEEL[1]],
    ['rl', -spec.lr, -halfRear, telem.slipSpeedR, 2, CORNER_OF_WHEEL[2]],
    ['rr', -spec.lr, halfRear, telem.slipSpeedR, 3, CORNER_OF_WHEEL[3]],
  ];
}

function listWheels(car: MarkCar): MarkWheel[] {
  if (car._markId === undefined) car._markId = nextMarkId++;
  const spec = car.spec;
  const cosH = Math.cos(car.heading), sinH = Math.sin(car.heading);
  const out: MarkWheel[] = [];
  // a wheel on its rim over hard ground scores a pale line (world/metalscrape.ts); every other
  // mark and spray comes off the ground under that wheel (world/wear.ts stepWear), the car's
  // one sample until it has moved
  const rims = car.rimSparks, under = car.wheelSurf;
  for (const [key, along, side, slip, corner, slot] of wheelRowsOf(car)) {
    // a wheel gone leaves no rubber, trail or spray: only its hub's score while it sparks
    const gone = wheelGone(car, corner), gouge = !!(rims && rims[corner]);
    if (gone && !gouge) continue;
    const across = markAcross(car, corner, side, gone);
    const ground = surfaceOfWheel(car, under, slot), bare = !gouge && marksNothing(car, corner,
      ground);
    out.push({
      key: car._markId + key,
      x: car.x + along * cosH - across * sinH,
      y: car.y + along * sinH + across * cosH,
      slip: bare ? 0 : slip,
      width: spec.tyreWidth,
      // set only by loose surfaces (undefined = ordinary skid marks), or a rim's score
      mark: gouge ? MARK_GOUGE : bare ? null : markOf(ground),
      spray: gone ? undefined : ground.spray,
      liquid: gone ? null : liquidIdOf(ground),
      under: ground.under,
      heat: car.tyreT ? car.tyreT[(along > 0 ? 0 : 2) + (side > 0 ? 0 : 1)] : 60,
      front: along > 0,
    });
  }
  return out;
}

/**
 * Builds the skid-mark layer.
 *
 * @returns the layer: its canvas, size, window shift (layer px), stamps and the follow / clear /
 *   fade / stamp / wheelsOf methods
 */
export function createMarks() {
  const layer = trackCanvas(document.createElement('canvas'));
  layer.width = SIZE;
  layer.height = SIZE;
  const ctx = layer.getContext('2d')!;
  ctx.lineCap = 'round';
  // start transparent; the floor shows through
  const state: MarkState = {
    prev: new Map(),   // wheel key -> {x, y} world position last step
    stamps: 0,
    // the WINDOW (see "WRAP-AROUND LAYER"): 0 on a level that fits the layer
    shiftX: 0,
    shiftY: 0,
    wraps: false,
  };
  const markCtx = { layer, ctx, state };

  return {
    canvas: layer, size: SIZE,
    get shiftX() { return state.shiftX; },
    get shiftY() { return state.shiftY; },
    follow: (x: number, y: number) => followMarks(markCtx, x, y),
    get stamps() { return state.stamps; },
    // the tiles holding a big level's marks, or null (the layer holds them)
    get tiles() { return state.tilesOn ? state.tiles || null : null; },
    forEachTile: (box: number[], draw: (tile: MarkTile) => void) => {
      if (state.tilesOn && state.tiles) forTilesIn(state.tiles, box, false, draw);
    },
    tilePx: TILE_PX,
    clear: () => clearMarks(markCtx),
    fade: (dt: number) => fadeMarks(markCtx, dt),
    stamp: (wheels: MarkWheel[]) => stampMarks(markCtx, wheels),
    wheelsOf: (car: MarkCar) => listWheels(car),
  };
}
