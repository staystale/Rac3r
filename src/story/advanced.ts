// story/advanced.ts - THE ADVANCED LICENCE'S ACCOUNTS (?advlicence): each of its four lessons is
// a mark in save.done once ticked (ticked for good); the licence and its rep bonus come when all
// four are. Free, optional, opens nothing. The lessons are missions (missions/advancedata.ts),
// the pattern of story/ards.ts: the save has no new field.
import { ADV_IDS } from '../missions/advanced.ts';
import { RUNG_START, gateRepOf } from './eventladder.ts';
import type { StorySave } from './save.ts';

/** rep: what the licence adds when all four lessons are ticked */
export const ADVANCED_REP_BONUS = 15;

/**
 * Why the advanced licence cannot be started yet (?firstrun: its rep bonus must not open the
 * rest before the first highway run is done).
 * @param save the save
 * @returns the reason, or '' when it is open
 */
export const advancedLockedReason = (save: StorySave): string =>
  gateRepOf(save) < RUNG_START ? 'NEEDS REP ' + RUNG_START : '';

/** @returns how many of the four lessons are ticked */
export const advancedPassed = (save: StorySave): number => ADV_IDS
  .filter((lessonId) => save.done.includes(lessonId)).length;

/**
 * A lesson just ticked (already in save.done): the licence and its rep bonus when it is the last.
 * @param save the save, changed in place
 * @param missionId the mission passed
 * @returns the licence was earned just now
 */
export function earnAdvanced(save: StorySave, missionId: string): boolean {
  if (!(ADV_IDS as readonly string[]).includes(missionId)) return false;
  if (save.licences.includes('advanced') || advancedPassed(save) < ADV_IDS.length) return false;
  save.licences.push('advanced');
  save.rep += ADVANCED_REP_BONUS;
  return true;
}
