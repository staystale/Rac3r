// story/homebuy.ts - BUYING A HOME (?homebuy; docs/specs/home-scenes.md section 4): the pure moves
// on a save, no DOM: why a home cannot be bought now, and paying for it in full. The price is the
// owner's, in story/homes.ts. Moving is up the ladder only (a smaller home is never offered).
import { CARSTLE, CARSTLE_TRACKS, HOMES, LADDER, isBuyable } from './homes.ts';
import type { Home } from './homes.ts';
import { moveMoney, takeMortgage } from './bank.ts';
import type { StorySave } from './save.ts';

/** @returns the home the save holds (the caravan when none was bought) */
export const homeOfSave = (save: StorySave): Home => LADDER.find((home) => home.id === save.home)
  ?? HOMES[0];

/** What moving out of a home does with the one you leave. */
export interface Sale {
  /** the home sold (the caravan is worth nothing: none sold) */
  home: Home;
  /** pounds it sells for: its price in the table */
  sellsFor: number;
  /** pounds still owed on its mortgage, paid out of the sale */
  owed: number;
  /** pounds you get: the sale less what was owed */
  youGet: number;
}

/**
 * The sale of the home you live in when you buy a higher one: it sells at its price, what is still
 * owed on its mortgage comes out of that, the rest is yours.
 * @param save the save (not changed)
 * @returns the sale (zeros when the home is worth nothing: the caravan)
 */
export function saleOf(save: StorySave): Sale {
  const home = homeOfSave(save), sellsFor = home.price;
  const owed = sellsFor > 0 ? Math.min(save.mortgage?.owed ?? 0, sellsFor) : 0;
  return { home, sellsFor, owed, youGet: sellsFor - owed };
}

/**
 * Does the sale in one go: the home is sold (a BARCLUNKS line), its mortgage paid off (another),
 * the mortgage goes. Nothing is written for the caravan.
 * @param save the save, changed in place
 */
function sellOldHome(save: StorySave): void {
  const sale = saleOf(save);
  if (!(sale.sellsFor > 0)) return;
  moveMoney(save, 'Home sold - ' + sale.home.name, sale.sellsFor);
  if (sale.owed > 0) moveMoney(save, 'Mortgage paid off', -sale.owed);
  delete save.mortgage;
}

/**
 * Why a home cannot be bought now, in the words of the button.
 * @param save the save
 * @param home the home
 * @returns the reason, or null when it can be bought
 */
export function homeBuyWhy(save: StorySave, home: Home): string | null {
  const mine = homeOfSave(save);
  if (home.id === mine.id) return 'YOURS';
  if (LADDER.indexOf(home) < LADDER.indexOf(mine)) return 'SMALLER THAN YOUR HOME';
  if (save.rep < home.rep) return 'REP ' + home.rep;
  if (!isBuyable(home)) return 'COMING';
  const short = home.price - save.money - saleOf(save).youGet;
  if (short > 0) return 'NEED £' + short.toLocaleString('en-GB');
  return null;
}

/**
 * Why a home cannot be bought on a mortgage now (the deposit is what is needed; what the sale of
 * your home brings counts), else why it cannot be bought at all.
 * @param save the save
 * @param home the home
 * @returns the reason, or null when the mortgage can be taken
 */
export function homeMortgageWhy(save: StorySave, home: Home): string | null {
  const sale = saleOf(save).youGet;
  const why = homeBuyWhy({ ...save, money: Math.max(save.money, home.price - sale) }, home);
  if (why) return why;
  const short = home.deposit - save.money - sale;
  return short > 0 ? 'NEED £' + short.toLocaleString('en-GB') : null;
}

/**
 * Buys a home with a mortgage: the deposit now, the rest owed and taken from prizes.
 * @param save the save, changed in place
 * @param home the home
 * @returns the reason it was not bought, or null when it was
 */
export function buyHomeOnMortgage(save: StorySave, home: Home, track?: string): string | null {
  const why = homeMortgageWhy(save, home) ?? trackWhy(home, track);
  if (why) return why;
  sellOldHome(save);
  takeMortgage(save, home.price, home.deposit, home.name);
  save.home = home.id;
  if (track) save.carstleTrack = track;
  return null;
}

/**
 * Buys a home outright: the price goes (a BARCLUNKS line) and the save holds the home.
 * @param save the save, changed in place
 * @param home the home
 * @returns the reason it was not bought, or null when it was
 */
export function buyHome(save: StorySave, home: Home, track?: string): string | null {
  const why = homeBuyWhy(save, home) ?? trackWhy(home, track);
  if (why) return why;
  sellOldHome(save);
  moveMoney(save, 'Home bought - ' + home.name, -home.price);
  save.home = home.id;
  if (track) save.carstleTrack = track;
  return null;
}

/**
 * The Carstle is bought with its track, written in the same purchase: no track, no Carstle; no
 * other home has one.
 * @param home the home
 * @param track the track's key the buyer locked in
 * @returns the reason it cannot be bought, or null
 */
function trackWhy(home: Home, track?: string): string | null {
  if (home.id !== CARSTLE.id) return track ? 'NO TRACK AT THIS HOME' : null;
  return track && CARSTLE_TRACKS.includes(track) ? null : 'PICK A TRACK';
}
