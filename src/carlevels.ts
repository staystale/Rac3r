// carlevels.ts - UPGRADE LEVELS (?upgrades; the design and the table's source: docs/specs/
// upgrades.md, TODO.md H). Every car but the purpose-built ones has the five agreed stats -
// ENGINE, BODY, SUSPENSION, DRIVETRAIN, QUALITY - each at a level 1-10 on the owner's ladder
// (1-2 banger, 2-4 road / modded, 4-6 race spec, 6-8 pro, 8-10 extreme). A car as sold is its own
// STOCK level on each (STOCK_LEVELS) and drives exactly as its roster row; below it the car is
// worn, above it upgraded. A level reaches the physics only through the mods seam (cars.ts Mods,
// CLAUDE.md sim rule 4): ENGINE -> power, the speed limiter and the final drive (geared for the
// power); DRIVETRAIN -> the gear change and the drivetrain's inertia. BODY, SUSPENSION and QUALITY
// come with the later steps.
import { ROSTER, type Mods, type Curve } from './cars.ts';

/** The five agreed stats. */
export type StatName = 'engine' | 'body' | 'suspension' | 'drivetrain' | 'quality';
export const STAT_NAMES: StatName[] = ['engine', 'body', 'suspension', 'drivetrain', 'quality'];
/** A car's level on each stat, 1-10. */
export type CarLevels = Record<StatName, number>;
/** The lowest and highest level. */
export const LEVEL_MIN = 1, LEVEL_MAX = 10;

