// story/upgradebuy.ts - BUYING AND SELLING PARTS IN THE STORY GARAGE (?storymoney; docs/specs/
// upgrades.md "Prices"): a part costs the agreed upgrade price from your money, is written to the
// owned car's levels and into the BARCLUNKS list; taking one off sells it (story/carworth.ts says
// for how much). No DOM: node tests it (tools/storysavecheck.mjs).
import type { StatName } from '../carlevels.ts';
import { upgradePrice } from '../upgradeprice.ts';
import { moveMoney } from './bank.ts';
import { partPay } from './carworth.ts';
import { carOfModel } from './save.ts';
import { ROSTER } from '../cars.ts';
import { stepPrice } from '../upgradeprice.ts';
import { bestDiscount, notePaid, priceAfter } from './dealperks.ts';
import type { LiveDeal } from './dealoffers.ts';
import type { OwnedCar, StorySave } from './save.ts';

// the first level that has a price (level 1 is the floor, not a step)
const FIRST_STEP_LEVEL = 2;

/** What changing a part does with the money: buy (pay), sell (paid) or nothing. */
export interface PartQuote {
  kind: 'buy' | 'sell' | 'none';
  pounds: number;
  // a buy on a sponsor's discount: the list price and the cut that was taken
  cut?: { list: number; percent: number; brand: string };
}

/**
 * The money a level change moves. Up from the fitted level costs the agreed price; down sells
 * every level taken off, the ones the car came with too.
 * @param car the owned car
 * @param stat the stat
 * @param chosen the level picked
 * @returns the quote
 */
export function partQuote(car: OwnedCar, stat: StatName, chosen: number,
  deals: LiveDeal[] = []): PartQuote {
  const fitted = car.levels[stat], price = upgradePrice(car.carId, stat, fitted, chosen);
  if (price !== null) {
    const maker = ROSTER.find((row) => row.id === car.carId)?.maker ?? '';
    const best = bestDiscount(deals, 'part', stat, maker);
    if (best.percent <= 0) return { kind: 'buy', pounds: price };
    let paid = 0;
    for (let level = Math.max(fitted + 1, FIRST_STEP_LEVEL); level <= chosen; level++) {
      paid += priceAfter(stepPrice(car.carId, stat, level), best.percent);
    }
    return { kind: 'buy', pounds: paid, cut: { list: price, percent: best.percent,
      brand: best.brand } };
  }
  if (chosen >= fitted) return { kind: 'none', pounds: 0 };
  let pounds = 0;
  for (let level = Math.max(FIRST_STEP_LEVEL, chosen + 1); level <= fitted; level++) {
    pounds += partPay(car, stat, level);
  }
  return { kind: 'sell', pounds };
}

/** The car a garage change goes to: the one of the model the garage shows. */
export const ownedOfModel = carOfModel;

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
  const quote = partQuote(car, change.stat, change.chosen, save.deals?.live);
  if (quote.kind === 'none' || (quote.kind === 'buy' && quote.pounds > save.money)) return null;
  const name = change.carName.split(' ').slice(0, 2).join(' ');
  const part = change.stat.toUpperCase();
  moveMoney(save, quote.kind === 'buy' ? `${part} level ${change.chosen} - ${name}`
    : `Sold ${part} ${car.levels[change.stat]}-${change.chosen} - ${name}`,
  quote.kind === 'buy' ? -quote.pounds : quote.pounds);
  notePaidLevels(car, change.stat, change.chosen, quote);
  car.levels[change.stat] = change.chosen;
  return quote;
}

/**
 * Writes down what each level cost where a sponsor's discount was used (a full-price level, or a
 * level taken off, clears its record), so nothing bought on a discount sells for more.
 * @param car the owned car, changed in place
 * @param stat the part
 * @param chosen the level fitted now
 * @param quote the quote that was done
 */
function notePaidLevels(car: OwnedCar, stat: StatName, chosen: number, quote: PartQuote): void {
  const fitted = car.levels[stat];
  for (let level = Math.min(fitted, chosen) + 1; level <= Math.max(fitted, chosen); level++) {
    if (quote.kind === 'buy' && quote.cut) {
      const list = stepPrice(car.carId, stat, level);
      notePaid(car, stat + level, priceAfter(list, quote.cut.percent), list);
    } else notePaid(car, stat + level, 0, 0);
  }
}
