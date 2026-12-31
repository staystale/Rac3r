// menu/storyflogger.ts - FLOGGER, the used-car site (?flogger; story/market.ts): the home's BUY &
// SELL; with ?buycars the same screens serve every place of menu/storyplaces.ts (a visit names the
// site and where its way out goes: the colours, the words and the stock are the site's row). A
// stack of adverts, one card at a time (swipe or press: left PASS, right SAVE), a SAVED list,
// and the BUY page with the sums and one confirm. Each screen is the hub's own pane with the
// home strip over it; every BACK goes to the screen before it, HOME to the hub. A purchase takes
// the money (a BARCLUNKS line), puts the car on your pitch and plays the purchase moment
// (menu/buycelebration.ts). SELL lists your cars and a buyer's offer; TEST DRIVE runs the advert's
// car on the endless highway, nothing kept. No haggling yet.
import { addButton, addElement } from './widgets.ts';
import { pane, rowButton } from './storyscreens.ts';
import { pounds, poundsShort } from './storystrip.ts';
import { attachSwipe, carNameOf, drawAdvert, ensureFloggerStyle } from './storyadvert.ts';
import { showLoans } from './storybank.ts';
import { fillPictures, reservePicture } from './sellpics.ts';
import { celebratePurchase } from './buycelebration.ts';
import { hideMenu } from '../menu.ts';
import { startHome } from '../story/homes.ts';
import { FIX } from '../core/fixes.ts';
import { autoSave, storyStore } from '../story/store.ts';
import { CONDITION_SPEC, SITES, buyListing, conditionWord, listingByKey, listingsAt, marketOf,
  siteOfKey, slotsOf, timeLeftText } from '../story/market.ts';
import { careerOf } from '../story/careerlean.ts';
import { engineClassLine } from '../story/advertwords.ts';
import type { Career } from '../story/careerlean.ts';
import { boardOf } from './siteboard.ts';
import type { Site } from '../story/market.ts';
import { ROSTER } from '../cars.ts';
import { offerFor, roundOffer, sellCar } from '../story/sell.ts';
import { bailOut, seasonsHoldingCar } from '../story/eventbail.ts';
import { popQuestion } from './milestonecard.ts';
import { repairedOffer } from '../story/carworth.ts';
import { bringForward } from '../story/save.ts';
import type { Menu } from '../menu.ts';
import type { HomeWays } from './storyscreens.ts';
import { isLoanOpen } from '../story/loanopen.ts';
import type { Listing } from '../story/market.ts';
import { carQuote } from '../story/cardeal.ts';
import { saleBonusOf } from '../story/dealperks.ts';
import type { CarQuote } from '../story/cardeal.ts';
import { brandShort } from '../story/dealwords.ts';
import type { MarketState, OwnedCar, StorySave } from '../story/save.ts';

/** One visit to a place: where HOME goes, the place, and its own way out (the list of places). */
export interface Visit { ways: HomeWays; site: Site; leave: (() => void) | null }

/** @returns the visit to FLOGGER (BUY & SELL without ?buycars: HOME goes home) */
const floggerVisit = (ways: HomeWays): Visit => ({ ways, site: SITES.flogger, leave: null });

/** The words of the button that leaves a place. */
const leaveWords = (visit: Visit): string => (visit.leave ? '◀ PLACES' : '◀ HOME');

/** What the button that leaves a place does. */
const leaveAct = (visit: Visit): (() => void) => visit.leave ?? visit.ways.home;
// the test drive: the game's endless highway level and its road type
const TEST_DRIVE_LEVEL = 'highway', TEST_DRIVE_ROAD = 'motorway';
// ms: how often the time left is refreshed, and how long an ended advert stays up before it goes
const TICK_MS = 15000, ENDED_MS = 2500;
// the most adverts kept saved (the save's own cap is the same)
const MAX_SAVED = 16;

// adverts passed this visit (not kept: a PASS is "not this one, for now")
const passed = new Set<string>();

/** @returns the Story save (FLOGGER is only opened from a home that has one) */
const saveOf = (): StorySave => storyStore().save!;

/** @returns the percent a sponsor adds to a car sale now (CAR TRADE), else 0 */
const tradeBonus = (): number => saleBonusOf(saveOf().deals?.live ?? [], 'D2');

/** @returns what the advert's car costs this player: the price asked less a sponsor's share */
const quoteOf = (listing: Listing): CarQuote => carQuote(saveOf().deals?.live ?? [], listing);

/** @returns seconds since 1970 now (real time: the adverts' shelf life is real hours) */
const nowSeconds = (): number => Date.now() / 1000;

