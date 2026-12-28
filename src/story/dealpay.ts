// story/dealpay.ts - WHAT A FINISHED EVENT DOES TO THE LIVE DEALS (?deals): the events paid under
// a brand are counted, a deal's events run down, and the SIGNING FEE is paid after the first event
// raced under the deal (owner 12-28: a fee for signing alone would be free money). The fee goes
// through bank.ts moveMoney, the one way money moves. The deals' own pay (bonus lines, savings,
// distance) comes with the pay step. No DOM.
import { moveMoney } from './bank.ts';
import { endDeal } from './dealsign.ts';
import type { DealsState } from './dealoffers.ts';
import { brandOf } from '../stickers.ts';
import type { StorySave } from './save.ts';

/**
 * Settles the live deals after one event raced.
 * @param save the Story save (the fee is paid into it)
 * @param state the deals state, changed in place
 * @param day the Story day
 * @returns the signing fees paid, pounds
 */
export function eventRaced(save: StorySave, state: DealsState, day: number): number {
  let fees = 0;
  for (const deal of [...state.live]) {
    if (deal.feeDue > 0) {
      moveMoney(save, (brandOf(deal.brand)?.name ?? deal.brand.toUpperCase()) + ' signing fee',
        deal.feeDue);
      fees += deal.feeDue;
      deal.earned += deal.feeDue;
      deal.feeDue = 0;
    }
    const entry = state.done.find((each) => each.brand === deal.brand);
    if (entry) entry.count += 1;
    else state.done.push({ brand: deal.brand, count: 1 });
    deal.left -= 1;
    if (deal.left <= 0) endDeal(state, deal, day, false);
  }
  state.results = [...state.results, 'ok' as const].slice(-10);
  return fees;
}
