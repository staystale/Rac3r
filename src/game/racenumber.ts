// game/racenumber.ts - the number on the player's car (?racenum): the profile's one race number
// at an organised event (a grid or a start order), none in free driving. The rule is the level's
// category (world/levels/category.ts isOrganised), not a list of ids.
import { FIX } from '../core/fixes.ts';
import { isOrganised } from '../world/levels/category.ts';

/**
 * The race number the player's car wears on a level.
 * @param profile the profile (raceNum), or undefined before there is one
 * @param level the level being driven
 * @param own the livery's own number, worn when ?racenum is off
 * @returns 1-99, or 0 for no number
 */
export function wornNumber(profile: { raceNum?: number } | undefined,
  level: { id: string; gen?: unknown; endless?: boolean }, own: number): number {
  if (!FIX.racenum) return own;
  return profile?.raceNum && isOrganised(level) ? profile.raceNum : 0;
}
