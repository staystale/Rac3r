// game/racenumber.ts - the number on the player's car: the profile's one race number (none
// picked: one dealt at random and kept, so no car lines up with a blank roof)
// at an organised event (a grid or a start order), none in free driving. The rule is the level's
// category (world/levels/category.ts isOrganised), not a list of ids.
import { isOrganised } from '../world/levels/category.ts';

// the numbers a car may wear: 1 to this
const NUM_MAX = 99;

/**
 * The player's race number as the house number reads it: the one picked, else the one dealt,
 * none when neither is there yet (nothing is dealt for it).
 * @param profile the profile, or undefined before there is one
 * @returns 1-99, or 0 for none
 */
export const houseNumberOf = (profile: { raceNum?: number; dealtNum?: number } | undefined):
  number => profile?.raceNum || profile?.dealtNum || 0;

/**
 * The race number the player's car wears on a level.
 * @param profile the profile (raceNum, dealtNum: changed when one is dealt), or undefined
 *   before there is one
 * @param level the level being driven
 * @returns 1-99, or 0 for no number
 */
export function wornNumber(profile: { raceNum?: number; dealtNum?: number } | undefined,
  level: { id: string; gen?: unknown; endless?: boolean }): number {
  if (!profile || !isOrganised(level)) return 0;
  if (profile.raceNum) return profile.raceNum;
  profile.dealtNum ??= 1 + Math.floor(Math.random() * NUM_MAX);
  return profile.dealtNum;
}
