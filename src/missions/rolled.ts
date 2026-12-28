// missions/rolled.ts - YOU ROLLED IT (?rolledit): a car that comes to rest on its side or its roof
// ends a mission, and says so. While it is still going over nothing else is judged: it may land on
// its wheels and drive on, and the ground it met on the way is not a thing it hit.
import { FIX } from '../core/fixes.ts';
import { rolling } from '../roll.ts';

/** What this file reads of the car. */
type RolledCar = Parameters<typeof rolling>[0] & { dmgHits?: number; dmgRolls?: number };

/**
 * The hits that count as hitting something: with ?rolledit the ground met in a roll is left out.
 * @param car the car
 * @returns how many so far
 */
export const contactHits = (car: RolledCar): number => (car.dmgHits || 0)
  - (FIX.rolledit ? car.dmgRolls || 0 : 0);

/**
 * How a roll stands.
 * @param car the car
 * @returns 'going' while it goes over (or a side hit is about to decide it), 'over' once it lies
 * on its side or roof, null on its wheels
 */
export function rollNow(car: RolledCar): 'going' | 'over' | null {
  if (!FIX.rolledit) return null;
  if (!rolling(car)) return car._sideKick ? 'going' : null;
  return car.roll?.phase === 'rolling' ? 'going' : 'over';
}

/** @returns the end sheet's word for how the car lies */
export const lyingWord = (car: RolledCar): string => (car.roll?.phase === 'roof' ? 'ON ITS ROOF'
  : 'ON ITS SIDE');
