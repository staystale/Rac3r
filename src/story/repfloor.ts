// story/repfloor.ts - REP BELOW ZERO (?repfloor; owner 12-26): rep may fall below 0. Every change
// of rep that can be a loss goes through moveRep. One loss never takes rep past -9 (LAST CHANCE);
// from -9 any loss is -10 and the career is over. A rep of -10 in the save IS the end: closing the
// page cannot undo it, and START AGAIN (story/save.ts restartSave) is the only way on. What was
// balanced for a rep of 0 up reads balanceRep, so below 0 counts as the start. Off: rep stops at 0.
// Pure: no DOM; node tests it (tools/repfloorcheck.mjs).
import { FIX } from '../core/fixes.ts';
import type { StorySave } from './save.ts';

/** The rep one loss stops at, and the rep that ends the career. THE OWNER'S TO CHANGE. */
export const LAST_CHANCE_REP = -9, CAREER_OVER_REP = -10;

// the marks in save.done of a warning not shown yet (so closing the page does not lose it)
const BELOW_MARK = 'rep-below', LAST_MARK = 'rep-last';

/** A warning about the rep: it fell below 0, or it is down to the last chance. */
export type RepWarning = 'below' | 'last';

/**
 * The rep after a change.
 * @param rep the rep before
 * @param change the change asked for (minus: a loss)
 * @returns the rep after it
 */
export function repAfter(rep: number, change: number): number {
  if (!FIX.repfloor) return Math.max(0, rep + change);
  if (rep <= CAREER_OVER_REP) return CAREER_OVER_REP;
  if (change >= 0) return rep + change;
  return rep <= LAST_CHANCE_REP ? CAREER_OVER_REP : Math.max(LAST_CHANCE_REP, rep + change);
}

/**
 * Moves the save's rep, and marks the warning it earns.
 * @param save the save, changed in place
 * @param change the change asked for
 */
export function moveRep(save: StorySave, change: number): void {
  const before = save.rep, after = repAfter(before, change);
  save.rep = after;
  if (!FIX.repfloor || after >= before) return;
  const mark = after === LAST_CHANCE_REP ? LAST_MARK
    : before >= 0 && after < 0 ? BELOW_MARK : '';
  if (mark && !save.done.includes(mark)) save.done.push(mark);
}

/**
 * Takes the warning waiting to be shown; its mark goes.
 * @param save the save, its done list changed in place
 * @returns the warning, or null (none, or the rep has moved on from it)
 */
export function takeRepWarning(save: StorySave): RepWarning | null {
  const isBelow = save.done.includes(BELOW_MARK), isLast = save.done.includes(LAST_MARK);
  if (!isBelow && !isLast) return null;
  save.done = save.done.filter((one) => one !== BELOW_MARK && one !== LAST_MARK);
  if (isLast && save.rep === LAST_CHANCE_REP) return 'last';
  return save.rep < 0 && save.rep > CAREER_OVER_REP ? 'below' : null;
}

/**
 * Whether the career has ended.
 * @param save the save
 * @returns true at the lowest rep (?repfloor)
 */
export const isCareerOver = (save: StorySave | null | undefined): boolean =>
  FIX.repfloor && !!save && save.rep <= CAREER_OVER_REP;

/**
 * The rep that locks, prizes, rivals and offers read: below 0 counts as 0.
 * @param rep the player's rep
 * @returns the rep to read (?repfloor off: as it is)
 */
export const balanceRep = (rep: number): number => (FIX.repfloor ? Math.max(0, rep) : rep);

/**
 * The rep of a save read from anything.
 * @param value the parsed value
 * @param toCount reads a count from 0 up from anything
 * @returns the rep, below 0 only with ?repfloor
 */
export const readRep = (value: unknown, toCount: (raw: unknown) => number): number => (
  FIX.repfloor && typeof value === 'number' && value < 0
    ? Math.max(CAREER_OVER_REP, Math.ceil(value)) || 0 : toCount(value));
