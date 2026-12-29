// story/bank.ts - THE STORY BANK (?storybank; docs/specs/story-requirements.md section 5): the
// ONE table of loan numbers (the limit by rep, the three terms), and the pure moves on a save: take
// a loan, pay it off early, take the share of a prize, move money (with its payment line). No DOM,
// so node can test it (tools/storysavecheck.mjs). Every number here is a PROPOSAL for the owner.
import type { StorySave, StoryLoan, TermId } from './save.ts';
import { careerPoint } from './repscale.ts';
import { MAX_PAYMENTS, START_MONEY, cleanWords } from './save.ts';
import { clearBonusOf, loanTerms } from './loandeal.ts';
import type { LiveDeal } from './dealoffers.ts';

// pounds: the most a loan limit is (at the top rep), and the limit at rep 0
export const LIMIT_TOP = 100000, LIMIT_START = 2000;
// the rep that earns the top limit: the end game, where the mansion opens (story/homes.ts)
export const LIMIT_REP = 1000;
// pounds: limits are rounded to this
const LIMIT_ROUND = 100;

/** One loan term: its length in events, the share of each prize, the sums as multiples. */
export interface Term {
  id: TermId;
  name: string;
  events: number;   // the term: events to repay it in
  share: number;   // percent of each prize that goes to the loan
  borrow: number;   // the amount borrowed, as a multiple of the limit
  repay: number;   // the total repaid, as a multiple of the amount borrowed
}

// a SHORTER term lends slightly more; a LONGER one less (owner 12-20)
export const TERMS: Term[] = [
  { id: 'short', name: 'SHORT', events: 3, share: 40, borrow: 1.1, repay: 1.1 },
  { id: 'medium', name: 'MEDIUM', events: 6, share: 25, borrow: 1.0, repay: 1.15 },
  { id: 'long', name: 'LONG', events: 10, share: 15, borrow: 0.8, repay: 1.2 },
];

/**
 * The loan limit rep earns: £2,000 at rep 0, rising on a curve (slow at first, faster later) to
 * £100,000 at rep 1,000.
 * @param rep the player's rep
 * @returns pounds
 */
export function limitOf(rep: number): number {
  const part = Math.min(1, Math.max(0, careerPoint(rep)) / LIMIT_REP);
  const raw = LIMIT_START + (LIMIT_TOP - LIMIT_START) * part * part;
  return Math.round(raw / LIMIT_ROUND) * LIMIT_ROUND;
}

/** What a term offers at a rep: the sums stated up front. */
export interface Offer {
  term: Term;
  borrowed: number;
  total: number;
  sponsor?: { brand: string; cut: number; rise: number };   // a bank deal's terms (D3)
}

/**
 * The three offers at a rep, shortest term first.
 * @param rep the player's rep
 * @param deals the live sponsor deals (a bank's LOAN TERMS cut the interest and raise the limit)
 * @returns the offers
 */
export function offersAt(rep: number, deals: LiveDeal[] = []): Offer[] {
  const terms = loanTerms(deals), limit = limitOf(rep) * (1 + terms.rise / 100);
  const sponsor = terms.cut > 0 ? { brand: terms.brand, cut: terms.cut, rise: terms.rise }
    : undefined;
  return TERMS.map((term) => {
    const borrowed = Math.round(limit * term.borrow);
    const interest = borrowed * (term.repay - 1) * (1 - terms.cut / 100);
    return { term, borrowed, total: borrowed + Math.round(interest),
      ...(sponsor ? { sponsor } : {}) };
  });
}

/**
 * Writes a payment down (newest first, the list capped).
 * @param save the save, changed in place
 * @param what the words ("Loan taken")
 * @param amount pounds in (plus) or out (minus)
 */
export function addPayment(save: StorySave, what: string, amount: number): void {
  save.payments = [{ what, amount }, ...(save.payments ?? [])].slice(0, MAX_PAYMENTS);
}

/**
 * THE ONE WAY MONEY MOVES: changes the save's money and writes the payment line in the same
 * step, so BARCLUNKS always shows where the money went. Callers check the player can afford it.
 * @param save the save, changed in place
 * @param what the words (cleaned to what a payment line may hold)
 * @param amount pounds in (plus) or out (minus)
 */
export function moveMoney(save: StorySave, what: string, amount: number): void {
  save.money += amount;
  addPayment(save, cleanWords(what), amount);
}

/**
 * The payments to show, newest first, ending with the Story start money (which is the start
 * difficulty's and is not stored).
 * @param save the save
 * @returns the payments
 */
export function paymentsOf(save: StorySave): { what: string; amount: number }[] {
  return [...(save.payments ?? []), { what: 'Story start', amount: START_MONEY[save.diff] }];
}

/**
 * Takes a loan: the money arrives at once. One loan at a time.
 * @param save the save, changed in place
 * @param termId the term picked
 * @returns the loan, or null (a loan is held, or no such term)
 */
export function takeLoan(save: StorySave, termId: TermId): StoryLoan | null {
  const offer = offersAt(save.rep, save.deals?.live).find((entry) => entry.term.id === termId);
  if (save.loan || !offer) return null;
  save.loan = { term: termId, borrowed: offer.borrowed, owed: offer.total, share: offer.term.share,
    left: offer.term.events };
  moveMoney(save, 'Loan taken', offer.borrowed);
  return save.loan;
}

/** @returns the loan can be paid off now (one is held and the money covers it) */
export const canPayOff = (save: StorySave): boolean => !!save.loan && save.money >= save.loan.owed;

