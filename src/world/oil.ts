// oil.ts - OIL ON THE GROUND (car systems C6; owner: it acts like water, not a new kind of
// thing - one cover in the wear cells, as the tyres' water - only slippier, and drawn like ice but
// purple). A wear cell's cover 'oil' (wet.ts oilSurface: about a third of the dry grip on hard
// ground and short grass); sand, gravel, dirt, mud and long grass SOAK it up (no cover, no grip
// lost). It never dries and the rain does not wash it off (the puddles.ts / coverfield.ts water
// rules only move 'wet').
// Where it comes from: a cracked sump drips it (physics/engineheat.ts), a big crash spills a
// patch and a rolling car sprays some (damage.ts). How it moves (owner): DRIVEN THROUGH, a
// puddle spreads a little the way the wheel was going (a chance per pass onto the next cell
// ahead); WATER SPREADS IT - oil next to water has a 50:50 chance a second to run into that wet
// cell (oil floats on water: the cell becomes oil). Each spread is a generation weaker
// (cell.oilGen), so a spill grows a few cells and stops.
import { deckShiftOf } from "./deckwear.ts";
import { getCell, wearDirty, wearKey, wearMap, WEAR_CELL } from "./wear.ts";
import { fieldCoverAt } from "./coverfield.ts";
import { PASS } from "./pass.ts";
import { noteLiquid } from "../liquidqueue.ts";
import { isLiquidCover } from "./wet.ts";
import { WEATHER, weatherRuns } from "./weather.ts";
import { FIX } from "../core/fixes.ts";
import { fadePiece, liquidDiluted, liquidDries } from "./liquids.ts";
import { clearStain, isStain, setSoaked, soakedFor } from "./soak.ts";
import type { WearCell } from "./types.ts";

// the ground that soaks oil up (no cover, no grip lost)
const SOAKS = new Set(['sand', 'gravel', 'dirt', 'mud', 'thickMud', 'grassLong', 'bush', 'trap']);
// SOAKING (?fluidsoak): the ground a liquid soaks into, and the seconds its stain takes to go (the
// quickest the loosest and driest; the packed, sodden and cold ground holds it longest). The stain
// is one wear cell holding the liquid with no spread left (oilGen 1), the ground's own grip.
export const SOAK_S: Record<string, number> = {
  sand: 8, gravel: 10, salt: 14, dirt: 14, grassShort: 20, grass: 20, grassLong: 20, bush: 20,
  mud: 28, thickMud: 32, packedSnow: 36, snow: 36, trap: 8,
};
/** How far a spill on soft ground spreads, against the same spill on hard ground. */
export const SOAK_REACH = 0.6;
// generations: a crash spill spreads up to SPILL_GEN - 1 times, a sump drip DRIP_GEN - 1
export const SPILL_GEN = 3, DRIP_GEN = 2;
// a pass through an oil cell spreads it to the next cell ahead DRAG_SPREAD of the time
const DRAG_SPREAD = 0.25;
// oil next to water runs into it WATER_SPREAD of the time, checked every SPREAD_TICK_S
const WATER_SPREAD = 0.5, SPREAD_TICK_S = 1;
// a crash's damage OIL_HIT+ spills oil, likelier the bigger (OIL_P_MIN at OIL_HIT, sure at
// OIL_HIT + OIL_SPAN); a rollover impact OIL_ROLL_P of the time
const OIL_HIT = 0.2, OIL_SPAN = 0.6, OIL_P_MIN = 0.15, OIL_REACH_M = 2;
const OIL_ROLL_P = 0.25;
// a hit's drops grow with its damage: amt x OIL_PER_AMT, at most
// OIL_PATCH_MAX wear cells (1.5 m squares), by the engine's end of the car (OIL_FAR_SHARE of it
// at the far end); a roll's 1-OIL_ROLL_MAX; the drops spread over OIL_REACH_M x sqrt(count / 4) m
// a drop on a covered cell (the crash's own glass) tries again, DROP_TRIES in all: 4 tries leave
// a drop lost only about (covered share)^4 of the time, with no long loop
export const DROP_TRIES = 4;
const OIL_PATCH_MAX = 8, OIL_PER_AMT = 8, OIL_FAR_SHARE = 0.5, OIL_ROLL_MAX = 3;
// OIL WEARS AWAY (owner): each time oil would spread (driven through, beside water) it spreads
// OIL_SPREAD_SHARE of the time and the cell's oil wears away to nothing the rest, so a spill
// thins out and goes in the end
const OIL_SPREAD_SHARE = 0.75;
// rain above MILK_RAIN (0..1) washes a milk cell away MILK_WASH of the time each SPREAD_TICK_S
const MILK_RAIN = 0.05, MILK_WASH = 0.35;

let tickS = 0;
// the oil cells, for the water spreading (checked against the wear map: a reset drops them)
const oilCells = new Set<WearCell>();


