// story/tyrebuy.ts - BUYING TYRES IN THE STORY GARAGE (?storymoney; story-requirements row 94):
// a set costs its price from your money, is fitted to the car, and is a BARCLUNKS line; the set it
// replaces goes into the ONE tyre rack all your cars share (its size is the home's, homes.ts; each
// set keeps its wear); a rack set goes back on for free, or sells for a share of its price by the
// tread left; a set over the rack's size sells the oldest. No DOM: node tests it
// (tools/storysavecheck.mjs). The share is a PROPOSAL.
import { ROSTER, fittedTyre, tyreOf } from '../cars.ts';
import { moveMoney } from './bank.ts';
import { startHome } from './homes.ts';
import type { OwnedCar, StorySave, TyreSet } from './save.ts';

// the share of its price (by tread left) a used set sells for; a PROPOSAL, less than it cost
export const TYRE_SELL_SHARE = 0.5;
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
 * @returns pounds (0 once worn out)
 */
export function setValue(set: TyreSet): number {
  const raw = setPrice(set.tyre) * TYRE_SELL_SHARE * (1 - meanWear(set));
  return Math.round(raw / SELL_ROUND) * SELL_ROUND;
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

/** The first car you own of a model (the one the garage shows). */
const carOf = (save: StorySave, carId: string): OwnedCar | undefined =>
  save.owned.find((car) => car.carId === carId);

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
    moveMoney(save, `Auto-sold tyres - ${nameOf(oldest)}`, setValue(oldest));
  }
  save.rack = rack;
}

/**
 * Buys a new set and fits it; the set it replaces goes on the rack.
 * @param save the save, changed in place
 * @param carId the model
 * @param tyreId the tyre bought
 * @returns the price paid, or null (no such car, too dear, or the same unworn set is on it)
 */
export function buySet(save: StorySave, carId: string, tyreId: string): number | null {
  const car = carOf(save, carId), price = setPrice(tyreId);
  if (!car || price > save.money) return null;
  const old = setOnCar(car);
  if (old.tyre === tyreId && meanWear(old) <= UNWORN) return null;
  moveMoney(save, `Tyres - ${tyreOf(tyreId).name}`, -price);
  car.set = { tyre: tyreId, wear: [0, 0, 0, 0] };
  rackSet(save, old);
  return price;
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
  const car = carOf(save, carId), pick = save.rack?.[index];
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
  moveMoney(save, `Sold tyres - ${nameOf(set)}`, pounds);
  save.rack!.splice(index, 1);
  return pounds;
}
