// menu/storyresults.ts - WHAT A STORY RUN COST, ON THE RESULTS (?storycosts; owner 12-22): the
// lines PAID, REPAIRS, FINES (each as its card said) and REP, then ACCEPT (the money moves; the
// car comes back whole, or locked with what it owes when you cannot pay), RETRY (the attempt never
// happened) and, when you cannot pay, BARCLUNKS for a loan. A bust has no RETRY. Leaving an event
// from the menu is free and shows none of this.
import { addButton, addElement } from './widgets.ts';
import { pounds } from './storystrip.ts';
import { MENU_COL } from './palette.ts';
import { fmtTime } from '../hud/widgets.ts';
import { clockText, gradeOf } from '../story/hwbonus.ts';
import { stopResultsPulse } from './resultspulse.ts';
import { showBank } from './storybank.ts';
import type { Menu } from '../menu.ts';
import type { StoryCosts } from './menutypes.ts';
import type { Series, Settlement } from '../story/runcosts.ts';

// the most repairs listed one by one on the bill's line; past it their number is said
const MENDS_LISTED = 4;

/** Where the buttons go: RETRY (none: not offered), leaving, and this screen again. */
export interface CostWays { retry: (() => void) | null; leave: () => void; again: () => void }

/**
 * One line of the costs: a name and its figure.
 * @param panel the pane
 * @param name the words
 * @param value the figure
 * @param good the figure is money in (green), else money out (red)
 */
function addCostLine(panel: HTMLElement, name: string, value: string, good: boolean): void {
  const row = addElement(panel, 'div', '');
  row.style.cssText = 'display:flex;gap:8px';
  addElement(row, 'div', name).style.cssText = 'flex:1;font-size:12px';
  addElement(row, 'div', value).style.cssText = 'font-size:12px;color:'
    + (good ? MENU_COL.good : MENU_COL.bad);
}

/**
 * ?hwbonus: the finish time against the target, its grade with the time of the next one up, and
 * the time bonus when it was earned.
 * @param box the lines
 * @param settled the settlement
 */
function addTimeLines(box: HTMLElement, settled: Settlement): void {
  addCostLine(box, 'TIME · TARGET ' + clockText(settled.targetS), fmtTime(settled.timeS),
    settled.bonus > 0);
  const { grade, next, nextS } = gradeOf(settled.timeS, settled.targetS);
  if (grade) addCostLine(box, 'GRADE' + (next ? ' · BEAT '
    + clockText(Math.floor(nextS)) + ' FOR ' + next : ''), grade, settled.bonus > 0);
  if (settled.bonus > 0) addCostLine(box, 'TIME BONUS', '+' + pounds(settled.bonus), true);
}

/**
 * A championship round's lines: the series bonus (inside PAID) and the standing (each
 * driver's points are in the results table).
 * @param box the lines
 * @param series the round's series figures
 */
function addSeriesLines(box: HTMLElement, series: Series): void {
  if (series.bonus > 0) {
    addCostLine(box, 'SERIES BONUS (IN PAID)', '+' + pounds(series.bonus), true);
  }
  addCostLine(box, 'STANDING', 'P' + series.rank + ' · ' + series.total + ' PTS', true);
}

/**
 * What the repairs are made of, so the sum can be followed: each repair of a few, else how many.
 * @param mends the cost at each reset and at the end
 * @returns the words after REPAIRS ('' for one or none)
 */
const mendWords = (mends: number[]): string => (mends.length < 2 ? ''
  : ' · ' + (mends.length <= MENDS_LISTED ? mends.join(' + ') : mends.length + ' CRASHES'));

/**
 * The lines of a settlement: PAID, REPAIRS, FINES, REP, then what is left or what cannot be paid.
 * @param panel the pane
 * @param settled the settlement
 */
export function addCostLines(panel: HTMLElement, settled: Settlement): void {
  if (settled.end === 'crashout') addElement(panel, 'div', 'THE RUN DID NOT FINISH: NO PAY',
    'sub');
  // (the lines run in two columns where the pane is wide, so a short screen still shows ACCEPT)
  const box = addElement(panel, 'div', '');
  box.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));'
    + 'column-gap:24px;row-gap:4px';
  // (the sponsors' lines are inside pay: PAID is the prize alone, the lines follow, all add up)
  const sponsorSum = (settled.sponsors ?? []).reduce((total, line) => total + line.amount, 0);
  const kept = settled.pay - settled.loanShare - settled.mortgageShare - sponsorSum;
  addCostLine(box, 'PAID', pounds(kept) + (settled.loanShare ? ' (LOAN TOOK '
    + pounds(settled.loanShare) + ')' : ''), true);
  if (settled.mortgageShare) addCostLine(box, 'MORTGAGE TOOK', pounds(settled.mortgageShare), true);
  if (settled.targetS) addTimeLines(box, settled);
  for (const line of settled.sponsors ?? []) {
    addCostLine(box, line.brand, '+' + pounds(line.amount), true);
  }
  if (settled.sponsorCut) addCostLine(box, 'OVER THE SPONSOR CAP', '-' + pounds(settled.sponsorCut),
    false);
  addCostLine(box, 'REPAIRS' + mendWords(settled.mends),
    (settled.repairs ? '-' : '') + pounds(settled.repairs), !settled.repairs);
  for (const fine of settled.fines) addCostLine(box, 'FINE · ' + fine.what,
    '-' + pounds(fine.amount), false);
  addCostLine(box, 'REP', (settled.rep > 0 ? '+' : '') + settled.rep, settled.rep >= 0);
  if (settled.series) addSeriesLines(box, settled.series);
  if (settled.owed) addElement(panel, 'div', 'YOU CANNOT PAY ' + pounds(settled.owed)
    + ': THIS CAR STAYS LOCKED UNTIL IT IS REPAIRED. A LOAN AT BARCLUNKS WOULD HELP.', 'sub');
  else addCostLine(box, 'MONEY AFTER', pounds(settled.after), true);
}

/**
 * ACCEPT, RETRY and (when it cannot be paid) BARCLUNKS under the lines.
 * @param menu the menu context
 * @param panel the pane
 * @param costs the run's costs
 * @param ways where the buttons go
 */
export function addCostButtons(menu: Menu, panel: HTMLElement, costs: StoryCosts,
  ways: CostWays): void {
  const settled = costs.settlement(), row = addElement(panel, 'div', '', 'row');
  const accept = addButton(menu, row, 'ACCEPT ▶', () => {
    stopResultsPulse();
    costs.accept();
    ways.leave();
  }, 'go');
  const buttons = [accept];
  if (settled.owed) buttons.push(addButton(menu, row, 'BARCLUNKS ▶', () => showBank(menu, {
    home: ways.again, code: ways.again, restart: ways.again })));
  if (ways.retry) buttons.push(addButton(menu, row, 'RETRY ▶', () => {
    stopResultsPulse();
    ways.retry!();
  }));
  for (const button of buttons) button.style.flex = '1 1 0';
}
