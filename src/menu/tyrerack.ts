// menu/tyrerack.ts - THE STORY TYRE SHOP'S MONEY SIDE (?storymoney): the buy button's words and
// lock, and the RACK of sets used before (one rack for all your cars, the size of your home):
// FIT puts a rack set back on for free, SELL pays its share. No TRY in Story: you buy it or you
// do not. The buying itself is story/tyrebuy.ts.
import { ROSTER, tyreFits, tyreOf } from '../cars.ts';
import { startHome } from '../story/homes.ts';
import { fitFromRack, isRackBuy, isRackFull, meanWear, sellFromRack, setQuote, setValue, setOnCar,
  tyreSellBonus }
  from '../story/tyrebuy.ts';
import { autoSave, storyStore } from '../story/store.ts';
import { ownedOfModel } from '../story/upgradebuy.ts';
import { sfx } from '../audiosfx.ts';
import { addButton, addElement, addPane, addStepRow } from './widgets.ts';
import { addCarTaps, followView, placeCarTaps } from './homecartaps.ts';
import { switchHomeCar } from './storycars.ts';
import { MENU_COL } from './palette.ts';
import { FIX } from '../core/fixes.ts';
import { paintWarmer } from './warmerrack.ts';
import { pounds } from './storystrip.ts';
import type { Menu } from '../menu.ts';
import type { OwnedCar, StorySave } from '../story/save.ts';

/**
 * The buy button's words and whether it is greyed, for the tyre looked at.
 * @param save the save
 * @param car the owned car
 * @param tyreId the tyre looked at
 * @returns the words and the lock
 */
export function buyState(save: StorySave, car: OwnedCar, tyreId: string):
  { words: string; locked: boolean } {
  const price = setQuote(save, tyreId).price, isSame = setOnCar(car).tyre === tyreId;
  const isSpare = isRackBuy(car, tyreId);
  if (isSpare && isRackFull(save)) return { words: 'RACK FULL', locked: true };
  if (price > save.money) return { words: `${pounds(price)} · TOO DEAR`, locked: true };
  const what = isSpare ? 'BUY SPARE' : isSame ? 'NEW SET' : 'BUY';
  return { words: `${what} ${pounds(price)} ▶`, locked: false };
}

/** @returns the rack's heading: how many sets it holds of the home's size */
const rackHeading = (sets: number): string =>
  `YOUR TYRE RACK · ${sets} OF ${startHome().rack} SETS`;

/** The TYRE RACK's selection: the rack place selected (none: null) and what a tap on a row does. */
export interface RackPick { selected: number | null; onPick: (index: number) => void }

/**
 * One rack row: the set's name and wear, FIT (free) and SELL (its share of the price).
 * @param menu the menu context
 * @param host the rack's place
 * @param place the save, the car looked at and the row's rack place
 * @param place.save the save
 * @param place.carId the model looked at
 * @param place.index the rack place (0 is the oldest)
 * @param repaint redraws the shop's rack and buy button
 * @param pick the TYRE RACK's selection: a tap on the row selects its set (none: the shop's rows)
 */
function addRackRow(menu: Menu, host: HTMLElement,
  place: { save: StorySave; carId: string; index: number }, repaint: () => void,
  pick?: RackPick): void {
  const { save, carId, index } = place, set = save.rack![index];
  const tyre = tyreOf(set.tyre), row = addElement(host, 'div', '');
  row.style.cssText = 'display:flex;align-items:center;gap:5px;margin:3px 0;padding:2px 4px'
    + (pick?.selected === index ? ';outline:2px solid #ffd23a;background:rgba(255,210,58,.12)'
      : '');
  if (pick) {
    row.addEventListener('click', (event) => {
      if (!(event.target as HTMLElement).closest('button')) pick.onPick(index);
    });
  }
  const label = addElement(row, 'div', `${tyre.name.toUpperCase()} · `
    + `${Math.round(meanWear(set) * 100)}% WORN`, 'sub');
  label.style.cssText += ';flex:1;min-width:0;opacity:1';
  const fits = tyreFits(tyre, ROSTER.find((each) => each.id === carId)!);
  const fit = addButton(menu, row, fits ? 'FIT' : 'NO FIT', () => {
    if (fitFromRack(save, carId, index)) done(repaint);
  }, '', !fits);
  const value = setValue(set, tyreSellBonus(save));
  const sell = addButton(menu, row, value > 0 ? `SELL +${pounds(value)}` : 'WORN OUT', () => {
    if (sellFromRack(save, index) !== null) done(repaint);
  }, '', value <= 0);
  for (const button of [fit, sell]) button.style.cssText = 'min-height:32px;padding:4px 8px;'
    + 'font-size:11px;flex:none';
}

