// menu/statrows.ts - WHAT EACH UPGRADE STAT SHOWS (the agreed garage, owner 11-03 and
// 11-30): per stat its name, a line on what it does, its icon, and its rows - each a measured
// number for the car at given levels (the stock table, carstats.ts; at other levels the garage's
// own measurement, upgrades.ts levelFigures, by driving it) or a level's exact effect (D's
// carlevels.ts levelMods; SUSPENSION and BODY's through carchassis.ts). A stat whose levels are not
// built shows greyed, COMING - no invented effects.
import { ROSTER, fittedTyre } from '../cars.ts';
import { makeCar } from '../vehicle.ts';
import { CAR_STATS } from '../carstats.ts';
import {
  levelMods, levelsOf, peakPowerKw, stockLevels, STAT_NAMES, FAULTS_PER_RACE, LEVEL_MIN,
  rallyBuildSpec, hasRallyBox, type CarLevels, type StatName,
} from '../carlevels.ts';
import { measureLaunch, type LaunchFigures } from '../carmeasure.ts';
import { isRoadVersion } from '../roadversions.ts';
import { pickedRef } from './buildpick.ts';
import { tyreSetOf } from './storycars.ts';
import type { Menu } from '../menu.ts';

/** One stat as the screens show it: its icon's file (null: none yet - an empty slot). */
export interface StatInfo { stat: StatName; title: string; what: string; isBuilt: boolean;
  icon: string | null }

// ENGINE, DRIVETRAIN, SUSPENSION and BODY's icons: the owner's own art (owner-art/upgrades, cut to
// 96 x 96 PNGs by tools/scratch/_upgradeicons.mjs, as the pit icons)
const ICON_DIR = 'assets/upgrades/';

// in the agreed garage's order; isBuilt: its levels change the car today (docs/specs/upgrades.md)
export const STATS: StatInfo[] = [
  { stat: 'engine', title: 'ENGINE', what: 'Power: top speed and acceleration.', isBuilt: true,
    icon: ICON_DIR + 'engine.png' },
  { stat: 'drivetrain', title: 'DRIVETRAIN', what: 'Quicker gear changes, lighter spinning parts.',
    isBuilt: true, icon: ICON_DIR + 'drivetrain.png' },
  { stat: 'suspension', title: 'SUSPENSION', what: 'Usable grip; how much bumps steer you.',
    isBuilt: true, icon: ICON_DIR + 'suspension.png' },
  { stat: 'body', title: 'BODY', what: 'How easily it is hurt, and its weight.', isBuilt: true,
    icon: ICON_DIR + 'body.png' },
  // (QUALITY: the pit menu's own REPAIR icon, the spanner and hammer - owner 11-30)
  { stat: 'quality', title: 'QUALITY', what: 'Random faults: leaks, punctures, power losses.',
    isBuilt: true, icon: 'assets/pit/repair.png' },
];

/**
 * A row's number: its value (null while measuring), its unit, its decimals, its direction; a score
 * out of 10 (TOUGHNESS: shown n/10 with its bar).
 */
export interface StatRow {
  name: string; value: number | string | null; unit: string; decimals: number;
  isLowerBetter?: boolean; also?: string; isScore?: boolean;
  // a worded row's order (higher better: 4WD over 2WD, a sequential box over a road one), so its
  // change counts as a gain or a loss, and the short word its GAIN shows
  rank?: number; gain?: string;
}

// TOUGHNESS out of 10, DERIVED from the damage a hit does (levelMods' damageTaken, carchassis.ts):
// an everyday 1,300 kg shell taking a hit as measured (1) scores this, half the damage twice it.
// NOT CAPPED (owner 11-30): a tractor's runs past 10 ("11.2/10, so it's super tough"), a flimsy
// car's below 1
const TOUGHNESS_AT_ONE = 5;
// what a score is out of
export const SCORE_OUT_OF = 10;

// the speed units' factor (km/h to mph)
const MPH_PER_KPH = 0.621371;

/** A car's measured figures at some levels (undefined: still measuring; null: never got there). */
type Figures = { topKph?: number | null; zeroTo100?: number | null; zeroTo60?: number | null;
  zeroTo60Mph?: number | null };

