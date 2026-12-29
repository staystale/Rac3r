// menu/warmerrack.ts - THE TYRE WARMER (?tyrewarmer): one item above the old rack page, or
// on its own page from the garage (?tyrescreens). Locked: what it needs. For sale: its price.
// Owned: COOL / WARM / HOT as three buttons, the one set lit, and the heat that suits the tyres on
// the car. The buy is story/warmer.ts (one way money moves: bank.ts); a change is kept at once.
import { applyTyre } from '../cars.ts';
import { sfx } from '../audiosfx.ts';
import { autoSave, storyStore } from '../story/store.ts';
import { HEATS, WARMER, buyWarmer, lockWords, setWarmerHeat, suitingHeat, warmerStateOf }
  from '../story/warmer.ts';
import { setOnCar } from '../story/tyrebuy.ts';
import { ownedOfModel } from '../story/upgradebuy.ts';
import { addButton, addElement, addPane } from './widgets.ts';
import { MENU_COL } from './palette.ts';
import { pounds } from './storystrip.ts';
import type { Menu } from '../menu.ts';
import type { Spec } from '../cars.ts';
import type { StorySave } from '../story/save.ts';

// px: the least a warmer button is tall (a button tapped again and again)
const TAP_PX = 44;

/**
 * The heat that suits the tyres on a car of yours.
 * @param save the save
 * @param carId the model looked at
 * @returns the heat's name and degrees
 */
function suitedBy(save: StorySave, carId: string): { name: string; celsius: number } {
  const owned = ownedOfModel(save, carId);
  const spec = applyTyre({ id: carId } as Spec, owned ? setOnCar(owned).tyre : 'pre-spun');
  const celsius = suitingHeat(spec);
  return { name: HEATS.find((heat) => heat.celsius === celsius)!.name, celsius };
}

/** Paints the one-row warmer of the simple tyre screen: its name, then the three heats. */
function paintCompact(menu: Menu, host: HTMLElement, shop: { save: StorySave; carId: string },
  calls: { repaint: () => void; open: () => void }): void {
  const { save, carId } = shop, state = warmerStateOf(save);
  const row = addElement(host, 'div', '', 'wmrow');
  if (state !== 'owned') {
    const words = state === 'locked' ? `NEEDS REP ${WARMER.rep}`
      : `FOR SALE ${pounds(WARMER.price)}`;
    addButton(menu, row, `TYRE WARMER · ${words}`, calls.open).classList.add('wide');
    return;
  }
  const suit = suitedBy(save, carId);
  addElement(row, 'div', `WARMER<br><span class="s">SUITS ${suit.name}</span>`, 'wml');
  for (const heat of HEATS) {
    addButton(menu, row, `${heat.name}<br>${heat.celsius}°`, () => {
      if (setWarmerHeat(save, heat.celsius)) done(calls.repaint);
    }, save.warmer === heat.celsius ? 'on' : '');
  }
}

/**
 * Draws the warmer item: its state, and the buy or the three heats.
 * @param menu the menu context
 * @param host the item's place (cleared and redrawn)
 * @param shop the save and the model looked at
 * @param shop.save the save
 * @param shop.carId the model looked at
 * @param repaint redraws the rack page
 * @param compact one row for the simple tyre screen (?tyresimple): its name and COOL / WARM /
 *   HOT when owned, else one line that calls open (the warmer's own page)
 * @param compact.open opens the warmer's own page
 */
export function paintWarmer(menu: Menu, host: HTMLElement,
  shop: { save: StorySave; carId: string }, repaint: () => void,
  compact?: { open: () => void }): void {
  const { save, carId } = shop, state = warmerStateOf(save);
  host.innerHTML = '';
  if (compact) {
    paintCompact(menu, host, shop, { repaint, open: compact.open });
    return;
  }
  host.style.cssText = 'margin:0 0 10px;padding:6px 8px;border:2px solid #444856';
  const head = addElement(host, 'div', 'TYRE WARMER', 'sub');
  head.style.cssText += ';opacity:1;letter-spacing:.1em;color:' + MENU_COL.accent;
  addElement(host, 'div', 'START RACES ON WARM TYRES', 'sub');
  if (state === 'locked') {
    addElement(host, 'div', lockWords(), 'sub');
    return;
  }
  if (state === 'sale') {
    const isDear = WARMER.price > save.money;
    const buy = addButton(menu, host, isDear ? `${pounds(WARMER.price)} · TOO DEAR`
      : `BUY ${pounds(WARMER.price)} ▶`, () => {
      if (buyWarmer(save, suitedBy(save, carId).celsius)) done(repaint);
    }, '', isDear);
    buy.style.minHeight = TAP_PX + 'px';
    return;
  }
  const row = addElement(host, 'div', '', 'row');
  row.style.flexWrap = 'nowrap';
  for (const heat of HEATS) {
    const button = addButton(menu, row, `${heat.name}<br>${heat.celsius}°`, () => {
      if (setWarmerHeat(save, heat.celsius)) done(repaint);
    }, save.warmer === heat.celsius ? 'on' : '');
    button.style.cssText += `;min-height:${TAP_PX}px;flex:1;padding:4px 2px;min-width:0`;
  }
  const suit = suitedBy(save, carId);
  addElement(host, 'div', `${suit.name} SUITS YOUR TYRES`, 'sub');
}

/**
 * The warmer's own page: the money you have, the item, and BACK.
 * @param menu the menu context
 * @param carId the model looked at
 * @param back where BACK goes
 * @param backWords what the BACK button says (none: back to the garage)
 */
export function showWarmer(menu: Menu, carId: string, back: () => void,
  backWords = '◀ GARAGE'): void {
  const save = storyStore().save;
  if (!save) return;
  const panel = addPane(menu, false);
  addElement(panel, 'h2', 'TYRE WARMER');
  const money = addElement(panel, 'div', '', 'sub'), host = addElement(panel, 'div', '');
  const repaint = (): void => {
    money.textContent = 'YOU HAVE ' + pounds(save.money);
    paintWarmer(menu, host, { save, carId }, repaint);
    // (the page's own heading names it)
    host.firstElementChild?.remove();
  };
  addButton(menu, panel, backWords, back);
  repaint();
}

/** A change is kept at once, with the wheel-gun sound, and the page repaints. */
function done(repaint: () => void): void {
  autoSave();
  sfx('upgrade');
  repaint();
}
