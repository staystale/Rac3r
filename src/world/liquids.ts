// world/liquids.ts - ONE RULE SET FOR THE FOUR LIQUIDS (?oneliquid): water ('wet'), oil, fuel and
// milk lie as wear cells (cover = the liquid) of 3 x 3 small squares and share one wipe rule (a
// tyre clears each small square it rolls over by the liquid's own chance), one spread rule (a
// tyre carries what it drove through and lays it in small squares along its track, less and less
// with distance), one drying rule (a chance a second by the track's heat), one dilution rule (rain
// thins the spilled ones away, slowly) and one soak rule (oil.ts: soft ground takes a spill as a
// stain). Only the numbers in LIQUID are each liquid's own.
import { getCell, passWetCell, wearDirty, wearDirtySlow, wearKey, wearMap, WATER_MIX,
  WEAR_CELL } from "./wear.ts";
import { dragWater } from "./waterdrag.ts";
import { FIX } from "../core/fixes.ts";
import { PASS } from "./pass.ts";
import { passOilCell, spillOil } from "./oil.ts";
import { isStain } from "./soak.ts";
import { isRainTyre } from "./puddles.ts";
import { WEATHER } from "./weather.ts";
import { hotTyreShare } from "../physics/tyrecool.ts";
import type { Surface, WearCell } from "./types.ts";

/** One liquid's own numbers. */
interface LiquidRule {
  wipe: number;      // the chance a pass clears a square it already thinned (cold tyre)
  hot: number;       // more wipe at full tyre heat, x (1 + hot)
  rainTyre: boolean; // a rain tyre clears it every time
  fade: number;      // how much of a tyre's load it loses a small square it lays on, 0 .. 1
  evap: number;      // evaporation against water's (1)
  dilute: number;    // how fast rain thins it, against DILUTE_PER_S
}
// wipe: the first pass over a square always thins it (a visible track for all four), then each
// pass clears it by this chance - 1 + 1 / wipe passes: water ~2.7 cold, ~2 hot, 1 on rain tyres;
// oil, fuel, milk ~15.5 (the numbers they had before: tools/scratch/_liquidtrack.mjs). fade
// (owner: oil and milk spread most, fuel less, water least but still seen on dry tarmac): the
// squares a load lays on average are about 1 / (2 x fade). evap: fuel evaporates fastest, oil
// barely, milk like water. Rain feeds water, so it never dilutes it.
export const LIQUID: Record<string, LiquidRule> = {
  wet: { wipe: 0.6, hot: 0.7, rainTyre: true, fade: 0.22, evap: 1, dilute: 0 },
  oil: { wipe: 0.069, hot: 0, rainTyre: false, fade: 0.06, evap: 0.1, dilute: 1 },
  fuel: { wipe: 0.069, hot: 0, rainTyre: false, fade: 0.15, evap: 3, dilute: 1 },
  milk: { wipe: 0.069, hot: 0, rainTyre: false, fade: 0.08, evap: 1, dilute: 1 },
};
// A LIQUID CELL IS 3 x 3 SMALL SQUARES (the field's 0.5 m squares, as water's rain puddles are):
// a tyre, the heat and the rain take them away one at a time, the cell goes with the last
// (a wear cell's 1.5 m over the field's 0.5 m: render/glfield.ts CELL_SQ)
const SQUARE_M = 0.5, SIDE = 3, PIECES = SIDE * SIDE;
// each small square is full (2), thinned by a tyre (1) or gone (0), or LAID (3) by a wheel's trail:
// it looks full but loads no wheel
const FULL_LEVEL = 2, THIN_LEVEL = 1, LAID_LEVEL = 3, LEVEL_BITS = 2, LEVEL_MASK = 3;
const FULL = 0x2AAAA, TAG_SHIFT = PIECES * LEVEL_BITS;
// a cell's small squares, 2 bits each (bits 0-17), and which liquid they are of (bits 18-19)
const PIECES_OF = new WeakMap<WearCell, number>();
// what each wheel of a car carries: the liquid, how much of a load (0 .. 1), the square it was in
interface Wheel { kind: string; load: number; square: number; x: number; y: number }
const WHEELS = new WeakMap<object, Wheel[]>();
// a trailer's wheels share two tyre indexes (wear.ts sweepWheel), so each keeps its own memory by
// the record of cells it has been over (wheels.ts WheelSeen)
const SEEN_WHEELS = new WeakMap<object, Wheel>();
// a wheel that jumps further than this between two points (a teleport, a reset) drops its load,
// as wear.ts stepWear drops its path
const JUMP_M = 3;
// water's share of its cell gone a second per C of track (20 C: ~15 min), rain's dilution a second
// at rain 1 (~10 min)
const DRY_PER_S_PER_C = 1 / (900 * 20), DILUTE_PER_S = 1 / 600;

