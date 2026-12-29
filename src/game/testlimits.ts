// game/testlimits.ts - TEST MODE RACE LIMITS (?testlimits): the four limits the Test setup's rows
// set (menu/limitrow.ts) and the rivals' builds under them. Today every Test rival races a stock
// car; with limits each is built up toward them as a Story field is: the quicker the driver, the
// nearer the limit (story/fieldblend.ts buildParts, the career's last rows), the slower, the less
// far from stock. The levels are fixed through aiupgrades.ts aiLevelsFor (the event-spec seam)
// and put on the car as any AI build is (applyAiLevels); the car plans its corners for the grip
// its SUSPENSION gives it, as a race build does.
import { LEVEL_MAX, LEVEL_MIN, stockLevels } from '../carlevels.ts';
import type { CarLevels } from '../carlevels.ts';
import type { EventLimit } from '../story/events.ts';
import { aiLevelsFor, applyAiLevels } from './aiupgrades.ts';
import type { EventSpec } from './aiupgrades.ts';
import { aiTraits } from '../ai/traits.ts';
import { tuneOf } from '../ai/tune.ts';
import { climbOfSkill } from '../story/careerramp.ts';
import { buildParts } from '../story/fieldblend.ts';
import { FIX } from '../core/fixes.ts';
import { classMates } from '../carclass.ts';
import { figureOf, raisedUnder } from '../story/ownlimits.ts';
import { shared } from './state.ts';
import type { GameCar } from './state.ts';

/** The stats a Test limit sets, in the garage's order. */
export const LIMIT_KEYS = ['engine', 'body', 'suspension', 'drivetrain'] as const;

/** The highest level of each limited stat, 1 to 10. */
export type LimitLevels = Record<(typeof LIMIT_KEYS)[number], number>;

/** The setup's limits, and (?ownlimits) whether each rival is held to its car's even pace. */
export type TestLimits = LimitLevels & { even?: boolean };

// the evened caps, kept (a figure costs a few ms on a phone)
const EVEN_CAPS = new Map<string, LimitLevels>();

/**
 * The limits one rival's car is built to when the field is EVEN PACE (?ownlimits): the setup's
 * limits cut down, per car, to the levels that bring it to the pool's middle car's pace at them
 * (story/ownlimits.ts); a car quicker than that as sold stays at stock.
 * @param carId the roster id
 * @param limits the setup's limits
 * @param pool the cars the field is dealt from
 * @returns this car's limits
 */
export function evenCapsOf(carId: string, limits: TestLimits, pool: readonly string[]):
  LimitLevels {
  const key = [carId, ...LIMIT_KEYS.map((stat) => limits[stat]), ...pool].join('/');
  const known = EVEN_CAPS.get(key);
  if (known) return known;
  const caps = Object.fromEntries(LIMIT_KEYS.map((stat) => [stat, limits[stat]])) as EventLimit;
  const figures = pool.map((entry) => {
    const levels = raisedUnder(entry, 'tarmac', caps, Infinity);
    return levels ? figureOf(entry, levels, 'tarmac') : NaN;
  }).filter((each) => each > 0).sort((one, two) => one - two);
  const target = figures[figures.length >> 1] ?? Infinity;
  const levels = raisedUnder(carId, 'tarmac', caps, target);
  const stock = stockLevels(carId);
  const own = Object.fromEntries(LIMIT_KEYS.map((stat) => [stat,
    levels && stock ? Math.max(stock[stat], levels[stat]) : limits[stat]])) as LimitLevels;
  EVEN_CAPS.set(key, own);
  return own;
}

// the rep whose build spread a Test field uses (the career's last row: the front cars near the
// limit, the slowest at about 0.7 of the way from stock to it); Test has no rep of its own
const SPREAD_REP = 900;

// the parts worked out for one field: kept while its dials, size and seed stay the same
let kept: { tune: object; count: number; seed: number; diff: number;
  parts: number[] } | null = null;

/**
 * How far from stock to the limit each place's car is built: a driver's place on the career climb
 * decides it, the quickest of the field standing at 1.
 * @param count the field's size
 * @param seed the deal's seed
 * @returns each place's part, 0..1
 */
export function fieldParts(count: number, seed: number): number[] {
  const diff = shared.aiDiff, tune = shared.aiTune || tuneOf(diff);
  if (kept && kept.tune === tune && kept.count === count && kept.seed === seed
    && kept.diff === diff) return kept.parts;
  const points = Array.from({ length: count },
    (unused, place) => climbOfSkill(diff, aiTraits(diff, place, count, seed, tune).skill));
  const top = Math.max(1e-6, ...points);
  const parts = buildParts(SPREAD_REP, points.map((point) => point / top))
    .map((part) => Math.max(0, Math.min(1, part)));
  kept = { tune, count, seed, diff, parts };
  return parts;
}

/**
 * A car's levels for a field under limits: each limited stat from its stock level toward the limit
 * by the place's part, never over the limit (a stock level above it comes down to it).
 * @param carId the roster id
 * @param limits the limits
 * @param part the place's part, 0..1
 * @param place the car's place in the field (the seam's index)
 * @param seed the deal's seed
 * @returns the levels, or null for a fixed-spec car
 */
export function limitedLevels(carId: string, limits: TestLimits, part: number, place: number,
  seed: number): CarLevels | null {
  const stock = stockLevels(carId);
  if (!stock) return null;
  const spec: EventSpec = {};
  for (const stat of LIMIT_KEYS) {
    const level = Math.round(stock[stat] + part * (limits[stat] - stock[stat]));
    const fixed = Math.max(LEVEL_MIN, Math.min(limits[stat], LEVEL_MAX, level));
    spec[stat] = [fixed, fixed];
  }
  return aiLevelsFor(carId, spec, seed, place);
}

/**
 * Builds a Test rival under the race's limits (called as the field is made, before the stock
 * build's own).
 * @param car the AI car
 * @param carId its roster id
 * @param seed the deal's seed
 * @param place its place in the field
 * @returns the levels it races at, or null (no limits set: it is built as before)
 */
export function limitedBuildFor(car: GameCar, carId: string, seed: number, place: number):
  CarLevels | null {
  const set = shared.aiLimits;
  if (!set) return null;
  const limits = FIX.ownlimits && set.even
    ? evenCapsOf(carId, set, shared.aiPool ?? classMates(carId)) : set;
  const parts = fieldParts(shared.aiCount, seed);
  const levels = limitedLevels(carId, limits, parts[place] ?? 1, place, seed);
  if (!levels) return null;
  applyAiLevels(car, carId, levels);
  // (it plans its corners for the grip its suspension gives it, as a race build does)
  if (car.mods.gripLat !== 1) car.spec.planGrip = car.mods.gripLat;
  return levels;
}
