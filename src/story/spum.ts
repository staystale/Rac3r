// story/spum.ts - SPUM'S PART-WORNS (?storymoney): "today's choice", 4 used sets a day, each a
// random tyre from the whole range, mostly lightly used, priced by the tread left. The stock comes
// from the Story day's seed (story/storyday.ts), so it is the same all day and across a reload.
// Buying one fits it, like any other tyre; SPUM also buys your used sets (tyrebuy.ts sellFromRack).
// Every number is a PROPOSAL for the owner. No DOM: node tests it (tools/storysavecheck.mjs).
import { TYRES } from '../cars.ts';
import { seededRandom } from './storyday.ts';
import type { StoryDay } from './storyday.ts';
import { partWornQuote } from './tyredeal.ts';
import type { SetQuote } from './tyredeal.ts';
import { buyForRack, fitNewSet, meanWear, setPrice } from './tyrebuy.ts';
import type { StorySave, TyreSet } from './save.ts';

// how many sets SPUM has out today
export const STOCK_SIZE = 4;
// the share of the new price x tread left that SPUM asks for a part-worn
export const PART_WORN_SHARE = 0.6;
// wear (0-1) of a lightly used set: 5% up to 35%, weighted to the low end; now and then more worn
const LIGHT_MIN = 0.05, LIGHT_SPAN = 0.3, WORN_MIN = 0.35, WORN_SPAN = 0.25, WORN_CHANCE = 0.15;
// pounds: asking prices round to this
const PRICE_ROUND = 5;

/** One of today's sets: the tyre, its wear and what SPUM asks. */
export interface PartWorn { place: number; set: TyreSet; price: number }

/** What SPUM asks for a set: new price x tread left x the share. */
export const askingPrice = (set: TyreSet): number => Math.max(PRICE_ROUND,
  Math.round(setPrice(set.tyre) * (1 - meanWear(set)) * PART_WORN_SHARE / PRICE_ROUND)
  * PRICE_ROUND);

/**
 * Today's choice: the sets SPUM has out on a Story day.
 * @param seed the Story day's seed
 * @returns STOCK_SIZE sets, each with its place (0-3) and asking price
 */
export function todaysStock(seed: number): PartWorn[] {
  const random = seededRandom(seed);
  return Array.from({ length: STOCK_SIZE }, (unused, place) => {
    const tyre = TYRES[Math.floor(random() * TYRES.length)].id;
    const mean = random() < WORN_CHANCE ? WORN_MIN + random() * WORN_SPAN
      : LIGHT_MIN + random() ** 2 * LIGHT_SPAN;
    // (each tyre a little different, the mean as shown)
    const wear = [0, 1, 2, 3].map(() => Math.round(Math.min(1, mean * (0.9 + random() * 0.2))
      * 1000) / 1000);
    const set = { tyre, wear };
    return { place, set, price: askingPrice(set) };
  });
}

/**
 * What a part-worn costs this player: SPUM's asking price less a T6 deal's share.
 * @param save the save
 * @param offer one of today's sets
 * @returns the quote
 */
export const partWornPay = (save: StorySave, offer: PartWorn): SetQuote =>
  partWornQuote(save.deals?.live ?? [], offer.price);

/** @returns the places already bought today */
export const boughtToday = (save: StorySave, today: StoryDay): number[] =>
  save.spum && save.spum.day === today.day ? save.spum.bought : [];

/**
 * Buys one of today's sets and fits it on the car; the set it replaces goes on the rack.
 * @param save the save, changed in place
 * @param carId the model it is fitted to
 * @param today the Story day
 * @param place which of today's sets (0-3)
 * @returns the price paid, or null (no such car or set, bought already, or too dear)
 */
export function buyPartWorn(save: StorySave, carId: string, today: StoryDay,
  place: number): number | null {
  const offer = todaysStock(today.seed)[place];
  if (!offer || boughtToday(save, today).includes(place)) return null;
  const paid = fitNewSet(save, carId, { set: { tyre: offer.set.tyre, wear: [...offer.set.wear] },
    price: partWornPay(save, offer).price, words: 'SPUM part-worn' });
  if (paid === null) return null;
  save.spum = { day: today.day, bought: [...boughtToday(save, today), place] };
  return paid;
}

/**
 * Buys one of today's sets for the rack (a set for another car of yours).
 * @param save the save, changed in place
 * @param today the Story day
 * @param place which of today's sets (0-3)
 * @returns the price paid, or null (no such set, bought already, or too dear)
 */
export function buyPartWornForRack(save: StorySave, today: StoryDay, place: number):
  number | null {
  const offer = todaysStock(today.seed)[place];
  if (!offer || boughtToday(save, today).includes(place)) return null;
  const paid = buyForRack(save, { set: { tyre: offer.set.tyre, wear: [...offer.set.wear] },
    price: partWornPay(save, offer).price, words: 'SPUM part-worn for the rack' });
  if (paid === null) return null;
  save.spum = { day: today.day, bought: [...boughtToday(save, today), place] };
  return paid;
}
