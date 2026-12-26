// upgradeprice.ts - WHAT AN UPGRADE COSTS (docs/specs/upgrades.md "Prices"). A level
// step's price is the step's base (an everyday car's ENGINE) x the stat's share x the car's
// multiplier, from its real-world value (owner 12-02, AGREED: carvalues.ts, docs/specs/
// car-values.md): (its used value / VALUE_AT_ONE_GBP) ^ VALUE_EXPONENT, x PARTS_STEP where its
// parts are notably cheap or dear - an everyday £4k car x1, the F1 car's £10m x8. Shown in the TEST
// garage, never charged; Story's BUY and the repair bill reuse it.
import { carClassOf } from './carclass.ts';
import { LEVEL_MAX, type StatName } from './carlevels.ts';
import { CAR_VALUES, ROAD_VALUES } from './carvalues.ts';
import type { CarValue } from './carvalues.ts';
import { isRoadVersion } from './roadversions.ts';

// £: an everyday car's ENGINE step to level 2, and to level 10 (the owner's scale: "start around
// £220 and can go up to like 10-20k"); the steps between rise by the same ratio each level
const FIRST_STEP_GBP = 220, LAST_STEP_GBP = 15000;
const FIRST_PRICED_LEVEL = 2;
const STEP_RATIO = (LAST_STEP_GBP / FIRST_STEP_GBP) ** (1 / (LEVEL_MAX - FIRST_PRICED_LEVEL));

// each stat's share of the ENGINE price: performance parts dear, panels and servicing cheaper
const STAT_SHARE: Record<StatName, number> = {
  engine: 1, drivetrain: 0.7, suspension: 0.6, body: 0.5, quality: 0.5,
};

/** A car's price multiplier, and its BODY's (a race car's panels are cheap). */
export interface PriceTier { name: string; scale: number; bodyScale: number }

// £: the used value priced at x1 (an everyday car), and the exponent the value is scaled by (the
// F1 car's £10m at x8: ln 8 / ln(10m / 4k) = 0.27)
const VALUE_AT_ONE_GBP = 4000, VALUE_EXPONENT = 0.27;
// the multiplier's step where a car's parts are notably cheap or dear
const PARTS_STEP = { cheap: 0.9, dear: 1.1 };
// the class families whose cars are race cars (rally, RX, GT3, touring, drift, hill climb), BODY
// at most x1: a race car's panels are cheap
const RACE_FAMILIES = new Set(['rally', 'rx', 'gt', 'touring', 'drift', 'hillclimb']);

/**
 * Whether a car is a race car whose panels are cheap (a road version is its road car).
 * @param carId the roster id
 * @returns true for one
 */
function isRaceBuild(carId: string): boolean {
  const carClass = carClassOf(carId);
  return !!carClass && !isRoadVersion(carId)
    && (RACE_FAMILIES.has(carClass.family) || carClass.type === 'Trophy truck');
}

/**
 * A car's value (a road version's: its road car's).
 * @param carId the model
 * @returns the value, or undefined when the table has none
 */
export function carValueOf(carId: string): CarValue | undefined {
  const base = String(carId).split('#')[0];
  return (isRoadVersion(base) ? ROAD_VALUES[base] : undefined) ?? CAR_VALUES[base];
}

/**
 * A car's price multiplier, from its value (a car with none - one under test before its value is
 * in - x1).
 * @param carId the roster id (an AI's "id#n" too)
 * @returns its multiplier, and its BODY's
 */
export function priceTier(carId: string): PriceTier {
  const base = String(carId).split('#')[0];
  const value = carValueOf(carId);
  if (!value) return { name: 'no value', scale: 1, bodyScale: 1 };
  const scale = (value.used / VALUE_AT_ONE_GBP) ** VALUE_EXPONENT
    * (value.parts ? PARTS_STEP[value.parts] : 1);
  return { name: value.parts ? 'parts ' + value.parts : 'by value', scale,
    bodyScale: isRaceBuild(base) ? Math.min(scale, 1) : scale };
}

/**
 * Rounds a price to what a garage would ask: £5s under £100, £10s under £1,000, £50s above.
 * @param pounds the raw price, £
 * @returns the price, £
 */
export function roundPrice(pounds: number): number {
  const unit = pounds < 100 ? 5 : pounds < 1000 ? 10 : 50;
  return Math.round(pounds / unit) * unit;
}

/**
 * One level step's price: from the level below to this one.
 * @param carId the roster id
 * @param stat the stat
 * @param level the level stepped up to (2-10)
 * @returns the price, £
 */
export function stepPrice(carId: string, stat: StatName, level: number): number {
  const carTier = priceTier(carId);
  const scale = stat === 'body' ? carTier.bodyScale : carTier.scale;
  const base = FIRST_STEP_GBP * STEP_RATIO ** (level - FIRST_PRICED_LEVEL);
  return roundPrice(base * STAT_SHARE[stat] * scale);
}

/**
 * The price of going from the fitted level to the chosen one: each step's price summed. A level
 * at or below the fitted one has none (a downgrade is free, with no refund).
 * @param carId the roster id
 * @param stat the stat
 * @param fitted the level fitted now
 * @param chosen the level picked
 * @returns the price, £, or null for none
 */
export function upgradePrice(carId: string, stat: StatName, fitted: number,
  chosen: number): number | null {
  if (chosen <= fitted) return null;
  let total = 0;
  for (let level = Math.max(fitted + 1, FIRST_PRICED_LEVEL); level <= chosen; level++) {
    total += stepPrice(carId, stat, level);
  }
  return total;
}
