// story/dealvalue.ts - WHAT A DEAL IS WORTH (?deals): the pounds a deal pays or saves, its
// signing bonus and the cap on all the bonuses together, at a rep. Pure; tools/dealoffers.mjs
// prints it, and the pay step will use the same functions. The ASSUMPTIONS below are only for
// valuing a discount or a mileage in pounds: the pay itself never reads them. Every number is a
// PROPOSAL for the owner. No DOM.
import { DEAL_TYPES, SPOT_SHARE, rowOf } from './dealdata.ts';
import type { Offer } from './dealoffers.ts';
import { payoutOf } from './payout.ts';

/** The most the sponsors' bonuses add to one event's win: 60 % of the win base (owner 12-24). */
export const BONUS_CAP = 0.6;
// ASSUMPTIONS (to value a discount in pounds): a player spends this share of a win base in an
// event on things a discount takes off; drives this many km in an event (a highway run's 3 to 10,
// a race about 6); a higher distance deal counts this share of those km; a show deal's points
export const SPEND_SHARE = 0.25, KM_PER_EVENT = 6, HIGHER_KM_SHARE = 0.5, SHOW_POINTS = 200;
// a show deal's top: percent of the win base an event may pay (the draft's cap)
const SHOW_CAP_PERCENT = 15;
// the signing bonus: this share of the win base for each grade, once (PROPOSED 1 %; the draft's
// 5 % made signing worth up to half a win), twice that for the "big signing bonus" sponsors
const BONUS_SHARE_PER_GRADE = 0.01;
export const BIG_BONUS_BRANDS = ['gulp', 'marteeny'];
// signing the same brand again pays this share of the bonus (PROPOSED; foreman 12-28)
export const BONUS_AGAIN_SHARE = 0.25;
// the field the win base is read at: the middle of the field sizes (8 cars)
const FIELD = 8;

/** What a deal is worth in an event (pounds), by the way it pays. */
export interface EventValue {
  pounds: number;   // paid or saved in an event where its condition holds
  how: 'bonus' | 'saving' | 'flat' | 'distance' | 'once' | 'terms' | 'sets';
  once: number;   // pounds paid once (a clear-it bonus), or sets given
}

/** @returns the win base (pounds) of an 8-car event at a rep */
export const winBaseAt = (rep: number): number => payoutOf(rep, FIELD).winBase;

/**
 * What a deal is worth at a rep, in an event where its condition is met.
 * @param deal the offer (or a live deal's numbers)
 * @param rep the player's rep
 * @returns the value
 */
export function eventValue(deal: Pick<Offer, 'brand' | 'code' | 'value' | 'variant' | 'second'>
  & { spot?: string },
  rep: number): EventValue {
  const win = winBaseAt(rep);
  const percent = deal.value / 100;
  const none = { pounds: 0, once: 0 };
  switch (DEAL_TYPES[deal.code].reward) {
    case 'bonus': return { ...none, pounds: percent * win, how: 'bonus' };
    case 'discount': case 'sellup': return { ...none, pounds: percent * SPEND_SHARE * win,
      how: 'saving' };
    case 'flat': return { ...none, pounds: (deal.code === 'S3' ? spotShare(deal) : percent) * win,
      how: 'flat' };
    case 'perkm': return { ...none, pounds: percent * win * (rowOf(deal.brand)?.kmEvent
      ?? KM_PER_EVENT) * (deal.variant === 'high' ? HIGHER_KM_SHARE : 1), how: 'distance' };
    case 'show': return { ...none, pounds: Math.min(SHOW_CAP_PERCENT, deal.value * SHOW_POINTS
      / 100) / 100 * win, how: 'bonus' };
    case 'once': return { pounds: 0, once: deal.value * win, how: 'once' };
    case 'sets': return { pounds: 0, once: deal.value, how: 'sets' };
    default: return { ...none, how: 'terms' };
  }
}

/**
 * The signing bonus: paid once, by the pay step, through bank.ts moveMoney.
 * @param rep the player's rep
 * @param grade the deal's grade
 * @param brand the sponsor
 * @returns pounds
 */
export const signingBonus = (rep: number, grade: number, brand: string): number => Math.round(
  winBaseAt(rep) * BONUS_SHARE_PER_GRADE * grade * (BIG_BONUS_BRANDS.includes(brand) ? 2 : 1));

/**
 * The bonuses of one event under the cap.
 * @param lines the pounds each deal's bonus line pays
 * @param rep the player's rep
 * @returns the sum, the sum kept, and what the cap took off
 */
export function capBonus(lines: number[], rep: number): { sum: number; kept: number; cut: number } {
  const sum = lines.reduce((total, each) => total + each, 0);
  const kept = Math.min(sum, BONUS_CAP * winBaseAt(rep));
  return { sum, kept, cut: sum - kept };
}

/** @returns a sticker's pay as a share of a win: from 2 % toward the grade's figure by the spot */
export function spotShare(deal: { value: number; spot?: string }): number {
  return (2 + Math.max(0, deal.value - 2) * (SPOT_SHARE[deal.spot ?? 'bonnet'] ?? 1)) / 100;
}
