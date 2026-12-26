// story/paintprice.ts - WHAT PAINT AND RIMS COST IN STORY: a price for each part of the car whose
// colour changed (body, second, third, rim colour, rim style), scaled by the car's value on the
// upgrade shop's own scale (upgradeprice.ts priceTier). Going back to the car's stock colours is a
// respray and costs the same. The colours are kept on the owned car (StorySave owned paint).
import { priceTier, roundPrice } from '../upgradeprice.ts';
import { RIM_FINISH } from '../carpaint.ts';
import { moveMoney } from './bank.ts';
import { PAINT_KEYS } from './save.ts';
import type { OwnedCar, OwnedPaint, StorySave } from './save.ts';

// £ for each part on an everyday car (scale x1, a £4,000 car): a luxury, not something a career
// needs, so a full respray is a real choice for a banger; the smaller parts cost less
const PART_GBP: Record<typeof PAINT_KEYS[number], number> = { paint: 250, trim: 120, third: 80,
  rims: 120, spokes: 150 };
// chrome and gold cost this many times a plain colour
const FINISH_TIMES = 2;
// a car dearer than the everyday one: its paint climbs faster than its parts do, by this power of
// the upgrade shop's scale (a £25,000 car about 2.3 times, the F1 car about 19); cheaper cars keep
// the plain scale
const DEAR_POWER = 1.4;

/**
 * The parts whose colour or style differs.
 * @param from the colours on the car
 * @param picked the colours picked
 * @returns the parts to pay for
 */
export const changedParts = (from: OwnedPaint, picked: OwnedPaint): (typeof PAINT_KEYS)[number][] =>
  PAINT_KEYS.filter((key) => (from[key] ?? '') !== (picked[key] ?? ''));

/**
 * What a change of paint or rims costs.
 * @param carId the model
 * @param from the colours on the car
 * @param picked the colours picked
 * @returns pounds, 0 when nothing changed
 */
export function paintPrice(carId: string, from: OwnedPaint, picked: OwnedPaint): number {
  const finishes: string[] = [RIM_FINISH.chrome, RIM_FINISH.gold];
  const raw = changedParts(from, picked).reduce((sum, key) => sum + PART_GBP[key]
    * (finishes.includes(picked[key] ?? '') ? FINISH_TIMES : 1), 0);
  const { scale } = priceTier(carId);
  return raw ? roundPrice(raw * (scale > 1 ? scale ** DEAR_POWER : scale)) : 0;
}

/**
 * Buys the picked colours for an owned car: the money goes and the car keeps them.
 * @param save the save, changed in place
 * @param car the owned car, changed in place
 * @param from the colours on the car
 * @param picked the colours picked
 * @param what the BANK line's words
 * @returns what was paid, or null (nothing changed, or too little money)
 */
export function buyPaint(save: StorySave, car: OwnedCar, from: OwnedPaint, picked: OwnedPaint,
  what: string): number | null {
  const price = paintPrice(car.carId, from, picked);
  if (!price || price > save.money) return null;
  moveMoney(save, what, -price);
  car.paint = { ...car.paint, ...Object.fromEntries(PAINT_KEYS.map((key) => [key, picked[key]])) };
  return price;
}
