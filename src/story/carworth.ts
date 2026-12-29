// story/carworth.ts - WHAT YOUR OWN CAR AND ITS PARTS SELL FOR (?flogger, ?storymoney). The parts
// a car came with are part of its value: sold off one by one they pay a share of what a buyer
// would give for the car, and the car loses more than they paid, so a car stripped and sold never
// beats the car sold whole. Parts you bought pay half their price, or add a little less than that
// to the car. Every share is a PROPOSAL. No DOM: node tests it (tools/storysavecheck.mjs).
import { LEVEL_MIN, STAT_NAMES, stockLevels } from '../carlevels.ts';
import type { CarLevels, StatName } from '../carlevels.ts';
import { stepPrice } from '../upgradeprice.ts';
import { valueOfCar } from './market.ts';
import type { ConditionId, OwnedCar } from './save.ts';

/** The share of the car's worth a Flogger buyer pays, by condition: the worse it is, the lower. */
export const SELL_SHARE: Record<ConditionId, number> = {
  tired: 0.6, fair: 0.67, good: 0.73, tidy: 0.8 };
// the share of its price a part you bought sells back for, off the car
const SELL_BACK_SHARE = 0.5;
// ... and what it adds to a buyer's offer when it is left on the car
const LEFT_ON_SHARE = 0.45;
// all the parts a car came with, sold off, pay this share of a buyer's offer for the whole car ...
const STRIP_PAY = 0.5;
// ... and take this share off it, so the bare shell is worth what is left
const STRIP_DROP = 0.7;
// a car that owes more repairs than it is worth still goes for this share of its worth, as scrap
const SCRAP_SHARE = 0.1;
// pounds: each level's sell-back is rounded down to this
const SELL_ROUND = 5;

/** @returns the levels the car came with when it was bought (none kept: its model's stock) */
function cameWith(car: OwnedCar): CarLevels | null {
  const stock = stockLevels(car.carId);
  if (!stock || !car.came) return stock;
  return Object.fromEntries(STAT_NAMES.map((stat, i) => [stat, car.came![i]])) as
    Record<StatName, number>;
}

/** What a buyer gives for the car as it came, in pounds, not rounded. */
const wholeOffer = (car: OwnedCar, came: CarLevels): number =>
  valueOfCar(car.carId, car.condition, came) * SELL_SHARE[car.condition];

/** The price of every level a car came with, together. */
function cameTotal(carId: string, came: CarLevels): number {
  let total = 0;
  for (const stat of STAT_NAMES) {
    for (let level = LEVEL_MIN + 1; level <= came[stat]; level++) {
      total += stepPrice(carId, stat, level);
    }
  }
  return total;
}

/**
 * What one level of a part pays when it is taken off and sold.
 * @param car the car
 * @param stat the part
 * @param level the level taken off (2 up)
 * @returns pounds
 */
export function partPay(car: OwnedCar, stat: StatName, level: number): number {
  const came = cameWith(car), price = stepPrice(car.carId, stat, level);
  let pay = price * SELL_BACK_SHARE;
  // (a part bought on a sponsor's discount never sells back for more than was paid)
  const paid = car.paid?.[stat + level];
  if (paid !== undefined) pay = Math.min(pay, paid);
  if (came && level <= came[stat]) {
    pay = Math.min(pay, wholeOffer(car, came) * STRIP_PAY * price / cameTotal(car.carId, came));
  }
  return Math.floor(pay / SELL_ROUND) * SELL_ROUND;
}

/**
 * What a buyer would give for the car with nothing owed: as it came, less the parts that are
 * gone, plus a share of the parts you bought.
 * @param car the car
 * @returns pounds, not rounded (0: no buyer for this model)
 */
export function repairedOffer(car: OwnedCar): number {
  const came = cameWith(car);
  if (!came) return 0;
  const whole = wholeOffer(car, came);
  if (whole <= 0) return 0;
  let missing = 0, bought = 0;
  for (const stat of STAT_NAMES) {
    for (let level = car.levels[stat] + 1; level <= came[stat]; level++) {
      missing += stepPrice(car.carId, stat, level);
    }
    for (let level = came[stat] + 1; level <= car.levels[stat]; level++) {
      bought += stepPrice(car.carId, stat, level);
    }
  }
  const lost = missing ? STRIP_DROP * missing / cameTotal(car.carId, came) : 0;
  return whole * (1 - lost) + bought * LEFT_ON_SHARE;
}

/**
 * What a buyer gives for the car as it stands: the repairs it owes come off, down to scrap.
 * @param car the car
 * @returns pounds, not rounded
 */
export function standingOffer(car: OwnedCar): number {
  const repaired = repairedOffer(car);
  return Math.min(saleCap(car), Math.max(repaired * SCRAP_SHARE, repaired - (car.owed ?? 0)));
}

/**
 * The most a car bought on a sponsor's discount may ever sell for: what was paid for it, and for
 * the parts bought since (the price paid where it was discounted, else the list price). A car or
part bought at full price has no record and no limit here.
 * @param car the car
 * @param key the record to read: 'car' (a discounted buy) or 'bought' (what any buy cost)
 * @returns pounds (Infinity: there is no such record)
 */
export function saleCap(car: OwnedCar, key: 'car' | 'bought' = 'car'): number {
  const carPaid = car.paid?.[key];
  if (carPaid === undefined) return Infinity;
  const came = cameWith(car);
  let total = carPaid;
  for (const stat of STAT_NAMES) {
    for (let level = (came ? came[stat] : car.levels[stat]) + 1; level <= car.levels[stat];
      level++) {
      total += car.paid?.[stat + level] ?? stepPrice(car.carId, stat, level);
    }
  }
  return total;
}