/** A rack change is kept at once, with the wheel-gun sound, and the shop repaints. */
function done(repaint: () => void): void {
  autoSave();
  sfx('upgrade');
  repaint();
}

/**
 * Draws the rack: its heading with the count and the size your home gives it, one row per set.
 * @param menu the menu context
 * @param host the rack's place (cleared and redrawn)
 * @param shop the save and the model looked at
 * @param shop.save the save
 * @param shop.carId the model looked at
 * @param repaint redraws the shop's rack and buy button
 * @param pick the TYRE RACK's selection (none: the shop's rack, rows not selectable)
 */
export function paintRack(menu: Menu, host: HTMLElement,
  shop: { save: StorySave; carId: string }, repaint: () => void, pick?: RackPick): void {
  host.innerHTML = '';
  const rack = shop.save.rack ?? [];
  // (the TYRE RACK screen keeps this heading fixed above the list: it is not drawn here)
  if (!pick) {
    addElement(host, 'div', rackHeading(rack.length), 'sub').style.cssText
      += ';margin-top:8px;opacity:1';
  }
  if (!rack.length) addElement(host, 'div', 'EMPTY: A SET YOU REPLACE LANDS HERE', 'sub');
  // (newest first: the oldest, last in the list, is the first to be sold when it is full)
  for (let index = rack.length - 1; index >= 0; index--) {
    addRackRow(menu, host, { save: shop.save, carId: shop.carId, index }, repaint, pick);
  }
}

/**
 * TYRE RACK (Story): the set on the car looked at and the shared rack, where a set goes back on
 * for free or is sold to SPUM - its own screen beside BUY TYRES (the shop only buys).
 * @param menu the menu context
 * @param carId the model looked at in the garage
 * @param back back to the garage
 */
export function showTyreRack(menu: Menu, carId: string, back: () => void): void {
  const save = storyStore().save, panel = addPane(menu, true);
  const car = ROSTER.find((row) => row.id === carId)!, hub = menu.api.hub;
  const garageCars = menu.storyOwned ?? [];
  // (with two or more cars the rack changes tyres on all of them: the car is switched here, by
  // the stepper or - ?homecars - a tap on a parked car; it becomes the car at home)
  const switchTo = (next: string, uid?: string) => {
    if (next === carId && (!uid || !save || ownedOfModel(save, next)?.id === uid)) return;
    switchHomeCar(menu, next, uid);
    showTyreRack(menu, next, back);
  };
  addElement(panel, 'h2', 'TYRE RACK' + (garageCars.length > 1 ? '' : ' · ' + car.name));
  if (garageCars.length > 1) addCarStepper(menu, panel, { cars: garageCars, carId, switchTo });
  if (FIX.homecars && hub && garageCars.length > 1) {
    const taps = addCarTaps(menu, switchTo);
    followView(menu, panel, () => placeCarTaps(menu, taps, panel));
  }
  const onCar = addElement(panel, 'div', '', 'sub');
  // (a gap under the header block, then the rack's heading kept fixed above the scrolling list)
  onCar.style.marginBottom = '14px';
  const warmHost = FIX.tyrewarmer ? addElement(panel, 'div', '') : null;
  const heading = addElement(panel, 'div', '', 'sub'), rackHost = addElement(panel, 'div', '');
  heading.style.cssText += ';opacity:1;letter-spacing:.1em;margin-bottom:6px';
  // the rack place selected (none: no stack is marked)
  let selected: number | null = null;
  // (the scene behind frames the whole rack, the selected stack marked, in the part of the
  // screen the panel leaves free; the list of sets scrolls inside a panel kept to PANEL_SHARE of
  // the screen in portrait, or the hub's left column in landscape, so the view keeps the rest)
  const frame = () => {
    if (!hub || !save) return;
    const screen = hub.size();
    rackHost.style.overflowY = 'auto';
    if (screen.w > screen.h) sideColumn(panel, rackHost);
    else {
      rackHost.style.maxHeight = '';
      const fixedPx = panel.offsetHeight - rackHost.offsetHeight;
      rackHost.style.maxHeight = Math.max(MIN_LIST_PX, screen.h * PANEL_SHARE - fixedPx) + 'px';
    }
    const area = freeBeside(panel.getBoundingClientRect(), screen);
    hub.pickStack(selected);
    hub.frameRack(save.rack?.length ?? 0, area);
  };
  const repaint = () => {
    const owned = save ? ownedOfModel(save, carId) : undefined;
    if (!save || !owned) {
      onCar.textContent = 'NOT ONE OF YOUR CARS';
      return;
    }
    const set = setOnCar(owned);
    onCar.textContent = 'ON THE CAR: ' + tyreOf(set.tyre).name.toUpperCase() + ' · '
      + Math.round(meanWear(set) * 100) + '% WORN';
    // (a fit or a sale changes the rack: no stack stays marked)
    const changed = () => {
      selected = null;
      repaint();
    };
    const pick = { selected, onPick: (index: number) => {
      selected = index;
      repaint();
    } };
    if (warmHost) paintWarmer(menu, warmHost, { save, carId }, repaint);
    heading.textContent = rackHeading(save.rack?.length ?? 0);
    paintRack(menu, rackHost, { save, carId }, changed, pick);
    frame();
  };
  addButton(menu, panel, '◀ GARAGE', () => {
    hub?.pickStack(null);
    hub?.focusCar();
    back();
  });
  repaint();
}

