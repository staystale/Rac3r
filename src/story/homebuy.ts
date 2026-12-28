// story/homebuy.ts - BUYING A HOME (?homebuy; docs/specs/home-scenes.md section 4): the pure moves
// on a save, no DOM: why a home cannot be bought now, and paying for it in full. The price is a
// PROPOSAL in story/homes.ts. Moving is up the ladder only (a smaller home is never offered).
import { HOMES, isBuyable } from './homes.ts';
import type { Home } from './homes.ts';
import { moveMoney } from './bank.ts';
import type { StorySave } from './save.ts';

/** @returns the home the save holds (the caravan when none was bought) */
export const homeOfSave = (save: StorySave): Home => HOMES.find((home) => home.id === save.home)
  ?? HOMES[0];

/**
 * Why a home cannot be bought now, in the words of the button.
 * @param save the save
 * @param home the home
 * @returns the reason, or null when it can be bought
 */
export function homeBuyWhy(save: StorySave, home: Home): string | null {
  const mine = homeOfSave(save);
  if (home.id === mine.id) return 'YOURS';
  if (HOMES.indexOf(home) < HOMES.indexOf(mine)) return 'SMALLER THAN YOUR HOME';
  if (save.rep < home.rep) return 'REP ' + home.rep;
  if (!isBuyable(home)) return 'NOT FOR SALE YET';
  if (save.money < home.price) return 'NEEDS £' + (home.price - save.money).toLocaleString('en-GB')
    + ' MORE';
  return null;
}

/**
 * Buys a home outright: the price goes (a BARCLUNKS line) and the save holds the home.
 * @param save the save, changed in place
 * @param home the home
 * @returns the reason it was not bought, or null when it was
 */
export function buyHome(save: StorySave, home: Home): string | null {
  const why = homeBuyWhy(save, home);
  if (why) return why;
  moveMoney(save, 'Home bought - ' + home.name, -home.price);
  save.home = home.id;
  return null;
}