// THE STOCK LEVELS, [engine, body, suspension, drivetrain, quality] (docs/specs/upgrades.md):
// ENGINE by power to weight, BODY by weight for size (road) or the shell (race builds),
// SUSPENSION / DRIVETRAIN by the car's chassis and box, QUALITY by age. A car not here is fixed
// spec (purpose-built: F1, F2, the prototypes, the RX Lite, the Naffcar, the BriSKA F2, the
// Autograss Special, the trophy truck, the E36 Peak).
const STOCK_LEVELS: Record<string, number[]> = {
  'hatch-fwd': [5, 3, 4, 4, 8], 'hatch-rwd': [7, 3, 4, 4, 8], 'saloon-rwd': [5, 3, 3, 3, 8],
  'wrz-awd': [6, 3, 4, 4, 8], 'estate-4x4': [6, 3, 4, 4, 8], 'muscle-rwd': [6, 3, 3, 3, 7],
  'rally-4x4': [8, 8, 8, 8, 8], 'tractor': [3, 3, 3, 3, 8], 'mini-fwd': [4, 3, 4, 4, 7],
  'lambo-awd': [7, 3, 5, 5, 8], 'mikra-r1': [5, 5, 6, 6, 8], 'kit-2l': [7, 7, 8, 7, 8],
  'rx-super': [8, 8, 8, 8, 8], 'drift-s13': [8, 6, 7, 7, 8], 'porch-gt3r': [8, 8, 8, 8, 8],
  'seven-420r': [7, 4, 5, 5, 8], 'transfit-van': [3, 3, 3, 3, 8], 'civvic-btcc': [7, 8, 8, 8, 8],
  'defunder-110': [3, 2, 3, 3, 8], 'focust-st': [6, 3, 4, 4, 8], 'cleo-cup': [6, 6, 7, 7, 8],
  'cleo-rs200': [5, 3, 4, 4, 8], 'transfit-lwb': [3, 3, 3, 3, 8], 'transfit-swb': [3, 3, 3, 3, 8],
  'routemonster': [3, 3, 3, 3, 7], 'saxo-kit': [7, 7, 7, 7, 8], 'strange-l322': [4, 2, 3, 3, 8],
  'saxo-vtr': [4, 3, 4, 4, 8], 'tesla-m3': [7, 3, 3, 3, 8], 'bmv-m4gt3': [8, 8, 8, 8, 8],
  'toyoter-corolla': [7, 8, 8, 8, 8], 'seat-ibiza': [3, 3, 3, 3, 8], 'ordi-a4': [3, 3, 3, 3, 8],
  'transfit-custom': [3, 3, 3, 3, 8], 'skool-bus': [3, 3, 3, 3, 8],
  'scanyah-r450': [3, 3, 3, 3, 8], 'fiester-mk7': [3, 3, 3, 3, 8], 'coarsa-c': [3, 3, 3, 3, 8],
  'pollo-6r': [3, 3, 3, 3, 8], 'ashtray-j': [3, 3, 3, 3, 8], 'cashcow-j11': [3, 3, 3, 3, 8],
  'yawris-xp90': [3, 3, 3, 3, 8], 'pugoat-106': [3, 4, 3, 3, 7], 'sportsage-ql': [4, 3, 3, 3, 8],
  'octayevia-mk3': [4, 4, 3, 3, 8], 'sprintah-w906': [3, 3, 3, 3, 8],
  'mxfiver-na': [4, 4, 4, 4, 7], 'em3-e46': [7, 3, 4, 4, 8], 'lanced-evo6': [6, 3, 4, 4, 7],
  'civvic-fk8': [7, 3, 4, 4, 8], 'truenoh-ae86': [5, 4, 4, 4, 7], 'novice-gte': [4, 4, 4, 4, 7],
  'gulf-mk2': [4, 4, 4, 4, 7], 'escourt-rs2000': [4, 4, 4, 4, 7], 'silica-st205': [6, 3, 4, 4, 7],
  'sierrah-cossie': [5, 3, 4, 4, 7], 'pugoat-205': [5, 4, 4, 4, 7],
  'cinq-gtturbo': [5, 4, 4, 4, 7], 'sixcento-kit': [5, 5, 6, 6, 8],
  'sharade-gtti': [5, 5, 6, 6, 8], 'adumb-r2': [6, 6, 7, 6, 8], 'pugoat-208r4': [6, 6, 7, 6, 8],
  'swiff-s1600': [6, 7, 7, 7, 8], 'pumah-s1600': [6, 7, 7, 7, 8], 'meggarn-maxi': [7, 7, 8, 7, 8],
  'coupay-kit': [7, 7, 8, 7, 8], 'flabia-r5': [7, 7, 8, 8, 8], 'delta-integrale': [7, 7, 8, 8, 8],
  'lunchia-037': [7, 8, 8, 8, 8], 'ordi-s1rx': [8, 8, 8, 8, 8], 'citrone-ds3rx': [8, 8, 8, 8, 8],
  'volvoh-c30rx': [8, 8, 8, 8, 8], 'citrone-c2s16': [7, 7, 7, 7, 8],
  'larder-kalina': [6, 7, 7, 7, 8], 'fyat-puntos16': [6, 7, 7, 7, 8],
  'volvoh-240folk': [4, 5, 4, 3, 7], 'sarb-900folk': [4, 5, 4, 3, 7],
  'volvoh-740folk': [4, 5, 4, 3, 7], 'citrone-2cv': [3, 3, 3, 3, 7], 'fyat-126': [3, 3, 3, 3, 7],
  'trabunt-601': [3, 3, 3, 3, 7], 'fjord-kar': [3, 3, 3, 3, 7], 'honder-jass': [3, 3, 3, 3, 8],
  'darcia-sandyro': [3, 4, 3, 3, 8], 'kiya-seed': [4, 3, 3, 3, 8], 'madza-free': [3, 3, 3, 3, 8],
  'suzooki-capuchino': [3, 3, 4, 4, 7], 'honder-beet': [3, 3, 4, 4, 7],
  'dyehatsu-copenn': [3, 3, 4, 4, 8], 'suzooki-jimminy': [3, 3, 3, 3, 8],
};

