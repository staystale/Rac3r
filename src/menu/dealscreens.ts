// menu/dealscreens.ts - THE SPONSORS SCREENS (?deals; owner 12-28): the list of offers and live
// deals in MORE, one offer (what you do, what you get, how long, what ends it, where the sticker
// goes, SIGN) and one live deal with its progress. Built from the menu's own parts (pane,
// rowButton,
// the picker box, the lift with the player's car, the home bar); the words come from
// story/dealwords.ts. Nothing here pays: signing unlocks the sticker and writes the deal down.
import { addButton, addElement } from './widgets.ts';
import { addCarView, addTwoColumns } from './carview.ts';
import { MENU_COL } from './palette.ts';
import { pane } from './storyscreens.ts';
import { paintOfOwned, paintedCarOf, storyDress } from './storycars.ts';
import { autoSave } from '../story/store.ts';
import { homeModel } from '../story/save.ts';
import type { StorySave } from '../story/save.ts';
import { DEAL_MIN_REP, DEAL_TYPES } from '../story/dealdata.ts';
import { dailyRoll, newDeals } from '../story/dealoffers.ts';
import type { DealsState, LiveDeal, Offer } from '../story/dealoffers.ts';
import { stepOf } from '../story/dealloyalty.ts';
import { planSign, seenBefore, signDeal } from '../story/dealsign.ts';
import { BONUS_AGAIN_SHARE, signingBonus } from '../story/dealvalue.ts';
import { brandShort, wordsOf } from '../story/dealwords.ts';
import { storyDay } from '../story/storyday.ts';
import { cleanStickers } from '../stickers.ts';
import type { CarStickers, StickerSpot } from '../stickers.ts';
import { spotsOnCar } from '../liverypicks.ts';
import { sponsorImage } from '../sponsors.ts';
import { addNewRibbon } from './newribbon.ts';
import { isCompactMenu } from './panelrow.ts';
import type { Menu } from '../menu.ts';

/** Where BACK goes. */
type Back = () => void;

/** @returns the brand's name in the menus' capitals */
const nameOf = (brandId: string): string => brandShort(brandId);

/**
 * The deals state of the save, made on the first visit, with today's daily roll done.
 * @param save the Story save
 * @returns the state
 */
export function dealsOf(save: StorySave): DealsState {
  const state = save.deals ?? (save.deals = newDeals());
  if (dailyRoll(state, save.rep, storyDay()).length) autoSave();
  return state;
}

/**
 * The words under SPONSORS in MORE.
 * @param save the Story save
 * @returns e.g. "1 OFFER · 2 DEALS"
 */
export function sponsorsNote(save: StorySave): string {
  const state = dealsOf(save), offers = state.offers.length, deals = state.live.length;
  return offers + (offers === 1 ? ' OFFER' : ' OFFERS') + ' · ' + deals
    + (deals === 1 ? ' DEAL' : ' DEALS');
}

/**
 * A fact row: the words on the left, the figure on the right (gold for money and numbers).
 * @param box the list
 * @param name the left words
 * @param value the right words
 * @param colour the value's colour
 */
function addFigure(box: HTMLElement, name: string, value: string, colour = MENU_COL.gold): void {
  const row = addElement(box, 'div', '', 'prow');
  addElement(row, 'div', name).style.cssText = 'flex:1 0 auto;font-size:12px;white-space:nowrap';
  const words = addElement(row, 'div', value);
  words.style.cssText = 'font-size:12px;text-align:right;margin-left:12px;color:' + colour;
}

/** @returns a labelled bar in the home bar's own look: the label, the figure, the fill */
function addBar(panel: HTMLElement, label: string, figure: string, share: number): void {
  const box = addElement(panel, 'div', '', 'hcap hnext');
  const bar = addElement(box, 'div', '', 'hbar');
  addElement(bar, 'i', '').style.width = Math.round(100 * Math.min(1, Math.max(0, share))) + '%';
  const row = addElement(box, 'div', '', 'hrow');
  addElement(row, 'span', label);
  addElement(row, 'span', figure);
}

/**
 * A row of the list: the brand's sticker, its name and, on the right, the figure in gold saying
 * what it is; one grey line under them, the width of both.
 * @param menu the menu context
 * @param panel the pane
 * @param spec the brand, the grey line, the figure and what a tap does
 */
