// ?buildlist: WHICH VERSION of a car the player picked in the Test-mode garage - the road car or
// one of its race versions (the versions share one car id and one saved levels entry). The pick is
// a build key (raceversions.ts) or null for the road car, saved per car (profile.build) when the
// picker sets it; upgrading never changes it (owner 12-16: "Upgrading a car shouldn't change its
// class in the test mode garage"). A save from before a car could have several race versions
// holds true for its one version: that is the car's first.
import { rallyLevels, levelsOf, STAT_NAMES } from '../carlevels.ts';
import { buildNameOf, runningClsOf } from '../carclass.ts';
import { buildKeysOf, resolveBuild, roadIdOf } from '../raceversions.ts';
import { saveProfile } from './profile.ts';
import type { Profile } from './profile.ts';
import type { RosterRow } from '../cars.ts';

/**
 * Whether a car's saved levels are a race version's levels or better: the old rule that said
 * which version a car was, kept only as the one-time answer for a save with no pick.
 * @param profile the profile (its test-garage levels)
 * @param ref a build key (or a road id: its first version)
 * @returns true at race levels or above
 */
export function atRaceLevels(profile: Profile, ref: string): boolean {
  const race = rallyLevels(ref);
  const saved = levelsOf(roadIdOf(ref), (profile.levels || {})[roadIdOf(ref)]);
  return !!race && !!saved && STAT_NAMES.every((stat) => saved[stat] >= race[stat]);
}

/**
 * The race version a save names for a car: its key, true (a save from when a car had one: its
 * first version) or false (the road car). Anything else, or a version the car lacks, is none.
 * @param saved the profile's entry
 * @param carId the car
 * @returns the key, null for the road car, undefined for no usable pick
 */
function savedPick(saved: unknown, carId: string): string | null | undefined {
  if (saved === false) return null;
  const key = resolveBuild(saved === true ? carId : typeof saved === 'string' ? saved : null);
  return key && roadIdOf(key) === carId ? key : undefined;
}

/**
 * The race version the player has of a car (not its road version): the saved pick; a save with
 * none falls back once to the old levels rule (the first version whose levels it holds) and
 * keeps the answer.
 * @param profile the profile
 * @param carId the car
 * @returns the build key, or null for the road car
 */
export function pickedBuild(profile: Profile, carId: string): string | null {
  const saved = savedPick((profile.build || {})[carId], carId);
  if (saved !== undefined) return saved;
  const key = buildKeysOf(carId).find((each) => atRaceLevels(profile, each)) ?? null;
  profile.build = { ...(profile.build || {}), [carId]: key ?? false };
  saveProfile(profile);
  return key;
}

/**
 * Saves the player's pick of a car's version.
 * @param profile the profile
 * @param carId the car
 * @param key its build key, or null for the road car
 */
export function setBuildPicked(profile: Profile, carId: string, key: string | null): void {
  if (savedPick((profile.build || {})[carId], carId) === key) return;
  profile.build = { ...(profile.build || {}), [carId]: key ?? false };
  saveProfile(profile);
}

/**
 * A car's name as the player has it: its race name for a build, its road name for a road car,
 * whatever its levels.
 * @param profile the profile
 * @param row the car
 * @returns the name
 */
export function pickedName(profile: Profile, row: RosterRow): string {
  const key = pickedBuild(profile, row.id);
  return (key ? buildNameOf(key) : null) ?? row.name;
}

/**
 * What the car's levels are read through: its picked race version's key, else its road id (its
 * first version).
 * @param profile the profile
 * @param carId the car
 * @returns the key or the road id
 */
export const pickedRef = (profile: Profile, carId: string): string =>
  pickedBuild(profile, carId) ?? carId;

/**
 * The roster class the player's pick of a car runs as (cars.ts CLASSES id): its race version's,
 * else its own - what decides its fuel and pit stops.
 * @param profile the profile
 * @param carId the car
 * @returns the class
 */
export const pickedCls = (profile: Profile, carId: string): string =>
  runningClsOf(carId, pickedBuild(profile, carId));

/**
 * The launch option that carries the pick to the race (its field is dealt by it, not by levels).
 * @param profile the profile
 * @param carId the car
 * @returns the option
 */
export const pickOpts = (profile: Profile, carId: string): { build: string | null } =>
  ({ build: pickedBuild(profile, carId) });
