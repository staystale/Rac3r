// menu/spumshop.ts - SPUM'S PART-WORNS (?storymoney): the window the tyre shop opens from its SPUM
// entry: today's choice of 4 used sets (story/spum.ts), each with its tread as a bar and a number,
// its price, and BUY (which fits it, like any other tyre) - greyed with NO FIT where it does not
// suit this car, or with its price when you cannot pay. The stock changes at your midnight.
import { ROSTER, TYRE_BRANDS, tyreFits, tyreOf } from '../cars.ts';
import { buyPartWorn, boughtToday, partWornPay, todaysStock } from '../story/spum.ts';
import type { PartWorn } from '../story/spum.ts';
import { meanWear } from '../story/tyrebuy.ts';
import { storyDay } from '../story/storyday.ts';
import { autoSave, storyStore } from '../story/store.ts';
import { sfx } from '../audiosfx.ts';
import { addButton, addElement, addPane } from './widgets.ts';
import { isCompactMenu } from './panelrow.ts';
import { MENU_COL } from './palette.ts';
import { pounds } from './storystrip.ts';
import type { StoryDay } from '../story/storyday.ts';
import type { Menu } from '../menu.ts';
import type { StorySave } from '../story/save.ts';

/**
 * One of today's sets: its name, the tread bar and number, the price and the BUY button.
 * @param menu the menu context
 * @param host where it goes
 * @param offer the set
 * @param shop the save, the model and the Story day
 * @param shop.save the save
 * @param shop.carId the model looked at
 * @param shop.today the Story day
 * @param done what to do after a buy
 */
function addOffer(menu: Menu, host: HTMLElement, offer: PartWorn,
  shop: { save: StorySave; carId: string; today: StoryDay }, done: () => void): void {
  const { save, carId, today } = shop, tyre = tyreOf(offer.set.tyre);
  const brand = TYRE_BRANDS.find((entry) => entry.id === tyre.brand);
  const card = addElement(host, 'div', '');
  card.style.cssText = `border:2px solid #000;background:${MENU_COL.well};padding:4px 8px;`
    + 'display:flex;flex-direction:column;gap:3px;min-width:0';
  const title = addElement(card, 'div', `${brand?.name ?? ''} · ${tyre.name.toUpperCase()}`);
  title.style.cssText = `font-size:12px;color:${brand?.col ?? MENU_COL.fg}`;
  const tread = Math.round((1 - meanWear(offer.set)) * 100);
  const bar = addElement(card, 'div', `<div style="height:100%;width:${tread}%;`
    + `background:${MENU_COL.good}"></div>`);
  bar.style.cssText = 'height:10px;background:#000;border:1px solid #000';
  const price = partWornPay(save, offer).price;
  addElement(card, 'div', `TREAD ${tread}% · ${pounds(price)}`, 'sub')
    .style.cssText += ';opacity:1';
  const fits = tyreFits(tyre, ROSTER.find((row) => row.id === carId)!);
  const isSold = boughtToday(save, today).includes(offer.place);
  const isTooDear = price > save.money;
  const words = isSold ? 'SOLD' : !fits ? 'NO FIT' : isTooDear ? `${pounds(price)} · TOO DEAR`
    : `BUY ${pounds(price)} ▶`;
  const buy = addButton(menu, card, words, () => {
    if (buyPartWorn(save, carId, today, offer.place) === null) return;
    autoSave();
    sfx('upgrade');
    done();
  }, 'go', isSold || !fits || isTooDear);
  buy.style.cssText = 'min-height:36px;padding:4px 8px;font-size:12px';
}

/**
 * The SPUM window: today's choice for the car looked at.
 * @param menu the menu context
 * @param carId the model looked at
 * @param back back to the tyre shop
 * @param done after a buy (to the garage)
 */
export function showPartWorn(menu: Menu, carId: string, back: () => void,
  done: () => void): void {
  const save = storyStore().save;
  if (!save) return;
  const compact = isCompactMenu(), panel = addPane(menu, true), today = storyDay();
  // (a short screen: the pit menu's tighter spacing keeps every button in view)
  if (compact) panel.style.cssText += ';gap:6px;padding:10px';
  addElement(panel, 'h2', 'SPUM PART-WORN · TODAY\'S CHOICE');
  addElement(panel, 'div', `MONEY ${pounds(save.money)} · NEW STOCK AT YOUR MIDNIGHT`
    + (compact ? '' : ' · BUYING FITS IT, THE SET IT REPLACES GOES ON YOUR RACK'), 'sub');
  const grid = addElement(panel, 'div', '');
  const columns = compact ? 4 : 1;
  grid.style.cssText = `display:grid;gap:6px;`
    + `grid-template-columns:repeat(${columns},minmax(0,1fr))`;
  for (const offer of todaysStock(today.seed)) {
    addOffer(menu, grid, offer, { save, carId, today }, done);
  }
  addButton(menu, panel, '◀ TYRES', back);
}