function addDealRow(menu: Menu, panel: HTMLElement, spec: { brand: string; note: string;
  figure: string; step: string; open: () => void; isNew?: boolean }): HTMLButtonElement {
  const button = addButton(menu, panel, '', spec.open, 'cat');
  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:44px 1fr auto;column-gap:10px;'
    + 'row-gap:2px;align-items:center;width:100%;text-align:left';
  // (the NEW ribbon lies over the top right corner: the words stay clear of it)
  if (spec.isNew) grid.style.paddingRight = '40px';
  const image = sponsorImage(spec.brand, 'sticker');
  if (image) {
    const thumb = document.createElement('img');
    thumb.src = image.src;
    thumb.alt = '';
    thumb.style.cssText = 'width:44px;height:32px;image-rendering:pixelated;grid-row:1 / 3';
    grid.appendChild(thumb);
  }
  const name = addElement(grid, 'span', nameOf(spec.brand) + ' · ' + spec.step, 'nm');
  name.style.cssText = 'grid-column:2;white-space:normal';
  const figure = addElement(grid, 'span', spec.figure, 'tag');
  figure.style.cssText = 'grid-column:3;color:' + MENU_COL.gold + ';text-align:right';
  const note = addElement(grid, 'span', spec.note, 'k');
  note.style.cssText = 'grid-column:2 / 4;white-space:normal';
  button.insertBefore(grid, button.firstChild);
  return button;
}

/** @returns a heading of a group in the list */
function addGroup(panel: HTMLElement, words: string): void {
  const heading = addElement(panel, 'div', words, 'sub');
  heading.style.cssText = 'color:' + MENU_COL.accent + ';margin-top:4px';
}

/** @returns the days an offer has left, in words */
export function daysLeft(offer: Offer, today: number): string {
  const days = offer.expires - today;
  if (days <= 0) return 'LAST DAY';
  return days + '\u00a0' + (days === 1 ? 'DAY\u00a0LEFT' : 'DAYS\u00a0LEFT');
}

/** Tells, once, the deals that ended since the player last looked, and in a few words why. */
function addNews(panel: HTMLElement, state: DealsState): void {
  if (!state.news.length) return;
  for (const item of state.news) {
    const line = addElement(panel, 'div', brandShort(item.brand) + ' · ' + item.why, 'sub');
    line.style.color = MENU_COL.bad;
  }
  state.news = [];
  autoSave();
}

/** @returns the offers not yet opened, and news not yet told: what the ribbon counts */
export function unseenCountOf(save: StorySave | null): number {
  const state = save && save.rep >= DEAL_MIN_REP ? dealsOf(save) : undefined;
  return state ? state.offers.filter((offer) => !state.seen.includes(offer.id)).length
    + state.news.length : 0;
}

/**
 * SPONSORS: the offers waiting (when there are any), then your deals.
 * @param menu the menu context
 * @param save the Story save
 * @param back where BACK goes
 */
export function showSponsors(menu: Menu, save: StorySave, back: Back): void {
  const state = dealsOf(save), panel = pane(menu), today = storyDay().day;
  const again = (): void => showSponsors(menu, save, back);
  addElement(panel, 'h2', 'SPONSORS');
  addNews(panel, state);
  addElement(panel, 'div', state.offers.length ? 'ONE DEAL FOR EACH KIND OF SPONSOR'
    : 'NO OFFERS NOW · NEW ONES COME EACH DAY', 'sub');
  const rep = save.rep;
  if (state.offers.length) addGroup(panel, 'OFFERS');
  for (const offer of state.offers) {
    const words = wordsOf(offer, rep), isNew = !state.seen.includes(offer.id);
    const row = addDealRow(menu, panel, { brand: offer.brand, figure: words.short,
      step: stepOf(state, offer.brand).word,
      note: words.doing + ' · ' + daysLeft(offer, today), isNew,
      open: () => showOffer(menu, save, offer.id, again) });
    if (isNew) addNewRibbon(row, 1, true);
  }
  if (state.live.length) addGroup(panel, 'YOUR DEALS');
  for (const deal of state.live) {
    const words = wordsOf(deal, rep), progress = progressOf(deal);
    addDealRow(menu, panel, { brand: deal.brand, figure: words.short,
      step: stepOf(state, deal.brand).word,
      note: progress.label + ' ' + progress.figure, open: () => showLive(menu, save, deal.id,
        again) });
  }
  addButton(menu, panel, '◀ BACK', back);
}

/**
 * The sponsor's own sign (its approved board) as the page's header; the written name when the
 * picture is not there.
 * @param panel the pane
 * @param brandId the brand
 */
