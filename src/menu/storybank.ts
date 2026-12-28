// menu/storybank.ts - BARCLUNKS, THE STORY BANK (?storybank; story/bank.ts): a parody bank in
// blues and greys, calmer than a real banking app. Three screens, each the hub's own pane with the
// home strip over it: YOUR PAYMENTS (the balance, the loan held with PAY OFF EARLY, the payments
// list, a LOANS button), LOANS (the limit set by rep and the three terms, every sum stated up
// front) and the one CONFIRM before a loan is taken. Every BACK goes to the screen before it.
import { addButton, addElement } from './widgets.ts';
import { MENU_COL } from './palette.ts';
import { pane, rowButton } from './storyscreens.ts';
import { pounds } from './storystrip.ts';
import { autoSave, storyStore } from '../story/store.ts';
import { canPayOff, canPayOffMortgage, limitOf, offersAt, paymentsOf, payOffEarly, payOffMortgage,
  takeLoan } from '../story/bank.ts';
import { FIX } from '../core/fixes.ts';
import { LOANS_SHUT, isLoanOpen } from '../story/loanopen.ts';
import type { Menu } from '../menu.ts';
import type { HomeWays } from './storyscreens.ts';
import type { Offer } from '../story/bank.ts';
import type { StorySave } from '../story/save.ts';

// the parody sort code and account number on the account card
const SORT_CODE = '13-37-00', ACCOUNT_NO = '00270027';

const BANK = MENU_COL.bank;
const BANK_CSS = `
#menu .bk .bbar { display: flex; align-items: center; gap: 10px; padding: 8px 10px; \
background: ${BANK.bar}; border: 2px solid #000; }
#menu .bk .bbar b { font-size: 17px; letter-spacing: .16em; color: ${BANK.text}; }
#menu .bk .bbar span { margin-left: auto; font-size: 13px; color: ${BANK.mute}; }
#menu .bk .bcard { padding: 10px 12px; background: ${BANK.card}; border: 2px solid ${BANK.line}; \
display: flex; flex-direction: column; gap: 3px; color: ${BANK.text}; }
#menu .bk .bcard .bk-k { font-size: 12px; color: ${BANK.mute}; letter-spacing: .1em; }
#menu .bk .bcard .bk-big { font-size: 26px; color: ${BANK.text}; letter-spacing: .04em; }
#menu .bk .bcard .bk-mid { font-size: 18px; color: ${BANK.blue}; }
#menu .bk .bcard .bk-line { font-size: 13px; color: ${BANK.text}; }
#menu .bk .blist { display: flex; flex-direction: column; background: ${BANK.card}; \
border: 2px solid ${BANK.line}; }
#menu .bk .bpay { display: flex; justify-content: space-between; gap: 10px; padding: 8px 12px; \
font-size: 14px; color: ${BANK.text}; border-bottom: 1px solid ${BANK.line}; }
#menu .bk .bpay:last-child { border-bottom: 0; }
#menu .bk .bpay span:last-child { flex: none; white-space: nowrap; }
#menu .bk .bpay .in { color: ${BANK.blue}; }
#menu .bk .bpay .out { color: ${BANK.out}; }
#menu .bk .cols { display: flex; flex-direction: column; gap: 10px; }
#menu .bk .col { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
#menu .bk button.bk-btn { background: ${BANK.button}; border-color: #000; \
box-shadow: inset 0 0 0 2px ${BANK.blue}, 4px 4px 0 #000; color: ${BANK.text}; \
background-image: none; }
#menu .bk button.bk-btn.is-locked { opacity: .5; }
#menu .bk .tx .nm { display: block; font-size: 15px; }
#menu .bk .tx .k { display: block; font-size: 13px; color: ${BANK.mute}; margin-top: 2px; }
@media (orientation: portrait) {
  #menu .bk .col { display: contents; }
  #menu .bk .o1 { order: 1; } #menu .bk .o2 { order: 2; } #menu .bk .o3 { order: 3; }
  #menu .bk .o4 { order: 4; } #menu .bk .o5 { order: 5; } #menu .bk .o6 { order: 6; }
}
@media (orientation: landscape) {
  #menu .bk { padding: 8px; gap: 6px; }
  #menu .bk .cols { flex-direction: row; align-items: flex-start; gap: 8px; }
  #menu .bk .col { flex: 1; gap: 6px; }
}
`;

