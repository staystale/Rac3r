// story/ards.ts - THE ARDS RACE LICENCE'S ACCOUNTS (?ardstest; docs/specs/story-events-table.md
// section 5): when it opens, its one fee, each part kept as it is passed, and the licence with its
// rep bonus once all three are. The parts are missions (missions/ardsdata.ts) kept in save.done
// like the driving missions; the fee is a mark there too, so the save has no new field.
import { moveMoney } from './bank.ts';
import { ARDS_FEE_MARK, ARDS_PARTS } from './save.ts';
import { RUNG_ARDS } from './eventladder.ts';
import type { StorySave } from './save.ts';

/** pounds: the plain licence fee, taken once (a PROPOSAL: the owner decides) */
export const ARDS_FEE_POUNDS = 50;
/** rep: what the licence adds when it is earned (a PROPOSAL: the advanced licence's bonus) */
export const ARDS_REP_BONUS = 15;

/**
 * Why the ARDS licence cannot be taken yet.
 * @param save the save
 * @returns the reason, or '' when it is open (or already held)
 */
export function ardsLockedReason(save: StorySave): string {
  if (!save.licences.includes('driving')) return 'AFTER THE DRIVING LICENCE';
  return save.rep < RUNG_ARDS ? 'NEEDS REP ' + RUNG_ARDS : '';
}

/** @returns the fee still to pay, pounds (0 once paid or once the licence is held) */
export const ardsFeeDue = (save: StorySave): number => (save.licences.includes('ards')
  || save.done.includes(ARDS_FEE_MARK) ? 0 : ARDS_FEE_POUNDS);

/**
 * Takes the fee (once, a BARCLUNKS line) before the first lap.
 * @param save the save, changed in place
 * @returns the lap may start (fee paid now or before)
 */
export function takeArdsFee(save: StorySave): boolean {
  const due = ardsFeeDue(save);
  if (!due) return true;
  if (save.money < due) return false;
  moveMoney(save, 'ARDS licence fee', -due);
  save.done.push(ARDS_FEE_MARK);
  return true;
}

/** @returns how many of the three circuits are passed */
export const ardsPassed = (save: StorySave): number => ARDS_PARTS
  .filter((part) => save.done.includes(part)).length;

/**
 * A part just passed (already in save.done): the licence and its rep bonus when it is the last.
 * @param save the save, changed in place
 * @param missionId the mission passed
 * @returns the licence was earned just now
 */
export function earnArds(save: StorySave, missionId: string): boolean {
  if (!ARDS_PARTS.includes(missionId) || save.licences.includes('ards')) return false;
  if (ardsPassed(save) < ARDS_PARTS.length) return false;
  save.licences.push('ards');
  save.rep += ARDS_REP_BONUS;
  return true;
}
