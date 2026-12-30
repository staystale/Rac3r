// menu/homeview.ts - LOOKING AT A HOME AND BUYING IT (?homebuy; docs/specs/home-scenes.md s. 4):
// the hub shows the home's own scene (the game's held frame for it, no special camera) and a
// card in the home menu's own place and style: its name, what it costs, what it holds, and BUY
// and BACK. A home you cannot buy yet can be looked at all the same (its rep in place of BUY).
// Looking changes nothing and writes nothing: the card is not the home's, it is only on view. BUY
// opens a sheet with the sum, then pays in full or on a mortgage (story/homebuy.ts).
import { addElement, addButton } from './widgets.ts';
import { addStrip, ensureHubStyle, pounds, stripHeight } from './storystrip.ts';
import { followView } from './homecartaps.ts';
import { captionOf, roomLines } from '../story/homes.ts';
import { houseNumberOf } from '../game/racenumber.ts';
import { buyHome, buyHomeOnMortgage, homeBuyWhy, homeMortgageWhy, homeOfSave, saleOf }
  from '../story/homebuy.ts';
import type { StorySave } from '../story/save.ts';
import { askMortgage } from './moneyterms.ts';
import { showTrackPick } from './carstlepick.ts';
import { autoSave, storyStore } from '../story/store.ts';
import type { Home } from '../story/homes.ts';
import type { Menu } from '../menu.ts';

/** What the card needs of the home screens: the way back and what follows a purchase. */
export interface ViewWays {
  /** BACK from the card: the HOMES page (the scene is changed back first) */
  back: () => void;
  /** a home was bought: you live there now (the scene is changed to it first) */
  bought: () => void;
}

// px: the caption's height, under the scene's free area (as the home screen's)
const CAPTION_PX = 58;

/**
 * Lays the card's pieces out and tells the game what part of the screen is free for the scene (as
 * the home screen does), again when the view moves or the screen turns.
 * @param menu the menu context
 * @param menuBox the card
 * @param cap the caption under the scene
 */
function fit(menu: Menu, menuBox: HTMLElement, cap: HTMLElement): void {
  const size = menu.api.hub!.size(), landscape = size.w > size.h, strip = stripHeight(landscape);
  const box = { right: menuBox.offsetLeft + menuBox.offsetWidth, top: menuBox.offsetTop };
  const free = landscape
    ? { x: box.right, y: strip, w: size.w - box.right, h: size.h - strip - CAPTION_PX }
    : { x: 0, y: strip, w: size.w, h: box.top - strip - CAPTION_PX };
  cap.style.left = (landscape ? box.right + 8 : 8) + 'px';
  cap.style.width = Math.min(300, (landscape ? size.w - box.right : size.w) - 16) + 'px';
  cap.style.top = (free.y + free.h + 4) + 'px';
  menu.api.hub!.hold(free);
}

/**
 * Starts a card: the strip, the menu box and the caption, the scene held in the free part.
 * @param menu the menu context
 * @param home the home on view (its caption goes under the scene)
 * @returns the menu box
 */
export function startCard(menu: Menu, home: Home): HTMLElement {
  ensureHubStyle();
  menu.root.innerHTML = '';
  menu.root.classList.add('hub');
  menu.openedAt = performance.now();
  addStrip(menu);
  const box = addElement(menu.root, 'div', '', 'hmenu');
  const cap = addElement(menu.root, 'div', '', 'hcap');
  addElement(cap, 'div', captionOf(home, houseNumberOf(menu.profile)));
  followView(menu, box, () => fit(menu, box, cap));
  const refit = () => {
    if (box.isConnected) fit(menu, box, cap);
    else removeEventListener('resize', refit);
  };
  addEventListener('resize', refit);
  return box;
}

/**
 * An info panel across the card: a line of big words, then lines of two small ones each side.
 * @param box the card
 * @param title the big words
 * @param rows the small lines: [left, right, true when the right is a gold figure]
 */
