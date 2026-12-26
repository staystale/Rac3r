// story/loanopen.ts - WHEN THE BANK LENDS (?firstrun): the bank itself is always open, its loans
// only once the first highway run has been driven to any ending - finished, busted or crashed
// out - and its results accepted. No DOM: node tests it (tools/firstruncheck.mjs).
import { FIX } from '../core/fixes.ts';
import { RUNG_START, isStartOpen } from './eventladder.ts';
import type { StorySave } from './save.ts';

/** The mark in save.done that the first highway run was driven, however it ended. */
export const FIRST_TRIED_ID = 'hw-first-tried';

/** Why a loan cannot be taken yet, as its rows say it (the races' own lock words). */
export const LOANS_SHUT = 'NEEDS REP ' + RUNG_START;

/**
 * Whether the bank lends to a save: always without ?firstrun, or while a loan is held.
 * @param save the save
 * @returns true when loans are open
 */
export const isLoanOpen = (save: StorySave): boolean => !FIX.firstrun || !!save.loan
  || isStartOpen(save) || save.done.includes(FIRST_TRIED_ID);

/**
 * Marks the first highway run as driven.
 * @param save the save, changed in place
 */
export function noteFirstTried(save: StorySave): void {
  if (FIX.firstrun && !save.done.includes(FIRST_TRIED_ID)) save.done.push(FIRST_TRIED_ID);
}