/** @returns the player's career for the places that follow it (?buycars; else none) */
export const careerNow = (): Career | undefined => (FIX.buycars ? careerOf(saveOf())
  : undefined);

/** The market of the save, made on the first visit (and kept). */
function marketNow(): MarketState {
  const save = saveOf(), isNew = !save.market;
  const market = marketOf(save, Math.floor(Math.random() * 2147483646) + 1);
  if (isNew) autoSave();
  return market;
}

/** A place's pane: the strip over it, the site's class and its bar (its colours) and words. */
function sitePane(menu: Menu, site: Site, words: string): HTMLElement {
  ensureFloggerStyle();
  const panel = pane(menu, true);
  panel.classList.add('fl');
  const board = boardOf(site);
  if (board) {
    // (the place's own sponsor board is the header; the words are a small line under it)
    const frame = addElement(panel, 'div', '', 'fbar fboard');
    frame.appendChild(board);
    const line = addElement(frame, 'div', words, 'fbnote');
    line.style.background = site.colours.bar;
    line.style.color = site.colours.text;
    return panel;
  }
  const bar = addElement(panel, 'div', '', 'fbar');
  bar.style.background = site.colours.bar;
  const name = addElement(bar, 'b', site.name), note = addElement(bar, 'span', words);
  name.style.color = site.colours.text;
  note.style.color = site.colours.text;
  return panel;
}

/** FLOGGER's pane (its selling screens). */
const floggerPane = (menu: Menu, words: string): HTMLElement =>
  sitePane(menu, SITES.flogger, words);

/** The card's name in the payment line's case ("Vaxhaul Coarsa"), as the roster has it. */
const roadName = (carId: string): string => ROSTER.find((row) => row.id === carId)?.name ?? carId;

/**
 * The cheapest advert a place has up now.
 * @param siteId the place
 * @returns pounds, or null when the place has nothing up
 */
export function cheapestAt(siteId: string): number | null {
  const prices = listingsAt(siteId, marketNow(), nowSeconds(), careerNow())
    .map((listing) => listing.price);
  return prices.length ? Math.min(...prices) : null;
}

/**
 * FLOGGER: the stack of adverts not yet passed or saved, one card at a time.
 * @param menu the menu context
 * @param ways where HOME goes
 */
export function showFlogger(menu: Menu, ways: HomeWays): void {
  showSite(menu, floggerVisit(ways));
}

/** The keys a site's saved adverts hold (the list holds every site's). */
const savedOf = (market: MarketState, site: Site): string[] =>
  market.saved.filter((key) => siteOfKey(key) === site.id);

/**
 * A place: the stack of its adverts not yet passed or saved, one card at a time.
 * @param menu the menu context
 * @param visit the place and where its way out goes
 */