// THE RACE BUILDS a road car's levels reach, where both are in the roster (road id -> build id):
// the build's power at its ENGINE level anchors the road car's climb to it
const RACE_BUILDS: Record<string, string> = {
  'saxo-vtr': 'saxo-kit', 'cleo-rs200': 'cleo-cup', 'fiester-mk7': 'rx-super',
  'civvic-fk8': 'civvic-btcc',
};

// ENGINE: the power to weight each level stands for, kW/t (the middle of the ladder's bands:
// 3 under 70, 4 70-95, 5 95-130, 6 130-165, 7 165-250, 8 250-370); above 8 the headroom, each
// level HEADROOM_SHARE of the 7 -> 8 step (a little gentler, as agreed)
const ENGINE_KW_PER_TONNE = [55, 82, 112, 147, 205, 310];
const LADDER_FROM = 3, PRO_LEVEL = 8;
export const HEADROOM_SHARE = 0.8;
// the share of its power a worn engine keeps at level 1 (a banger: a little slower; between
// level 1 and the car's stock, in steps)
const WORN_POWER = 0.8;
// DRIVETRAIN: the gear change's time and the drivetrain's inertia by level, against an everyday
// level-3 box (a sequential race box at 8 changes in under a third of the time); level 1 a worn,
// notchy box
const SHIFT_BY_LEVEL = [1.3, 1.15, 1, 0.85, 0.7, 0.55, 0.42, 0.3, 0.24, 0.2];
const INERTIA_BY_LEVEL = [1.1, 1.05, 1, 0.95, 0.9, 0.85, 0.8, 0.75, 0.72, 0.7];

/**
 * A car's stock levels, or null for a fixed-spec car.
 * @param carId the roster id (an AI's "id#n" too)
 * @returns the levels
 */
export function stockLevels(carId: string): CarLevels | null {
  const row = STOCK_LEVELS[String(carId).split('#')[0]];
  if (!row) return null;
  return Object.fromEntries(STAT_NAMES.map((stat, i) => [stat, row[i]])) as CarLevels;
}

/**
 * A car's levels: its stock, with the saved ones over it (whole, 1-10).
 * @param carId the roster id
 * @param saved the levels the garage saved for it, if any
 * @returns the levels, or null for a fixed-spec car
 */
export function levelsOf(carId: string, saved?: Partial<CarLevels> | null): CarLevels | null {
  const stock = stockLevels(carId);
  if (!stock) return null;
  for (const stat of STAT_NAMES) {
    const level = saved && saved[stat];
    if (typeof level === 'number' && Number.isFinite(level)) {
      stock[stat] = Math.min(LEVEL_MAX, Math.max(LEVEL_MIN, Math.round(level)));
    }
  }
  return stock;
}

/**
 * The ENGINE ladder's power to weight at a level (3 and up), kW/t.
 * @param level the level
 * @returns kW/t
 */
function ladderKwPerTonne(level: number): number {
  if (level <= PRO_LEVEL) return ENGINE_KW_PER_TONNE[Math.max(LADDER_FROM, level) - LADDER_FROM];
  const top = ENGINE_KW_PER_TONNE[PRO_LEVEL - LADDER_FROM];
  const step = top / ENGINE_KW_PER_TONNE[PRO_LEVEL - 1 - LADDER_FROM];
  return top * step ** (HEADROOM_SHARE * (level - PRO_LEVEL));
}

/**
 * A stat below its stock: from the worn value at level 1 up to 1 at the stock level.
 * @param level the level
 * @param stock the stock level
 * @param worn the value at level 1
 * @returns the multiplier
 */
function wornShare(level: number, stock: number, worn: number): number {
  if (stock <= LEVEL_MIN) return 1;
  return worn + (1 - worn) * (level - LEVEL_MIN) / (stock - LEVEL_MIN);
}

/**
 * A torque curve's peak power, kW.
 * @param curve the curve, [rpm, Nm]
 * @returns kW
 */
