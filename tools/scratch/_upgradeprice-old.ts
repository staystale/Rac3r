// upgradeprice.ts - WHAT AN UPGRADE COSTS (?upgradeprice; docs/specs/upgrades.md "Prices"). A level
// step's price is the step's base (an everyday car's ENGINE) x the stat's share x the car's tier,
// the tier scaling with the car's real-world cost: cheap cars have cheap parts, expensive and race
// cars dear ones. Shown in the TEST garage, never charged; Story's BUY and the repair bill reuse
// it.
import { carClassOf } from '../../src/carclass.ts';
import { LEVEL_MAX, type StatName } from '../../src/carlevels.ts';

// £: an everyday car's ENGINE step to level 2, and to level 10 (the owner's scale: "start around
// £220 and can go up to like 10-20k"); the steps between rise by the same ratio each level
const FIRST_STEP_GBP = 220, LAST_STEP_GBP = 15000;
const FIRST_PRICED_LEVEL = 2;
const STEP_RATIO = (LAST_STEP_GBP / FIRST_STEP_GBP) ** (1 / (LEVEL_MAX - FIRST_PRICED_LEVEL));

// each stat's share of the ENGINE price: performance parts dear, panels and servicing cheaper
const STAT_SHARE: Record<StatName, number> = {
  engine: 1, drivetrain: 0.7, suspension: 0.6, body: 0.5, quality: 0.5,
};

/** A car's price tier: its multiplier, and its BODY's (a race car's panels are cheap). */
export interface PriceTier { name: string; scale: number; bodyScale: number }
const tier = (name: string, scale: number, bodyScale = scale): PriceTier =>
  ({ name, scale, bodyScale });
export const PRICE_TIERS = {
  banger: tier('banger', 0.5),
  everyday: tier('everyday', 1),
  commercial: tier('commercial', 1.2),
  hot: tier('hot', 1.5),
  performance: tier('performance', 2),
  race: tier('race', 3, 1),
  supercar: tier('supercar', 3.5),
  pinnacle: tier('pinnacle', 8),
};

// the class families whose cars are race cars (rally, RX, GT3, touring, drift, hill climb) or
// the top of motorsport (single-seaters, prototypes, the Naffcar)
const RACE_FAMILIES = new Set(['rally', 'rx', 'gt', 'touring', 'drift', 'hillclimb']);
const PINNACLE_FAMILIES = new Set(['single', 'proto', 'oval']);
// the road types by cost: the work vehicles, and the costly ones
const COMMERCIAL_TYPES = new Set(['Van', 'Bus', 'Truck', 'Tractor']);
const PERFORMANCE_TYPES = new Set(['Muscle', 'Lightweight']);
// cars whose class does not say their cost (owner 12-01): the Celica GT-Four, the AE86 and the
// Escort RS2000 are hot / sports cars (the MX-5 beside the AE86 stays everyday: "they are cheap
// in real life")
const TIER_OF_CAR: Record<string, keyof typeof PRICE_TIERS> = {
  'silica-st205': 'hot', 'truenoh-ae86': 'hot', 'escourt-rs2000': 'hot',
};

/**
 * A road car's tier by its type and band (carclass.ts): the old city cars bangers, the Sport
 * bands and the 2.0-and-over hatches hot, the big sports cars and saloons performance.
 * @param type the class's type
 * @param band the class's band
 * @returns the tier
 */
function roadTier(type: string, band: string): PriceTier {
  if (type === 'Supercar') return PRICE_TIERS.supercar;
  if (COMMERCIAL_TYPES.has(type)) return PRICE_TIERS.commercial;
  if (band.endsWith('City')) return PRICE_TIERS.banger;
  const isBig = band.startsWith('over 2.0');
  if (PERFORMANCE_TYPES.has(type) || (isBig && (type === 'Sports' || type === 'SUV'))
    || (isBig && band.endsWith('Sport'))) return PRICE_TIERS.performance;
  if (band.endsWith('Sport') || (type === 'Hatch' && (band === '2.0 L' || isBig)))
    return PRICE_TIERS.hot;
  return PRICE_TIERS.everyday;
}

/**
 * A car's price tier, from its class (a car in no class - one still under test, its switch
 * off - is everyday).
 * @param carId the roster id
 * @returns the tier
 */
export function priceTier(carId: string): PriceTier {
  const own = TIER_OF_CAR[String(carId).split('#')[0]];
  if (own) return PRICE_TIERS[own];
  const carClass = carClassOf(carId);
  if (!carClass) return PRICE_TIERS.everyday;
  const { family, type, band } = carClass;
  if (PINNACLE_FAMILIES.has(family)) return PRICE_TIERS.pinnacle;
  // the folkrace cars, BriSCA stock cars and grass-track specials: scrapyard builds
  if (family === 'stock' || type === 'Folkrace') return PRICE_TIERS.banger;
  if (RACE_FAMILIES.has(family) || type === 'Trophy truck') return PRICE_TIERS.race;
  if (type === 'Tractor') return PRICE_TIERS.commercial;
  return family === 'road' ? roadTier(type, band) : PRICE_TIERS.everyday;
}

/**
 * Rounds a price to what a garage would ask: £5s under £100, £10s under £1,000, £50s above.
 * @param pounds the raw price, £
 * @returns the price, £
 */
function roundPrice(pounds: number): number {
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