export function showSite(menu: Menu, visit: Visit): void {
  const { ways, site } = visit, market = marketNow(), nowS = nowSeconds();
  const saved = savedOf(market, site);
  const fresh = listingsAt(site.id, market, nowS, careerNow()).filter((listing) =>
    !passed.has(listing.key) && !market.saved.includes(listing.key));
  const panel = sitePane(menu, site, fresh.length + ' TO SEE · ' + saved.length + ' SAVED');
  const buttons = addElement(panel, 'div', '', 'fbtns');
  const again = () => showSite(menu, visit);
  addButton(menu, buttons, leaveWords(visit), leaveAct(visit), 'fb-home');
  addButton(menu, buttons, 'SAVED ' + saved.length, () => showSaved(menu, visit), 'fb-saved');
  if (!visit.leave) {
    addButton(menu, buttons, 'SELL ' + saveOf().owned.length, () => showSell(menu, ways),
      'fb-saved');
  }
  if (!fresh.length) {
    const note = addElement(panel, 'div', slotsOf(site) ? 'YOU HAVE SEEN THEM ALL. NEW ADVERTS '
      + 'COME UP AS THESE ONES ARE SOLD OR TAKEN DOWN.' : 'NOTHING NEW IN STOCK.', 'fnote');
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
    market.saved = [listing.key, ...market.saved].slice(0, MAX_SAVED);
    autoSave();
    again();
  };
  attachSwipe(card, pass, save);
  addButton(menu, buttons, 'PASS', pass, 'fpass fb-pass');
  addButton(menu, buttons, 'SAVE', save, 'fsave fb-save');
  addButton(menu, buttons, 'TEST DRIVE', () => startTestDrive(menu, listing, again), 'fb-saved');
  addButton(menu, buttons, 'BUY ' + poundsShort(quoteOf(listing).price), () => showBuy(menu, visit,
    listing, again), 'go fb-buy');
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
const savedNote = (listing: Listing, nowS: number): string =>
  pounds(quoteOf(listing).price) + ' · ' + conditionWord(listing) + ' · '
  + timeLeftText(listing, nowS);

/**
 * SAVED: the adverts you saved, each a row (one that has ended says SOLD or TAKEN DOWN).
 * @param menu the menu context
 * @param visit the place
 */
function showSaved(menu: Menu, visit: Visit): void {
  const market = marketNow(), nowS = nowSeconds();
  const panel = sitePane(menu, visit.site, 'SAVED ADVERTS');
  const items = savedOf(market, visit.site).map((key) => listingByKey(visit.site.id, market, key,
    careerNow()))
    .filter((listing): listing is Listing => !!listing);
  if (!items.length) addElement(panel, 'div', 'NOTHING SAVED YET. SWIPE AN ADVERT RIGHT, OR PRESS '
    + 'SAVE.', 'fnote');
  for (const listing of items) {
    const ended = nowS >= listing.endS;
    rowButton(menu, panel, carNameOf(listing.carId), savedNote(listing, nowS),
      () => showSavedAdvert(menu, visit, listing), 'cat', ended ? listing.fate : '');
  }
  addButton(menu, panel, '◀ BACK TO THE ADVERTS', () => showSite(menu, visit));
}

/** One saved advert in full, with BUY, REMOVE and BACK. */
function showSavedAdvert(menu: Menu, visit: Visit, listing: Listing): void {
  const nowS = nowSeconds(), market = marketNow();
  const panel = sitePane(menu, visit.site, 'SAVED ADVERT');
  drawAdvert(menu, panel, listing, nowS);
  const back = () => showSaved(menu, visit);
  const buttons = addElement(panel, 'div', '', 'fbtns');
  addButton(menu, buttons, '◀ BACK', back, 'fb-home');
  addButton(menu, buttons, 'REMOVE', () => {
    market.saved = market.saved.filter((key) => key !== listing.key);
    autoSave();
    back();
  }, 'fpass fb-pass');
  addButton(menu, buttons, 'BUY ' + poundsShort(quoteOf(listing).price), () => showBuy(menu, visit,
    listing, () => showSavedAdvert(menu, visit, listing)), 'go fb-buy');
  addButton(menu, buttons, 'TEST DRIVE', () => startTestDrive(menu, listing,
    () => showSavedAdvert(menu, visit, listing)), 'fb-saved');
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
 * @param visit the place
 * @param listing the advert
 * @param back what BACK does
 */
function showBuy(menu: Menu, visit: Visit, listing: Listing, back: () => void): void {
  const save = saveOf(), nowS = nowSeconds();
  const panel = sitePane(menu, visit.site, 'BUY');
  const box = addElement(panel, 'div', '', 'fcard');
  addElement(box, 'span', carNameOf(listing.carId), 'fname');
  addElement(box, 'span', conditionWord(listing) + ' · ' + listing.seller, 'fslogan');
  const quote = quoteOf(listing);
  sumLine(box, 'PRICE', pounds(listing.price));
  if (quote.percent > 0) {
    sumLine(box, brandShort(quote.brand) + ' DEAL', '-' + quote.percent + '% · '
      + pounds(quote.price));
  }
  sumLine(box, 'YOU HAVE', pounds(save.money));
  const isGone = nowS >= listing.endS;
  const shortBy = quote.price - save.money, canLend = FIX.storybank && isLoanOpen(save);
  if (isGone) addElement(panel, 'div', 'THIS ADVERT HAS ENDED: ' + listing.fate + '.', 'fnote');
  else if (shortBy > 0) {
    addElement(panel, 'div', 'YOU NEED ' + pounds(shortBy) + ' MORE. '
      + (canLend ? 'BARCLUNKS LOANS CAN LEND IT.' : 'COME BACK WITH MORE MONEY.'), 'fnote');
  } else sumLine(box, 'YOU PAY ' + pounds(quote.price) + ', YOU HAVE', pounds(-shortBy)
    + ' LEFT', 'big');
  const buttons = addElement(panel, 'div', '', 'fbtns');
  addButton(menu, buttons, '◀ BACK', back, 'fb-home');
  if (shortBy > 0 && !isGone && canLend) {
    addButton(menu, buttons, 'BARCLUNKS LOANS ▶', () => showLoans(menu, visit.ways), 'fb-saved');
  }
  const isFull = save.owned.length >= carRoom();
  const canBuy = !isGone && shortBy <= 0 && !isFull;
  addButton(menu, buttons, isFull ? 'NO SPACE · SELL A CAR OR MOVE HOME'
    : 'BUY FOR ' + pounds(quote.price), () => confirmBuy(menu, visit, listing), 'go fb-buy',
    !canBuy);
}

/** @returns how many cars the home holds (?homecars; without it, no limit) */
const carRoom = (): number => (FIX.homecars ? startHome().cars : Infinity);

/** Buys it (once): the money goes, the car is yours and the purchase moment takes you home. */
function confirmBuy(menu: Menu, visit: Visit, listing: Listing): void {
  const save = saveOf(), oldMoney = save.money, ways = visit.ways;
  const why = buyListing(save, listing, nowSeconds(), roadName(listing.carId), carRoom());
  if (why) {
    showBuy(menu, visit, listing, () => showSite(menu, visit));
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
  + pounds(offerFor(car, tradeBonus()));

/**
 * SELL: your cars, each a row with a buyer's offer; a tap opens the offer.
 * @param menu the menu context
 * @param ways where HOME goes
 * @param leave where BACK goes (none: FLOGGER's adverts)
 */
export function showSell(menu: Menu, ways: HomeWays, leave?: () => void): void {
  const panel = floggerPane(menu, 'SELL A CAR');
  const cars = saveOf().owned;
  if (!cars.length) addElement(panel, 'div', 'YOU HAVE NO CARS TO SELL.', 'fnote');
  else addElement(panel, 'div', 'BUYERS PAY LESS THAN AN ADVERT ASKS: THE WORSE THE CAR, THE '
    + 'LESS.', 'fnote');
  const pictures: (() => void)[] = [];
  for (const car of cars) {
    const row = rowButton(menu, panel, carNameOf(car.carId), sellNote(car), () => showOffer(menu,
      ways, car, leave), 'cat');
    if (FIX.sellpics) reservePicture(menu, row, car, pictures);
  }
  if (pictures.length) fillPictures(panel, pictures);
  addButton(menu, panel, leave ? '◀ BACK TO THE PLACES' : '◀ BACK TO THE ADVERTS',
    leave ?? (() => showFlogger(menu, ways)));
}

/** One offer in full: the sums said plainly and one confirm. */
function showOffer(menu: Menu, ways: HomeWays, car: OwnedCar, leave?: () => void): void {
  const panel = floggerPane(menu, 'SELL');
  const box = addElement(panel, 'div', '', 'fcard');
  addElement(box, 'span', carNameOf(car.carId), 'fname');
  addElement(box, 'span', CONDITION_SPEC[car.condition].name, 'fslogan');
  const engine = engineClassLine(car.carId, car.levels);
  if (engine) addElement(box, 'span', engine, 'fclass');
  const offer = offerFor(car, tradeBonus()), money = saveOf().money;
  if (car.owed) {
    sumLine(box, 'REPAIRED IT IS WORTH', pounds(roundOffer(repairedOffer(car))));
    sumLine(box, 'REPAIRS IT OWES', pounds(car.owed));
  }
  sumLine(box, 'OFFER', pounds(offer));
  sumLine(box, 'YOU HAVE', pounds(money));
  sumLine(box, 'YOU SELL FOR ' + pounds(offer) + ', YOU HAVE', pounds(money + offer), 'big');
  const buttons = addElement(panel, 'div', '', 'fbtns');
  addButton(menu, buttons, '◀ BACK', () => showSell(menu, ways, leave), 'fb-home');
  addButton(menu, buttons, 'SELL FOR ' + pounds(offer), () => confirmSell(menu, ways, car, leave),
    'go fb-buy', offer <= 0);
}

/** Sells it (once): the money arrives through the bank, the car leaves, the home shows the rest. */
function confirmSell(menu: Menu, ways: HomeWays, car: OwnedCar, leave?: () => void): void {
  // (?onecard: a car locked in a championship under way asks first; selling it bails out of it)
  const held = FIX.onecard ? seasonsHoldingCar(saveOf(), car.id) : [];
  if (held.length) {
    popQuestion(menu, 'SELL THIS CAR?', ['THIS CAR IS IN ' + held.map((each) => each.event.name)
      .join(' AND ') + '.', 'SELL IT AND YOU BAIL OUT' + (held.length > 1 ? ' OF EACH.' : '.')],
    { safe: 'BACK', risky: 'SELL IT', onRisky: () => {
      held.forEach((each) => bailOut(saveOf(), each.event));
      sellNow(menu, ways, car, leave);
    } });
    return;
  }
  sellNow(menu, ways, car, leave);
}

/** Sells it now: the car leaves, the money arrives once, the home shows the rest. */
function sellNow(menu: Menu, ways: HomeWays, car: OwnedCar, leave?: () => void): void {
  if (sellCar(saveOf(), car.id, roadName(car.carId)) === null) {
    showSell(menu, ways, leave);
    return;
  }
  autoSave();
  if (menu.homeBack) menu.homeBack('home');
  else ways.home();
}