/** What a row needs: the car, its levels, its measured figures there, the units. */
interface RowCtx { carId: string; ref: string; levels: CarLevels | null; figures: Figures;
  isMph: boolean }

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
  const mods = levelMods(ctx.ref, ctx.levels);
  const zeroTo100 = launchRow(ctx.figures, ctx.isMph);
  if (stat === 'engine') {
    return [{ name: 'POWER', value: peakPowerKw(spec.curve) * mods.power, unit: 'KW', decimals: 0 },
      speedRow(ctx.figures.topKph, ctx.isMph), { ...zeroTo100, also: 'DRIVETRAIN' }];
  }
  if (stat === 'drivetrain') {
    return [{ name: 'GEAR CHANGE', value: spec.shiftTime * mods.shiftTime, unit: 'S', decimals: 2,
      isLowerBetter: true }, { ...zeroTo100, also: 'ENGINE' },
    ...(isRoadVersion(ctx.carId) ? buildRows(ctx) : [{ name: 'DRIVE', value: stock.drive ?? null,
      unit: '', decimals: 0 }])];
  }
  if (stat === 'suspension') return suspensionRows(ctx, gripShare);
  if (stat === 'body') return bodyRows(ctx);
  if (stat === 'quality' && ctx.levels) {
    // the agreed faults a race at this QUALITY (carlevels.ts FAULTS_PER_RACE)
    return [{ name: 'FAULTS A RACE', value: FAULTS_PER_RACE[ctx.levels.quality - LEVEL_MIN],
      unit: '', decimals: 2, isLowerBetter: true }];
  }
  return [];
}

/**
 * A road version's DRIVE and GEARBOX at its levels - its rally build's 4WD (the
 * conversions) and sequential box from its rally DRIVETRAIN level (carlevels.ts rallyBuildSpec).
 * @param ctx the car and its levels
 * @returns the rows
 */
function buildRows(ctx: RowCtx): StatRow[] {
  const spec = makeCar(ctx.carId).spec;
  const build = { gears: spec.gears, drive: spec.drive,
    ...(ctx.levels ? rallyBuildSpec(ctx.ref, ctx.levels) : null) };
  const isSequential = !!ctx.levels && hasRallyBox(ctx.ref, ctx.levels.drivetrain);
  const isAwd = build.drive > 0.01 && build.drive < 0.99;
  const drive = isAwd ? '4WD' : build.drive >= 0.99 ? 'FWD' : 'RWD';
  // (short words: the upgrade screen's three columns are narrow on a phone held upright)
  return [{ name: 'DRIVE', value: drive, unit: '', decimals: 0, rank: isAwd ? 2 : 1, gain: drive },
    { name: 'GEARBOX', value: build.gears.length + (isSequential ? ' SEQ' : '-SPD'), unit: '',
      decimals: 0, rank: isSequential ? 2 : 1, gain: isSequential ? 'SEQ' : 'H' }];
}

/**
 * The launch row: 0-100 KM/H, or (owner 12-01) for a car that never reaches 100 - a tractor, a
 * bus -
 * its 0-60 KM/H, measured the same way; "—" if it never reaches 60 either; "…" while measuring.
 * With MPH picked it is the 0-60 MPH, measured the same way.
 * @param figures its figures at the levels (undefined: still measuring; null: never got there)
 * @param isMph the units are mph
 * @returns the row
 */
function launchRow(figures: RowCtx['figures'], isMph: boolean): StatRow {
  if (isMph) {
    const value = figures.zeroTo60Mph === null ? '—' : figures.zeroTo60Mph ?? null;
    return { name: '0-60 MPH', unit: 'S', decimals: 1, isLowerBetter: true, value };
  }
  const row = { name: '0-100 KM/H', unit: 'S', decimals: 1, isLowerBetter: true };
  if (figures.zeroTo100 !== null) return { ...row, value: figures.zeroTo100 ?? null };
  if (figures.zeroTo60 === undefined) return { ...row, name: '0-60 KM/H', value: null };
  const value = figures.zeroTo60 === null ? '—' : figures.zeroTo60;
  return { ...row, name: '0-60 KM/H', value };
}