/**
 * Whether a cover id is one of the four liquids.
 * @param cover a wear cell's cover
 * @returns true for water, oil, fuel and milk
 */
export const isLiquid = (cover: string | null | undefined): boolean =>
  !!cover && cover in LIQUID;

/**
 * The small square of a cell a point is over, row by row.
 * @param cell the wear cell
 * @param x world x, m
 * @param y world y, m
 * @returns 0 .. 8
 */
function squareOf(cell: WearCell, x: number, y: number): number {
  const col = Math.min(SIDE - 1, Math.max(0, Math.floor((x - cell.cx * WEAR_CELL) / SQUARE_M)));
  const row = Math.min(SIDE - 1, Math.max(0, Math.floor((y - cell.cy * WEAR_CELL) / SQUARE_M)));
  return row * SIDE + col;
}

/**
 * Whether a small square of a liquid cell is still there (the field's mask: render/glfield.ts).
 * @param cell the liquid cell
 * @param index the square, row by row, 0 .. 8
 * @returns true when it is
 */
export function pieceStands(cell: WearCell, index: number): boolean {
  return pieceLevel(cell, index) > 0;
}

/**
 * How much of a small square of a liquid cell is there: 2 full, 1 thinned by a tyre, 0 gone.
 * @param cell the liquid cell
 * @param index the square, row by row, 0 .. 8
 * @returns the level
 */
export const pieceLevel = (cell: WearCell, index: number): number =>
  squaresLeft(cell) >> index * LEVEL_BITS & LEVEL_MASK;

/**
 * Whether a liquid cell has lost some of its small squares but not all (or never had them all).
 * @param cell the liquid cell
 * @returns true when it is part wiped
 */
export const isPartlyWiped = (cell: WearCell): boolean => squaresLeft(cell) !== FULL;

/**
 * The cover a wheel at a point feels: with ?oneliquid a liquid cell's small square that is gone is
 * bare ground there.
 * @param cell the wear cell
 * @param x world x, m
 * @param y world y, m
 * @returns the cell's cover, or null
 */
export function liquidCoverAt(cell: WearCell, x: number, y: number): string | null {
  const gone = FIX.oneliquid && isLiquid(cell.cover) && !pieceStands(cell, squareOf(cell, x, y));
  return gone ? null : cell.cover;
}

/**
 * Whether the small square of a liquid cell under a point is thinned by a tyre (not full, not
 * gone): ?oneliquid.
 * @param cell the wear cell
 * @param x world x, m
 * @param y world y, m
 * @returns true when thinned
 */
export const liquidIsThin = (cell: WearCell, x: number, y: number): boolean =>
  FIX.oneliquid && isLiquid(cell.cover) && pieceLevel(cell, squareOf(cell, x, y)) === THIN_LEVEL;

// a thinned square's grip: halfway between the liquid's and the bare ground's, built once a pair
const THINNED = new Map<Surface, Map<Surface, Surface>>();

/**
 * The grip of a thinned square of a liquid: halfway between the liquid's surface and the ground's.
 * @param dry the bare ground's surface
 * @param wet the liquid's surface
 * @returns the surface
 */
export function thinnedGrip(dry: Surface, wet: Surface): Surface {
  let byWet = THINNED.get(dry);
  if (!byWet) THINNED.set(dry, byWet = new Map<Surface, Surface>());
  let half = byWet.get(wet);
  if (!half) {
    const mid = (own = 0, other = 0) => (own + other) / 2;
    half = { ...wet, mu: mid(wet.mu, dry.mu), longK: mid(wet.longK, dry.longK),
      plough: mid(wet.plough, dry.plough), coolK: mid(wet.coolK, dry.coolK) };
    byWet.set(wet, half);
  }
  return half;
}

/**
 * The small squares a liquid cell has left, a bit each; all of them when its squares are another
 * liquid's (PIECES_OF).
 * @param cell the liquid cell
 * @returns the bits
 */