let styled = false;
/** Puts the bank's style into the page once. */
function ensureBankStyle(): void {
  if (styled) return;
  styled = true;
  const style = document.createElement('style');
  style.textContent = BANK_CSS;
  document.head.appendChild(style);
}

/** @returns the Story save (the bank is only opened from a home that has one) */
const saveOf = (): StorySave => storyStore().save!;

/** The bank's pane: the strip over it, the bank's class, the BARCLUNKS bar and the player. */
function bankPane(menu: Menu, extra = ''): { panel: HTMLElement; cols: HTMLElement } {
  ensureBankStyle();
  const panel = pane(menu, true);
  panel.classList.add('bk');
  const bar = addElement(panel, 'div', '', 'bbar');
  addElement(bar, 'b', 'BARCLUNKS');
  const name = addElement(bar, 'span', '');
  name.textContent = extra || (menu.profile.name || '').trim();
  return { panel, cols: addElement(panel, 'div', '', 'cols') };
}

/** A card with small words over a figure and more small lines. */
function card(parent: HTMLElement, key: string, big: string, lines: string[] = [],
  order = 1): HTMLElement {
  const box = addElement(parent, 'div', '', 'bcard o' + order);
  addElement(box, 'span', key, 'bk-k');
  addElement(box, 'span', big, 'bk-big');
  for (const line of lines) addElement(box, 'span', line, 'bk-line');
  return box;
}

/** A signed amount: plus for money in, minus for out. */
const signed = (amount: number): string => (amount < 0 ? '−' : '+') + pounds(Math.abs(amount));

/** The loan held: what is owed and how it is repaid, with PAY OFF EARLY. */
function loanCard(menu: Menu, parent: HTMLElement, ways: HomeWays): void {
  const save = saveOf(), loan = save.loan;
  if (!loan) {
    card(parent, 'YOUR LOAN', 'NONE', ['YOU OWE THE BANK NOTHING.'], 2);
    return;
  }
  card(parent, 'YOUR LOAN · YOU OWE', pounds(loan.owed), [loan.share + '% OF EACH PRIZE GOES TO IT',
    loan.left + (loan.left === 1 ? ' EVENT' : ' EVENTS') + ' LEFT OF ITS TERM'], 2);
  const affordable = canPayOff(save);
  const button = addButton(menu, parent, 'PAY OFF EARLY · ' + pounds(loan.owed), () => {
    if (payOffEarly(save)) autoSave();
    showBank(menu, ways);
  }, 'bk-btn o3', !affordable, affordable ? '' : 'NEED ' + pounds(loan.owed - save.money));
  button.style.flex = 'none';
}

/** ?homebuy: the mortgage held: what is owed, its share of each prize, with PAY OFF EARLY. */
function mortgageCard(menu: Menu, parent: HTMLElement, ways: HomeWays): void {
  const save = saveOf(), held = save.mortgage;
  if (!held) return;
  card(parent, 'YOUR MORTGAGE · YOU OWE', pounds(held.owed), [held.share
    + '% OF EACH PRIZE GOES TO IT', held.left + (held.left === 1 ? ' EVENT' : ' EVENTS')
    + ' LEFT OF ITS TERM'], 2);
  const affordable = canPayOffMortgage(save);
  const button = addButton(menu, parent, 'PAY OFF MORTGAGE · ' + pounds(held.owed), () => {
    if (payOffMortgage(save)) autoSave();
    showBank(menu, ways);
  }, 'bk-btn o3', !affordable, affordable ? '' : 'NEED ' + pounds(held.owed - save.money));
  button.style.flex = 'none';
}

/**
 * BARCLUNKS main: YOUR PAYMENTS. The balance, the loan held, a LOANS button, then the payments.
 * @param menu the menu context
 * @param ways where BACK goes
 */
