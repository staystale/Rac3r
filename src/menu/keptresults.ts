// menu/keptresults.ts - THE RESULTS OF A RUN THE GAME WAS CLOSED ON (?resultskept; owner 12-30):
// opening Story with a run pending (story/pendingrun.ts) brings its results screen back at once,
// before anything else in Story: the table (no podium), the same costs, and ACCEPT, BARCLUNKS and
// RETRY as the run offered them. ACCEPT settles the run once and the record goes with it.
import { storyStore } from '../story/store.ts';
import { acceptStoryRun, restoreKeptRun, storySettlement } from '../story/storyrun.ts';
import { eventCardOf } from '../story/eventrun.ts';
import { showResultsTable } from './race.ts';
import { showTrackDayCosts } from './trackday.ts';
import { addCostButtons, addCostLines } from './storyresults.ts';
import { addElement } from './widgets.ts';
import { pane } from './storyscreens.ts';
import type { Menu } from '../menu.ts';
import type { ResultRow, ResultsActions, ResultsFlow, StoryCosts } from './menutypes.ts';
import type { PendingResults, PendingRun } from '../story/pendingrun.ts';

/**
 * The results table's flow from what was kept: each row with the little of its car the table reads.
 * @param kept the kept results
 * @returns the flow
 */
function flowOf(kept: PendingResults): ResultsFlow {
  const results = kept.rows.map((row) => ({ ...row, car: { spec: { num: row.worn },
    driverName: row.driver } }) as unknown as ResultRow);
  return { results, t: kept.t, endT: kept.endT, laps: kept.laps,
    ...(kept.isHighway ? { highway: true } : {}), ...(kept.isStage ? { stage: true } : {}),
    endWhy: kept.endWhy };
}

/**
 * RETRY of kept results: the run launched again, as it was (none: not offered).
 * @param menu the menu context
 * @param kept the pending run
 * @returns the way, or null
 */
function retryOf(menu: Menu, kept: PendingRun): (() => void) | null {
  const launch = kept.launch;
  if (!launch) return null;
  return () => menu.api.launch(launch.levelId, launch.carId, { ...launch.opts,
    story: { carUid: kept.carUid, version: kept.version } });
}

/**
 * ?midrace: the costs of a race the game was closed in: a headline that it was left, then only
 * what it cost, and ACCEPT. No place, no prize, no RETRY.
 * @param menu the menu context
 * @param costs the run's costs
 */
export function showLeftCosts(menu: Menu, costs: StoryCosts): void {
  menu.root.className = '';
  const panel = pane(menu, true);
  addElement(panel, 'h2', 'RACE LEFT');
  addElement(panel, 'div', costs.name, 'sub');
  addCostLines(panel, costs.settlement(), true);
  addCostButtons(menu, panel, costs, { retry: null, leave: () => (costs.dest === 'menu'
    ? menu.storyOut!() : menu.homeBack!('home')), again: () => showLeftCosts(menu, costs) });
}

/**
 * Shows the kept results when Story is opened with a run pending.
 * @param menu the menu context (the home's own ways are set)
 * @returns the results are showing (nothing else of Story is drawn)
 */
export function showKeptResults(menu: Menu): boolean {
  if (!storyStore().save?.pending) return false;
  const kept = restoreKeptRun();
  if (!kept) return false;
  const costs: StoryCosts = { name: kept.version.name, eventId: eventCardOf(kept.version),
    settlement: () => storySettlement()!, accept: () => {
      acceptStoryRun();
    } };
  if (kept.left) {
    showLeftCosts(menu, costs);
    return true;
  }
  if (!kept.results) {
    showTrackDayCosts(menu, costs);
    return true;
  }
  const retry = retryOf(menu, kept), home = () => menu.homeBack!('home');
  const act: ResultsActions = { name: kept.name, restart: retry ?? home, tracks: home,
    menu: home, costs, noRestart: !retry };
  menu.root.className = '';
  showResultsTable(menu, flowOf(kept.results), act);
  return true;
}
