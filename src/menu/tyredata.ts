// menu/tyredata.ts - WHAT THE TYRE SCREEN SHOWS (?tyrescreens): the sets and tyres of its three
// uses, narrowed by condition and brand, and the figures of one of them. No DOM and no money
// rule: prices, values and what a purchase does stay in story/tyrebuy.ts and story/spum.ts.
import { ROSTER, TYRES, TYRE_BRANDS, TYRE_SURFS, fittedTyre, tyreFits, tyreOf } from '../cars.ts';
import { setHealth } from '../physics/tyrewear.ts';
import { isForCondition } from '../tyreuse.ts';
import { todaysStock } from '../story/spum.ts';
import { setOnCar } from '../story/tyrebuy.ts';
import { storyDay } from '../story/storyday.ts';
import { ownedOfModel } from '../story/upgradebuy.ts';
import type { StorySave } from '../story/save.ts';
import type { Tyre } from '../cars.ts';

/** The screen's four lists: your rack, the shop's new tyres, SPUM's used sets, Test's tyres. */
export type TyreMode = 'rack' | 'shop' | 'used' | 'test';

/** One tyre or set looked at: the tyre, its four tyres' wear, and where it comes from. */
export interface TyreEntry {
  tyre: string;
  wear: number[];
  rackIndex?: number;   // the rack place (0 is the oldest)
  place?: number;   // SPUM's place today (0-3)
}

/** What narrows and compares: the screen's choices. */
export interface TyreChoice {
  condition: string;
  brand: string;
  vs: 'car' | 'stock' | 'pin';
  pin: TyreEntry | null;
}

/** The mean of a set's four tyres' wear (0 new .. 1 gone). */
export const meanOf = (wear: number[]): number =>
  wear.reduce((sum, each) => sum + each, 0) / Math.max(1, wear.length);

/**
 * Where the tyre screen's list starts, before the condition and the brand.
 * @param mode the list
 * @param context the car looked at, the Story save (none: Test) and what Test has on the car
 * @param context.carId the model
 * @param context.save the Story save
 * @param context.testSet Test's set on the car (the profile's)
 * @returns the entries, in the order the stacks stand
 */
export function baseEntries(mode: TyreMode, context: { carId: string; save: StorySave | null }):
  TyreEntry[] {
  const { carId, save } = context, car = ROSTER.find((row) => row.id === carId)!;
  if (mode === 'rack') {
    return (save?.rack ?? []).map((set, rackIndex) => ({ tyre: set.tyre, wear: [...set.wear],
      rackIndex }));
  }
  if (mode === 'used') {
    return todaysStock(storyDay().seed).map((offer) => ({ tyre: offer.set.tyre,
      wear: [...offer.set.wear], place: offer.place }));
  }
  // (a tyre that does not fit the car is left out of the shop and of Test)
  return TYRES.filter((tyre) => tyreFits(tyre, car)).map((tyre) => ({ tyre: tyre.id,
    wear: [0, 0, 0, 0] }));
}

/** @returns the entries made for the condition and of the brand ('all' for either: no filter) */
export const narrow = (entries: TyreEntry[], condition: string, brand: string): TyreEntry[] =>
  entries.filter((entry) => isForCondition(entry.tyre, condition)
    && (brand === 'all' || tyreOf(entry.tyre).brand === brand));

/** @returns the brands with something in the condition, 'all' first, in the shop's order */
export const brandsOf = (entries: TyreEntry[], condition: string): string[] =>
  ['all', ...TYRE_BRANDS.map((brand) => brand.id).filter((brandId) => entries.some((entry) =>
    isForCondition(entry.tyre, condition) && tyreOf(entry.tyre).brand === brandId))];

/**
 * The set the car is on now: Story's owned car's set, Test's profile set.
 * @param carId the model
 * @param save the Story save (none: Test)
 * @param testSet what Test's profile holds for the car
 * @param testSet.tyre the tyre id (none: the car's own)
 * @param testSet.wear the four tyres' wear
 * @returns the set
 */
export function onTheCar(carId: string, save: StorySave | null,
  testSet: { tyre?: string; wear?: number[] }): TyreEntry {
  const owned = save ? ownedOfModel(save, carId) : undefined;
  if (owned) {
    const set = setOnCar(owned);
    return { tyre: set.tyre, wear: set.wear };
  }
  const row = ROSTER.find((each) => each.id === carId)!;
  return { tyre: fittedTyre(row, testSet.tyre).id, wear: testSet.wear ?? [0, 0, 0, 0] };
}

/**
 * The set the grip bars are compared with.
 * @param choice the screen's choices
 * @param carId the model
 * @param onCar the set on the car
 * @returns the set and the words that name it
 */
export function rivalOf(choice: TyreChoice, carId: string, onCar: TyreEntry):
  { entry: TyreEntry; words: string; short: string } {
  if (choice.vs === 'pin' && choice.pin) {
    return { entry: choice.pin, words: 'YOUR PICK', short: 'PICK' };
  }
  if (choice.vs === 'stock') {
    const row = ROSTER.find((each) => each.id === carId)!;
    return { entry: { tyre: fittedTyre(row).id, wear: [0, 0, 0, 0] }, words: 'FACTORY SET',
      short: 'FACT.' };
  }
  return { entry: onCar, words: 'ON THE CAR', short: 'CAR' };
}

/**
 * The grip a set has now on each of the nine surfaces: the tyre's own, less what the wear has
 * cost (physics/tyrewear.ts setHealth: dryLoss on every surface, wetLoss on WET).
 * @param entry the set
 * @returns nine figures, in TYRE_SURFS order
 */
export function gripsNow(entry: TyreEntry): number[] {
  const tyre: Tyre = tyreOf(entry.tyre), health = setHealth(entry.wear, tyre.punct ?? 1);
  return TYRE_SURFS.map(([surface], index) => tyre.grip[surface]
    * (1 - (index === 1 ? health.wetLoss : health.dryLoss)));
}
