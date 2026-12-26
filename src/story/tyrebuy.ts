// story/tyrebuy.ts - BUYING TYRES IN THE STORY GARAGE (?storymoney; story-requirements row 94):
// a set costs its price from your money, is fitted to the car, and is a BARCLUNKS line; the set it
// replaces goes into the ONE tyre rack all your cars share (its size is the home's, homes.ts; each
// set keeps its wear); a rack set goes back on for free, or sells (to SPUM) for a share of its
// price by the tread left; a set over the rack's size sells the oldest. No DOM: node tests it
// (tools/storysavecheck.mjs). The share is a PROPOSAL.
import { ROSTER, fittedTyre, tyreOf } from '../cars.ts';
import { moveMoney } from './bank.ts';
import { startHome } from './homes.ts';
import { carOfModel } from './save.ts';
import type { OwnedCar, StorySave, TyreSet } from './save.ts';

// the share of its price (by tread left) a used set sells for; a PROPOSAL, less than it cost
// (the owner: used tyres are never worth much; at 0.03 no car's own set sells for the 30 pounds of
// the cheapest set, so swapping tyres never makes money)
export const TYRE_SELL_SHARE = 0.03;
// pounds: the least any set costs (the free-fun tyres: "about 30 quid"); sells round to this
export const FREE_SET_PRICE = 30;
const SELL_ROUND = 5;
// the wear under which a set counts as unworn (the garage's ON THE CAR line)
export const UNWORN = 0.02;

/**
 * What a set of this tyre costs.
 * @param tyreId the tyre
 * @returns pounds
 */
export const setPrice = (tyreId: string): number => Math.max(FREE_SET_PRICE, tyreOf(tyreId).price);

/** @returns the mean wear of a set's four tyres (0 fresh, 1 gone) */
export const meanWear = (set: TyreSet): number =>
  set.wear.reduce((sum, each) => sum + each, 0) / Math.max(1, set.wear.length);

/**
 * What a used set sells for: its price x the share x the tread left.
 * @param set the set
 * @returns pounds: SELL_ROUND at the least with tread left, 0 once worn out
 */
export function setValue(set: TyreSet): number {
  if (meanWear(set) >= 1) return 0;
  const raw = setPrice(set.tyre) * TYRE_SELL_SHARE * (1 - meanWear(set));
  return Math.max(SELL_ROUND, Math.round(raw / SELL_ROUND) * SELL_ROUND);
}

/**
 * The set on a car: the one bought, else the car's own factory set, unworn.
 * @param car the owned car
 * @returns the set (a copy)
 */
export function setOnCar(car: OwnedCar): TyreSet {
  const row = ROSTER.find((each) => each.id === car.carId);
  return car.set ? { tyre: car.set.tyre, wear: [...car.set.wear] }
    : { tyre: row ? fittedTyre(row).id : 'pre-spun', wear: [0, 0, 0, 0] };
}

/** The words of a payment: the tyre's name, kept short for the list. */
const nameOf = (set: TyreSet): string => tyreOf(set.tyre).name;

/**
 * Puts a set on the rack as the newest; a sixth sells the oldest, paid through the bank.
 * @param save the save, changed in place
 */
function rackSet(save: StorySave, set: TyreSet): void {
  const rack = save.rack ?? [];
  rack.push(set);
  while (rack.length > startHome().rack) {
    const oldest = rack.shift()!;
    moveMoney(save, `Auto-sold to SPUM - ${nameOf(oldest)}`, setValue(oldest));
  }
  save.rack = rack;
}

/**
 * Pays for a set and fits it; the set it replaces goes on the rack.
 * @param save the save, changed in place
 * @param carId the model
 * @param deal what is bought
 * @param deal.set the set
 * @param deal.price pounds
 * @param deal.words the start of the payment line (the tyre's name follows)
 * @returns the price paid, or null (no such car, too dear, or the same unworn set is on it)
 */
