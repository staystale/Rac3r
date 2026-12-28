// menu/rowmark.ts - the gold mark on a row that opens but that your car cannot enter as it is: the
// row stays open, so its card can say why and offer another car.
import { addElement } from './widgets.ts';
import { MENU_COL } from './palette.ts';

/**
 * Marks a row as one your car does not suit.
 * @param row the row
 * @param words the reason, by default that none of your cars suits it
 */
export function markNoCar(row: HTMLElement, words = 'NO SUITABLE CAR'): void {
  const mark = addElement(row.querySelector<HTMLElement>('.tx') ?? row, 'span', words);
  mark.style.cssText = `align-self:flex-start;margin-top:4px;padding:3px 8px;font-size:13px;`
    + `background:${MENU_COL.black};color:${MENU_COL.gold};text-shadow:none`;
}
