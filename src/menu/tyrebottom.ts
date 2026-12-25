// menu/tyrebottom.ts - THE TYRE SCREEN'S BOTTOM BAND (?tyrescreens): MY RACK / SHOP / USED TODAY
// (Story), the conditions, the brand stepper, the tyre stepper, VS and COMPARE THIS, the action
// and BACK. They are the menu's own buttons (menu/widgets.ts addButton); the band only lays them
// out, in two shapes (portrait, landscape).
import { USE_CONDITIONS } from '../tyreuse.ts';
import { addButton, addElement } from './widgets.ts';
import { shapeOf } from './tyrestyle.ts';
import type { Menu } from '../menu.ts';
import type { TyreMode } from './tyredata.ts';

/** What the bottom band shows. */
export interface BottomView {
  isTall: boolean;
  mode: TyreMode;
  isStory: boolean;
  rackWords: string;   // MY RACK 5/20
  condition: string;
  enabled: string[];   // the conditions with something in them
  brand: { words: string; colour: string };
  step: { top: string; words: string };   // "3 OF 12" and the tyre's name
  vsWords: string;   // ON THE CAR, FACTORY SET, YOUR PICK
  vsShort: string;   // CAR, FACT., PICK (landscape)
  canPin: boolean;
  action: { words: string; locked: boolean; extra?: { words: string; locked: boolean } };
}

/** What the buttons do. */
export interface BottomCalls {
  tab: (mode: TyreMode) => void;
  condition: (id: string) => void;
  brand: (way: number) => void;
  step: (way: number) => void;
  vs: () => void;
  pin: () => void;
  act: () => void;
  extra: () => void;
  back: () => void;
}

/** Adds a button that does not shrink below its words, and says what it is to a screen reader. */
function labelled(button: HTMLButtonElement, name: string): HTMLButtonElement {
  button.setAttribute('aria-label', name);
  return button;
}

/** Adds a stepper: a button each side, the figures between. */
function addStepper(menu: Menu, host: HTMLElement, name: string, view: { top: string;
  words: string; colour?: string }, move: (way: number) => void): void {
  const box = addElement(host, 'div', '', 'st');
  labelled(addButton(menu, box, '◀', () => move(-1)), 'Previous ' + name);
  addElement(box, 'div', `<span class="s">${view.top}</span><br>`
    + `<span${view.colour ? ` style="color:${view.colour}"` : ''}>${view.words}</span>`);
  labelled(addButton(menu, box, '▶', () => move(1)), 'Next ' + name);
}

/** Adds the tabs: MY RACK, SHOP, USED TODAY. */
function addTabs(menu: Menu, host: HTMLElement, view: BottomView, calls: BottomCalls): void {
  const row = addElement(host, 'div', '', 'row tabs');
  const tabs: [TyreMode, string][] = [['rack', view.rackWords], ['shop', 'SHOP'],
    ['used', view.isTall ? 'USED TODAY' : 'USED']];
  for (const [mode, words] of tabs) {
    const tabButton = addButton(menu, row, words, () => calls.tab(mode),
      view.mode === mode ? 'on' : '');
    if (mode === 'rack') tabButton.style.flex = '1.5';
  }
}

/** Adds the nine condition buttons (one with nothing in it is greyed). */
function addConditions(menu: Menu, host: HTMLElement, view: BottomView,
  calls: BottomCalls): void {
  const row = addElement(host, 'div', '', 'cond');
  for (const each of USE_CONDITIONS) {
    const button = addButton(menu, row, each.words, () => calls.condition(each.id),
      view.condition === each.id ? 'on' : '', each.id !== 'all' && !view.enabled.includes(each.id));
    button.style.setProperty('--c', each.colour);
    button.setAttribute('aria-pressed', String(view.condition === each.id));
  }
}

/** Adds the action buttons: the main one (and a second in the rack: SELL), then BACK. */
function addActions(menu: Menu, host: HTMLElement, view: BottomView,
  calls: BottomCalls): void {
  addButton(menu, host, view.action.words, calls.act, 'go', view.action.locked);
  if (view.action.extra) {
    addButton(menu, host, view.action.extra.words, calls.extra, '', view.action.extra.locked);
  }
  const back = addButton(menu, host, view.isTall ? '◀ BACK' : '◀', calls.back);
  back.style.flex = `0 0 ${view.isTall ? 88 : 40}px`;
  back.setAttribute('aria-label', 'Back');
}

/**
 * Fills the bottom band.
 * @param menu the menu context
 * @param host the band (emptied first)
 * @param view what it shows
 * @param calls what the buttons do
 */
export function fillBottom(menu: Menu, host: HTMLElement, view: BottomView,
  calls: BottomCalls): void {
  host.innerHTML = '';
  host.className = 'tpn bot ' + shapeOf(view.isTall);
  const compare = (parent: HTMLElement) => {
    const words = view.isTall ? view.vsWords : view.vsShort;
    const versus = addButton(menu, parent, `VS ${words}`, calls.vs);
    const pin = addButton(menu, parent, view.isTall ? 'COMPARE THIS' : 'VS THIS', calls.pin, '',
      !view.canPin);
    if (!view.isTall) {
      versus.style.flex = '0 0 62px';
      versus.classList.add('vsbtn');
      pin.style.flex = '0 0 76px';
      pin.classList.add('vsbtn');
    }
  };
  if (view.isTall) {
    if (view.isStory) addTabs(menu, host, view, calls);
    addConditions(menu, host, view, calls);
    addStepper(menu, host, 'brand', { top: 'BRAND', words: view.brand.words,
      colour: view.brand.colour }, calls.brand);
    addStepper(menu, host, 'tyre', view.step, calls.step);
    compare(addElement(host, 'div', '', 'row'));
    addActions(menu, addElement(host, 'div', '', 'row'), view, calls);
    return;
  }
  const first = addElement(host, 'div', '', 'row');
  first.style.alignItems = 'stretch';
  if (view.isStory) {
    const tabs = addElement(first, 'div', '');
    tabs.style.flex = '0 0 290px';
    addTabs(menu, tabs, view, calls);
  }
  addConditions(menu, addElement(first, 'div', ''), view, calls);
  const second = addElement(host, 'div', '', 'row');
  const brandBox = addElement(second, 'div', '');
  brandBox.style.flex = '0 0 130px';
  addStepper(menu, brandBox, 'brand', { top: 'BRAND', words: view.brand.words,
    colour: view.brand.colour }, calls.brand);
  const stepBox = addElement(second, 'div', '');
  stepBox.style.flex = '0 0 205px';
  addStepper(menu, stepBox, 'tyre', view.step, calls.step);
  const rest = addElement(second, 'div', '', 'row');
  rest.style.cssText = 'align-items:center;gap:6px';
  compare(rest);
  addActions(menu, rest, view, calls);
}
