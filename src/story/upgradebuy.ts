// story/upgradebuy.ts - BUYING AND SELLING PARTS IN THE STORY GARAGE (?storymoney; docs/specs/
// upgrades.md "Prices"): a part costs the agreed upgrade price from your money, is written to the
// owned car's levels and into the BARCLUNKS list; taking one off sells it back for a share of
// what it cost. No DOM: node tests it (tools/storysavecheck.mjs). The share is a PROPOSAL.
import { stockLevels } from '../carlevels.ts';
import type { StatName } from '../carlevels.ts';
import { stepPrice, upgradePrice } from '../upgradeprice.ts';
import { moveMoney } from './bank.ts';
import type { OwnedCar, StorySave } from './save.ts';

// the share of its price a part sells back for (taking it off); a PROPOSAL, less than it cost
export const SELL_BACK_SHARE = 0.5;
// pounds: each level's sell-back is rounded to this
const SELL_ROUND = 5;
// the first level that has a price (level 1 is the floor, not a step)
const FIRST_STEP_LEVEL = 2;

/** What changing a part does with the money: buy (pay), sell (paid) or nothing. */
export interface PartQuote { kind: 'buy' | 'sell' | 'none'; pounds: number }

/**
 * The money a level change moves. Up from the fitted level costs the agreed price; down sells the
 * parts above the car's stock level back for a share of that price (nothing under stock: a part
 * the car was built with is not yours to sell).
 * @param carId the model
 * @param stat the stat
 * @param fitted the level fitted now
 * @param chosen the level picked
 * @returns the quote
 */
export function partQuote(carId: string, stat: StatName, fitted: number,
  chosen: number): PartQuote {
  const price = upgradePrice(carId, stat, fitted, chosen);
  if (price !== null) return { kind: 'buy', pounds: price };
  const stock = stockLevels(carId)?.[stat] ?? fitted;
  let pounds = 0;
  // (each level taken off pays its own share of what that step cost)
  for (let level = Math.max(chosen, stock) + 1; level <= fitted; level++) {
    if (level < FIRST_STEP_LEVEL) continue;
    pounds += Math.round(stepPrice(carId, stat, level) * SELL_BACK_SHARE / SELL_ROUND) * SELL_ROUND;
  }
  return pounds > 0 ? { kind: 'sell', pounds } : { kind: 'none', pounds: 0 };
}

/**
 * The car a garage change goes to: the first car you own of the model (the one the garage shows).
 * @param save the save
 * @param carId the model
 * @returns the owned car, or undefined
 */
export const ownedOfModel = (save: StorySave, carId: string): OwnedCar | undefined =>
  save.owned.find((car) => car.carId === carId);

/**
 * Fits a level on the owned car: a buy takes the price (never into debt), a sell-back pays out;
 * either is a BARCLUNKS line, and the car's level is kept in the save.
 * @param save the save, changed in place
 * @param change which part
 * @param change.carId the model
 * @param change.stat the stat
 * @param change.chosen the level to fit
 * @param change.carName the car's name for the payment line (make and model only)
 * @returns the quote that was done, or null (no such car, nothing to do, or too dear)
 */
export function fitPart(save: StorySave,
  change: { carId: string; stat: StatName; chosen: number; carName: string }): PartQuote | null {
  const car = ownedOfModel(save, change.carId);
  if (!car) return null;
  const quote = partQuote(change.carId, change.stat, car.levels[change.stat], change.chosen);
  if (quote.kind === 'none' || (quote.kind === 'buy' && quote.pounds > save.money)) return null;
  const name = change.carName.split(' ').slice(0, 2).join(' ');
  const part = change.stat.toUpperCase();
  moveMoney(save, quote.kind === 'buy' ? `${part} level ${change.chosen} - ${name}`
    : `Sold ${part} ${car.levels[change.stat]} - ${name}`,
  quote.kind === 'buy' ? -quote.pounds : quote.pounds);
  car.levels[change.stat] = change.chosen;
  return quote;
}
