// driftspec.ts - THE DRIFT BUILD'S SPEC (?driftspec): a road version's rally build overlays the
// gearbox, final drive, drive and aero (carlevels.ts rallyBuildSpec); a DRIFT build also has to
// carry what makes it a drift car - the angle kit's steering lock, the softer rear axle (its
// cornering stiffnesses) and no driver aids from its race SUSPENSION level, and the yaw inertia of
// its race body from its race BODY level. A race row states them only when it is a drift row (a
// steerMax); every other build, and every level below the race one, is untouched.
import type { RosterRow } from './cars.ts';
import { FIX } from './core/fixes.ts';
import type { CarLevels } from './carlevels.ts';

/** What a drift build adds to the spec. */
export interface DriftSpec {
  steerMax?: number; caF?: number; caR?: number; aids?: RosterRow['aids'];
  izzK?: number; Izz?: number;
}

/**
 * The drift build's fields at a car's levels.
 * @param road the road version's roster row (its mass and body size give the yaw inertia)
 * @param race its race row
 * @param raceLevels the race build's levels (the levels it is reached at)
 * @param levels the car's levels
 * @returns the fields to set, or null (switch off, not a drift row, no levels)
 */
export function driftSpecOf(road: RosterRow, race: RosterRow, raceLevels: CarLevels,
  levels: CarLevels | null): DriftSpec | null {
  if (!FIX.driftspec || !levels || race.steerMax === undefined) return null;
  const out: DriftSpec = {};
  if (levels.suspension >= raceLevels.suspension) {
    // (?upvariety: the lock is the SUSPENSION ladder's, level 10 the car's own limit)
    if (!FIX.upvariety) out.steerMax = race.steerMax;
    out.caF = race.caF;
    out.caR = race.caR;
    out.aids = race.aids;
  }
  if (levels.body >= raceLevels.body && race.izzK !== undefined) {
    out.izzK = race.izzK;
    // (cars.ts spec(): Izz = m (len^2 + wid^2) / 12 x izzK)
    out.Izz = road.mass * (road.len * road.len + road.wid * road.wid) / 12 * race.izzK;
  }
  return out;
}