/**
 * Oil lands at a point: bare ground (or water) in that wear cell becomes oil; soaking ground takes
 * it in; snow and ice keep it under them.
 * @param x world x, m
 * @param y world y, m
 * @param gen how many more times it can spread, + 1
 * @param kind the liquid: oil, or a tanker's fuel or milk (physics/cargo.ts)
 * @returns true when the cell is oil now
 */
export function spillOil(x: number, y: number, gen: number, kind = 'oil'): boolean {
  return oilCell(getCell(Math.floor(x / WEAR_CELL), Math.floor(y / WEAR_CELL), true), gen, kind);
}

/** A car as the spills read it. */
interface SpillCar { x?: number; y?: number; vx: number; vy: number; crossing?: number }

/**
 * Oil round a car: count cells within OIL_REACH_M of it.
 * @param car the car
 * @param count cells
 * @param rnd the random source
 */
function spillPatch(car: SpillCar, count: number, rnd: () => number): void {
  const spread = OIL_REACH_M * Math.sqrt(count / 4) * soakReachAt(car.x || 0, car.y || 0);
  // (on a bridge or in a tunnel, its own ground: world/deckwear.ts)
  const fromX = (car.x || 0) + deckShiftOf(car);
  let isLanded = false;
  for (let i = 0; i < count; i++) {
    for (let attempt = 0; attempt < DROP_TRIES; attempt++) {
      const angle = rnd() * Math.PI * 2, reach = rnd() * spread;
      const landed = spillOil(fromX + Math.cos(angle) * reach,
        (car.y || 0) + Math.sin(angle) * reach, SPILL_GEN);
      if (landed) {
        isLanded = true;
        break;
      }
    }
  }
  // (for the sound, only when a patch landed: audioliquid.ts)
  if (isLanded) noteLiquid({ kind: 'oilspill', car, x: car.x || 0, y: car.y || 0 });
}

/**
 * A hard hit (damage.ts hit) may spill oil: likelier and more the bigger.
 * @param car the car
 * @param amt the hit's damage
 * @param rnd the random source
 * @param engineShare 0..1: how much of the hit landed at the engine's end of the car
 */
export function crashOil(
  car: SpillCar, amt: number, rnd: () => number, engineShare = 1,
): void {
  if (amt < OIL_HIT) return;
  if (rnd() >= Math.min(1, OIL_P_MIN + (amt - OIL_HIT) / OIL_SPAN)) return;
  const most = Math.min(OIL_PATCH_MAX, amt * OIL_PER_AMT)
    * (OIL_FAR_SHARE + (1 - OIL_FAR_SHARE) * engineShare);
  spillPatch(car, Math.max(1, Math.ceil(most * (0.5 + 0.5 * rnd()))), rnd);
}

/**
 * A rollover impact (damage.ts hitRoll) may spray a little oil.
 * @param car the car
 */
export function rollOil(car: SpillCar): void {
  if (Math.random() >= OIL_ROLL_P) return;
  spillPatch(car, 1 + Math.floor(Math.random() * OIL_ROLL_MAX),
    Math.random);
}

/**
 * Makes a wear cell oil (see spillOil).
 * @param cell the wear cell, or null
 * @param gen its generation
 * @param kind the liquid (oil, fuel, milk)
 * @returns true when the cell is oil now
 */
function oilCell(cell: WearCell | null, gen: number, kind = 'oil'): boolean {
  if (!cell || cell.fixed) return false;
  if (SOAK_S[cell.base] && (!cell.cover || isStain(cell))) {
    return stainCell(cell, kind);
  }
  if (SOAKS.has(cell.base)) return false;
  if (isLiquidCover(cell.cover)) {
    cell.oilGen = Math.max(cell.oilGen || 0, gen);
    return true;
  }
  if (cell.cover && cell.cover !== 'wet') return false;
  cell.cover = kind;
  cell.oilGen = gen;
  cell.standing = true;
  cell.dry = 0;
  cell.scrub = 0;
  cell.passes = 0;
  cell.current = kind;
  wearDirty.push(cell);
  oilCells.add(cell);
  return true;
}

/**
 * A liquid soaking into soft ground: the cell holds the stain, with no spread left.
 * @param cell the wear cell
 * @param kind the liquid
 * @returns true (the cell is a stain now)
 */
function stainCell(cell: WearCell, kind: string): boolean {
  setSoaked(cell, 0);
  if (isStain(cell) && cell.cover === kind) return true;
  cell.cover = kind;
  cell.oilGen = 1;
  cell.standing = true;
  cell.dry = 0;
  cell.scrub = 0;
  cell.passes = 0;
  cell.current = kind;
  wearDirty.push(cell);
  oilCells.add(cell);
  return true;
}

/**
 * How far a spill reaches from a place, against hard ground's: SOAK_REACH on soft ground.
 * @param x world x, m
 * @param y world y, m
 * @returns the share, 0..1
 */