export function addInfo(box: HTMLElement, title: string, rows: [string, string, boolean?][]): void {
  const info = addElement(box, 'div', '', 'hcap hnext hview big');
  addElement(info, 'div', title);
  for (const [left, right, isGold] of rows) {
    const row = addElement(info, 'div', '', 'hrow');
    addElement(row, 'span', left);
    const figure = addElement(row, 'span', right);
    if (isGold) figure.style.color = '#ffc83c';
  }
}

/**
 * The sale of the home you leave, as the rows the buy sheet tells it in (only those that apply:
 * the caravan sells for nothing, a home with no mortgage has no payoff line).
 * @param save the save
 * @returns the rows, the figures gold
 */
export function saleRows(save: StorySave): [string, string, boolean][] {
  const sale = saleOf(save);
  if (!(sale.sellsFor > 0)) return [];
  const rows: [string, string, boolean][] = [['YOUR ' + sale.home.name + ' SELLS',
    pounds(sale.sellsFor), true]];
  if (sale.owed > 0) rows.push(['MORTGAGE PAID OFF', pounds(sale.owed), true],
    ['YOU GET', pounds(sale.youGet), true]);
  return rows;
}

/**
 * VIEW: a home's card.
 * @param menu the menu context
 * @param home the home on view
 * @param ways where BACK and a purchase go
 */
export function showHomeView(menu: Menu, home: Home, ways: ViewWays): void {
  // (the deposit opens the sheet: its mortgage is for a buyer who has not got the whole price)
  const save = storyStore().save!, why = homeMortgageWhy(save, home);
  const box = startCard(menu, home);
  addInfo(box, home.name, [[pounds(home.price), 'REP ' + home.rep],
    ...(home.deposit > 0 && home.id !== homeOfSave(save).id
      ? [['OR A MORTGAGE', pounds(home.deposit) + ' NOW', true] as [string, string, boolean]] : []),
    ...roomLines(home).map((line): [string, string] => [line, ''])]);
  const buy = () => (home.id === 'carstle' ? showTrackPick(menu, home, ways,
    () => showHomeView(menu, home, ways)) : showBuySheet(menu, home, ways));
  addButton(menu, box, 'BUY', buy, 'go big', !!why, why ?? '');
  addButton(menu, box, '◀ BACK', ways.back, 'big');
}

/**
 * The BUY sheet: the sum, then PAY IN FULL (shut while the money is short) or the mortgage.
 * @param menu the menu context
 * @param home the home
 * @param ways where BACK and a purchase go
 */
function showBuySheet(menu: Menu, home: Home, ways: ViewWays): void {
  const save = storyStore().save!, box = startCard(menu, home);
  const fullWhy = homeBuyWhy(save, home), left = save.money + saleOf(save).youGet - home.price;
  addInfo(box, 'BUY THE ' + home.name, [...saleRows(save), ['PRICE', pounds(home.price)],
    ['YOU HAVE', pounds(save.money)],
    ...(fullWhy ? [] : [['AFTER PAYING', pounds(left)] as [string, string]]),
    ...roomLines(home).map((line): [string, string] => [line, ''])]);
  const done = (buy: (target: typeof save, bought: typeof home) => string | null) => () => {
    if (buy(storyStore().save!, home)) return;
    autoSave();
    ways.bought();
  };
  addButton(menu, box, 'PAY ' + pounds(home.price) + ' NOW', done(buyHome), 'go big',
    !!fullWhy, fullWhy ?? '');
  const why = homeMortgageWhy(save, home);
  addButton(menu, box, 'MORTGAGE · PAY ' + pounds(home.deposit) + ' NOW',
    () => askMortgage(menu, save, home, done(buyHomeOnMortgage)), 'go big', !!why, why ?? '');
  addButton(menu, box, '◀ BACK', () => showHomeView(menu, home, ways), 'big');
}
