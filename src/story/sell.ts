// story/sell.ts - SELLING A CAR on Flogger (?flogger): a buyer pays less than an advert asks, by
// the car's condition. Every number is a PROPOSAL for the owner to change. No DOM, no clock: node
// tests it (tools/storysavecheck.mjs).
import { moveMoney } from './bank.ts';
import { valueOfCar } from './market.ts';
import type { ConditionId, OwnedCar, StorySave } from './save.ts';

/** The share of the car's worth a Flogger buyer pays, by condition: the worse it is, the lower. */
export const SELL_SHARE: Record<ConditionId, number> = {
  tired: 0.6, fair: 0.67, good: 0.73, tidy: 0.8 };

/**
 * What a buyer offers for a car: its worth on Flogger (USED price by condition and fitted
 * parts) times the condition's share, to the nearest £10 (£50 over £3,000, £100 over £10,000).
 * @param car the car
 * @returns pounds (0: no buyer for this car)
 */
export function offerFor(car: OwnedCar): number {
  const worth = valueOfCar(car.carId, car.condition, car.levels);
  const step = worth < 3000 ? 10 : worth < 10000 ? 50 : 100;
  return Math.round(worth * SELL_SHARE[car.condition] / step) * step;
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
  const offer = car ? offerFor(car) : 0;
  if (!car || offer <= 0) return null;
  // (the make and model only: the line is cut at 32 characters and sits beside the amount)
  moveMoney(save, 'Flogger sale - ' + carName.split(' ').slice(0, 2).join(' '), offer);
  save.owned = save.owned.filter((each) => each.id !== car.id);
  return offer;
}