function addSign(panel: HTMLElement, brandId: string): void {
  const image = sponsorImage(brandId, 'board');
  if (!image) {
    addElement(panel, 'h2', nameOf(brandId));
    return;
  }
  const sign = document.createElement('img');
  sign.src = image.src;
  sign.alt = nameOf(brandId);
  // (on a screen on its side it is smaller: the height is short)
  sign.style.cssText = 'display:block;width:100%;max-width:' + (isCompactMenu() ? 234 : 312)
    + 'px;image-rendering:pixelated;margin:0 0 4px';
  panel.appendChild(sign);
}

/** @returns the car's own stickers from the save (clean) and the car's id */
function wornOf(menu: Menu, carId: string): CarStickers {
  const owned = paintedCarOf(carId);
  return cleanStickers(owned ? paintOfOwned(menu, owned).stickers : undefined);
}

/** What the offer screen keeps while the player picks a spot. */
interface OfferView { spot: StickerSpot | ''; refresh: () => void }

/** @returns the spot buttons: each spot over the sticker it holds, the chosen one outlined */
function addSpotButtons(menu: Menu, right: HTMLElement, carId: string, worn: CarStickers,
  view: OfferView): HTMLButtonElement[] {
  const row = addElement(right, 'div', '');
  row.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin:4px 0';
  return spotsOnCar(carId).map((spot) => {
    const held = worn[spot.id] ? brandShort(worn[spot.id]!) : '';
    // (on a short screen a free spot is one line: the car shows what is free)
    const second = held ? '<br><span style="font-size:9px;color:#9fdc8a;display:block;'
      + 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + held + '</span>'
      : '';
    const button = addButton(menu, row, spot.name + second, () => {
      view.spot = spot.id;
      view.refresh();
    });
    button.style.cssText = 'min-width:0;min-height:36px;padding:3px 2px;font-size:11px;margin:0';
    button.dataset.spot = spot.id;
    return button;
  });
}

/**
 * One offer.
 * @param menu the menu context
 * @param save the Story save
 * @param offerId the offer
 * @param back where BACK goes
 */
export function showOffer(menu: Menu, save: StorySave, offerId: string, back: Back): void {
  const state = dealsOf(save), offer = state.offers.find((each) => each.id === offerId);
  if (offer && !state.seen.includes(offer.id)) {
    state.seen = [...state.seen, offer.id].slice(-60);
    autoSave();
  }
  const carId = homeModel(save);
  if (!offer || !carId) { back(); return; }
  const words = wordsOf(offer, save.rep), panel = pane(menu, true);
  addSign(panel, offer.brand);
  // (on a screen on its side the deal's name moves over the facts: the height is short)
  const isSide = isCompactMenu();
  const stepWord = ' · ' + stepOf(state, offer.brand).word;
  if (!isSide) addElement(panel, 'div', words.name + stepWord, 'sub');
  const { body, left, right } = addTwoColumns(panel);
  body.classList.add('stk');
  if (isSide) addElement(right, 'div', words.name + stepWord, 'sub');
  const lift = addCarView(menu, left, carId);
  shrinkLift(left);
  const box = addElement(right, 'div', '', 'picker');
  addFigure(box, 'YOU DO', words.doing, MENU_COL.good);
  addFigure(box, 'YOU GET', words.getting);
  addFigure(box, 'LASTS', words.lasts);
  addFigure(box, 'ENDS', words.ends, MENU_COL.good);
  const bonus = Math.round(signingBonus(save.rep, offer.grade, offer.brand)
    * (seenBefore(state, offer.brand) ? BONUS_AGAIN_SHARE : 1));
  addFigure(box, 'SIGNING BONUS', '£' + bonus.toLocaleString('en-GB') + ' AFTER RACE 1');
  const worn = wornOf(menu, carId), view: OfferView = { spot: '', refresh: () => undefined };
  const buttons = words.needsSpot ? addSpotButtons(menu, left, carId, worn, view) : [];
  const note = addElement(right, 'div', '', 'sub');
  const actions = addElement(right, 'div', '', 'row');
  const sign = addButton(menu, actions, 'SIGN ✓', () => {
    signOffer(menu, save, offer, view.spot, back);
  }, 'go');
  sign.style.flex = '1 1 0';
  addButton(menu, actions, '◀ BACK', back).style.flex = '1 1 0';
  view.refresh = () => refreshOffer(menu, { offer, state, carId, worn, view, lift, buttons,
    note, sign });
  view.refresh();
}

/** What the offer screen redraws. */
interface OfferParts { offer: Offer; state: DealsState; carId: string;
  worn: CarStickers; view: OfferView; lift: ReturnType<typeof addCarView>;
  buttons: HTMLButtonElement[]; note: HTMLElement; sign: HTMLButtonElement }

