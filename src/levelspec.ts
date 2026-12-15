// levelspec.ts - WHAT A CAR'S LEVELS SET ON ITS SPEC: its rally build's gearbox, drive and drift
// fields (carlevels.ts rallyBuildSpec) and, with ?upvariety, its steering lock (upgradevariety.ts
// steerLockAt): SUSPENSION's upgrade for every car (owner 12-15: knuckles, arms and tie rods; the
// drift builds' lock is the ladder's, not a separate overlay).
import { FIX } from './core/fixes.ts';
import { rallyBuildSpec } from './carlevels.ts';
import { steerLockAt } from './upgradevariety.ts';
import type { CarLevels, RallyBuildSpec } from './carlevels.ts';

/**
 * The steering lock a car's SUSPENSION level gives (?upvariety), as a spec field.
 * @param carId the roster id (an AI's "id#n" too)
 * @param levels its levels
 * @returns {steerMax} or {}
 */
export function steerLockOf(carId: string, levels: CarLevels | null): { steerMax?: number } {
  const lock = FIX.upvariety ? steerLockAt(carId, levels) : null;
  return lock === null ? {} : { steerMax: lock };
}

/**
 * What a car's levels set on its spec.
 * @param carId the roster id (an AI's "id#n" too)
 * @param levels its levels (none: its stock)
 * @returns the spec fields to set ({} when none)
 */
export function levelSpecOf(carId: string, levels: CarLevels | null): Partial<RallyBuildSpec> {
  return { ...(rallyBuildSpec(carId, levels) || {}), ...steerLockOf(carId, levels) };
}
