// menu/tysimpledraw.ts - PAINTS THE SIMPLE TYRE SCREEN (?tyresimple): the top band (ON YOUR CAR,
// the set looked at beside it), the bottom band, the tyre warmer's row and whichever sheet is
// open, from one view the screen builds (menu/tyrescreen.ts). No state of its own.
import { FIX } from '../core/fixes.ts';
import { paintWarmer } from './warmerrack.ts';
import { simpleTopHtml, moreInfoHtml } from './tysimple.ts';
import { fillSimpleBottom } from './tysimplebottom.ts';
import { paintSheet } from './tysheets.ts';
import { addElement } from './widgets.ts';
import type { Menu } from '../menu.ts';
import type { StorySave } from '../story/save.ts';
import type { TyreMode } from './tyredata.ts';
import type { TopModel } from './tyrebars.ts';
import type { SimpleBottom, SimpleCalls } from './tysimplebottom.ts';
import type { SheetCalls, SheetKind, SheetView } from './tysheets.ts';

/** The screen's own parts. */
export interface SimpleParts {
  menu: Menu;
  top: HTMLElement;
  bottom: HTMLElement;
  sheet: HTMLElement;
  save: StorySave | null;
  carId: string;
  mode: TyreMode;
}

/** Everything the simple screen shows now. */
export interface SimpleView {
  model: TopModel;   // onCar is set
  words: { place: string; count?: string };
  bottom: Omit<SimpleBottom, 'warmer'>;
  sheet: { kind: SheetKind; condition: string; enabled: string[];
    brand: { words: string; colour: string } };
}

/** What the screen's buttons do, and how to paint again. */
export type SimpleScreenCalls = SimpleCalls & SheetCalls & { repaint: () => void;
  warmer: () => void };

/** @returns the function that paints the warmer's row (none: the warmer is not in this list) */
function warmerPainter(parts: SimpleParts, calls: SimpleScreenCalls):
  ((host: HTMLElement) => void) | undefined {
  if (!parts.save || !FIX.tyrewarmer || parts.mode !== 'rack') return undefined;
  const shop = { save: parts.save, carId: parts.carId };
  return (host) => paintWarmer(parts.menu, host, shop, calls.repaint, { open: calls.warmer });
}

/**
 * Paints the simple screen.
 * @param parts the screen's bands, sheet and context
 * @param view what to show
 * @param calls what the buttons do
 */
export function paintSimple(parts: SimpleParts, view: SimpleView,
  calls: SimpleScreenCalls): void {
  const { model } = view, isTall = model.isTall, warmer = warmerPainter(parts, calls);
  // (a sheet covers the corner the count and the money lie in: they go while it is open)
  parts.top.className = 'tpn top sx ' + (isTall ? 'sxt' : 'sxw')
    + (view.sheet.kind === 'none' ? '' : ' sheeted');
  parts.top.innerHTML = simpleTopHtml(model, view.words);
  // (upright, the warmer is in the bottom band; on its side the left column has the room)
  if (!isTall && warmer) warmer(addElement(parts.top, 'div', '', 'wm'));
  const bottom = { ...view.bottom, warmer: isTall ? warmer : undefined };
  fillSimpleBottom(parts.menu, parts.bottom, bottom, calls);
  const above = parts.top.getBoundingClientRect(), below = parts.bottom.getBoundingClientRect();
  const band = isTall ? { left: 0, top: above.bottom, bottom: below.top }
    : { left: above.right, top: 0, bottom: below.top };
  const sheet: SheetView = { ...view.sheet, isTall, band,
    moreHtml: view.sheet.kind === 'more' && model.entry ? moreInfoHtml(model) : '' };
  paintSheet(parts.menu, parts.sheet, sheet, calls);
}