/** Redraws the offer screen after a spot is picked: outline, the warning, the car. */
function refreshOffer(menu: Menu, parts: OfferParts): void {
  const { offer, state, carId, worn, view, lift, buttons, note, sign } = parts;
  buttons.forEach((button) => {
    button.style.outline = button.dataset.spot === view.spot ? '3px solid ' + MENU_COL.pick
      : 'none';
  });
  const needs = DEAL_TYPES[offer.code].stickerSpot;
  const plan = planSign(state, offer, worn, view.spot);
  note.textContent = needs && !view.spot ? 'PICK A SPOT FOR THE STICKER'
    : plan.warnings.join(' ').toUpperCase();
  note.style.color = MENU_COL.bad;
  sign.classList.toggle('is-locked', !plan.ok);
  const stickers: CarStickers = { ...worn };
  if (needs && view.spot) stickers[view.spot] = offer.brand;
  lift.show({ ...(storyDress(menu, carId) ?? {}), stickers, num: 0 }, [offer.brand]);
}

/** Signs the offer and shows the deal. */
function signOffer(menu: Menu, save: StorySave, offer: Offer, spot: StickerSpot | '',
  back: Back): void {
  const state = dealsOf(save), carId = homeModel(save);
  if (!carId) return;
  const stickers = wornOf(menu, carId);
  const owned = paintedCarOf(carId);
  const deal = signDeal(save, state, offer.id, stickers, spot, storyDay().day, save.rep,
    owned?.id ?? '');
  if (!deal) return;
  if (owned) owned.paint = { ...paintOfOwned(menu, owned), stickers };
  autoSave();
  showLive(menu, save, deal.id, back);
}

/** @returns the progress words and share of a live deal: events left, or km to the next payment */
function progressOf(deal: LiveDeal): { label: string; figure: string; share: number } {
  if (DEAL_TYPES[deal.code].reward === 'perkm') {
    const step = Number(deal.param) || 10, toGo = step - (deal.km % step);
    return { label: 'NEXT PAYMENT IN', figure: toGo + ' KM', share: 1 - toGo / step };
  }
  return { label: 'EVENTS LEFT', figure: deal.left + ' OF ' + deal.length,
    share: deal.left / Math.max(1, deal.length) };
}

/**
 * One live deal with its progress.
 * @param menu the menu context
 * @param save the Story save
 * @param dealId the deal
 * @param back where BACK goes
 */
export function showLive(menu: Menu, save: StorySave, dealId: string, back: Back): void {
  const deal = dealsOf(save).live.find((each) => each.id === dealId), carId = homeModel(save);
  if (!deal || !carId) { back(); return; }
  const words = wordsOf(deal, save.rep), panel = pane(menu, true);
  addSign(panel, deal.brand);
  addElement(panel, 'div', words.name + ' · ' + stepOf(dealsOf(save), deal.brand).word, 'sub');
  const { body, left, right } = addTwoColumns(panel);
  body.classList.add('stk');
  addCarView(menu, left, carId).show({ ...(storyDress(menu, carId) ?? {}), num: 0 });
  const progress = progressOf(deal);
  addBar(right, progress.label, progress.figure, progress.share);
  const box = addElement(right, 'div', '', 'picker');
  addFigure(box, 'YOU GET', words.getting);
  if (DEAL_TYPES[deal.code].reward === 'perkm') addFigure(box, 'LASTS', words.lasts);
  addFigure(box, 'EARNED SO FAR', '£' + deal.earned.toLocaleString('en-GB'));
  if (deal.spot) addFigure(box, 'STICKER ON', spotName(carId, deal.spot), MENU_COL.good);
  addFigure(box, 'ENDS', words.ends, MENU_COL.good);
  addButton(menu, right, '◀ BACK', back);
}

/** @returns the spot's words ('BONNET') */
const spotName = (carId: string, spot: string): string => spotsOnCar(carId).find(
  (each) => each.id === spot)?.name ?? spot.toUpperCase();

/** Makes the lift's picture lower, for a screen on its side where the height is short. */
function shrinkLift(column: HTMLElement): void {
  const canvas = column.querySelector('canvas.lift') as HTMLElement | null;
  const height = isCompactMenu() ? 84 : 104;
  if (canvas) canvas.style.cssText += ';max-height:' + height + 'px;width:auto;max-width:100%;'
    + 'margin:0 auto;display:block';
}