export function showBank(menu: Menu, ways: HomeWays): void {
  const save = saveOf(), { cols } = bankPane(menu);
  const left = addElement(cols, 'div', '', 'col'), right = addElement(cols, 'div', '', 'col');
  card(left, 'RACING CURRENT ACCOUNT', pounds(save.money),
    ['AVAILABLE TO SPEND', 'SORT ' + SORT_CODE + ' · ACC ' + ACCOUNT_NO]);
  loanCard(menu, right, ways);
  if (FIX.homebuy) mortgageCard(menu, right, ways);
  addButton(menu, left, 'LOANS ▶', () => showLoans(menu, ways), 'bk-btn o4');
  addElement(right, 'div', 'YOUR PAYMENTS', 'sub o5');
  const list = addElement(right, 'div', '', 'blist o5');
  for (const payment of paymentsOf(save)) {
    const row = addElement(list, 'div', '', 'bpay');
    addElement(row, 'span', payment.what);
    addElement(row, 'span', signed(payment.amount), payment.amount < 0 ? 'out' : 'in');
  }
  // (landscape: HOME under LOANS, so both stay on the screen; portrait: last)
  addButton(menu, left, '◀ HOME', ways.home, 'o6');
}

/** One term's button: its length and amount, then the share and the total, all stated up front. */
function offerButton(menu: Menu, parent: HTMLElement, offer: Offer, shut: string,
  ways: HomeWays): void {
  const { term } = offer;
  rowButton(menu, parent, term.name + ' · ' + term.events + ' EVENTS · ' + pounds(offer.borrowed),
    'REPAY ' + pounds(offer.total) + ' · ' + term.share + '% OF EACH PRIZE',
    () => showConfirm(menu, offer, ways), 'cat bk-btn', shut);
}

/**
 * LOANS: the limit set by rep and the three terms, shortest first.
 * @param menu the menu context
 * @param ways where BACK goes
 */
export function showLoans(menu: Menu, ways: HomeWays): void {
  const save = saveOf(), { panel, cols } = bankPane(menu, 'LOANS');
  const left = addElement(cols, 'div', '', 'col'), right = addElement(cols, 'div', '', 'col');
  const isOpen = isLoanOpen(save);
  card(left, 'YOUR LIMIT · SET BY REP ' + save.rep, pounds(limitOf(save.rep)),
    [...(isOpen ? [] : ['LOANS OPEN AFTER YOUR FIRST HIGHWAY RUN.']),
      'SHORTER TERM: A LITTLE MORE.', 'LONGER TERM: LESS.', 'PAY OFF EARLY ANY TIME.']);
  const shut = save.loan ? 'ONE LOAN AT A TIME' : isOpen ? '' : LOANS_SHUT;
  for (const offer of offersAt(save.rep)) offerButton(menu, right, offer, shut, ways);
  addButton(menu, panel, '◀ BACK', () => showBank(menu, ways));
}

/**
 * The one question before a loan is taken, the sums said plainly.
 * @param menu the menu context
 * @param offer the term picked
 * @param ways where BACK goes
 */
function showConfirm(menu: Menu, offer: Offer, ways: HomeWays): void {
  const { panel, cols } = bankPane(menu, 'CONFIRM');
  const { term } = offer, box = addElement(cols, 'div', '', 'col');
  card(box, 'YOU BORROW ' + pounds(offer.borrowed), 'YOU REPAY ' + pounds(offer.total),
    ['FROM ' + term.share + '% OF EACH PRIZE', 'OVER ' + term.events + ' EVENTS',
      'THE MONEY IS YOURS AT ONCE. PAY OFF EARLY AT ANY TIME.']);
  addButton(menu, box, 'TAKE THIS LOAN', () => {
    if (takeLoan(saveOf(), term.id)) autoSave();
    showBank(menu, ways);
  }, 'bk-btn go o2');
  addButton(menu, panel, '◀ BACK', () => showLoans(menu, ways));
}
