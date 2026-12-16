// game/racenumber.ts - the number on the player's car: the profile's one race number
// at an organised event (a grid or a start order), none in free driving. The rule is the level's
// category (world/levels/category.ts isOrganised), not a list of ids.
import { isOrganised } from '../world/levels/category.ts';

/**
 * The race number the player's car wears on a level.
 * @param profile the profile (raceNum), or undefined before there is one
 * @param level the level being driven
 * @returns 1-99, or 0 for no number
 */
export function wornNumber(profile: { raceNum?: number } | undefined,
  level: { id: string; gen?: unknown; endless?: boolean }): number {
  return profile?.raceNum && isOrganised(level) ? profile.raceNum : 0;
}
