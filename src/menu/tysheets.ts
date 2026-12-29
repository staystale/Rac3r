// menu/tysheets.ts - THE SIMPLE TYRE SCREEN'S TWO SHEETS (?tyresimple): FILTER (the nine
// conditions and the brand) and MORE INFO (the nine grounds), each laid over the scene between
// the two bands while it is open. A tap on a condition applies it and closes the sheet.
import { USE_CONDITIONS } from '../tyreuse.ts';
import { addStepper } from './tyrebottom.ts';
import { addButton, addElement } from './widgets.ts';
import type { Menu } from '../menu.ts';

/** Which sheet is open. */
export type SheetKind = 'none' | 'filter' | 'more';

/** What a sheet shows. */
export interface SheetView {
  kind: SheetKind;
  isTall: boolean;
  /** css px: the free band between the two bands */
  band: { left: number; top: number; bottom: number };
  condition: string;
  enabled: string[];   // the conditions with something in them
  brand: { words: string; colour: string };
  moreHtml: string;
}

/** What the filter sheet's buttons do. */
export interface SheetCalls {
  condition: (id: string) => void;
  brand: (way: number) => void;
}

/** Adds the nine condition buttons (one with nothing in it is greyed). */
function addConditions(menu: Menu, host: HTMLElement, view: SheetView, calls: SheetCalls): void {
  const row = addElement(host, 'div', '', 'cond');
  for (const each of USE_CONDITIONS) {
    const button = addButton(menu, row, each.words, () => calls.condition(each.id),
      view.condition === each.id ? 'on' : '',
      each.id !== 'all' && !view.enabled.includes(each.id));
    button.style.setProperty('--c', each.colour);
    button.setAttribute('aria-pressed', String(view.condition === each.id));
  }
}

/**
 * Paints the sheet (or hides it).
 * @param menu the menu context
 * @param host the sheet's element
 * @param view what it shows
 * @param calls what the filter's buttons do
 */
export function paintSheet(menu: Menu, host: HTMLElement, view: SheetView,
  calls: SheetCalls): void {
  host.innerHTML = '';
  host.hidden = view.kind === 'none';
  if (host.hidden) return;
  host.className = 'tpn sheet sx ' + (view.isTall ? 'sxt' : 'sxw');
  host.style.left = view.band.left + 'px';
  host.style.top = view.band.top + 'px';
  host.style.bottom = innerHeight - view.band.bottom + 'px';
  if (view.kind === 'more') {
    host.innerHTML = view.moreHtml;
    return;
  }
  addConditions(menu, host, view, calls);
  addStepper(menu, host, 'brand', { top: 'BRAND', words: view.brand.words,
    colour: view.brand.colour }, calls.brand);
}
