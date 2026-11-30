// menu/statrows.ts - WHAT EACH UPGRADE STAT SHOWS (?upgrades; the agreed garage, owner 11-03 and
// 11-30): per stat its name, a line on what it does, its icon, and its rows - each a measured
// number for the car at given levels (the stock table, carstats.ts; at other levels the garage's
// own measurement, upgrades.ts levelFigures, by driving it) or a level's exact effect (D's
// carlevels.ts levelMods). The stats whose levels are not built yet (SUSPENSION, BODY: step 2;
// QUALITY: step 3) show their stock numbers, marked COMING - no invented effects.
import { ROSTER, fittedTyre } from '../cars.ts';
import { makeCar } from '../vehicle.ts';
import { CAR_STATS } from '../carstats.ts';
import {
  levelMods, levelsOf, peakPowerKw, stockLevels, STAT_NAMES, FAULTS_PER_RACE, LEVEL_MIN,
  type CarLevels, type StatName,
} from '../carlevels.ts';
import { measureLaunch, type LaunchFigures } from '../carmeasure.ts';
import { FIX } from '../core/fixes.ts';
import type { Menu } from '../menu.ts';

/** One stat as the screens show it. */
export interface StatInfo { stat: StatName; title: string; what: string; isBuilt: boolean }

// in the agreed garage's order; isBuilt: its levels change the car today (docs/specs/upgrades.md)
export const STATS: StatInfo[] = [
  { stat: 'engine', title: 'ENGINE', what: 'Power: top speed and acceleration.', isBuilt: true },
  { stat: 'drivetrain', title: 'DRIVETRAIN', what: 'Quicker gear changes, lighter spinning parts.',
    isBuilt: true },
  { stat: 'suspension', title: 'SUSPENSION', what: 'Usable grip; how much bumps steer you.',
    isBuilt: false },
  { stat: 'body', title: 'BODY', what: 'How easily it is hurt, and its weight.', isBuilt: false },
  { stat: 'quality', title: 'QUALITY', what: 'Random faults: leaks, punctures, power losses.',
    isBuilt: FIX.faults },
];

/** A row's number: its value (null while measuring), its unit, its decimals, its direction. */
export interface StatRow {
  name: string; value: number | string | null; unit: string; decimals: number;
  isLowerBetter?: boolean; also?: string;
}

// the speed units' factor (km/h to mph)
const MPH_PER_KPH = 0.621371;

/** What a row needs: the car, its levels, its measured figures there, the units. */
interface RowCtx { carId: string; levels: CarLevels | null;
  figures: { topKph?: number | null; zeroTo100?: number | null }; isMph: boolean }

/**
 * The speed row in the game's units.
 * @param kph km/h, or null while measuring
 * @param isMph the units are mph
 * @returns the row
 */
function speedRow(kph: number | null | undefined, isMph: boolean): StatRow {
  const value = kph == null ? null : Math.round(isMph ? kph * MPH_PER_KPH : kph);
  return { name: 'TOP SPEED', value,
    unit: isMph ? 'MPH' : 'KM/H', decimals: 0 };
}

/**
 * A stat's rows for a car at some levels (null: a fixed-spec car, as built).
 * @param ctx the car, its levels and its figures there
 * @param stat the stat
 * @param gripShare the fitted tyres' grip over the stock set's
 * @returns the rows
 */
function rowsFor(ctx: RowCtx, stat: StatName, gripShare: number): StatRow[] {
  const spec = makeCar(ctx.carId).spec, stock = CAR_STATS[ctx.carId] || {};
  const mods = levelMods(ctx.carId, ctx.levels);
  const zeroTo100 = { name: '0-100 KM/H', value: ctx.figures.zeroTo100 ?? null, unit: 'S',
    decimals: 1, isLowerBetter: true };
  if (stat === 'engine') {
    return [{ name: 'POWER', value: peakPowerKw(spec.curve) * mods.power, unit: 'KW', decimals: 0 },
      speedRow(ctx.figures.topKph, ctx.isMph), { ...zeroTo100, also: 'DRIVETRAIN' }];
  }
  if (stat === 'drivetrain') {
    return [{ name: 'GEAR CHANGE', value: spec.shiftTime * mods.shiftTime, unit: 'S', decimals: 2,
      isLowerBetter: true }, { ...zeroTo100, also: 'ENGINE' },
    { name: 'DRIVE', value: stock.drive ?? null, unit: '', decimals: 0 }];
  }
  if (stat === 'suspension') {
    return [{ name: 'GRIP', value: stock.gripG == null ? null : stock.gripG * gripShare, unit: 'G',
      decimals: 2, also: 'TYRES' },
    { name: '100-0 BRAKING', value: stock.brake100 ?? null, unit: 'M', decimals: 1,
      isLowerBetter: true }];
  }
  if (stat === 'quality' && ctx.levels) {
    // ?faults: the agreed faults a race at this QUALITY (carlevels.ts FAULTS_PER_RACE)
    return [{ name: 'FAULTS A RACE', value: FAULTS_PER_RACE[ctx.levels.quality - LEVEL_MIN],
      unit: '', decimals: 2, isLowerBetter: true }];
  }
  if (stat === 'body') {
    return [{ name: 'WEIGHT', value: stock.massKg ?? null, unit: 'KG', decimals: 0 }];
  }
  return [];
}

