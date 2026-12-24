// menu/storyflogger.ts - FLOGGER, the used-car site (?flogger; story/market.ts): the home's BUY &
// SELL. A stack of adverts, one card at a time (swipe or press: left PASS, right SAVE), a SAVED
// list, and the BUY page with the sums and one confirm. Each screen is the hub's own pane with the
// home strip over it; every BACK goes to the screen before it, HOME to the hub. A purchase takes
// the money (a BARCLUNKS line), puts the car on your pitch and plays the purchase moment
// (menu/buycelebration.ts). SELL lists your cars and a buyer's offer; TEST DRIVE runs the advert's
// car on the endless highway, nothing kept. No haggling yet.
import { addButton, addElement } from './widgets.ts';
import { pane, rowButton } from './storyscreens.ts';
import { pounds } from './storystrip.ts';
import { attachSwipe, carNameOf, drawAdvert, ensureFloggerStyle } from './storyadvert.ts';
import { showLoans } from './storybank.ts';
import { celebratePurchase } from './buycelebration.ts';
import { hideMenu } from '../menu.ts';
import { startHome } from '../story/homes.ts';
import { FIX } from '../core/fixes.ts';
import { autoSave, storyStore } from '../story/store.ts';
import { CONDITION_SPEC, SITES, buyListing, listingByKey, listingsAt, marketOf, timeLeftText }
  from '../story/market.ts';
import { ROSTER } from '../cars.ts';
import { offerFor, roundOffer, sellCar } from '../story/sell.ts';
import { repairedOffer } from '../story/carworth.ts';
import { bringForward } from '../story/save.ts';
import type { Menu } from '../menu.ts';
import type { HomeWays } from './storyscreens.ts';
import type { Listing } from '../story/market.ts';
import type { MarketState, OwnedCar, StorySave } from '../story/save.ts';

const SITE = SITES.flogger;
// the test drive: the game's endless highway level and its road type
const TEST_DRIVE_LEVEL = 'highway', TEST_DRIVE_ROAD = 'motorway';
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
  addButton(menu, buttons, 'SELL ' + saveOf().owned.length, () => showSell(menu, ways), 'fb-saved');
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
  addButton(menu, buttons, 'TEST DRIVE', () => startTestDrive(menu, listing, again), 'fb-saved');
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
  addButton(menu, buttons, 'TEST DRIVE', () => startTestDrive(menu, listing,
    () => showSavedAdvert(menu, ways, listing)), 'fb-saved');
}

/** One line of the BUY page's sums: words left, pounds right. */
function sumLine(parent: HTMLElement, words: string, amount: string, cls = ''): void {
  const line = addElement(parent, 'div', '', 'fsum' + (cls ? ' ' + cls : ''));
  addElement(line, 'span', words);
  addElement(line, 'span', amount);
}

/**
 * The BUY page: the car, the sums said plainly, one confirm. Not enough money says so and points
 * at BARCLUNKS; an advert that has ended cannot be bought (a model you hold is no bar).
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
  const isGone = nowS >= listing.endS;
  const shortBy = listing.price - save.money;
  if (isGone) addElement(panel, 'div', 'THIS ADVERT HAS ENDED: ' + listing.fate + '.', 'fnote');
  else if (shortBy > 0) {
    addElement(panel, 'div', 'YOU NEED ' + pounds(shortBy) + ' MORE. '
      + (FIX.storybank ? 'BARCLUNKS LOANS CAN LEND IT.' : 'COME BACK WITH MORE MONEY.'), 'fnote');
  } else sumLine(box, 'YOU PAY ' + pounds(listing.price) + ', YOU HAVE', pounds(-shortBy)
    + ' LEFT', 'big');
  const buttons = addElement(panel, 'div', '', 'fbtns');
  addButton(menu, buttons, '◀ BACK', back, 'fb-home');
  if (shortBy > 0 && !isGone && FIX.storybank) {
    addButton(menu, buttons, 'BARCLUNKS LOANS ▶', () => showLoans(menu, ways), 'fb-saved');
  }
  const isFull = save.owned.length >= carRoom();
  const canBuy = !isGone && shortBy <= 0 && !isFull;
  addButton(menu, buttons, isFull ? 'NO SPACE · SELL A CAR OR MOVE HOME'
    : 'BUY FOR ' + pounds(listing.price), () => confirmBuy(menu, ways, listing), 'go fb-buy',
    !canBuy);
}

/** @returns how many cars the home holds (?homecars; without it, no limit) */
const carRoom = (): number => (FIX.homecars ? startHome().cars : Infinity);