/**
 * SUSPENSION's rows at the levels: the usable grip (the stock measurement x the level's lateral
 * grip x the fitted tyres'), the dampers (the damping ratio), the 100-0 braking (DERIVED: the
 * stock measurement over the level's longitudinal grip).
 * @param ctx the car and its levels
 * @param gripShare the fitted tyres' grip over the stock set's
 * @returns the rows
 */
function suspensionRows(ctx: RowCtx, gripShare: number): StatRow[] {
  const spec = makeCar(ctx.carId).spec, stock = CAR_STATS[ctx.carId] || {};
  const mods = levelMods(ctx.ref, ctx.levels);
  const grip = stock.gripG == null ? null : stock.gripG * gripShare * mods.gripLat;
  return [{ name: 'GRIP', value: grip, unit: 'G', decimals: 2, also: 'TYRES' },
  { name: 'DAMPING', value: (spec.susZ ?? 0) * mods.damping, unit: '', decimals: 2 },
  brakingRow(stock.brake100 == null ? null : stock.brake100 / mods.gripLong, ctx.isMph)];
}

// how much shorter a stop from 60 mph is than one from 100 km/h: the speeds' ratio, squared
const STOP_60MPH_SHARE = (60 / MPH_PER_KPH / 100) ** 2;

/**
 * The braking row: the metres to stop from 100 KM/H, or from 60 MPH with MPH picked.
 * @param metres the stop from 100 km/h, null when it is not known
 * @param isMph the units are mph
 * @returns the row
 */
function brakingRow(metres: number | null, isMph: boolean): StatRow {
  return { name: isMph ? '60-0 BRAKING' : '100-0 BRAKING', unit: 'M', decimals: 1,
    isLowerBetter: true, value: metres === null || !isMph ? metres : metres * STOP_60MPH_SHARE };
}

/**
 * BODY's rows at the levels: TOUGHNESS out of 10 (from the damage a hit does) and the WEIGHT (the
 * stock weight x the level's); no puncture chance - punctures are QUALITY's (owner 11-30).
 * @param ctx the car and its levels
 * @returns the rows
 */
function bodyRows(ctx: RowCtx): StatRow[] {
  const stock = CAR_STATS[ctx.carId] || {}, mods = levelMods(ctx.ref, ctx.levels);
  const toughness = TOUGHNESS_AT_ONE / mods.damageTaken;
  // (one decimal: every BODY level's change shows - owner: no dead steps)
  return [{ name: 'TOUGHNESS', value: toughness, unit: '', decimals: 1, isScore: true },
    { name: 'WEIGHT', value: stock.massKg == null ? null : stock.massKg * mods.mass, unit: 'KG',
      decimals: 0, isLowerBetter: true }];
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
  figures: Figures): StatRow[] {
  const car = ROSTER.find((row) => row.id === carId)!;
  const gripShare = fittedTyre(car, tyreSetOf(menu, carId).tyre).grip.tarmac
    / fittedTyre(car).grip.tarmac;
  const isMph = !!menu.api.units && menu.api.units.mph();
  const ref = pickedRef(menu.profile, carId);
  return rowsFor({ carId, ref, levels, figures, isMph }, stat, gripShare);
}

/**
 * A row's number as shown (… while it is measured).
 * @param row the row
 * @returns the text
 */
export function rowText(row: StatRow): string {
  if (row.value == null) return '…';
  if (typeof row.value === 'string') return row.value;
  if (row.isScore) return row.value.toFixed(row.decimals) + '/' + SCORE_OUT_OF;
  return row.value.toFixed(row.decimals) + (row.unit ? ' ' + row.unit : '');
}

/**
 * Whether a number moved for the better, the worse, or not at all against another.
 * @param row the row now
 * @param ref the same row elsewhere (stock, or the level shown)
 * @returns 1 better, -1 worse, 0 the same or not comparable
 */
