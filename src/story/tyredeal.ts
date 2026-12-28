// story/tyredeal.ts - WHAT A SPONSOR'S TYRE DEAL DOES TO A SET'S PRICE (?deals): T1 takes a share
// off a new set of the sponsor's own brand (the best deal counts, never a sum), T5 gives its free
// new sets (a gift set never sells), T6 takes a share off SPUM's part-worns, T2 adds a share to
// what a used set sells for. Pure: the shops (story/tyrebuy.ts, story/spum.ts) call these. No DOM.
import { tyreOf } from '../cars.ts';
import { bestDiscount, priceAfter } from './dealperks.ts';
import { sponsorOfTyre } from './dealpay.ts';
import type { LiveDeal } from './dealoffers.ts';

/** What a set costs the player now. */
export interface SetQuote {
  price: number;   // pounds to pay
  list: number;   // the list price
  percent: number;   // the discount taken off (100: a free set)
  brand: string;   // the sponsor giving it ('' for none)
  isFree: boolean;   // one of a T5 deal's free sets (the set is a gift: it never sells)
}

/** @returns the sponsor id of a tyre's brand */
export const brandOfSet = (tyreId: string): string => sponsorOfTyre(tyreOf(tyreId).brand);

/** @returns the live T5 deal that still has a free set for this tyre, if any */
export const freeSetDeal = (deals: LiveDeal[], tyreId: string): LiveDeal | undefined =>
  deals.find((deal) => deal.code === 'T5' && deal.brand === brandOfSet(tyreId)
    && (deal.taken || 0) < Math.round(deal.value));

/**
 * The price of a new set of a tyre.
 * @param deals the live deals
 * @param tyreId the tyre
 * @param list the list price, pounds
 * @returns the quote
 */
export function newSetQuote(deals: LiveDeal[], tyreId: string, list: number): SetQuote {
  const free = freeSetDeal(deals, tyreId);
  if (free) return { price: 0, list, percent: 100, brand: free.brand, isFree: true };
  const best = bestDiscount(deals, 'tyre', '', brandOfSet(tyreId));
  return { price: priceAfter(list, best.percent), list, percent: best.percent,
    brand: best.brand, isFree: false };
}

// pounds: the least SPUM asks for a part-worn (it never sells back for less than this)
const PART_WORN_FLOOR = 5;

/**
 * The price of one of SPUM's part-worns on a T6 deal.
 * @param deals the live deals
 * @param asking SPUM's asking price, pounds
 * @returns the quote (never under the floor, so it cannot sell back for more)
 */
export function partWornQuote(deals: LiveDeal[], asking: number): SetQuote {
  const best = bestDiscount(deals, 'partworn');
  return { price: Math.min(asking, Math.max(PART_WORN_FLOOR, priceAfter(asking, best.percent))),
    list: asking, percent: best.percent, brand: best.brand, isFree: false };
}

/** @returns the percent a T2 deal adds to what a used set sells for (the best one, else 0) */
export const setSellBonus = (deals: LiveDeal[]): number => Math.max(0, ...deals.filter(
  (deal) => deal.code === 'T2').map((deal) => deal.value));