/**
 * The car stepper under the TYRE RACK's header: ◀ and ▶ walk your cars, the middle names one.
 * @param menu the menu context
 * @param panel the panel
 * @param cars the models you own, the car shown and what switching to another does
 * @param cars.cars the models you own
 * @param cars.carId the car shown
 * @param cars.switchTo shows another car
 */
function addCarStepper(menu: Menu, panel: HTMLElement,
  cars: { cars: string[]; carId: string; switchTo: (carId: string) => void }): void {
  const box = addElement(panel, 'div', '', 'picker'), count = cars.cars.length;
  const step = (way: number) => () => cars.switchTo(cars.cars[(cars.cars.indexOf(cars.carId)
    + way + count) % count]);
  const value = addStepRow(menu, box, 'CAR', MENU_COL.good, step(-1), step(1));
  value.textContent = ROSTER.find((row) => row.id === cars.carId)!.name.toUpperCase();
}

// the share of the screen's height the TYRE RACK panel may take, and the least its list is given
// (px)
const PANEL_SHARE = 0.6, MIN_LIST_PX = 90;

// the hub's menu column width in landscape: min(300px, 38vw) (storystrip.ts)
const COLUMN_PX = 300, COLUMN_VW = 0.38;

/**
 * Landscape: the panel becomes the hub's left menu column (the full height, the list scrolling)
 * and the scene shows on the right.
 * @param panel the panel
 * @param list the list of sets (it takes the height left)
 */
function sideColumn(panel: HTMLElement, list: HTMLElement): void {
  Object.assign(panel.style, { position: 'absolute', left: '0', top: '0',
    bottom: '0', margin: '0', boxSizing: 'border-box', display: 'flex', flexDirection: 'column',
    width: `min(${COLUMN_PX}px, ${COLUMN_VW * 100}vw)` });
  Object.assign(list.style, { flex: '1 1 auto', minHeight: '0', maxHeight: 'none' });
}

/**
 * The biggest part of the screen a panel leaves free (above, below, left or right of it).
 * @param panel the panel's rectangle, css px
 * @param screen the screen's size
 * @returns the free rectangle
 */
function freeBeside(panel: DOMRect, screen: { w: number; h: number }):
  { x: number; y: number; w: number; h: number } {
  const sides = [{ x: 0, y: 0, w: screen.w, h: panel.top },
    { x: 0, y: panel.bottom, w: screen.w, h: screen.h - panel.bottom },
    { x: 0, y: 0, w: panel.left, h: screen.h },
    { x: panel.right, y: 0, w: screen.w - panel.right, h: screen.h }];
  return sides.reduce((best, side) => (side.w * side.h > best.w * best.h ? side : best));
}
