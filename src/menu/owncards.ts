// menu/owncards.ts - THE HOME CARD AND THE SPONSOR CARD (?owncards; story/owncards.ts; owner
// 12-29): back at the home, after the events card, a home that has opened for sale and the sponsor
// offers that arrived each get a card of their own, in the unlock card's look (milestonecard.ts
// openCard, its headline, buttons, confetti and sound). One after another: the next opens when the
// one before is put away with LATER; SHOW ME leaves for the screen and the cards still waiting
// come at the next return home. Telling an offer is not seeing it: the ribbon under MORE stays.
import { addButton, addElement } from './widgets.ts';
import { Run, burst } from './buycelebration.ts';
import { openCard } from './milestonecard.ts';
import { CONFETTI, styleHeadline } from './unlockcard.ts';
import { MENU_COL } from './palette.ts';
import { dealsOf, daysLeft, showOffer, showSponsors } from './dealscreens.ts';
import { pounds } from './storystrip.ts';
import { isCompactMenu } from './panelrow.ts';
import { sponsorImage } from '../sponsors.ts';
import { sfx } from '../audiosfx.ts';
import { FIX } from '../core/fixes.ts';
import { autoSave, storyStore } from '../story/store.ts';
import { homeTitle, offerTitle, takeGuides, takeHomes, takeOffers } from '../story/owncards.ts';
import type { Guide } from '../story/guides.ts';
import { brandShort, wordsOf } from '../story/dealwords.ts';
import { storyDay } from '../story/storyday.ts';
import { hasTrack, roomLines } from '../story/homes.ts';
import type { Home } from '../story/homes.ts';
import type { Offer } from '../story/dealoffers.ts';
import type { StorySave } from '../story/save.ts';
import { showHomes } from './storyscreens.ts';
import type { HomeWays } from './storyscreens.ts';
import type { Menu } from '../menu.ts';

// the card's rows: a label and a figure, the figure in gold at the right
const ROW_CSS = 'display:flex;justify-content:space-between;align-items:baseline;gap:12px;'
  + 'font-size:14px;line-height:22px;text-align:left';
const NAME_CSS = 'font-size:22px;line-height:28px;margin:0 0 10px;color:' + MENU_COL.fg;
// (a card on a short screen scrolls rather than push its buttons off)
const SCROLL_CSS = 'max-height:100%;overflow-y:auto;';
// the headline's size on a screen on its side, px (its words then fit on one line)
const SIDE_HEADLINE_PX = 20;

/** A row: the words on the left, the figure on the right (gold). */
function addRow(card: HTMLElement, name: string, figure: string): void {
  const row = addElement(card, 'div', '');
  row.style.cssText = ROW_CSS;
  addElement(row, 'span', name).style.color = MENU_COL.dim;
  addElement(row, 'span', figure).style.color = MENU_COL.gold;
}

/** The card with its headline set and the confetti and sound to come. */
function openNewsCard(menu: Menu, title: string): { layer: HTMLElement; card: HTMLElement } {
  const opened = openCard(menu, title, []);
  // (on a screen on its side the card is wider and tighter: the height is short)
  const isSide = isCompactMenu();
  opened.card.style.cssText += SCROLL_CSS + (isSide ? 'width:min(560px,100%);padding:12px 20px;'
    : '');
  const heading = opened.card.querySelector('h2');
  if (heading) styleHeadline(heading, title, isSide ? SIDE_HEADLINE_PX : undefined);
  if (heading && isSide) heading.style.marginBottom = '8px';
  return opened;
}

