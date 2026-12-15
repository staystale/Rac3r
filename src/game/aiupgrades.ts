// game/aiupgrades.ts - THE AI'S UPGRADES (?aiupgrades; owner 12-02: "AI should have random upgrades
// applied for a race, within spec for that race", then "let's not do the 0-2 steps above stock for
// now ... make sure they only vary in known race events [events with a defined spec]; otherwise
// they are stock"). An AI car's levels vary ONLY in a race whose event has a defined spec (a
// series' limits, docs/specs/upgrades.md "Series"): each stat the spec limits is drawn between its
// bottom and top, seeded by the race; a stat it does not limit stays at the car's stock. The
// levels drive the car as yours do - its mods (carlevels.ts levelMods: power, gearbox, grip,
// dampers, weight, toughness), QUALITY's faults, and the looks. Everywhere else -
// TEST, any race with no spec - no random variation: the AI at their stock (a road version in a
// rally / RX class at its rally build, its class's own spec: the road versions' step e, not this).
// NO EVENT HAS A SPEC YET (the series come with Story): today no AI car varies.
import { lcg } from '../core/random.ts';
import { faultMods, levelMods, stockLevels, STAT_NAMES, LEVEL_MAX, LEVEL_MIN } from
  '../carlevels.ts';
import { steerLockOf } from '../levelspec.ts';
import type { CarLevels, StatName } from '../carlevels.ts';
import { looksOf } from '../upgradelooks.ts';
import type { GameCar } from './state.ts';

/** An event's spec: the levels it allows, bottom and top, for the stats it limits. */
export type EventSpec = Partial<Record<StatName, [number, number]>>;

/**
 * The spec of this race's event, or null when it has none (no event has one yet: the series'
 * limits are to come).
 * @returns the spec, or null
 */
export const raceSpec = (): EventSpec | null => null;

/**
 * One AI car's levels for a race with a spec: each limited stat drawn between the spec's bottom
 * and top, seeded; the others its stock.
 * @param carId the roster id (an AI's "id#n" too)
 * @param spec the event's spec
 * @param seed the race's seed
 * @param index the car's place in the field
 * @returns the levels, or null for a fixed-spec car
 */
export function aiLevelsFor(carId: string, spec: EventSpec, seed: number, index: number):
  CarLevels | null {
  const levels = stockLevels(carId);
  if (!levels) return null;
  const rnd = lcg(((seed * 31 + (index + 1) * 977) >>> 0) || 1);
  for (const stat of STAT_NAMES) {
    const limits = spec[stat];
    if (!limits) continue;
    const low = Math.max(LEVEL_MIN, limits[0]), high = Math.min(LEVEL_MAX, limits[1]);
    levels[stat] = low + Math.floor(rnd() * (high - low + 1));
  }
  return levels;
}

/**
 * Puts an AI car's levels on it: its mods, QUALITY's faults and its looks. Before
 * its fuel is filled (BODY's weight is the fuel's base: game/fuel.ts).
 * @param car the AI car
 * @param carId its roster id
 * @param levels its levels (from aiLevelsFor)
 */
function applyAiLevels(car: GameCar, carId: string, levels: CarLevels): void {
  Object.assign(car.mods, levelMods(carId, levels));
  Object.assign(car.mods, faultMods(levels));
  // (?upvariety: the steering lock SUSPENSION gives)
  Object.assign(car.spec, steerLockOf(carId, levels));
  car.spec.looks = looksOf(carId, levels);
}

/**
 * An AI car's build for this race: its levels drawn and put on it when the race's event has a
 * spec (?aiupgrades); else none (its stock).
 * @param car the AI car
 * @param carId its roster id
 * @param seed the race's seed
 * @param index its place in the field
 * @returns the levels it races at, or null (at stock)
 */
export function aiBuildFor(car: GameCar, carId: string, seed: number, index: number):
  CarLevels | null {
  const spec = raceSpec();
  const levels = spec ? aiLevelsFor(carId, spec, seed, index) : null;
  if (levels) applyAiLevels(car, carId, levels);
  return levels;
}
