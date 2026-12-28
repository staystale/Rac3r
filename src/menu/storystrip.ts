// menu/storystrip.ts - THE HOME STRIP (?storyhub): MONEY, REP and LOAN, then (a second row in
// portrait, the same row in landscape) the pause menu's alarm clock with the date, live, and the
// player's NAME (as entered at the Story start, nothing else), always on the top of every Story
// home screen, read live from the Story save. Plus the hub layout's own style.
import { addElement } from './widgets.ts';
import { storyStore } from '../story/store.ts';
import { rankOf } from '../story/ranks.ts';
import { FIX } from '../core/fixes.ts';
import { addLiveClock } from './pauseclock.ts';
import type { Menu } from '../menu.ts';

export const pounds = (amount: number): string => '£' + amount.toLocaleString('en-GB');

// a strip cell holds this many characters at the big size (measured: £50,000 clipped at 390 px);
// longer figures take the small size, and money over £99,999 is shortened to thousands (£123K)
const STRIP_BIG_CHARS = 6, MAX_FULL = 99999, MILLION = 1000000;

/**
 * A pounds figure for a strip cell: whole pounds up to £99,999, then thousands (£123K), then
 * millions (£1.2M).
 * @param amount pounds
 * @returns the words
 */
export function poundsShort(amount: number): string {
  if (amount <= MAX_FULL) return pounds(amount);
  if (amount < MILLION) return '£' + Math.floor(amount / 1000) + 'K';
  return '£' + (Math.floor(amount / (MILLION / 10)) / 10) + 'M';
}

/**
 * Puts a figure in a strip cell, at the small size when it is long.
 * @param cell the cell's value element
 * @param text the words
 */
export function setStripValue(cell: HTMLElement, text: string): void {
  cell.textContent = text;
  cell.classList.toggle('sm', text.length > STRIP_BIG_CHARS);
}

// the strip's height, px: two rows upright, one row on its side (the scene starts below it)
export const stripHeight = (isLandscape: boolean): number => (isLandscape ? 63 : 103);

// the hub's layout (the colours are the pixel menu's: menu/palette.ts, pixelstyle.ts)
export const HUB_CSS = `
#menu.hub { padding-top: 103px; box-sizing: border-box; }
#menu.hub .pane > button { flex: none; }
#menu .hstrip { position: absolute; top: 0; left: 0; right: 0; display: flex; flex-wrap: wrap; \
gap: 6px; padding: 6px; box-sizing: border-box; z-index: 2; pointer-events: none; }
#menu .hstrip .hcell { flex: 1 1 calc(33% - 6px); }
#menu .hstrip .hcell.hclock, #menu .hstrip .hcell.hname { flex: 1 1 calc(50% - 6px); }
#menu .hcell { flex: 1; min-width: 0; padding: 4px 8px 5px; background: #2c2128; \
border: 2px solid #000; border-top-color: #3a2a2c; border-left-color: #3a2a2c; \
border-bottom: 4px solid #1a0604; display: flex; flex-direction: column; gap: 1px; }
#menu .hcell .hk { font-size: 10px; color: #b3a39b; letter-spacing: .12em; }
#menu .hcell .hv { font-size: 17px; color: #f6eee6; letter-spacing: .06em; }
#menu .hcell .hv.pos { color: #ffd23a; }
#menu .hcell .hv.below { color: #ff3a2a; }
#menu .hcell .hv.sm { font-size: 13px; padding-top: 4px; }
#menu .hcell .hrankrow { display: flex; align-items: baseline; gap: 6px; white-space: nowrap; \
line-height: 1; }
#menu .hcell .hrankrow .hv, #menu .hcell .hrankrow .hv.sm { font-size: 14px; padding: 0; }
#menu .hcell .hrank { margin-top: 5px; font-size: 13px; line-height: 1; color: #4fd8ff; \
letter-spacing: .02em; }
#menu .hcell.hclock { padding: 2px 6px 3px; justify-content: center; }
#menu .hcell.hclock .pclock { flex: none; min-height: 0; padding: 0; background: transparent;
border: 0; box-shadow: none; gap: 6px; }
#menu .hcell.hclock .pclock svg { width: 11px; height: 19px; }
#menu .hcell.hclock .pclock svg.colon { width: 4px; }
#menu .hcell.hclock .pclock .side { gap: 1px; }
#menu .hcell.hname .hk { display: none; }
#menu .hcell.hname { flex-direction: row; align-items: center; justify-content: center;
gap: 8px; padding-top: 2px; padding-bottom: 3px; }
#menu .hcell .hv.nm { max-width: 100%; overflow: hidden; text-overflow: ellipsis; \
white-space: nowrap; }
#menu .hcell .hv.nm.sm { font-size: 12px; padding-top: 4px; letter-spacing: .02em; }
#menu .hmenu { position: absolute; left: 0; right: 0; bottom: 0; padding: 8px; \
box-sizing: border-box; display: grid; grid-template-columns: 1fr 1fr; gap: 6px; \
background: rgba(20,22,27,.94); border-top: 2px solid #3a2a2c; z-index: 2; \
pointer-events: auto; }
#menu .hmenu .big { grid-column: 1 / -1; }
#menu .hmenu button { min-height: 54px; margin: 0; }
#menu .hcap { position: absolute; z-index: 2; pointer-events: none; padding: 5px 8px; \
background: rgba(20,22,27,.88); border: 2px solid #000; display: flex; flex-direction: column; \
gap: 4px; font-size: 13px; color: #f6eee6; letter-spacing: .08em; text-align: center; }
#menu .hcap.hnext { position: static; margin: 8px 0; }
#menu .hcap.hview { font-size: 18px; }
#menu .hcap.hview .hrow { font-size: 14px; }
#menu .tag.gold { color: #ffd23a; }
#menu .tag.mine { color: #4fd8ff; }
#menu .hcap .hbar { height: 8px; background: #241c23; border: 2px solid #000; }
#menu .hcap .hbar i { display: block; height: 100%; background: #4fd8ff; }
#menu .hcap .hrow { display: flex; justify-content: space-between; gap: 12px; \
font-size: 12px; color: #b3a39b; }
#menu .hhint { position: absolute; z-index: 2; pointer-events: none; transform: \
translate(-50%, 0); padding: 3px 8px; background: rgba(20,22,27,.88); border: 2px solid #000; \
font-size: 12px; color: #ffd23a; letter-spacing: .1em; white-space: nowrap; }
#menu .htap { position: absolute; z-index: 1; background: transparent; border: 0; \
box-shadow: none; padding: 0; pointer-events: auto; cursor: pointer; }
@media (orientation: landscape) {
  #menu.hub { padding-top: 63px; }
  #menu .pane.hmore { display: grid !important; grid-template-columns: 1fr 1fr; gap: 6px; \
width: min(720px, calc(100% - 24px)) !important; }
  #menu .pane.hmore h2 { grid-column: 1 / -1; }
  #menu .hstrip { flex-wrap: nowrap; }
  #menu .hstrip .hcell, #menu .hstrip .hcell.hclock, #menu .hstrip .hcell.hname { flex: 1; }
  #menu .hstrip .hcell.hclock { flex: 1.4; }
  #menu .hstrip .hcell.hname { flex: .9; }
  #menu .hcell.hname .hk { display: block; }
  #menu .hcell.hname { flex-direction: column; align-items: center; gap: 1px; padding-top: 4px; }
  #menu .hmenu { top: 63px; right: auto; width: min(300px, 38vw); grid-template-columns: 1fr; \
overflow-y: auto; }
  #menu .hmenu button { min-height: 46px; }
}
`;