/** SHOW ME and LATER, then the confetti and the sound. */
function finishCard(menu: Menu, cardParts: { layer: HTMLElement; card: HTMLElement },
  actions: { show?: () => void; later: () => void }, size: 'small' | 'big'): void {
  const { layer, card } = cardParts;
  // (on a screen on its side the two buttons stand side by side)
  const isSide = isCompactMenu();
  const holder = isSide ? addElement(card, 'div', '') : card;
  if (isSide) holder.style.cssText = 'display:flex;gap:12px';
  // (a how-to card has nothing to show: its one button is GOT IT)
  const show = actions.show;
  const buttons = [...(show ? [addButton(menu, holder, 'SHOW ME ▶', () => {
    layer.remove();
    show();
  }, 'go')] : []), addButton(menu, holder, show ? 'LATER' : 'GOT IT', () => {
    layer.remove();
    actions.later();
  }, show ? '' : 'go')];
  if (isSide) buttons.forEach((each) => each.style.cssText += 'width:auto;flex:1 1 0');
  burst(new Run(1), layer, { x: innerWidth / 2, y: innerHeight * 0.4 },
    [MENU_COL.good, MENU_COL.title, MENU_COL.fg, '#bff4ff'], CONFETTI[size]);
  sfx('upgrade');
}

/** One home in full: its name big, then price, deposit, cars and tyre sets. */
function addHomeFull(card: HTMLElement, home: Home): void {
  addElement(card, 'div', home.name).style.cssText = NAME_CSS;
  addRow(card, 'PRICE', pounds(home.price));
  addRow(card, 'DEPOSIT', pounds(home.deposit));
  addRow(card, 'CARS', String(home.cars));
  addRow(card, 'TYRE SETS', String(home.rack));
  if (hasTrack(home)) addRow(card, 'CUSTOM TRACK', 'YES');
}

/** Several homes: a line each, the name and the price, the room it holds under it. */
function addHomeLines(card: HTMLElement, homes: Home[]): void {
  for (const home of homes) {
    const row = addElement(card, 'div', '');
    row.style.cssText = ROW_CSS + ';font-size:16px;margin-top:8px;color:' + MENU_COL.fg;
    addElement(row, 'span', home.name);
    addElement(row, 'span', pounds(home.price)).style.color = MENU_COL.gold;
    const room = addElement(card, 'div', '');
    room.style.cssText = 'display:flex;justify-content:space-between;font-size:12px;'
      + 'line-height:16px;text-align:left;color:' + MENU_COL.dim;
    addElement(room, 'span', roomLines(home).join(' · '));
    addElement(room, 'span', pounds(home.deposit) + ' DEPOSIT').style.color = MENU_COL.gold;
  }
}

/**
 * The home card.
 * @param menu the menu context
 * @param ways where SHOW ME goes
 * @param homes the homes that opened (not empty)
 * @param later what LATER does after it
 */
function openHomeCard(menu: Menu, ways: HomeWays, homes: Home[], later: () => void): void {
  const parts = openNewsCard(menu, homeTitle(homes.length));
  if (homes.length === 1) addHomeFull(parts.card, homes[0]);
  else addHomeLines(parts.card, homes);
  // (one home: straight to where it is looked at and bought; several: the HOMES list)
  const show = homes.length === 1 ? () => ways.view?.(homes[0].id)
    : () => showHomes(menu, ways, ways.home);
  finishCard(menu, parts, { show, later }, 'big');
}

/** One offer in full: the sponsor's board (its name when there is none), the deal, the days. */
function addOfferFull(card: HTMLElement, save: StorySave, offer: Offer, today: number): void {
  const board = sponsorImage(offer.brand, 'board');
  if (board) {
    const sign = document.createElement('img');
    sign.src = board.src;
    sign.alt = brandShort(offer.brand);
    sign.style.cssText = 'display:block;width:100%;max-width:312px;margin:0 auto 12px;'
      + 'image-rendering:pixelated';
    card.appendChild(sign);
  } else addElement(card, 'div', brandShort(offer.brand)).style.cssText = NAME_CSS;
  const words = wordsOf(offer, save.rep);
  addRow(card, 'DEAL', words.name);
  addRow(card, 'YOU GET', words.short);
  addRow(card, 'OPEN FOR', daysLeft(offer, today));
}

