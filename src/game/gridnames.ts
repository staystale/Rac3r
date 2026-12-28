// game/gridnames.ts - deals the AI field its driver names (?names): a shuffle of drivernames.ts by
// the race's seed, so a seed always gives the same field its same names and no name twice.
import { lcg } from '../core/random.ts';
import { FIX } from '../core/fixes.ts';
import { DRIVER_NAMES, STREET_NAMES } from '../drivernames.ts';
import { shared } from './state.ts';
import type { GameCar } from './state.ts';

/**
 * The names of an AI field, one per racer, none twice (more racers than names wrap round);
 * none without ?names.
 * @param count the racers
 * @param seed the race's seed
 * @returns the names, in grid order
 */
export function dealDriverNames(count: number, seed: number): string[] {
  // (?challenges: the names the card told, whole)
  const told = shared.aiFront?.names;
  if (told?.length) return Array.from({ length: count }, (unused, i) => told[i % told.length]);
  const rnd = lcg((seed * 13 + 7) >>> 0), out: string[] = [];
  // (?streetraces: the everyday street names join the pool)
  const all = FIX.streetraces ? [...DRIVER_NAMES, ...STREET_NAMES] : [...DRIVER_NAMES];
  const pool = [...all];
  for (let i = 0; i < count; i++) {
    if (!pool.length) pool.push(...all);
    out.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
  }
  return out;
}

/**
 * Gives an AI car its driver name, when it has one dealt.
 * @param car the AI car
 * @param name its name, or undefined
 */
export function giveDriverName(car: GameCar, name: string | undefined): void {
  if (!name) return;
  car.driverName = name;
  car.nameWhole = !!shared.aiFront?.names;
}