function squaresLeft(cell: WearCell): number {
  const pieces = PIECES_OF.get(cell);
  const tag = pieces === undefined ? -1 : pieces >> TAG_SHIFT;
  return tag === Object.keys(LIQUID).indexOf(cell.cover!) ? pieces! & (1 << TAG_SHIFT) - 1 : FULL;
}

/** A cell's squares with one square (row by row) set to a level. */
const withLevel = (bits: number, index: number, level: number): number =>
  bits & ~(LEVEL_MASK << index * LEVEL_BITS) | level << index * LEVEL_BITS;

/**
 * Keeps a liquid cell's small squares (none left: the cell is cleared).
 * @param cell the liquid cell (changed in place)
 * @param left the squares left, a bit each
 * @param isFade a square drying away (?rainpaint: its tile is repainted in a batch)
 * @returns true when none are left
 */
function keepSquares(cell: WearCell, left: number, isFade = false): boolean {
  if (left) PIECES_OF.set(cell, left | Object.keys(LIQUID).indexOf(cell.cover!) << TAG_SHIFT);
  else PIECES_OF.delete(cell);
  if (left) (isFade && FIX.rainpaint ? wearDirtySlow : wearDirty).push(cell);
  return !left;
}

/**
 * A tick's evaporation or dilution takes one small square (full or thinned), at random.
 * @param cell the liquid cell
 * @returns true when it was the last (the cell is cleared)
 */
export function fadePiece(cell: WearCell): boolean {
  const left = squaresLeft(cell);
  const standing: number[] = [];
  for (let index = 0; index < PIECES; index++) if (pieceLevel(cell, index)) standing.push(index);
  const pick = standing[Math.floor(Math.random() * standing.length)];
  return keepSquares(cell, standing.length ? withLevel(left, pick, 0) : left, true);
}

/**
 * Takes a liquid off a cell (the cell's ground shows; water on soft ground leaves it churned).
 * @param cell the wear cell (changed in place)
 */
export function wipeCell(cell: WearCell): void {
  PIECES_OF.delete(cell);
  if (cell.cover === 'wet') cell.base = WATER_MIX[cell.base] || cell.base;
  cell.cover = null;
  cell.oilGen = 0;
  cell.dry = 0;
  cell.passes = 0;
  cell.current = cell.base;
  wearDirty.push(cell);
}

/**
 * A tyre's pass over a liquid cell (wear.ts passCell). With ?oneliquid the tyre's small squares
 * are handled as it rolls (liquidTrack); else standing water's own rule (waterdrag.ts, wear.ts
 * passWetCell) and the spills' (oil.ts).
 * @param cell the cell, its cover water, oil, fuel or milk
 * @param tyreC the tyre's temperature, C
 */
export function passLiquidCell(cell: WearCell, tyreC: number): void {
  if (FIX.oneliquid && (cell.cover !== 'wet' || cell.standing)) return;
  if (cell.cover !== 'wet') passOilCell(cell);
  else if (!dragWater(cell)) passWetCell(cell, tyreC);
}

/**
 * Lays a small square of a liquid on the ground at a point (a cell of its own, or the missing
 * square of the same liquid's cell). Another cover, a level's fixed water and soaked ground stay.
 * @param kind the liquid
 * @param x world x, m
 * @param y world y, m
 */
function laySquare(kind: string, x: number, y: number): void {
  const cell = getCell(Math.floor(x / WEAR_CELL), Math.floor(y / WEAR_CELL), true);
  if (!cell || cell.fixed || (cell.cover && cell.cover !== kind) || isStain(cell)) return;
  if (cell.cover === kind) {
    const index = squareOf(cell, x, y);
    if (!pieceLevel(cell, index)) {
      keepSquares(cell, withLevel(squaresLeft(cell), index, LAID_LEVEL));
    }
    return;
  }
  if (kind === 'wet') {
    Object.assign(cell, { cover: 'wet', oilGen: 1, standing: true, dry: 0, scrub: 0, passes: 0,
      current: 'wet' });
    wearDirty.push(cell);
  } else if (!spillOil(x, y, 1, kind) || isStain(cell) || cell.cover !== kind) return;
  keepSquares(cell, LAID_LEVEL << squareOf(cell, x, y) * LEVEL_BITS);
}

/**
 * A wheel rolling over a small square of liquid: it may clear it, and takes up a full load.
 * @param wheel the wheel's memory
 * @param cell the liquid cell
 * @param index the small square in it
 * @param tyreC the tyre's temperature, C
 */
