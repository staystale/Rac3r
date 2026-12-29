// menu/rowmark.ts - the marks on an event row: the gold one on a row that opens but that your car
// cannot enter as it is (its card says why and offers another car), and the rep the event opens at,
// always in the bottom right corner.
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

/**
 * Puts a locked row's reason under its other lines (beside them it would sit over the words on a
 * narrow phone).
 * @param row the row
 */
export function lowerReason(row: HTMLElement): void {
  const tag = row.querySelector('.tag'), text = row.querySelector('.tx');
  if (tag && text) text.appendChild(tag);
}

/**
 * Writes the rep an event opens at in its row's bottom right corner: gold while you are short,
 * the button's own ink once you have it. A lock reason that only says the rep goes.
 * @param row the row
 * @param rep the rep it opens at
 * @param own your rep
 */
export function addRepMark(row: HTMLElement, rep: number, own: number): void {
  if (rep <= 0) return;
  const reason = row.querySelector('.tag');
  if (reason?.textContent === 'REP ' + rep) reason.remove();
  if (getComputedStyle(row).position === 'static') row.style.position = 'relative';
  // (a last line of words leaves the corner free: it wraps when it would run under the mark)
  const last = row.querySelector('.tx')?.lastElementChild;
  if (last?.classList.contains('k')) last.classList.add('repside');
  row.classList.add('reprow');
  addElement(row, 'span', 'REP ' + rep, own < rep ? 'repmark short' : 'repmark');
}
