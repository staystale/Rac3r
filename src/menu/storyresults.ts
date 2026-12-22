// menu/storyresults.ts - WHAT A STORY RUN COST, ON THE RESULTS (?storycosts; owner 12-22): the
// lines PAID, REPAIRS, FINES (each as its card said) and REP, then ACCEPT (the money moves; the
// car comes back whole, or locked with what it owes when you cannot pay), RETRY (the attempt never
// happened) and, when you cannot pay, BARCLUNKS for a loan. A bust has no RETRY. Leaving an event
// from the menu shows the same screen as a DNF.
import { addButton, addElement, addPane } from './widgets.ts';
import { pounds } from './storystrip.ts';
import { MENU_COL } from './palette.ts';
import { stopResultsPulse } from './resultspulse.ts';
import { showBank } from './storybank.ts';
import type { Menu } from '../menu.ts';
import type { StoryCosts } from './menutypes.ts';
import type { Settlement } from '../story/runcosts.ts';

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
  const row = addElement(panel, 'div', '', 'prow');
  addElement(row, 'div', name).style.cssText = 'flex:1;font-size:12px';
  addElement(row, 'div', value).style.cssText = 'font-size:12px;color:'
    + (good ? MENU_COL.good : MENU_COL.bad);
}

/**
 * The lines of a settlement: PAID, REPAIRS, FINES, REP, then what is left or what cannot be paid.
 * @param panel the pane
 * @param settled the settlement
 */
export function addCostLines(panel: HTMLElement, settled: Settlement): void {
  const verdict = settled.end === 'busted' ? 'BUSTED: THE RUN ENDS UNPAID'
    : settled.end === 'dnf' ? 'LEFT THE RUN: NO PAY' : '';
  if (verdict) addElement(panel, 'div', verdict, 'sub');
  const kept = settled.pay - settled.loanShare;
  addCostLine(panel, 'PAID', pounds(kept) + (settled.loanShare ? ' (LOAN TOOK '
    + pounds(settled.loanShare) + ')' : ''), true);
  addCostLine(panel, 'REPAIRS', '-' + pounds(settled.repairs), false);
  for (const fine of settled.fines) addCostLine(panel, 'FINE · ' + fine.what,
    '-' + pounds(fine.amount), false);
  addCostLine(panel, 'REP', (settled.rep > 0 ? '+' : '') + settled.rep, settled.rep >= 0);
  if (settled.owed) addElement(panel, 'div', 'YOU CANNOT PAY ' + pounds(settled.owed)
    + ': THIS CAR STAYS LOCKED UNTIL IT IS REPAIRED. A LOAN AT BARCLUNKS WOULD HELP.', 'sub');
  else addCostLine(panel, 'MONEY AFTER', pounds(settled.after), true);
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
  const settled = costs.settlement();
  addButton(menu, panel, settled.owed ? 'ACCEPT · CAR LOCKED ▶' : 'ACCEPT ▶', () => {
    stopResultsPulse();
    costs.accept();
    ways.leave();
  }, 'go');
  if (settled.owed) addButton(menu, panel, 'BARCLUNKS ▶', () => showBank(menu, { home: ways.again,
    code: ways.again, restart: ways.again }));
  if (ways.retry) addButton(menu, panel, 'RETRY ▶', () => {
    stopResultsPulse();
    ways.retry!();
  });
}

/**
 * Leaving an event from the menu: the DNF results, with the bill so far.
 * @param menu the menu context
 * @param costs the run's costs
 * @param ways where the buttons go
 */
export function showDnf(menu: Menu, costs: StoryCosts, ways: CostWays): void {
  const panel = addPane(menu, false);
  menu.root.classList.add('hub');
  addElement(panel, 'h2', 'RESULTS');
  addElement(panel, 'div', costs.name + ' · DNF', 'sub');
  addCostLines(panel, costs.settlement());
  addCostButtons(menu, panel, costs, { ...ways, again: () => showDnf(menu, costs, ways) });
}