function rollOver(wheel: Wheel, cell: WearCell, index: number, tyreC: number): void {
  const kind = cell.cover!, rule = LIQUID[kind];
  const rain = rule.rainTyre && isRainTyre();
  const clears = rain || pieceLevel(cell, index) === THIN_LEVEL
    && Math.random() < rule.wipe * (1 + rule.hot * hotTyreShare(tyreC));
  const was = pieceLevel(cell, index);
  const left = withLevel(squaresLeft(cell), index, clears ? 0 : THIN_LEVEL);
  if (keepSquares(cell, left)) wipeCell(cell);
  // (only the liquid itself loads a wheel: a thinned or laid square is a film already rolled)
  if (was === FULL_LEVEL) Object.assign(wheel, { kind, load: 1 });
}

/**
 * The memory of the wheel passing now: a trailer's by its own record of cells, a car's by car
 * and tyre.
 * @param x the wheel's x, m
 * @param y the wheel's y, m
 * @param seen the wheel's record of cells (a trailer's), or null
 * @returns the wheel's memory, or null when no wheel is passing
 */
function wheelOf(x: number, y: number, seen: object | null): Wheel | null {
  const fresh = (): Wheel => ({ kind: '', load: 0, square: NaN, x, y });
  if (seen) {
    if (!SEEN_WHEELS.has(seen)) SEEN_WHEELS.set(seen, fresh());
    return SEEN_WHEELS.get(seen)!;
  }
  const car = PASS.car;
  if (!car) return null;
  let wheels = WHEELS.get(car);
  if (!wheels) WHEELS.set(car, wheels = []);
  return wheels[PASS.tyre] ||= fresh();
}

/**
 * One wheel rolling over a small square of the ground (wear.ts recordWearAt, recordWearPoint):
 * over a liquid the tyre may clear the square and takes up a load of it; over bare ground it lays
 * the load in squares along its track, fading by the liquid's number. The wheel's own memory
 * keeps it to one go a square.
 * @param x the wheel's x, m
 * @param y the wheel's y, m
 * @param tyreC the tyre's temperature, C
 * @param seen the wheel's record of cells (a trailer's), or null
 */
export function liquidTrack(x: number, y: number, tyreC: number, seen: object | null = null): void {
  const wheel = wheelOf(x, y, seen);
  if (!wheel) return;
  if (Math.hypot(x - wheel.x, y - wheel.y) > JUMP_M) wheel.load = 0;
  wheel.x = x;
  wheel.y = y;
  const square = Math.floor(x / SQUARE_M) * 1e6 + Math.floor(y / SQUARE_M);
  if (wheel.square === square) return;
  wheel.square = square;
  const cell = wearMap.get(wearKey(Math.floor(x / WEAR_CELL), Math.floor(y / WEAR_CELL)));
  const index = cell ? squareOf(cell, x, y) : 0;
  if (cell && isLiquid(cell.cover) && !isStain(cell) && pieceStands(cell, index)) {
    rollOver(wheel, cell, index, tyreC);
    return;
  }
  if (wheel.load <= 0 || !wheel.kind) return;
  wheel.load = Math.max(0, wheel.load - LIQUID[wheel.kind].fade);
  if (Math.random() < wheel.load) laySquare(wheel.kind, x, y);
}

/**
 * Whether a liquid cell dries off this tick: a chance by the track's heat and the liquid's
 * evaporation; none while it rains.
 * @param kind the liquid
 * @param trackC the track temperature, C
 * @param seconds the tick, s
 * @param random the random source
 * @returns true when it dried
 */
export function liquidDries(
  kind: string, trackC: number, seconds: number, random: () => number = Math.random,
): boolean {
  if (WEATHER.rain > 0) return false;
  const share = LIQUID[kind].evap * (FIX.oneliquid ? PIECES : 1);
  return random() < trackC * DRY_PER_S_PER_C * share * seconds;
}

/**
 * Whether the rain thins a liquid cell away this tick: a chance by the rain and the liquid's own
 * rate.
 * @param kind the liquid
 * @param seconds the tick, s
 * @returns true when it thinned away
 */
export function liquidDiluted(kind: string, seconds: number): boolean {
  return Math.random() < WEATHER.rain * DILUTE_PER_S * LIQUID[kind].dilute * seconds * PIECES;
}