let styled = false;
/** Puts the hub's style into the page once. */
export function ensureHubStyle(): void {
  if (styled) return;
  styled = true;
  const style = document.createElement('style');
  style.textContent = HUB_CSS;
  document.head.appendChild(style);
}

/**
 * (?ranks) The REP cell as REP and its figure on one line, your rank on the line below.
 * @param box the REP cell
 * @param rep the rep it is for
 */
function addRank(box: HTMLElement, rep: number): void {
  const row = document.createElement('div');
  row.className = 'hrankrow';
  row.append(...box.children);
  box.appendChild(row);
  addElement(box, 'span', rankOf(rep), 'hrank');
}

/**
 * Adds the strip over the screen now showing.
 * @param menu the menu context
 * @returns the strip
 */
export function addStrip(menu: Menu): HTMLElement {
  ensureHubStyle();
  const save = storyStore().save;
  const strip = addElement(menu.root, 'div', '', 'hstrip');
  const cell = (key: string, value: string, cls = '') => {
    const box = addElement(strip, 'div', '', 'hcell');
    addElement(box, 'span', key, 'hk');
    const shown = addElement(box, 'span', '', 'hv' + (cls ? ' ' + cls : ''));
    setStripValue(shown, value);
  };
  cell('MONEY', save ? poundsShort(save.money) : '£0');
  cell('REP', String(save ? save.rep : 0), save && save.rep < 0 ? 'below' : '');
  if (FIX.ranks) addRank(strip.lastElementChild as HTMLElement, save ? save.rep : 0);
  // (?storybank: what is owed; the loan itself lives in the bank)
  cell('LOAN', FIX.storybank && save?.loan ? poundsShort(save.loan.owed) : 'NONE');
  const clock = addElement(strip, 'div', '', 'hcell hclock');
  addLiveClock(clock);
  const name = (menu.profile.name || '').trim();
  if (name) {
    const box = addElement(strip, 'div', '', 'hcell hname');
    addElement(box, 'span', 'NAME', 'hk');
    setStripValue(addElement(box, 'span', '', 'hv nm'), name);
  }
  return strip;
}