/**
 * Pays the loan off early, in full.
 * @param save the save, changed in place
 * @returns it was paid
 */
export function payOffEarly(save: StorySave): boolean {
  if (!save.loan || !canPayOff(save)) return false;
  moveMoney(save, 'Loan paid off', -save.loan.owed);
  const wasHeld = save.loan.left < (TERMS.find((term) => term.id === save.loan!.term)?.events ?? 0);
  delete save.loan;
  payClearBonus(save, wasHeld);
  return true;
}

/**
 * What the loan would take from a prize (nothing changes).
 * @param save the save
 * @param prize pounds won
 * @returns pounds
 */
export function loanCut(save: StorySave, prize: number): number {
  return save.loan && prize > 0 ? Math.min(save.loan.owed, Math.floor(prize * save.loan.share
    / 100)) : 0;
}

/**
 * Takes the loan's share from a prize (one call per event paid). The share is never more than
 * what is owed; one event of the term is used up; a loan paid in full goes away. Past the term
 * (left 0) the share still comes.
 * @param save the save, changed in place (the money is NOT added: the caller adds what is kept)
 * @param prize pounds won
 * @returns what the player keeps of it
 */
export function payFromPrize(save: StorySave, prize: number): number {
  if (!(prize > 0)) return Math.max(0, prize || 0);
  const loanPaid = payLoanShare(save, prize);
  return prize - loanPaid - payMortgageShare(save, prize, prize - loanPaid);
}

/**
 * What the loan and the mortgage will take of a prize, before it is paid (what payFromPrize takes).
 * @param save the save (not changed)
 * @param prize pounds won
 * @returns the loan's and the mortgage's shares, pounds
 */
export function sharesOfPrize(save: StorySave, prize: number): { loan: number; mortgage: number } {
  const loan = loanCut(save, prize);
  return { loan, mortgage: mortgageCut(save, prize, prize - loan) };
}

/** @returns the mortgage can be paid off now (one is held and the money covers it) */
export const canPayOffMortgage = (save: StorySave): boolean => !!save.mortgage
  && save.money >= save.mortgage.owed;

/**
 * Pays the mortgage off early, in full.
 * @param save the save, changed in place
 * @returns it was paid
 */
export function payOffMortgage(save: StorySave): boolean {
  if (!save.mortgage || !canPayOffMortgage(save)) return false;
  moveMoney(save, 'Mortgage paid off', -save.mortgage.owed);
  delete save.mortgage;
  return true;
}

/**
 * Takes the loan's share of a prize (the loan's own part of payFromPrize).
 * @param save the save, changed in place
 * @param prize pounds won
 * @returns what it took
 */
function payLoanShare(save: StorySave, prize: number): number {
  const loan = save.loan;
  if (!loan) return 0;
  const paid = loanCut(save, prize);
  loan.owed -= paid;
  loan.left = Math.max(0, loan.left - 1);
  if (paid > 0) addPayment(save, 'Loan share of prize', -paid);
  if (loan.owed <= 0) {
    delete save.loan;
    payClearBonus(save, true);
  }
  return paid;
}

/** Pays a CLEAR-IT BONUS (D4) for a loan just cleared, when the player has that deal. */
function payClearBonus(save: StorySave, wasHeld: boolean): void {
  const bonus = clearBonusOf(save, wasHeld);
  if (bonus) moveMoney(save, 'Clear-it bonus', bonus.pounds);
}

// THE MORTGAGE on a home (?homebuy; the owner's): what is not paid as a deposit is repaid with this
// much more on top, by this share of every prize, over about this many events; it is apart from
// the one loan, and the two together never take more than the prize
export const MORTGAGE = { repay: 1.2, sharePercent: 25, events: 24 };

/**
 * What a mortgage would take from a prize (nothing changes).
 * @param save the save
 * @param prize pounds won
 * @param room the most it may take (what the loan leaves of the prize)
 * @returns pounds
 */
export function mortgageCut(save: StorySave, prize: number, room = prize): number {
  const held = save.mortgage;
  return held && prize > 0 ? Math.min(held.owed, Math.floor(prize * held.share / 100),
    Math.max(0, room)) : 0;
}

/**
 * Takes the mortgage's share of a prize (a BARCLUNKS line; one event of its term used; paid in
 * full it goes away).
 * @param save the save, changed in place
 * @param prize pounds won
 * @param room the most it may take (what the loan leaves of the prize)
 * @returns what it took
 */
export function payMortgageShare(save: StorySave, prize: number, room = prize): number {
  const held = save.mortgage;
  if (!held) return 0;
  const paid = mortgageCut(save, prize, room);
  held.owed -= paid;
  held.left = Math.max(0, held.left - 1);
  if (paid > 0) addPayment(save, 'Mortgage share of prize', -paid);
  if (held.owed <= 0) delete save.mortgage;
  return paid;
}

/**
 * Starts a mortgage on a home: the deposit goes now, the rest is owed with its extra.
 * @param save the save, changed in place
 * @param price the home's price, pounds
 * @param deposit the deposit paid now, pounds
 * @param name the home's name for the payment line
 */
export function takeMortgage(save: StorySave, price: number, deposit: number, name: string): void {
  moveMoney(save, 'Home deposit - ' + name, -deposit);
  save.mortgage = { owed: Math.round((price - deposit) * MORTGAGE.repay),
    share: MORTGAGE.sharePercent, left: MORTGAGE.events };
}