export function fitNewSet(save: StorySave, carId: string,
  deal: { set: TyreSet; price: number; words: string }): number | null {
  const car = carOfModel(save, carId);
  if (!car || deal.price > save.money) return null;
  const old = setOnCar(car);
  if (old.tyre === deal.set.tyre && meanWear(old) <= UNWORN && meanWear(deal.set) <= UNWORN) {
    return null;
  }
  moveMoney(save, `${deal.words} - ${nameOf(deal.set)}`, -deal.price);
  car.set = deal.set;
  rackSet(save, old);
  return deal.price;
}

/**
 * Pays for a set that goes straight on the rack (a set for another car of yours; a full rack
 * sells its oldest, as for any set put on it).
 * @param save the save, changed in place
 * @param deal what is bought
 * @param deal.set the set
 * @param deal.price pounds
 * @param deal.words the start of the payment line (the tyre's name follows)
 * @returns the price paid, or null (too dear)
 */
export function buyForRack(save: StorySave,
  deal: { set: TyreSet; price: number; words: string }): number | null {
  if (deal.price > save.money) return null;
  moveMoney(save, `${deal.words} - ${nameOf(deal.set)}`, -deal.price);
  rackSet(save, deal.set);
  return deal.price;
}

/**
 * A new set of this tyre bought now is one for the rack: the same tyre, unworn, is on the car.
 * @param car the owned car
 * @param tyreId the tyre
 * @returns it goes on the rack
 */
export function isRackBuy(car: OwnedCar, tyreId: string): boolean {
  const fitted = setOnCar(car);
  return fitted.tyre === tyreId && meanWear(fitted) <= UNWORN;
}

/** @returns the rack has no room for one more set */
export const isRackFull = (save: StorySave): boolean =>
  (save.rack?.length ?? 0) >= startHome().rack;

/**
 * Buys a new set of a tyre and fits it.
 * @param save the save, changed in place
 * @param carId the model
 * @param tyreId the tyre bought
 * @returns the price paid, or null (see fitNewSet)
 */
export const buySet = (save: StorySave, carId: string, tyreId: string): number | null =>
  fitNewSet(save, carId, { set: { tyre: tyreId, wear: [0, 0, 0, 0] }, price: setPrice(tyreId),
    words: 'Tyres' });

/**
 * Buys a new set of a tyre for the rack.
 * @param save the save, changed in place
 * @param tyreId the tyre bought
 * @returns the price paid, or null (too dear)
 */
export const buySetForRack = (save: StorySave, tyreId: string): number | null =>
  buyForRack(save, { set: { tyre: tyreId, wear: [0, 0, 0, 0] }, price: setPrice(tyreId),
    words: 'Tyres for the rack' });

/**
 * The shop's BUY: fits the new set, or puts it on the rack when the car wears one just like it.
 * @param save the save, changed in place
 * @param carId the model
 * @param tyreId the tyre bought
 * @returns the price paid, or null (no such car, too dear, or no room for a spare)
 */
export function buyFromShop(save: StorySave, carId: string, tyreId: string): number | null {
  const car = carOfModel(save, carId);
  if (!car || !isRackBuy(car, tyreId)) return buySet(save, carId, tyreId);
  return isRackFull(save) ? null : buySetForRack(save, tyreId);
}

/**
 * Puts a rack set on the car for free; the set it replaces takes its place in the rack (as the
 * newest).
 * @param save the save, changed in place
 * @param carId the model
 * @param index the rack place (0 is the oldest)
 * @returns it was fitted
 */
export function fitFromRack(save: StorySave, carId: string, index: number): boolean {
  const car = carOfModel(save, carId), pick = save.rack?.[index];
  if (!car || !pick) return false;
  const old = setOnCar(car);
  save.rack!.splice(index, 1);
  car.set = pick;
  save.rack!.push(old);
  return true;
}

/**
 * Sells a rack set through the bank.
 * @param save the save, changed in place
 * @param index the rack place (0 is the oldest)
 * @returns the pounds paid, or null (no such set, or it is worn out)
 */
export function sellFromRack(save: StorySave, index: number): number | null {
  const set = save.rack?.[index];
  const pounds = set ? setValue(set) : 0;
  if (!set || pounds <= 0) return null;
  moveMoney(save, `Sold to SPUM - ${nameOf(set)}`, pounds);
  save.rack!.splice(index, 1);
  return pounds;
}
