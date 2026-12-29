// story/loandeal.ts - WHAT A BANK'S SPONSOR DEALS DO TO A LOAN (?deals): LOAN TERMS (D3) cut the
// interest and raise the limit (story/bank.ts offersAt reads loanTerms); a CLEAR-IT BONUS (D4)
// pays once when a loan is cleared that was held through at least one event (so taking a loan and
// paying it back at once earns nothing). Pure but for the deal it ends. No DOM.
import { creditCompleted } from './dealloyalty.ts';
import type { LiveDeal } from './dealoffers.ts';
import { endDeal } from './dealsign.ts';
import { winBaseAt } from './dealvalue.ts';
import { storyDay } from './storyday.ts';
import type { StorySave } from './save.ts';

/** What a bank deal does to a loan's terms. */
export interface LoanTerms {
  cut: number;   // percent off the interest
  rise: number;   // percent more limit
  brand: string;   // the sponsor ('' for none)
}

/**
 * The loan terms the live deals give: the best loan deal's.
 * @param deals the live deals
 * @returns the terms (none: cut 0, rise 0)
 */
export function loanTerms(deals: LiveDeal[]): LoanTerms {
  let best: LoanTerms = { cut: 0, rise: 0, brand: '' };
  for (const deal of deals) {
    if (deal.code === 'D3' && deal.value > best.cut) {
      best = { cut: deal.value, rise: deal.second, brand: deal.brand };
    }
  }
  return best;
}

/**
 * The clear-it bonus of a loan that was just cleared: the deal ends, the pounds are returned for
 * the bank to pay.
 * @param save the save (its deal ends)
 * @param wasHeld the loan was held through at least one event
 * @returns the pounds and the sponsor, or null (no such deal, or the loan was not held)
 */
export function clearBonusOf(save: StorySave, wasHeld: boolean):
  { pounds: number; brand: string } | null {
  const state = save.deals, deal = state?.live.find((each) => each.code === 'D4');
  if (!state || !deal || !wasHeld) return null;
  const pounds = Math.round(deal.value * winBaseAt(save.rep));
  deal.earned += pounds;
  endDeal(state, deal, storyDay().day, false);
  creditCompleted(state, deal.brand);
  return { pounds, brand: deal.brand };
}
