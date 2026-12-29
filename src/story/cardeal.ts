// story/cardeal.ts - WHAT A SPONSOR'S DEAL DOES TO THE PRICE OF A CAR (?deals): a maker's MAKE
// DISCOUNT (M2) takes a share off a car of its make, a dealer's DEALER DISCOUNT (D5) off a car in
// its own showroom; the best counts, never a sum, and never more than CAR_DISCOUNT_MAX. Pure: the
// buy (story/market.ts buyListing) and the adverts' price lines call this. No DOM.
import { ROSTER } from '../cars.ts';
import { notePaid, priceAfter } from './dealperks.ts';
import type { LiveDeal } from './dealoffers.ts';
import type { OwnedCar, StorySave } from './save.ts';

/** What a car costs the player now. */
export interface CarQuote {
  price: number;   // pounds to pay
  list: number;   // the advert's price
  percent: number;   // the discount taken off (0 for none)
  brand: string;   // the sponsor giving it ('' for none)
}

// the most a car may be taken down by (owner 12-28): the deals' own top is the same
export const CAR_DISCOUNT_MAX = 15;
// the selling site of each dealer sponsor (the site ids of story/sitedata.ts)
const DEALER_SITE: Record<string, string> = { dodgydave: 'dave', ron: 'ron', arthurdally: 'dally' };

/**
 * The price of an advert's car.
 * @param deals the live deals
 * @param advert the advert's car, the site selling it and its price
 * @param advert.carId the car model
 * @param advert.site the selling site's id
 * @param advert.price the price asked, pounds
 * @returns the quote
 */
export function carQuote(deals: LiveDeal[],
  advert: { carId: string; site: string; price: number }): CarQuote {
  const maker = ROSTER.find((row) => row.id === advert.carId)?.maker ?? '';
  let best = { percent: 0, brand: '' };
  for (const deal of deals) {
    const isOwn = (deal.code === 'M2' && deal.brand === maker)
      || (deal.code === 'D5' && DEALER_SITE[deal.brand] === advert.site);
    if (isOwn && deal.value > best.percent) best = { percent: deal.value, brand: deal.brand };
  }
  const percent = Math.min(CAR_DISCOUNT_MAX, best.percent);
  return { price: priceAfter(advert.price, percent), list: advert.price, percent,
    brand: percent > 0 ? best.brand : '' };
}

/**
 * Writes down what a bought car cost: where a discount was used (so it never sells for more), and,
 * once the deals are on, what it cost either way (a sale bonus never lifts a sale above that).
 * @param save the save
 * @param car the car just bought, changed in place
 * @param quote what was paid
 */
export function noteCarPaid(save: StorySave, car: OwnedCar, quote: CarQuote): void {
  if (quote.percent > 0) notePaid(car, 'car', quote.price, quote.list);
  if (save.deals) car.paid = { ...(car.paid ?? {}), bought: quote.price };
}
