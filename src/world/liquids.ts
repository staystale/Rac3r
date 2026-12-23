// world/liquids.ts - ONE RULE SET FOR THE FOUR LIQUIDS (?oneliquid): water ('wet'), oil, fuel and
// milk lie as wear cells (cover = the liquid, oilGen = its spreads left + 1) and share one wipe
// rule (a tyre pass clears a cell by chance, or smears it on ahead), one drying rule (a chance a
// second by the track's heat), one dilution rule (rain thins the spilled ones away, slowly) and
// one soak rule (oil.ts: soft ground takes a spill as a stain). Only the numbers in LIQUID are
// each liquid's own: how quickly a pass wipes it, how hot tyres and rain tyres wipe it faster, how
// fast it evaporates against water, how fast rain dilutes it.
import { getCell, passWetCell, wearDirty, WATER_MIX, WEAR_CELL } from "./wear.ts";
import { dragWater } from "./waterdrag.ts";
import { FIX } from "../core/fixes.ts";
import { PASS } from "./pass.ts";
import { passOilCell, spillOil } from "./oil.ts";
import { isRainTyre } from "./puddles.ts";
import { WEATHER } from "./weather.ts";
import { hotTyreShare } from "../physics/tyrecool.ts";
import type { WearCell } from "./types.ts";