export function rowTrend(row: StatRow, ref: StatRow): number {
  // (a worded row with an order: its rank moved)
  if (row.rank !== undefined && ref.rank !== undefined) return Math.sign(row.rank - ref.rank);
  if (typeof row.value !== 'number' || typeof ref.value !== 'number') return 0;
  const step = 0.5 * 10 ** -row.decimals;
  if (Math.abs(row.value - ref.value) < step) return 0;
  return (row.value > ref.value) !== !!row.isLowerBetter ? 1 : -1;
}

// the garage's figures for a car at its levels, measured once (key: the car and its levels);
// while its run goes, the screens waiting for it
const FIGURES = new Map<string, LaunchFigures | Set<() => void>>();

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
 * The garage's top speed and 0-100 for a car AT ITS LEVELS: measured by driving it
 * (carmeasure.ts, as tools/carstats.mjs measures the stock ones). Nothing at stock (the garage's
 * saved figures stand); nothing yet while the run goes (every screen that asked meanwhile is
 * repainted when it is done: the upgrade screen may have asked first, and be gone by then).
 * @param saved the profile's saved levels
 * @param carId the car
 * @param onReady called once its figures are measured
 * @param ref its race version's key (none: its first)
 * @param isMph the units are mph: the 0-60 MPH is measured too, even at stock (the table has none)
 * @returns the figures, or nothing to change
 */
export function levelFigures(saved: Record<string, Partial<CarLevels>> | undefined, carId: string,
  onReady: () => void, ref: string = carId, isMph = false): Partial<LaunchFigures> {
  const stock = stockLevels(carId), levels = levelsOf(carId, (saved || {})[carId]);
  // (a fixed-spec car has no levels: only the MPH figure, which the table lacks, is measured)
  if ((!stock || !levels) && !isMph) return {};
  // (at stock the saved table stands - but a car that never reaches 100 km/h is measured for its
  // 0-60, which the table lacks)
  const isStock = !stock || !levels || STAT_NAMES.every((stat) => levels[stat] === stock[stat]);
  const hasTable = CAR_STATS[carId]?.zeroTo100 != null;
  if (isStock && !isMph && hasTable) return {};
  const key = ref + ',' + (levels ? STAT_NAMES.map((stat) => levels[stat]).join(',') : 'fixed');
  // (at stock in MPH only the 0-60 MPH is new: the table's other figures stand)
  return figuresFor(key, { carId, ref, levels, onReady }, isStock && hasTable);
}

/**
 * The figures filed under a key: the measured ones, or (a run started or joined) the waiting.
 * @param key the car and its levels
 * @param ask the car, its race version, its levels (null: fixed spec) and the repaint
 * @param ask.carId the car
 * @param ask.ref its race version's key
 * @param ask.levels its levels
 * @param ask.onReady the asking screen's repaint
 * @param onlyMph only the 0-60 MPH is new
 * @returns the figures
 */
function figuresFor(key: string, ask: { carId: string; ref: string; levels: CarLevels | null;
  onReady: () => void }, onlyMph: boolean): Partial<LaunchFigures> {
  const known = FIGURES.get(key);
  if (known && !(known instanceof Set)) return onlyMph ? { zeroTo60Mph: known.zeroTo60Mph } : known;
  if (known) known.add(ask.onReady);
  else startMeasure(key, ask.carId, ask.ref, ask.levels, ask.onReady);
  if (onlyMph) return { zeroTo60Mph: undefined };
  return { topKph: undefined, zeroTo100: undefined, zeroTo60: undefined, zeroTo60Mph: undefined };
}

/**
 * Starts a car's measurement and files it under its key; the screens that asked are repainted.
 * @param key the car and its levels
 * @param carId the car
 * @param ref its race version's key
 * @param levels its levels (null: fixed spec)
 * @param onReady the first screen's repaint
 */
function startMeasure(key: string, carId: string, ref: string, levels: CarLevels | null,
  onReady: () => void) {
  const waiting = new Set([onReady]);
  FIGURES.set(key, waiting);
  const mods = levels ? levelMods(ref, levels) : undefined;
  runSliced(measureLaunch(carId, mods, levels ? rallyBuildSpec(ref, levels) : null),
    (figures) => {
      FIGURES.set(key, figures);
      for (const repaint of waiting) repaint();
    });
}