/** Several offers: a line each, the sticker, the brand, the gold figure and the days left. */
function addOfferLines(card: HTMLElement, save: StorySave, offers: Offer[], today: number): void {
  for (const offer of offers) {
    const words = wordsOf(offer, save.rep), row = addElement(card, 'div', '');
    row.style.cssText = 'display:grid;grid-template-columns:44px 1fr auto;column-gap:10px;'
      + 'row-gap:2px;align-items:center;text-align:left;margin-top:8px';
    const sticker = sponsorImage(offer.brand, 'sticker');
    if (sticker) {
      const thumb = document.createElement('img');
      thumb.src = sticker.src;
      thumb.alt = '';
      thumb.style.cssText = 'width:44px;height:32px;image-rendering:pixelated;grid-row:1 / 3';
      row.appendChild(thumb);
    }
    const name = addElement(row, 'span', brandShort(offer.brand));
    name.style.cssText = 'grid-column:2;font-size:15px;color:' + MENU_COL.fg;
    const figure = addElement(row, 'span', words.short);
    figure.style.cssText = 'grid-column:3;font-size:13px;color:' + MENU_COL.gold;
    const note = addElement(row, 'span', words.name + ' · ' + daysLeft(offer, today));
    note.style.cssText = 'grid-column:2 / 4;font-size:12px;color:' + MENU_COL.dim;
  }
}

/**
 * Tells the sponsor offers not told yet, on one card.
 * @param menu the menu context
 * @param ways where SHOW ME goes
 * @param later what LATER does after it
 * @returns a card was shown
 */
function showOfferCard(menu: Menu, ways: HomeWays, later: () => void): boolean {
  const save = storyStore().save;
  if (!FIX.deals || !save) return false;
  const offers = takeOffers(save, dealsOf(save));
  if (!offers.length) return false;
  autoSave();
  const parts = openNewsCard(menu, offerTitle(offers.length)), today = storyDay().day;
  if (offers.length === 1) addOfferFull(parts.card, save, offers[0], today);
  else addOfferLines(parts.card, save, offers, today);
  const list = (): void => showSponsors(menu, save, ways.home);
  const show = offers.length === 1 ? () => showOffer(menu, save, offers[0].id, list) : list;
  finishCard(menu, parts, { show, later }, 'small');
  return true;
}

/**
 * One how-to card: its headline, its line in the card's own words, one button.
 * @param menu the menu context
 * @param guide the guide
 * @param later what GOT IT does after it
 */
function openGuideCard(menu: Menu, guide: Guide, later: () => void): void {
  const parts = openNewsCard(menu, guide.title);
  addElement(parts.card, 'div', guide.line).style.cssText = NAME_CSS;
  finishCard(menu, parts, { later }, 'small');
}

/**
 * Tells the how-to cards of the home you own not told yet (?homegarage), one after another.
 * @param menu the menu context
 * @param done what follows the last one
 * @returns a card was shown
 */
export function showGuideCards(menu: Menu, done: () => void): boolean {
  const save = FIX.owncards ? storyStore().save : null;
  const guides = takeGuides(save);
  if (!guides.length) return false;
  autoSave();
  const open = (index: number): void => openGuideCard(menu, guides[index],
    () => (index + 1 < guides.length ? open(index + 1) : done()));
  open(0);
  return true;
}

/**
 * Tells the home that opened for sale, then the sponsor offers that arrived, then the how-to
 * cards, each on its own card, the next when the one before is put away.
 * @param menu the menu context, its screen already shown
 * @param ways where SHOW ME goes
 * @param done what follows the last card put away with LATER (the rep warning)
 * @returns a card was shown
 */
export function showOwnCards(menu: Menu, ways: HomeWays, done: () => void): boolean {
  const save = FIX.owncards ? storyStore().save : null;
  if (!save) return false;
  const homes = takeHomes(save);
  const guidesNext = (): void => {
    if (!showGuideCards(menu, done)) done();
  };
  const offersNext = (): void => {
    if (!showOfferCard(menu, ways, guidesNext)) guidesNext();
  };
  if (!homes.length) return showOfferCard(menu, ways, guidesNext) || showGuideCards(menu, done);
  autoSave();
  openHomeCard(menu, ways, homes, offersNext);
  return true;
}
