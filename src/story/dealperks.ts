// story/dealperks.ts - WHAT A SPONSOR'S DISCOUNT DOES TO A PRICE (?deals; two plain rules, owner
// 12-28): DISCOUNTS DO NOT ADD UP (the best one counts, so the 50 % top stays), and WHAT YOU BOUGHT
// ON A DISCOUNT NEVER SELLS FOR MORE THAN YOU PAID, sale bonuses included. The record of what was
// paid is OwnedCar.paid (story/save.ts); story/carworth.ts reads it when a part is sold back and
// when a car is sold. Nothing in the shops calls these yet (the discount step does). No DOM.
import { saleCap, standingOffer } from './carworth.ts';
import { DEAL_TYPES } from './dealdata.ts';
import type { LiveDeal } from './dealoffers.ts';
import type { OwnedCar } from './save.ts';

/** What a price is for: the deals whose words name it. */
export type PerkTarget = 'tyre' | 'partworn' | 'car' | 'part' | 'repair';

// the deal codes that cut a price, by what the price is for (the part or repair named by the deal
// is matched by the caller through partMatches)
const CODES: Record<PerkTarget, string[]> = { tyre: ['T1'], partworn: ['T6'], car: ['M2', 'D5'],
  part: ['P1', 'M3'], repair: ['P2'] };

/** @returns the deal's discount, percent, when it names this target (and part), else 0 */
function discountOf(deal: LiveDeal, target: PerkTarget, part: string): number {
  if (!CODES[target].includes(deal.code) || DEAL_TYPES[deal.code].reward !== 'discount') return 0;
  const names = deal.param === 'all' || deal.param === '' || deal.param === part;
  return target === 'part' || target === 'repair' ? (names ? deal.value : 0) : deal.value;
}

/**
 * The discount a purchase gets: the BEST live deal's, never a sum.
 * @param deals the live deals
 * @param target what is bought
 * @param part the part's name for a part or repair ('engine', 'body' ...)
 * @param who the maker (cars, parts) or tyre brand the price is of, when the deal is a brand's own
 * @returns the percent and the brand giving it (0 and '' for none)
 */
export function bestDiscount(deals: LiveDeal[], target: PerkTarget, part = '', who = ''):
  { percent: number; brand: string } {
  let best = { percent: 0, brand: '' };
  for (const deal of deals) {
    // (a make's parts and cars, a brand's tyres: only the sponsor's own; who '' = any)
    if (who && ['M2', 'M3', 'T1'].includes(deal.code) && deal.brand !== who) continue;
    const percent = discountOf(deal, target, part);
    if (percent > best.percent) best = { percent, brand: deal.brand };
  }
  return best;
}

/** @returns a list price less a percent, to whole pounds (never above the list price) */
export const priceAfter = (list: number, percent: number): number => Math.min(list,
  Math.round(list * (1 - percent / 100)));

/**
 * Writes down what was paid for a car or a part when a discount was used (nothing is written for
 * a full-price buy, and an old record of that spot is removed).
 * @param car the owned car, changed in place
 * @param key 'car' or the part and level ('engine3')
 * @param paid pounds paid
 * @param list the list price
 */
export function notePaid(car: OwnedCar, key: string, paid: number, list: number): void {
  const record = { ...(car.paid ?? {}) };
  if (paid < list) record[key] = paid;
  else delete record[key];
  if (Object.keys(record).length) car.paid = record;
  else delete car.paid;
}

/**
 * What a buyer would pay for a car with a sale bonus: the offer plus the bonus, but the bonus never
 * lifts a sale above what the car and its parts cost (a car with no record of its price gets no
 * bonus), and a car bought on a discount never sells for more than was paid.
 * @param car the car
 * @param bonusPercent the sale bonus (CASH 4 CLUNKERS and the like), percent
 * @returns pounds
 */
export function saleWithBonus(car: OwnedCar, bonusPercent: number): number {
  const base = standingOffer(car), cost = saleCap(car, 'bought');
  if (!(bonusPercent > 0) || cost === Infinity) return base;
  return Math.min(saleCap(car), Math.max(base, Math.min(base * (1 + bonusPercent / 100), cost)));
}

/** @returns the percent a live sale bonus (D2, T2) adds to a sale: the best one, else 0 */
export const saleBonusOf = (deals: LiveDeal[], code: 'D2' | 'T2'): number => Math.max(0,
  ...deals.filter((deal) => deal.code === code).map((deal) => deal.value));