export function soakReachAt(x: number, y: number): number {
  const cell = getCell(Math.floor(x / WEAR_CELL), Math.floor(y / WEAR_CELL), true);
  return cell && !cell.cover && SOAK_S[cell.base] ? SOAK_REACH : 1;
}

/**
 * A tyre's pass through an oil cell (wear.ts passCell): by chance the oil spreads to the next
 * cell the way the wheel was going.
 * @param cell the oil cell
 */
export function passOilCell(cell: WearCell): void {
  if (Math.random() >= DRAG_SPREAD || wearsAway(cell) || (cell.oilGen || 0) <= 1) return;
  const length = Math.hypot(PASS.dx, PASS.dy);
  if (length < 1e-6) return;
  const aheadX = (cell.cx + 0.5) * WEAR_CELL + (PASS.dx / length) * WEAR_CELL;
  const aheadY = (cell.cy + 0.5) * WEAR_CELL + (PASS.dy / length) * WEAR_CELL;
  spillOil(aheadX, aheadY, cell.oilGen! - 1, cell.cover!);
}

/**
 * Whether the cell at (cellX, cellY) holds water: the tyres' water, or the field's.
 * @param cellX column
 * @param cellY row
 * @returns the cell when it is water, else null
 */
function waterCellAt(cellX: number, cellY: number): WearCell | null {
  const cell = wearMap.get(wearKey(cellX, cellY));
  if (cell) return cell.cover === 'wet' ? cell : null;
  const isWet = fieldCoverAt((cellX + 0.5) * WEAR_CELL, (cellY + 0.5) * WEAR_CELL) === 'wet';
  return isWet ? getCell(cellX, cellY, true) : null;
}

const NEIGHBOURS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
/**
 * One oil cell next to water: a 50:50 chance its oil runs into one wet neighbour.
 * @param cell the oil cell
 */
function spreadIntoWater(cell: WearCell): void {
  const wet: WearCell[] = [];
  for (const [stepX, stepY] of NEIGHBOURS) {
    const near = waterCellAt(cell.cx + stepX, cell.cy + stepY);
    if (near) wet.push(near);
  }
  if (!wet.length || Math.random() >= WATER_SPREAD) return;
  if (wearsAway(cell) || (cell.oilGen || 0) <= 1) return;
  oilCell(wet[Math.floor(Math.random() * wet.length)], cell.oilGen! - 1, cell.cover!);
}

/**
 * A spread's other outcome: by chance the cell's oil wears away to nothing.
 * @param cell the oil cell
 * @returns true when it wore away (no spread)
 */
function wearsAway(cell: WearCell): boolean {
  if (Math.random() < OIL_SPREAD_SHARE) return false;
  dropLiquid(cell);
  return true;
}

/**
 * Takes a spilled liquid off its cell: the ground shows.
 * @param cell the liquid cell (changed in place)
 */
function dropLiquid(cell: WearCell): void {
  cell.cover = null;
  cell.oilGen = 0;
  cell.current = cell.base;
  wearDirty.push(cell);
  oilCells.delete(cell);
}

/**
 * Whether a spilled liquid cell fades this tick: with ?oneliquid by the shared rules (it dries by
 * its evaporation in a dry spell, rain dilutes it slowly); else only milk, by the rain's wash.
 * @param cell the liquid cell
 * @returns true when it faded
 */
function fadesAway(cell: WearCell): boolean {
  if (FIX.oneliquid) {
    const kind = cell.cover!;
    const gone = WEATHER.rain > 0 ? liquidDiluted(kind, SPREAD_TICK_S)
      : weatherRuns() && liquidDries(kind, WEATHER.trackC, SPREAD_TICK_S);
    return gone && fadePiece(cell);
  }
  return cell.cover === 'milk' && WEATHER.rain > MILK_RAIN && Math.random() < MILK_WASH;
}

/**
 * The oil a physics step: once a SPREAD_TICK_S, oil next to water spreads into it.
 * @param dt the step, s
 */
export function stepOil(dt: number): void {
  if (!oilCells.size) return;
  tickS += dt;
  if (tickS < SPREAD_TICK_S) return;
  tickS = 0;
  for (const cell of [...oilCells]) {
    if (!isLiquidCover(cell.cover) || wearMap.get(wearKey(cell.cx, cell.cy)) !== cell) {
      oilCells.delete(cell);
      continue;
    }
    if (isStain(cell)) {
      setSoaked(cell, soakedFor(cell) + SPREAD_TICK_S);
      if (soakedFor(cell) >= (SOAK_S[cell.base] || SPREAD_TICK_S)) {
        clearStain(cell);
        dropLiquid(cell);
      }
      continue;
    }
    if (fadesAway(cell)) {
      dropLiquid(cell);
      continue;
    }
    spreadIntoWater(cell);
  }
}
