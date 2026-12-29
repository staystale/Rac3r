// menu/mortgagelist.ts - ?homebuy: BARCLUNKS' MORTGAGES page: each bigger home with what its
// mortgage costs now and what is owed after, and whether you can take it. A tap on one you can
// afford asks (menu/moneyterms.ts), and a yes moves you in; the rest say what they need.
import { addButton, addElement } from './widgets.ts';
import { pane, rowButton } from './storyscreens.ts';
import { askMortgage } from './moneyterms.ts';
import { pounds } from './storystrip.ts';
import { autoSave, storyStore } from '../story/store.ts';
import { MORTGAGE } from '../story/bank.ts';
import { LADDER } from '../story/homes.ts';
import { buyHomeOnMortgage, homeMortgageWhy, homeOfSave } from '../story/homebuy.ts';
import type { Home } from '../story/homes.ts';
import type { HomeWays } from './storyscreens.ts';
import type { Menu } from '../menu.ts';

/**
 * What a home's mortgage costs: the deposit now, then what is owed.
 * @param home the home
 * @returns the words
 */
const costWords = (home: Home): string => 'PAY ' + pounds(home.deposit) + ' NOW · THEN OWE '
  + pounds(Math.round((home.price - home.deposit) * MORTGAGE.repay));

/**
 * One home's row: open when its mortgage can be taken now, else greyed with what it needs.
 * @param menu the menu context
 * @param panel the pane
 * @param home the home
 * @param ways where the rows go
 */
function addMortgageRow(menu: Menu, panel: HTMLElement, home: Home, ways: HomeWays): void {
  const why = homeMortgageWhy(storyStore().save!, home);
  const take = () => {
    if (buyHomeOnMortgage(storyStore().save!, home)) return;
    autoSave();
    ways.movedIn?.();
  };
  // (the Carstle is bought with its track: its own page asks for that)
  const onTap = () => (home.id === 'carstle' ? ways.view?.(home.id)
    : askMortgage(menu, storyStore().save!, home, take));
  const row = rowButton(menu, panel, home.name, costWords(home), onTap, 'cat', why ?? '');
  if (!why) row.insertAdjacentHTML('beforeend', '<span class="tag gold">TAKE IT ▶</span>');
}

/**
 * MORTGAGES: the homes bigger than yours, smallest first.
 * @param menu the menu context
 * @param ways where the rows go
 * @param back where BACK goes
 */
export function showMortgages(menu: Menu, ways: HomeWays, back: () => void): void {
  const panel = pane(menu), mineAt = LADDER.indexOf(homeOfSave(storyStore().save!));
  addElement(panel, 'h2', 'MORTGAGES');
  addElement(panel, 'div', 'PAY A DEPOSIT AND MOVE IN NOW. THE REST COMES OUT OF YOUR PRIZES, '
    + MORTGAGE.sharePercent + '% OF EACH.', 'sub');
  for (const home of LADDER.slice(mineAt + 1)) addMortgageRow(menu, panel, home, ways);
  addButton(menu, panel, '◀ BACK', back);
}