/** Buys it (once): the money goes, the car is yours and the purchase moment takes you home. */
function confirmBuy(menu: Menu, ways: HomeWays, listing: Listing): void {
  const save = saveOf(), oldMoney = save.money;
  const why = buyListing(save, listing, nowSeconds(), roadName(listing.carId), carRoom());
  if (why) {
    showBuy(menu, ways, listing, () => showFlogger(menu, ways));
    return;
  }
  // (the newest car stands at home)
  save.pick = listing.carId;
  bringForward(save, save.owned[save.owned.length - 1]);
  autoSave();
  passed.clear();
  const goHome = () => (menu.homeBack ? menu.homeBack('home') : ways.home());
  const card = menu.root.querySelector<HTMLElement>('.fcard');
  // (?buyparty: the purchase moment; off, straight home - it is polished before it is shown)
  if (!FIX.buyparty || !menu.api.hub || !card) {
    goHome();
    return;
  }
  void celebratePurchase(menu, { carId: listing.carId, card, oldMoney, newMoney: save.money,
    buyerName: (menu.profile.name || 'YOU').toUpperCase(), goHome,
    paint: ROSTER.find((row) => row.id === listing.carId)?.paint ?? '#e8b923' });
}

/**
 * Starts a test drive: the advert's car, its own levels, alone on the endless highway. Nothing it
 * does is kept; HOME (pause or results) comes back to the advert.
 * @param menu the menu context
 * @param listing the advert
 * @param back shows the advert again
 */
function startTestDrive(menu: Menu, listing: Listing, back: () => void): void {
  menu.testDriveBack = back;
  hideMenu(menu);
  menu.api.launch(TEST_DRIVE_LEVEL, listing.carId, { road: TEST_DRIVE_ROAD, ai: 0,
    levels: listing.levels, testDrive: true });
}

/** A car's name for a row, with its condition and what a buyer offers. */
const sellNote = (car: OwnedCar): string => CONDITION_SPEC[car.condition].name
  + (car.owed ? ' · DAMAGED' : '') + ' · OFFER '
  + pounds(offerFor(car));

/**
 * SELL: your cars, each a row with a buyer's offer; a tap opens the offer.
 * @param menu the menu context
 * @param ways where HOME goes
 */
function showSell(menu: Menu, ways: HomeWays): void {
  const panel = floggerPane(menu, 'SELL A CAR');
  const cars = saveOf().owned;
  if (!cars.length) addElement(panel, 'div', 'YOU HAVE NO CARS TO SELL.', 'fnote');
  else addElement(panel, 'div', 'BUYERS PAY LESS THAN AN ADVERT ASKS: THE WORSE THE CAR, THE '
    + 'LESS.', 'fnote');
  for (const car of cars) {
    rowButton(menu, panel, carNameOf(car.carId), sellNote(car), () => showOffer(menu, ways, car),
      'cat');
  }
  addButton(menu, panel, '◀ BACK TO THE ADVERTS', () => showFlogger(menu, ways));
}

/** One offer in full: the sums said plainly and one confirm. */
function showOffer(menu: Menu, ways: HomeWays, car: OwnedCar): void {
  const panel = floggerPane(menu, 'SELL');
  const box = addElement(panel, 'div', '', 'fcard');
  addElement(box, 'span', carNameOf(car.carId), 'fname');
  addElement(box, 'span', CONDITION_SPEC[car.condition].name, 'fslogan');
  const offer = offerFor(car), money = saveOf().money;
  if (car.owed) {
    sumLine(box, 'REPAIRED IT IS WORTH', pounds(roundOffer(repairedOffer(car))));
    sumLine(box, 'REPAIRS IT OWES', pounds(car.owed));
  }
  sumLine(box, 'OFFER', pounds(offer));
  sumLine(box, 'YOU HAVE', pounds(money));
  sumLine(box, 'YOU SELL FOR ' + pounds(offer) + ', YOU HAVE', pounds(money + offer), 'big');
  const buttons = addElement(panel, 'div', '', 'fbtns');
  addButton(menu, buttons, '◀ BACK', () => showSell(menu, ways), 'fb-home');
  addButton(menu, buttons, 'SELL FOR ' + pounds(offer), () => confirmSell(menu, ways, car),
    'go fb-buy', offer <= 0);
}

/** Sells it (once): the money arrives through the bank, the car leaves, the home shows the rest. */
function confirmSell(menu: Menu, ways: HomeWays, car: OwnedCar): void {
  if (sellCar(saveOf(), car.id, roadName(car.carId)) === null) {
    showSell(menu, ways);
    return;
  }
  autoSave();
  if (menu.homeBack) menu.homeBack('home');
  else ways.home();
}
