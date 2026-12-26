// menu/whbands.ts - THE WAREHOUSE'S TWO BANDS (?tyrewarehouse): the top band is the tyre screen's
// own (menu/tyrebars.ts) with a button for the car in its head; the bottom band holds the eight
// class buttons (the bay in view is lit), the brand stepper, USED TODAY, BUY and BACK, in the
// menu's own buttons, in two shapes (portrait, landscape).
import { USE_CONDITIONS } from '../tyreuse.ts';
import { topBandHtml } from './tyrebars.ts';
import { addStepper } from './tyrebottom.ts';
import { shapeOf } from './tyrestyle.ts';
import { addButton, addElement } from './widgets.ts';
import type { TopModel } from './tyrebars.ts';
import type { Menu } from '../menu.ts';

/** What the bottom band shows. */
export interface WarehouseBottom {
  isTall: boolean;
  litConditions: string[];   // the class buttons lit: the bay in view
  brand: { words: string; colour: string };
  isUsedOpen: boolean;
  car: { words: string; isSwitchable: boolean };   // landscape: the car button sits here
  action: { words: string; locked: boolean };
}

/** What the bottom band's buttons do. */
export interface WarehouseCalls {
  condition: (id: string) => void;
  brand: (way: number) => void;
  used: () => void;
  car: () => void;
  buy: () => void;
  back: () => void;
}

/**
 * Paints the top band.
 * @param menu the menu context
 * @param host the band
 * @param model what it shows (the tyre screen's own top band)
 * @param isCarSwitchable the car button is a button (you own more than one car)
 * @param switchCar what the car button does
 */
export function paintWarehouseTop(menu: Menu, host: HTMLElement, model: TopModel,
  isCarSwitchable: boolean, switchCar: () => void): void {
  host.className = 'tpn top ' + shapeOf(model.isTall);
  host.innerHTML = topBandHtml(model);
  host.style.gridTemplateColumns = !model.isTall && !model.entry ? '1fr' : '';
  const slot = host.querySelector('[data-slot="car"]');
  if (!slot) return;
  if (!model.isTall) {
    // (landscape: the head keeps one line; the car button is in the bottom band)
    slot.remove();
    return;
  }
  slot.textContent = '';
  const button = addButton(menu, slot as HTMLElement,
    model.carName + (isCarSwitchable ? ' ▸' : ''), switchCar, 'car', !isCarSwitchable);
  button.setAttribute('aria-label', 'Car the tyres are for: ' + model.carName);
}

/**
 * Updates the lit class buttons and the hint line in place (the floor scrolled).
 * @param host the bottom band
 * @param lit the class ids lit
 */
export function lightConditions(host: HTMLElement, lit: string[]): void {
  host.querySelectorAll<HTMLButtonElement>('[data-cond]').forEach((button) => {
    const isLit = lit.includes(button.dataset.cond!);
    button.classList.toggle('on', isLit);
    button.setAttribute('aria-pressed', String(isLit));
  });
}

/** Adds the eight class buttons, each in its colour. */
function addConditions(menu: Menu, host: HTMLElement, view: WarehouseBottom,
  calls: WarehouseCalls): void {
  const row = addElement(host, 'div', '', 'cond wh');
  for (const each of USE_CONDITIONS.filter((condition) => condition.id !== 'all')) {
    const button = addButton(menu, row, each.words, () => calls.condition(each.id),
      view.litConditions.includes(each.id) ? 'on' : '');
    button.style.setProperty('--c', each.colour);
    button.dataset.cond = each.id;
    button.setAttribute('aria-pressed', String(view.litConditions.includes(each.id)));
  }
}

/**
 * Fills the bottom band.
 * @param menu the menu context
 * @param host the band (emptied first)
 * @param view what it shows
 * @param calls what the buttons do
 */
export function fillWarehouseBottom(menu: Menu, host: HTMLElement, view: WarehouseBottom,
  calls: WarehouseCalls): void {
  host.innerHTML = '';
  host.className = 'tpn bot ' + shapeOf(view.isTall);
  addConditions(menu, host, view, calls);
  const row = addElement(host, 'div', '', 'row');
  const brandBox = view.isTall ? row : addElement(row, 'div', '');
  if (!view.isTall) brandBox.style.flex = '0 0 190px';
  addStepper(menu, brandBox, 'brand', { top: 'BRAND', words: view.brand.words,
    colour: view.brand.colour }, calls.brand);
  addButton(menu, row, 'USED TODAY', calls.used, 'usedbtn' + (view.isUsedOpen ? ' on' : ''));
  if (!view.isTall) {
    const car = addButton(menu, row, view.car.words + (view.car.isSwitchable ? ' ▸' : ''),
      calls.car, 'carbtn', !view.car.isSwitchable);
    car.setAttribute('aria-label', 'Car the tyres are for: ' + view.car.words);
  }
  const actions = view.isTall ? addElement(host, 'div', '', 'row') : row;
  addButton(menu, actions, view.action.words, calls.buy, 'go', view.action.locked);
  const back = addButton(menu, actions, view.isTall ? '◀ BACK' : '◀', calls.back);
  back.style.flex = `0 0 ${view.isTall ? 88 : 40}px`;
  back.setAttribute('aria-label', 'Back');
}
