// menu/storyresults.ts - WHAT A STORY RUN COST, ON THE RESULTS (?storycosts; owner 12-22): the
// lines PAID, REPAIRS, FINES (each as its card said) and REP, then ACCEPT (the money moves; the
// car comes back whole, or locked with what it owes when you cannot pay), RETRY (the attempt never
// happened) and, when you cannot pay, BARCLUNKS for a loan. A bust has no RETRY. Leaving an event
// from the menu is free and shows none of this.
import { addButton, addElement } from './widgets.ts';
import { pounds } from './storystrip.ts';
import { MENU_COL } from './palette.ts';
import { fmtTime } from '../hud/widgets.ts';
import { clockText } from '../story/hwbonus.ts';
import { addCostCells, isClear } from './clearcards.ts';
import { stopResultsPulse } from './resultspulse.ts';
import { showBank } from './storybank.ts';
import type { Menu } from '../menu.ts';
import type { StoryCosts } from './menutypes.ts';
import type { Series, Settlement } from '../story/runcosts.ts';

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
 * ?hwbonus: the finish time against the target, and the time bonus when it was earned.
 * @param box the lines
 * @param settled the settlement
 */
function addTimeLines(box: HTMLElement, settled: Settlement): void {
  addCostLine(box, 'TIME · TARGET ' + clockText(settled.targetS), fmtTime(settled.timeS),
    settled.bonus > 0);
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
 * The lines of a settlement: PAID, REPAIRS, FINES, REP, then what is left or what cannot be paid.
 * @param panel the pane
 * @param settled the settlement
 */
export function addCostLines(panel: HTMLElement, settled: Settlement): void {
  if (isClear()) {
    addClearCosts(panel, settled);
    return;
  }
  if (settled.end === 'crashout') addElement(panel, 'div', 'THE RUN DID NOT FINISH: NO PAY',
    'sub');
  // (the lines run in two columns where the pane is wide, so a short screen still shows ACCEPT)
  const box = addElement(panel, 'div', '');
  box.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));'
    + 'column-gap:24px;row-gap:4px';
  const kept = settled.pay - settled.loanShare;
  addCostLine(box, 'PAID', pounds(kept) + (settled.loanShare ? ' (LOAN TOOK '
    + pounds(settled.loanShare) + ')' : ''), true);
  if (settled.targetS) addTimeLines(box, settled);
  addCostLine(box, 'REPAIRS', (settled.repairs ? '-' : '') + pounds(settled.repairs),
    !settled.repairs);
  for (const fine of settled.fines) addCostLine(box, 'FINE · ' + fine.what,
    '-' + pounds(fine.amount), false);
  addCostLine(box, 'REP', (settled.rep > 0 ? '+' : '') + settled.rep, settled.rep >= 0);
  if (settled.series) addSeriesLines(box, settled.series);
  if (settled.owed) addElement(panel, 'div', 'YOU CANNOT PAY ' + pounds(settled.owed)
    + ': THIS CAR STAYS LOCKED UNTIL IT IS REPAIRED. A LOAN AT BARCLUNKS WOULD HELP.', 'sub');
  else addCostLine(box, 'MONEY AFTER', pounds(settled.after), true);
}

/**
 * The costs the clear way (?clearcards): the pay as the one big figure, the rest as cells.
 * @param panel the pane
 * @param settled the settlement
 */
function addClearCosts(panel: HTMLElement, settled: Settlement): void {
  const good = MENU_COL.good, bad = MENU_COL.bad;
  if (settled.end === 'crashout') addElement(panel, 'div', 'THE RUN DID NOT FINISH: NO PAY', 'sub');
  const cells: [string, string, string][] = [['PAID', pounds(settled.pay - settled.loanShare),
    MENU_COL.gold]];
  if (settled.loanShare) cells.push(['LOAN TOOK', pounds(settled.loanShare), bad]);
  if (settled.targetS) {
    cells.push(['TARGET ' + clockText(settled.targetS), fmtTime(settled.timeS),
      settled.bonus > 0 ? good : bad]);
    if (settled.bonus > 0) cells.push(['TIME BONUS', '+' + pounds(settled.bonus), good]);
  }
  cells.push(['REPAIRS', (settled.repairs ? '-' : '') + pounds(settled.repairs),
    settled.repairs ? bad : good]);
  for (const fine of settled.fines) {
    cells.push(['FINE · ' + fine.what, '-' + pounds(fine.amount), bad]);
  }
  cells.push(['REP', (settled.rep > 0 ? '+' : '') + settled.rep,
    settled.rep >= 0 ? good : bad]);
  if (settled.series) {
    const series = settled.series;
    if (series.bonus > 0) cells.push(['SERIES BONUS', '+' + pounds(series.bonus), good]);
    cells.push(['STANDING', 'P' + series.rank + ' · ' + series.total + ' PTS', good]);
  }
  if (settled.owed) addElement(panel, 'div', 'YOU CANNOT PAY ' + pounds(settled.owed)
    + ': THIS CAR STAYS LOCKED UNTIL IT IS REPAIRED. A LOAN AT BARCLUNKS WOULD HELP.', 'sub');
  else cells.push(['MONEY AFTER', pounds(settled.after), MENU_COL.gold]);
  addCostCells(panel, cells);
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
