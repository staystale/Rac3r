// levelskept.ts - A CAR'S STOCK AND RACE LEVELS, MADE ONCE: the limits and the fields ask for the
// same cars' levels many thousands of times a screen, and each ask made a new object. The levels
// are made once per ref and a copy is given, so a caller may still change what it gets.
import { STAT_NAMES } from './carlevels.ts';
import type { CarLevels } from './carlevels.ts';

const KEPT = { stock: new Map<string, CarLevels | null>(),
  rally: new Map<string, CarLevels | null>() };

/**
 * A row of levels as levels, made once per ref.
 * @param kind which table the ref is of
 * @param ref the roster id or build key
 * @param row the levels in STAT_NAMES order (none: the car has none)
 * @returns a copy of the levels, or null
 */
export function keptLevels(kind: 'stock' | 'rally', ref: string,
  row: readonly number[] | null | undefined): CarLevels | null {
  const kept = KEPT[kind];
  if (!kept.has(ref)) {
    kept.set(ref, row ? Object.fromEntries(STAT_NAMES.map((stat, i) => [stat, row[i]])) as CarLevels
      : null);
  }
  const levels = kept.get(ref);
  return levels ? { ...levels } : null;
}
