// story/homebuy.ts - BUYING A HOME (?homebuy; docs/specs/home-scenes.md section 4): the pure moves
// on a save, no DOM: why a home cannot be bought now, and paying for it in full. The price is the
// owner's, in story/homes.ts. Moving is up the ladder only (a smaller home is never offered).
import { CARSTLE, CARSTLE_TRACKS, HOMES, LADDER, isBuyable } from './homes.ts';
import type { Home } from './homes.ts';
import { moveMoney, takeMortgage } from './bank.ts';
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
  if (LADDER.indexOf(home) < LADDER.indexOf(mine)) return 'SMALLER THAN YOUR HOME';
  if (save.rep < home.rep) return 'REP ' + home.rep;
  if (!isBuyable(home)) return 'COMING';
  if (save.mortgage) return 'PAY OFF YOUR MORTGAGE FIRST';
  if (save.money < home.price) return 'NEED £' + (home.price - save.money).toLocaleString('en-GB');
  return null;
}

/**
 * Why a home cannot be bought on a mortgage now (the deposit is what is needed, and one mortgage at
 * a time), else why it cannot be bought at all.
 * @param save the save
 * @param home the home
 * @returns the reason, or null when the mortgage can be taken
 */
export function homeMortgageWhy(save: StorySave, home: Home): string | null {
  const why = homeBuyWhy({ ...save, money: Math.max(save.money, home.price) }, home);
  if (why) return why;
  if (save.money < home.deposit) return 'NEED £' + (home.deposit - save.money)
    .toLocaleString('en-GB');
  return null;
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
