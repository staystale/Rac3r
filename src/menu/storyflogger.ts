// menu/storyflogger.ts - FLOGGER, the used-car site (?flogger; story/market.ts): the home's BUY &
// SELL. A stack of adverts, one card at a time (swipe or press: left PASS, right SAVE), a SAVED
// list, and the BUY page with the sums and one confirm. Each screen is the hub's own pane with the
// home strip over it; every BACK goes to the screen before it, HOME to the hub. A purchase takes
// the money (a BARCLUNKS line), puts the car on your pitch and goes home. No test drive, selling
// or haggling yet.
import { addButton, addElement } from './widgets.ts';
import { pane, rowButton } from './storyscreens.ts';
import { pounds } from './storystrip.ts';
import { attachSwipe, carNameOf, drawAdvert, ensureFloggerStyle } from './storyadvert.ts';
import { showLoans } from './storybank.ts';
import { FIX } from '../core/fixes.ts';
import { autoSave, storyStore } from '../story/store.ts';
import { CONDITION_SPEC, SITES, buyListing, listingByKey, listingsAt, marketOf, timeLeftText }
  from '../story/market.ts';
import { ROSTER } from '../cars.ts';
import type { Menu } from '../menu.ts';
import type { HomeWays } from './storyscreens.ts';
import type { Listing } from '../story/market.ts';
import type { MarketState, StorySave } from '../story/save.ts';

const SITE = SITES.flogger;
// ms: how often the time left is refreshed, and how long an ended advert stays up before it goes
const TICK_MS = 15000, ENDED_MS = 2500;

// adverts passed this visit (not kept: a PASS is "not this one, for now")
const passed = new Set<string>();

/** @returns the Story save (FLOGGER is only opened from a home that has one) */
const saveOf = (): StorySave => storyStore().save!;

/** @returns seconds since 1970 now (real time: the adverts' shelf life is real hours) */
const nowSeconds = (): number => Date.now() / 1000;

/** The market of the save, made on the first visit (and kept). */
function marketNow(): MarketState {
  const save = saveOf(), isNew = !save.market;
  const market = marketOf(save, Math.floor(Math.random() * 2147483646) + 1);
  if (isNew) autoSave();
  return market;
}

/** FLOGGER's pane: the strip over it, the site's class and its yellow bar with a few words. */
function floggerPane(menu: Menu, words: string): HTMLElement {
  ensureFloggerStyle();
  const panel = pane(menu, true);
  panel.classList.add('fl');
  const bar = addElement(panel, 'div', '', 'fbar');
  addElement(bar, 'b', SITE.name);
  addElement(bar, 'span', words);
  return panel;
}

/** The card's name in the payment line's case ("Vaxhaul Coarsa"), as the roster has it. */
const roadName = (carId: string): string => ROSTER.find((row) => row.id === carId)?.name ?? carId;

/**
 * FLOGGER: the stack of adverts not yet passed or saved, one card at a time.
 * @param menu the menu context
 * @param ways where HOME goes
 */
export function showFlogger(menu: Menu, ways: HomeWays): void {
  const market = marketNow(), nowS = nowSeconds();
  const fresh = listingsAt(SITE.id, market, nowS).filter((listing) =>
    !passed.has(listing.key) && !market.saved.includes(listing.key));
  const panel = floggerPane(menu, fresh.length + ' NEW · ' + market.saved.length + ' SAVED');
  const buttons = addElement(panel, 'div', '', 'fbtns');
  const again = () => showFlogger(menu, ways);
  addButton(menu, buttons, '◀ HOME', ways.home, 'fb-home');
  addButton(menu, buttons, 'SAVED ' + market.saved.length, () => showSaved(menu, ways), 'fb-saved');
  if (!fresh.length) {
    const note = addElement(panel, 'div', 'YOU HAVE SEEN THEM ALL. NEW ADVERTS COME UP AS THESE '
      + 'ONES ARE SOLD OR TAKEN DOWN.', 'fnote');
    panel.insertBefore(note, buttons);
    addButton(menu, buttons, 'LOOK AGAIN', () => {
      passed.clear();
      again();
    }, 'go fb-buy');
    return;
  }
  const listing = fresh[0];
  const { card, left } = drawAdvert(menu, panel, listing, nowS);
  panel.insertBefore(card, buttons);
  const pass = () => {
    passed.add(listing.key);
    again();
  };
  const save = () => {
    market.saved = [listing.key, ...market.saved].slice(0, 16);
    autoSave();
    again();
  };
  attachSwipe(card, pass, save);
  addButton(menu, buttons, 'PASS', pass, 'fpass fb-pass');
  addButton(menu, buttons, 'SAVE', save, 'fsave fb-save');
  addButton(menu, buttons, 'BUY ' + pounds(listing.price), () => showBuy(menu, ways, listing,
    again), 'go fb-buy');
  keepFresh(card, left, listing, again);
}

/**
 * Keeps an advert's time left true while it is on the screen: when it ends it says SOLD (or TAKEN
 * DOWN) for a moment and the screen draws again with a new advert in its place.
 */
function keepFresh(card: HTMLElement, left: HTMLElement, listing: Listing, redraw: () => void):
  void {
  const timer = setInterval(() => {
    if (!card.isConnected) {
      clearInterval(timer);
      return;
    }
    const nowS = nowSeconds();
    left.textContent = timeLeftText(listing, nowS);
    if (nowS < listing.endS) return;
    clearInterval(timer);
    card.classList.add('ended');
    setTimeout(() => {
      if (card.isConnected) redraw();
    }, ENDED_MS);
  }, TICK_MS);
}

