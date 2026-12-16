// ?buildlist: WHICH VERSION of a car the player picked in the Test-mode garage - the road car or
// its race series build (the two share one car id and one saved levels entry). It is saved per car
// (profile.build) when the picker sets it; upgrading never changes it (owner 12-16: "Upgrading a
// car shouldn't change its class in the test mode garage").
import { rallyLevels, levelsOf, STAT_NAMES } from '../carlevels.ts';
import { buildNameOf } from '../carclass.ts';
import { saveProfile } from './profile.ts';
import type { Profile } from './profile.ts';
import type { RosterRow } from '../cars.ts';
import { FIX } from '../core/fixes.ts';

/**
 * Whether a road version's saved levels are its race levels or better: the old rule that said
 * which version a car was, kept only as the one-time answer for a save with no pick.
 * @param profile the profile (its test-garage levels)
 * @param carId the car
 * @returns true at race levels or above
 */
export function atRaceLevels(profile: Profile, carId: string): boolean {
  const race = rallyLevels(carId), saved = levelsOf(carId, (profile.levels || {})[carId]);
  return !!race && !!saved && STAT_NAMES.every((stat) => saved[stat] >= race[stat]);
}

/**
 * Whether the player has the race build of a car (not its road version): the saved pick; a save
 * with none falls back once to the old levels rule and keeps the answer.
 * @param profile the profile
 * @param carId the car
 * @returns true for the build
 */
export function isBuildPicked(profile: Profile, carId: string): boolean {
  const saved = (profile.build || {})[carId];
  if (typeof saved === 'boolean') return saved;
  const asBuild = atRaceLevels(profile, carId);
  profile.build = { ...(profile.build || {}), [carId]: asBuild };
  saveProfile(profile);
  return asBuild;
}

/**
 * Saves the player's pick of a car's version.
 * @param profile the profile
 * @param carId the car
 * @param asBuild true for its race build
 */
export function setBuildPicked(profile: Profile, carId: string, asBuild: boolean): void {
  if ((profile.build || {})[carId] === asBuild) return;
  profile.build = { ...(profile.build || {}), [carId]: asBuild };
  saveProfile(profile);
}

/**
 * A car's name as the player has it: its race name for a build, its road name for a road car,
 * whatever its levels.
 * @param profile the profile
 * @param row the car
 * @returns the name
 */
export const pickedName = (profile: Profile, row: RosterRow): string =>
  (isBuildPicked(profile, row.id) ? buildNameOf(row.id) : null) ?? row.name;

/**
 * The launch option that carries the pick to the race (its field is dealt by it, not by levels).
 * @param profile the profile
 * @param carId the car
 * @returns the option, none with the switch off
 */
export const pickOpts = (profile: Profile, carId: string): { asBuild?: boolean } =>
  FIX.buildlist ? { asBuild: isBuildPicked(profile, carId) } : {};