/**
 * A stat's rows for a car at the given levels, with its measured figures there.
 * @param menu the menu context (the units, the fitted tyres)
 * @param carId the car
 * @param stat the stat
 * @param levels the levels (null: fixed spec)
 * @param figures its top speed and 0-100 at those levels (null while measuring)
 * @returns the rows
 */
export function statRows(menu: Menu, carId: string, stat: StatName, levels: CarLevels | null,
  figures: { topKph?: number | null; zeroTo100?: number | null }): StatRow[] {
  const car = ROSTER.find((row) => row.id === carId)!;
  const gripShare = fittedTyre(car, (menu.profile.tyres || {})[carId]).grip.tarmac
    / fittedTyre(car).grip.tarmac;
  const isMph = !!menu.api.units && menu.api.units.mph();
  return rowsFor({ carId, levels, figures, isMph }, stat, gripShare);
}

/**
 * A row's number as shown (… while it is measured).
 * @param row the row
 * @returns the text
 */
export function rowText(row: StatRow): string {
  if (row.value == null) return '…';
  if (typeof row.value === 'string') return row.value;
  return row.value.toFixed(row.decimals) + (row.unit ? ' ' + row.unit : '');
}

/**
 * Whether a number moved for the better, the worse, or not at all against another.
 * @param row the row now
 * @param ref the same row elsewhere (stock, or the level shown)
 * @returns 1 better, -1 worse, 0 the same or not comparable
 */
export function rowTrend(row: StatRow, ref: StatRow): number {
  if (typeof row.value !== 'number' || typeof ref.value !== 'number') return 0;
  const step = 0.5 * 10 ** -row.decimals;
  if (Math.abs(row.value - ref.value) < step) return 0;
  return (row.value > ref.value) !== !!row.isLowerBetter ? 1 : -1;
}

// the garage's figures for a car at its levels, measured once (key: the car and its levels);
// 'pending' while its run goes
const FIGURES = new Map<string, LaunchFigures | 'pending'>();

/**
 * Runs a measurement a slice at a time, between frames, so the menu never stalls.
 * @param run the measurement
 * @param done called with its figures
 */
function runSliced(run: Generator<void, LaunchFigures>, done: (figures: LaunchFigures) => void) {
  const slice = () => {
    const next = run.next();
    if (next.done) done(next.value);
    else setTimeout(slice, 0);
  };
  setTimeout(slice, 0);
}

/**
 * The garage's top speed and 0-100 for a car AT ITS LEVELS (?upgrades): measured by driving it
 * (carmeasure.ts, as tools/carstats.mjs measures the stock ones). Nothing at stock (the garage's
 * saved figures stand); nothing yet while the run goes (onReady repaints when it is done).
 * @param saved the profile's saved levels
 * @param carId the car
 * @param onReady called once its figures are measured
 * @returns the figures, or nothing to change
 */
export function levelFigures(saved: Record<string, Partial<CarLevels>> | undefined, carId: string,
  onReady: () => void): Partial<LaunchFigures> {
  const stock = stockLevels(carId), levels = levelsOf(carId, (saved || {})[carId]);
  if (!FIX.upgrades || !stock || !levels) return {};
  if (STAT_NAMES.every((stat) => levels[stat] === stock[stat])) return {};
  const key = carId + ':' + STAT_NAMES.map((stat) => levels[stat]).join(',');
  const known = FIGURES.get(key);
  if (known && known !== 'pending') return known;
  if (!known) {
    FIGURES.set(key, 'pending');
    runSliced(measureLaunch(carId, levelMods(carId, levels)), (figures) => {
      FIGURES.set(key, figures);
      onReady();
    });
  }
  return { topKph: undefined, zeroTo100: undefined };
}