/** One liquid's own numbers. */
interface LiquidRule {
  wipe: number;      // the small squares a cold tyre's pass takes off a cell, on average
  hot: number;       // more wipe at full tyre heat, x (1 + hot)
  rainTyre: boolean; // a rain tyre clears it in one pass
  evap: number;      // evaporation against water's (1)
  dilute: number;    // how fast rain thins it, against DILUTE_PER_S
}
// wipe: water ~2.6 passes cold, ~1.9 hot, 1 on rain tyres; oil, fuel, milk ~16 (the rule's own
// numbers before the four shared it, measured: tools/scratch/_liquidaudit.mjs). evap: fuel
// evaporates fastest, oil barely, milk like water. Rain feeds water, so it never dilutes it.
export const LIQUID: Record<string, LiquidRule> = {
  wet: { wipe: 4.2, hot: 0.4, rainTyre: true, evap: 1, dilute: 0 },
  oil: { wipe: 0.58, hot: 0, rainTyre: false, evap: 0.1, dilute: 1 },
  fuel: { wipe: 0.58, hot: 0, rainTyre: false, evap: 3, dilute: 1 },
  milk: { wipe: 0.58, hot: 0, rainTyre: false, evap: 1, dilute: 1 },
};
// A LIQUID CELL IS 3 x 3 SMALL SQUARES (the field's 0.5 m squares, as water's rain puddles are):
// a pass, the heat and the rain take them away a few at a time, the cell goes with the last
// (a wear cell's 1.5 m over the field's 0.5 m: render/glfield.ts CELL_SQ)
const SIDE = 3, PIECES = SIDE * SIDE, FULL = (1 << PIECES) - 1;
// a cell's small squares left, a bit each (bits 0-8), and which liquid they are of (bits 9-10)
const PIECES_OF = new WeakMap<WearCell, number>();
// a pass takes PASS_LOW .. PASS_LOW + PASS_SPAN times a liquid's average number of squares, so
// the passes a cell takes vary (water: 2 to 4)
const PASS_LOW = 0.2, PASS_SPAN = 1.6;
// a spill smeared on ahead of a pass that did not wipe it; the generations a laid water cell has
const SMEAR = 0.19, WATER_GEN = 3;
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
 * Whether a small square of a liquid cell is still there (the field's mask: render/glfield.ts).
 * @param cell the liquid cell
 * @param index the square, row by row, 0 .. 8
 * @returns true when it is
 */
export function pieceStands(cell: WearCell, index: number): boolean {
  return (squaresLeft(cell) >> index & 1) === 1;
}

/**
 * Whether a liquid cell has lost some of its small squares but not all.
 * @param cell the liquid cell
 * @returns true when it is part wiped
 */
export const isPartlyWiped = (cell: WearCell): boolean => squaresLeft(cell) !== FULL;

/**
 * The small squares a liquid cell has left, a bit each; all of them when its `pieces` are another
 * liquid's (PIECES_OF).
 * @param cell the liquid cell
 * @returns the bits
 */
function squaresLeft(cell: WearCell): number {
  const pieces = PIECES_OF.get(cell);
  const tag = pieces === undefined ? -1 : pieces >> PIECES;
  return tag === Object.keys(LIQUID).indexOf(cell.cover!) ? pieces! & FULL : FULL;
}

/** How many bits of a number are set. */
const bitCount = (bits: number): number => {
  let count = 0;
  for (let rest = bits; rest; rest &= rest - 1) count++;
  return count;
};

/**
 * Takes small squares off a liquid cell, chosen at random among those left.
 * @param cell the liquid cell (changed in place)
 * @param count how many
 * @returns true when none are left (the cell is cleared)
 */
function takePieces(cell: WearCell, count: number): boolean {
  let left = squaresLeft(cell);
  for (let taken = 0; taken < count && left; taken++) {
    let skip = Math.floor(Math.random() * bitCount(left));
    for (let index = 0; index < PIECES; index++) {
      if (!(left >> index & 1) || skip-- > 0) continue;
      left &= ~(1 << index);
      break;
    }
  }
  if (left) PIECES_OF.set(cell, left | Object.keys(LIQUID).indexOf(cell.cover!) << PIECES);
  else PIECES_OF.delete(cell);
  if (left) wearDirty.push(cell);
  return !left;
}

/**
 * A tick's evaporation or dilution takes one small square, or none.
 * @param cell the liquid cell
 * @returns true when it was the last (the cell is cleared)
 */
export function fadePiece(cell: WearCell): boolean {
  return takePieces(cell, 1);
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
 * A tyre's pass over a liquid cell (wear.ts passCell): the shared rule with ?oneliquid; else
 * standing water's own (waterdrag.ts, wear.ts passWetCell) and the spills' (oil.ts).
 * @param cell the cell, its cover water, oil, fuel or milk
 * @param tyreC the tyre's temperature, C
 */
export function passLiquidCell(cell: WearCell, tyreC: number): void {
  if (FIX.oneliquid && (cell.cover !== 'wet' || cell.standing)) liquidPass(cell, tyreC);
  else if (cell.cover !== 'wet') passOilCell(cell);
  else if (!dragWater(cell)) passWetCell(cell, tyreC);
}

/**
 * Lays water on a bare cell, a generation weaker than where it came from.
 * @param cell the wear cell, or null
 * @param gen its generation
 */
function layWater(cell: WearCell | null, gen: number): void {
  if (!cell || cell.fixed) return;
  if (cell.cover === 'wet') {
    cell.oilGen = Math.max(cell.oilGen ?? WATER_GEN, gen);
    return;
  }
  if (cell.cover) return;
  Object.assign(cell, { cover: 'wet', oilGen: gen, standing: true, dry: 0, scrub: 0, passes: 0,
    current: 'wet' });
  wearDirty.push(cell);
}

/**
 * A tyre's pass over a liquid cell: by chance it wipes the cell clean (the liquid's own chance,
 * more on hot tyres, certain on a rain tyre where the liquid says so); else it may smear the
 * liquid one cell on the way the wheel was going.
 * @param cell the liquid cell (changed in place)
 * @param tyreC the tyre's temperature, C
 */
export function liquidPass(cell: WearCell, tyreC: number): void {
  const rule = LIQUID[cell.cover!];
  // a pass takes between a fifth and nine tenths more than its average of squares, by chance
  const share = rule.rainTyre && isRainTyre() ? PIECES
    : rule.wipe * (1 + rule.hot * hotTyreShare(tyreC)) * (PASS_LOW + PASS_SPAN * Math.random());
  const count = Math.floor(share) + (Math.random() < share % 1 ? 1 : 0);
  if (count > 0 && takePieces(cell, count)) {
    wipeCell(cell);
    return;
  }
  const gen = cell.oilGen ?? (cell.cover === 'wet' ? WATER_GEN : 0);
  const length = Math.hypot(PASS.dx, PASS.dy);
  if (Math.random() >= SMEAR || gen <= 1 || length < 1e-6) return;
  const aheadX = (cell.cx + 0.5) * WEAR_CELL + (PASS.dx / length) * WEAR_CELL;
  const aheadY = (cell.cy + 0.5) * WEAR_CELL + (PASS.dy / length) * WEAR_CELL;
  if (cell.cover !== 'wet') {
    spillOil(aheadX, aheadY, gen - 1, cell.cover!);
    return;
  }
  layWater(getCell(Math.floor(aheadX / WEAR_CELL), Math.floor(aheadY / WEAR_CELL), true), gen - 1);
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
