// story/sell.ts - SELLING A CAR on Flogger (?flogger): a buyer pays less than an advert asks, by
// the car's condition, its parts and the repairs it owes (story/carworth.ts holds the
// numbers). No DOM, no clock: node tests it (tools/storysavecheck.mjs).
import { moveMoney } from './bank.ts';
import { saleCap, standingOffer } from './carworth.ts';
import { saleBonusOf, saleWithBonus } from './dealperks.ts';
import { carSold } from './dealends.ts';
import { storyDay } from './storyday.ts';
import type { OwnedCar, StorySave } from './save.ts';

/** Rounds an offer to the nearest £10 (£50 from £3,000, £100 from £10,000). */
export function roundOffer(pounds: number): number {
  const step = pounds < 3000 ? 10 : pounds < 10000 ? 50 : 100;
  return Math.round(pounds / step) * step;
}

/**
 * What a buyer offers for a car as it stands, a sponsor's sale bonus on top. Rounding never takes
 * a sale above what a discount or the bonus allows.
 * @param car the car
 * @param bonusPercent a sponsor's sale bonus (D2), percent
 * @returns pounds (0: no buyer for this car)
 */
export function offerFor(car: OwnedCar, bonusPercent = 0): number {
  const raw = bonusPercent > 0 ? saleWithBonus(car, bonusPercent) : standingOffer(car);
  const isLifted = bonusPercent > 0 && raw > standingOffer(car);
  const limit = Math.min(saleCap(car), isLifted ? raw : Infinity);
  return Math.min(roundOffer(raw), Math.floor(limit));
}

/**
 * Sells a car: the offer arrives through the bank (a BARCLUNKS line) and the car leaves.
 * @param save the save, changed in place
 * @param carInstanceId the owned car's id
 * @param carName the car's name for the payment line
 * @returns the pounds paid, or null when you do not own that car or nobody would buy it
 */
export function sellCar(save: StorySave, carInstanceId: string, carName: string): number | null {
  const car = save.owned.find((each) => each.id === carInstanceId);
  const offer = car ? offerFor(car, saleBonusOf(save.deals?.live ?? [], 'D2')) : 0;
  if (!car || offer <= 0) return null;
  // (the make and model only: the line is cut at 32 characters and sits beside the amount)
  moveMoney(save, 'Flogger sale - ' + carName.split(' ').slice(0, 2).join(' '), offer);
  save.owned = save.owned.filter((each) => each.id !== car.id);
  if (save.deals) carSold(save, car.id, storyDay().day);
  if (save.front) save.front = save.front.filter((each) => each !== car.id);
  return offer;
}
