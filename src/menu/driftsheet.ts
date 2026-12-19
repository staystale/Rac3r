// menu/driftsheet.ts - THE DRIFT EVENT'S BOARD AND SHEET (docs/specs/drift.md section
// 8): the standings after each run, and the qualifying sheet at the end, on the results screen's
// own pane and table ('res' grid, the racer cells and the RESTART / TRACK SELECT / MAIN MENU
// buttons of menu/race.ts). No second results screen: built from the same widgets on the same menu
// root.
import { addPane, addButton, addElement, lockButton } from './widgets.ts';
import { racerLabel } from './racername.ts';
import { addRacerCells, addResultsButtons, NAME_CAP } from './race.ts';
import { hideMenu, showMenu } from '../menu.ts';
import type { Menu } from '../menu.ts';
import { pulseElements } from './resultspulse.ts';
import type { PlayedJingle } from './resultspulse.ts';
import type { ResultRow } from './menutypes.ts';

/** One row of the standings: the racer's sheet row, the best run and each run's text. */
export interface QualCell { racer: ResultRow; best: string; runs: QualRun[] }
/** One run's cell: its points (big) and, under them, its split or why it ended (small). */
export interface QualRun { big: string; small: string }

/** What the board or the sheet shows (game/driftqual.ts viewOf). */
export interface QualView {
  title: string;
  sub: string;
  line: string;                               // your last run in words
  rows: QualCell[];                           // best first
  wait: string | null;                        // the field is being run: how far
  go: { label: string; locked: boolean } | null;   // your next run's button
  youPlace: number;                           // your place now
  heads?: string[];                           // the column heads (default: POS CAR BEST RUN n)
}

/** What the board's and the sheet's buttons do. */
export interface QualActions {
  start: () => void;   // your next run
  restart: () => void; tracks: () => void; menu: () => void;
  // the sheet opening plays the place jingle (the race results' own, game/menuflow.ts) and your
  // row flashes on its notes
  tableShown?: (place: number, count: number) => PlayedJingle | null;
}

/**
 * Fills the standings grid: POS, CAR, BEST and one column a run.
 * @param menu the menu context
 * @param grid the grid element (emptied first)
 * @param view the view
 */
function fillGrid(menu: Menu, grid: HTMLElement, view: QualView): void {
  grid.innerHTML = '';
  const runCount = view.rows[0]?.runs.length ?? 2;
  for (const head of view.heads ?? ['POS', 'CAR', 'BEST', ...Array.from({ length: runCount },
    (_none, i) => 'RUN ' + (i + 1))]) addElement(grid, 'div', head, 'h');
  for (const row of view.rows) {
    const cls = row.racer.player ? 'me' : '';
    addRacerCells(grid, row.racer, cls, racerLabel(row.racer, menu.profile, NAME_CAP));
    addElement(grid, 'div', row.best, cls).style.fontSize = '1.25em';
    // (POINTS are the big number; every run cell has the small line under it, empty or not, so
    // the rows are all the same height: the split line / angle / style less deductions, or why
    // the run ended)
    for (const run of row.runs) {
      const cell = addElement(grid, 'div', '', cls);
      addElement(cell, 'div', run.big, cls).style.fontSize = '1.25em';
      const small = addElement(cell, 'div', run.small || '&nbsp;', cls);
      small.style.cssText = 'font-size:0.7em;opacity:.75';
    }
  }
}

/**
 * The pane: title, your last run, the standings; wide screens put the buttons beside it.
 * @param menu the menu context
 * @param view the view
 * @returns the pane's parts
 */
function buildPane(menu: Menu, view: QualView) {
  menu.root.className = '';
  const isWide = innerWidth > innerHeight;
  const panel = addPane(menu, true);
  addElement(panel, 'h2', view.title);
  addElement(panel, 'div', view.sub, 'sub');
  const status = addElement(panel, 'div', '', 'sub');
  const body = isWide ? addElement(panel, 'div', '') : panel;
  if (isWide) body.style.cssText = 'display:flex;gap:16px;align-items:flex-start';
  const left = isWide ? addElement(body, 'div', '') : panel;
  const right = isWide ? addElement(body, 'div', '') : panel;
  if (isWide) right.style.cssText = 'flex:0 0 220px;min-width:0';
  const grid = addElement(left, 'div', '', 'res');
  grid.style.gridTemplateColumns = 'repeat(' + (3 + (view.rows[0]?.runs.length ?? 2))
    + ', auto)';
  return { status, grid, right };
}

/**
 * The status line: your last run, or how far the field's runs are.
 * @param view the view
 * @returns the text
 */
const statusText = (view: QualView): string => (view.wait ?? '') || view.line;

/**
 * The BOARD between runs: the standings so far, the field being run, and your next run's button
 * (locked until it is your turn).
 * @param menu the menu context
 * @param view the view
 * @param act the buttons' actions
 * @returns update: refreshes the standings and the status in place (the buttons stay pressable)
 */
export function showQualify(menu: Menu, view: QualView, act: QualActions) {
  const { status, grid, right } = buildPane(menu, view);
  const goButton = addButton(menu, right, view.go?.label ?? '', () => {
    hideMenu(menu);
    act.start();
  }, 'go');
  // (never made locked: a button made so never fires, widgets.ts; paint locks it)
  const paint = (now: QualView) => {
    status.textContent = statusText(now);
    status.style.color = now.wait ? '' : '#4cc2a0';
    goButton.innerHTML = now.go?.label ?? '';
    lockButton(goButton, !!now.go?.locked);
    fillGrid(menu, grid, now);
  };
  paint(view);
  const row = addElement(right, 'div', '', 'row');
  addButton(menu, row, 'MAIN MENU', () => {
    act.menu();
    showMenu(menu);
  });
  return { update: paint };
}

/**
 * The QUALIFYING SHEET at the end: rank, car, best, both runs, then the results buttons.
 * @param menu the menu context
 * @param view the view
 * @param act the buttons' actions
 */
export function showQualifySheet(menu: Menu, view: QualView, act: QualActions): void {
  const { status, grid, right } = buildPane(menu, view);
  status.textContent = 'YOU: P' + view.youPlace + ' OF ' + view.rows.length
    + (view.line ? ' · ' + view.line.replace('YOUR ', '') : '');
  fillGrid(menu, grid, view);
  // (the same jingle and flashing row as the race results, menu/race.ts startJingleIfAsked)
  const played = act.tableShown ? act.tableShown(view.youPlace, view.rows.length) : null;
  if (played) pulseElements(Array.from(grid.querySelectorAll<HTMLElement>('.me')), played);
  addResultsButtons(menu, right, { name: '', restart: act.restart, tracks: act.tracks,
    menu: act.menu });
}
