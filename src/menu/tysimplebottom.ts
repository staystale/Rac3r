// menu/tysimplebottom.ts - THE SIMPLE TYRE SCREEN'S BOTTOM BAND (?tyresimple): FILTER and MORE
// INFO with the two arrows (a backup for tapping the stacks), the tyre warmer, the one main
// button (FIT THESE, orange) and SELL, SHOP and BACK. The menu's own buttons (menu/widgets.ts),
// laid out in two shapes (portrait, landscape); FILTER and MORE INFO open sheets
// (menu/tysheets.ts).
import { addButton, addElement } from './widgets.ts';
import type { Menu } from '../menu.ts';
import type { TyreMode } from './tyredata.ts';

/** What the simple bottom band shows. */
export interface SimpleBottom {
  isTall: boolean;
  mode: TyreMode;
  isStory: boolean;
  hasShop: boolean;   // false during a championship: your own tyres only
  filter: { words: string; isOpen: boolean };   // what is set, e.g. WET · KUM
  isMoreOpen: boolean;
  action: { words: string; locked: boolean; extra?: { words: string; locked: boolean } };
  /** Paints the tyre warmer's row into the host (none: not in this band). */
  warmer?: (host: HTMLElement) => void;
}

/** What the buttons do. */
export interface SimpleCalls {
  tab: (mode: TyreMode) => void;
  filter: () => void;
  more: () => void;
  step: (way: number) => void;
  act: () => void;
  extra: () => void;
  back: () => void;
}

/** Adds an arrow button that says what it is to a screen reader. */
function addArrow(menu: Menu, host: HTMLElement, way: number, calls: SimpleCalls): void {
  const arrow = addButton(menu, host, way < 0 ? '◀' : '▶', () => calls.step(way), 'arrow');
  arrow.setAttribute('aria-label', way < 0 ? 'Previous tyre' : 'Next tyre');
}

/** Adds the arrows round FILTER (what is set under it) and MORE INFO. */
function addViewRow(menu: Menu, host: HTMLElement, view: SimpleBottom,
  calls: SimpleCalls): void {
  const row = addElement(host, 'div', '', 'row views');
  addArrow(menu, row, -1, calls);
  const filter = addButton(menu, row, `FILTER<br><span class="s">${view.filter.words}</span>`,
    calls.filter, view.filter.isOpen ? 'on' : '');
  filter.setAttribute('aria-expanded', String(view.filter.isOpen));
  addButton(menu, row, view.isMoreOpen ? 'LESS INFO' : 'MORE INFO', calls.more,
    view.isMoreOpen ? 'on' : '');
  addArrow(menu, row, 1, calls);
}

/** Adds the buttons that go to another list: SHOP from the rack, MY RACK and the other from it. */
function addTabs(menu: Menu, host: HTMLElement, view: SimpleBottom, calls: SimpleCalls): void {
  if (!view.isStory || !view.hasShop) return;
  if (view.mode === 'rack') {
    addButton(menu, host, 'SHOP', () => calls.tab('shop'));
    return;
  }
  addButton(menu, host, 'MY RACK', () => calls.tab('rack'));
  const other: TyreMode = view.mode === 'shop' ? 'used' : 'shop';
  addButton(menu, host, other === 'used' ? 'USED TODAY' : 'SHOP', () => calls.tab(other));
}

/** Adds SELL, the tabs and BACK. */
function addSecond(menu: Menu, host: HTMLElement, view: SimpleBottom, calls: SimpleCalls): void {
  if (view.action.extra) {
    addButton(menu, host, view.action.extra.words, calls.extra, '', view.action.extra.locked);
  }
  addTabs(menu, host, view, calls);
  const back = addButton(menu, host, '◀ BACK', calls.back, 'back');
  back.setAttribute('aria-label', 'Back');
}

/**
 * Fills the bottom band.
 * @param menu the menu context
 * @param host the band (emptied first)
 * @param view what it shows
 * @param calls what the buttons do
 */
export function fillSimpleBottom(menu: Menu, host: HTMLElement, view: SimpleBottom,
  calls: SimpleCalls): void {
  host.innerHTML = '';
  host.className = 'tpn bot sx ' + (view.isTall ? 'sxt' : 'sxw');
  addViewRow(menu, host, view, calls);
  if (view.warmer) view.warmer(addElement(host, 'div', '', 'wm'));
  const main = addButton(menu, view.isTall ? host : addElement(host, 'div', '', 'row last'),
    view.action.words, calls.act, 'go main', view.action.locked);
  main.setAttribute('aria-label', view.action.words);
  addSecond(menu, view.isTall ? addElement(host, 'div', '', 'row last') : main.parentElement!,
    view, calls);
}