export function peakPowerKw(curve: Curve): number {
  let best = 0;
  for (const [rpm, torqueNm] of curve) best = Math.max(best, torqueNm * rpm * Math.PI / 30e3);
  return best;
}

/** The mods the levels set. */
export type LevelMods = Pick<Mods, 'power' | 'topLimit' | 'shiftTime' | 'inertia' | 'finalDrive'>;

/** A road car's race build as an ENGINE anchor: its level and its power over the road car's. */
interface EngineAnchor { level: number; ratio: number }

/**
 * ENGINE: the power multiplier at a level. Below stock the engine is worn; above it the car climbs
 * the ladder (its race build's own power at that build's level where it has one), the headroom
 * above level 8 a little gentler.
 * @param stock the car's stock ENGINE level
 * @param level the level
 * @param anchor its race build, if any (a level above stock)
 * @returns the multiplier (1 at stock)
 */
export function enginePowerAt(stock: number, level: number, anchor?: EngineAnchor | null): number {
  if (level === stock) return 1;
  if (level < stock) return wornShare(level, stock, WORN_POWER);
  if (anchor && anchor.level > stock) {
    if (level <= anchor.level) return anchor.ratio ** ((level - stock) / (anchor.level - stock));
    return anchor.ratio * ladderKwPerTonne(level) / ladderKwPerTonne(anchor.level);
  }
  return ladderKwPerTonne(level) / ladderKwPerTonne(stock);
}

/**
 * DRIVETRAIN: a multiplier of a ladder at a level against the car's stock (worn below stock).
 * @param ladder the values by level, 1-10
 * @param stock the stock level
 * @param level the level
 * @returns the multiplier (1 at stock)
 */
function drivetrainAt(ladder: number[], stock: number, level: number): number {
  if (level === stock) return 1;
  if (level < stock) return wornShare(level, stock, ladder[0] / ladder[LADDER_FROM - 1]);
  return ladder[level - 1] / ladder[stock - 1];
}

/**
 * The ENGINE anchor of a road car with a race build in the roster.
 * @param carId the road car's id
 * @returns the anchor, or null
 */
function engineAnchor(carId: string): EngineAnchor | null {
  const buildId = RACE_BUILDS[carId];
  const buildLevels = buildId ? stockLevels(buildId) : null;
  const curveOf = (rosterId: string) => ROSTER.find((row) => row.id === rosterId)?.curve;
  const roadCurve = curveOf(carId), buildCurve = buildId ? curveOf(buildId) : null;
  if (!buildLevels || !roadCurve || !buildCurve) return null;
  return { level: buildLevels.engine, ratio: peakPowerKw(buildCurve) / peakPowerKw(roadCurve) };
}

/**
 * The mods a car's ENGINE and DRIVETRAIN levels set: power, the speed limiter (lifted above
 * stock: an upgrade takes the maker's limiter off), the gear change and the inertia. A fixed-spec
 * car, or one at stock, gets 1 (as built) on each.
 * @param carId the roster id
 * @param levels its levels (null: fixed spec)
 * @returns the mods
 */
export function levelMods(carId: string, levels: CarLevels | null): LevelMods {
  const base = String(carId).split('#')[0], stock = stockLevels(base);
  if (!levels || !stock) return { power: 1, topLimit: 1, shiftTime: 1, inertia: 1, finalDrive: 1 };
  const power = enginePowerAt(stock.engine, levels.engine, engineAnchor(base));
  return {
    power,
    topLimit: levels.engine > stock.engine ? Infinity : 1,
    shiftTime: drivetrainAt(SHIFT_BY_LEVEL, stock.drivetrain, levels.drivetrain),
    inertia: drivetrainAt(INERTIA_BY_LEVEL, stock.drivetrain, levels.drivetrain),
    // geared for the engine: a top speed held by power goes as its cube root, so the final drive
    // is made taller by that much (the car still tops out where its stock one did, at the power)
    finalDrive: power > 1 ? power ** (-1 / 3) : 1,
  };
}
