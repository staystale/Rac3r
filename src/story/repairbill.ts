// story/repairbill.ts - THE REPAIR BILL (?storycosts; owner 12-22): what a car's damage costs to
// put right. Four parts can be hurt (engine, body, suspension, quality); a wrecked part costs
// REPAIR_SHARE of its upgrade price at the car's level, a part hurt a little costs in proportion,
// and a part at its stock level a share of the car's value. Tyres are
// not in it (they are bought). No DOM: node tests it (tools/storysavecheck.mjs).
import { stockLevels } from '../carlevels.ts';
import type { CarLevels, StatName } from '../carlevels.ts';
import { carValueOf, upgradePrice } from '../upgradeprice.ts';

// the parts a wreck can hurt, in the order of a car's hurt shares
export const HURT_STATS: StatName[] = ['engine', 'body', 'suspension', 'quality'];
// the share of a part's upgrade price a wrecked part costs (agreed)
export const REPAIR_SHARE = 0.4;
// a wrecked stock part costs this share of the car's value (the owner's), never under BASE_PART_GBP
// pounds; only above VALUE_FULL pounds (the works race cars, worth millions) the rest counts at
// the lower share, as one smashed front would else cost more than the top prize of the career
const VALUE_SHARE = 0.06, VALUE_FULL = 250000, VALUE_SHARE_ABOVE = 0.005;
export const BASE_PART_GBP = 20;
// pounds: the least any damage costs, and the summed hurt (0-4) that counts as damage
const LEAST_BILL_GBP = 5, HURT_SHOWS = 0.01;
// pounds: a bill is rounded to this
const BILL_ROUND = 5;
// the mean body damage (0-1) at which the body counts as wrecked: the AI's own "too injured"
// line (damage.ts tooInjured)
const BODY_WRECK = 0.6;
// the corners a car has (a wing or a window each), and the parts a "part gone" mask holds: a wing
// or door a corner and the two bumpers (world/debris.ts)
const CORNERS = 4, PARTS = 6;

/** What the repair bill reads of a car's damage (the fields damage.ts keeps). */
export interface DamageRead {
  dmg?: number[]; engSeized?: boolean; engPowerK?: number; wheelOff?: boolean[];
  suspOff?: number[]; partsOff?: number; glassOut?: number;
}

/**
 * The bits set in a number (a damage mask).
 * @param mask the mask
 * @returns how many
 */
function bitsIn(mask: number): number {
  let count = 0;
  for (let bit = 0; bit < PARTS; bit++) if (mask & (1 << bit)) count++;
  return count;
}

/**
 * How hurt each of the four parts is, 0 (whole) to 1 (wrecked): the engine by seizing or the
 * power its heat left, the body by the mean corner damage against a wreck, the suspension by the
 * corners with a wheel off or a leg gone, the quality by the panels and glass gone.
 * @param car the car's damage fields
 * @returns the four shares, in HURT_STATS order
 */
export function hurtOf(car: DamageRead): number[] {
  const dmg = car.dmg ?? [0, 0, 0, 0];
  const engine = car.engSeized ? 1 : 1 - (car.engPowerK ?? 1);
  const body = dmg.reduce((sum, each) => sum + each, 0) / dmg.length / BODY_WRECK;
  let legs = 0;
  for (let corner = 0; corner < CORNERS; corner++)
    if (car.wheelOff?.[corner] || (car.suspOff?.[corner] ?? 0) > 0) legs++;
  const trim = (bitsIn(car.partsOff ?? 0) + bitsIn(car.glassOut ?? 0)) / (2 * CORNERS);
  return [engine, body, legs / CORNERS, trim].map((share) => Math.min(1, Math.max(0, share)));
}

/**
 * The bigger of two sets of hurt shares, part by part.
 * @param first one set (may be shorter or missing)
 * @param second another
 * @returns the four largest
 */
export const mostHurt = (first: number[] | undefined, second: number[]): number[] =>
  second.map((share, part) => Math.max(share, first?.[part] ?? 0));

/**
 * What a wrecked part at its stock level costs.
 * @param carId the model
 * @returns pounds
 */
export function stockPartCost(carId: string): number {
  const used = carValueOf(carId)?.used ?? 0;
  return Math.max(BASE_PART_GBP, VALUE_SHARE * Math.min(used, VALUE_FULL)
    + VALUE_SHARE_ABOVE * Math.max(0, used - VALUE_FULL));
}

/**
 * The cost of the hurt, in pounds: each part's share of the larger of the stock cost and 40 % of
 * the
 * price of the car's level of that part (the steps bought above the car's stock level), rounded
 * to £5.
 * @param carId the model
 * @param levels the car's levels
 * @param hurt the four shares, in HURT_STATS order
 * @returns pounds
 */
export function repairCost(carId: string, levels: CarLevels, hurt: number[]): number {
  let total = 0;
  const base = stockPartCost(carId);
  const stock = stockLevels(carId) ?? levels;
  HURT_STATS.forEach((stat, part) => {
    const price = upgradePrice(carId, stat, stock[stat], levels[stat]) ?? 0;
    total += (hurt[part] ?? 0) * Math.max(base, REPAIR_SHARE * price);
  });
  const isHurt = hurt.reduce((sum, share) => sum + share, 0) > HURT_SHOWS;
  const bill = Math.round(total / BILL_ROUND) * BILL_ROUND;
  return isHurt ? Math.max(LEAST_BILL_GBP, bill) : bill;
}
