// levelspec.ts - WHAT A CAR'S LEVELS SET ON ITS SPEC: its rally build's gearbox, drive and drift
// fields (carlevels.ts rallyBuildSpec) and, with ?upvariety, its steering lock (upgradevariety.ts
// steerLockAt): SUSPENSION's upgrade for every car (owner 12-15: knuckles, arms and tie rods; the
// drift builds' lock is the ladder's, not a separate overlay).
import { levelMods, rallyBuildSpec, stockLevels } from './carlevels.ts';
import { stanceMods } from './carchassis.ts';
import { FIX } from './core/fixes.ts';
import { steerLockAt } from './upgradevariety.ts';
import type { CarLevels, RallyBuildSpec } from './carlevels.ts';

/** The spec fields levels set: the rally build's, the lock and (?rollsense) the stance. */
export type LevelSpec = Partial<RallyBuildSpec> & { cgScale?: number; trackAdd?: number };

/**
 * The steering lock a car's SUSPENSION level gives as a spec field.
 * @param carId the roster id (an AI's "id#n" too)
 * @param levels its levels
 * @returns {steerMax} or {}
 */
export function steerLockOf(carId: string, levels: CarLevels | null): { steerMax?: number } {
  const lock = steerLockAt(carId, levels);
  return lock === null ? {} : { steerMax: lock };
}

/**
 * What a car's levels set on its spec.
 * @param carId the roster id (an AI's "id#n" too)
 * @param levels its levels (none: its stock)
 * @returns the spec fields to set ({} when none)
 */
export function levelSpecOf(carId: string, levels: CarLevels | null): LevelSpec {
  return { ...(rallyBuildSpec(carId, levels) || {}), ...steerLockOf(carId, levels),
    ...stanceOfLevels(carId, levels) };
}

/**
 * ?rollsense: the stance SUSPENSION sets for the rollover.
 * @param carId the roster id (an AI's "id#n" too)
 * @param levels its levels (none: its stock)
 * @returns {cgScale, trackAdd} or {}
 */
function stanceOfLevels(carId: string, levels: CarLevels | null) {
  if (!FIX.rollsense || !levels) return {};
  return stanceMods(levels, stockLevels(carId), levelMods(carId, levels).gripLat) || {};
}