/** A saved advert's row words: the price, the condition and the time left or what became of it. */
const savedNote = (listing: Listing, nowS: number): string => pounds(listing.price) + ' · '
  + CONDITION_SPEC[listing.condition].name + ' · ' + timeLeftText(listing, nowS);

/**
 * SAVED: the adverts you saved, each a row (one that has ended says SOLD or TAKEN DOWN).
 * @param menu the menu context
 * @param ways where HOME goes
 */
function showSaved(menu: Menu, ways: HomeWays): void {
  const market = marketNow(), nowS = nowSeconds();
  const panel = floggerPane(menu, 'SAVED ADVERTS');
  const items = market.saved.map((key) => listingByKey(SITE.id, market, key))
    .filter((listing): listing is Listing => !!listing);
  if (!items.length) addElement(panel, 'div', 'NOTHING SAVED YET. SWIPE AN ADVERT RIGHT, OR PRESS '
    + 'SAVE.', 'fnote');
  for (const listing of items) {
    const ended = nowS >= listing.endS;
    rowButton(menu, panel, carNameOf(listing.carId), savedNote(listing, nowS),
      () => showSavedAdvert(menu, ways, listing), 'cat', ended ? listing.fate : '');
  }
  addButton(menu, panel, '◀ BACK TO THE ADVERTS', () => showFlogger(menu, ways));
}

/** One saved advert in full, with BUY, REMOVE and BACK. */
function showSavedAdvert(menu: Menu, ways: HomeWays, listing: Listing): void {
  const nowS = nowSeconds(), market = marketNow();
  const panel = floggerPane(menu, 'SAVED ADVERT');
  drawAdvert(menu, panel, listing, nowS);
  const back = () => showSaved(menu, ways);
  const buttons = addElement(panel, 'div', '', 'fbtns');
  addButton(menu, buttons, '◀ BACK', back, 'fb-home');
  addButton(menu, buttons, 'REMOVE', () => {
    market.saved = market.saved.filter((key) => key !== listing.key);
    autoSave();
    back();
  }, 'fpass fb-pass');
  addButton(menu, buttons, 'BUY ' + pounds(listing.price), () => showBuy(menu, ways, listing,
    () => showSavedAdvert(menu, ways, listing)), 'go fb-buy');
}

/** One line of the BUY page's sums: words left, pounds right. */
function sumLine(parent: HTMLElement, words: string, amount: string, cls = ''): void {
  const line = addElement(parent, 'div', '', 'fsum' + (cls ? ' ' + cls : ''));
  addElement(line, 'span', words);
  addElement(line, 'span', amount);
}

/**
 * The BUY page: the car, the sums said plainly, one confirm. Not enough money says so and points
 * at BARCLUNKS; an advert that has ended, or a car you already hold, cannot be bought.
 * @param menu the menu context
 * @param ways where HOME goes
 * @param listing the advert
 * @param back what BACK does
 */
function showBuy(menu: Menu, ways: HomeWays, listing: Listing, back: () => void): void {
  const save = saveOf(), nowS = nowSeconds();
  const panel = floggerPane(menu, 'BUY');
  const box = addElement(panel, 'div', '', 'fcard');
  addElement(box, 'span', carNameOf(listing.carId), 'fname');
  addElement(box, 'span', CONDITION_SPEC[listing.condition].name + ' · ' + listing.seller,
    'fslogan');
  sumLine(box, 'PRICE', pounds(listing.price));
  sumLine(box, 'YOU HAVE', pounds(save.money));
  const isGone = nowS >= listing.endS, isOwned = save.owned.includes(listing.carId);
  const shortBy = listing.price - save.money;
  if (isGone) addElement(panel, 'div', 'THIS ADVERT HAS ENDED: ' + listing.fate + '.', 'fnote');
  else if (isOwned) addElement(panel, 'div', 'YOU ALREADY HAVE ONE OF THESE.', 'fnote');
  else if (shortBy > 0) {
    addElement(panel, 'div', 'YOU NEED ' + pounds(shortBy) + ' MORE. '
      + (FIX.storybank ? 'BARCLUNKS LOANS CAN LEND IT.' : 'COME BACK WITH MORE MONEY.'), 'fnote');
  } else sumLine(box, 'YOU PAY ' + pounds(listing.price) + ', YOU HAVE', pounds(-shortBy)
    + ' LEFT', 'big');
  const buttons = addElement(panel, 'div', '', 'fbtns');
  addButton(menu, buttons, '◀ BACK', back, 'fb-home');
  if (shortBy > 0 && !isGone && !isOwned && FIX.storybank) {
    addButton(menu, buttons, 'BARCLUNKS LOANS ▶', () => showLoans(menu, ways), 'fb-saved');
  }
  const canBuy = !isGone && !isOwned && shortBy <= 0;
  addButton(menu, buttons, 'BUY FOR ' + pounds(listing.price), () => confirmBuy(menu, ways,
    listing), 'go fb-buy', !canBuy);
}

/** Buys it (once): the money goes, the car is yours, and the home shows it on your pitch. */
function confirmBuy(menu: Menu, ways: HomeWays, listing: Listing): void {
  const why = buyListing(saveOf(), listing, nowSeconds(), roadName(listing.carId));
  if (why) {
    showBuy(menu, ways, listing, () => showFlogger(menu, ways));
    return;
  }
  autoSave();
  passed.clear();
  if (menu.homeBack) menu.homeBack('home');
  else ways.home();
}
