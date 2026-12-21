// menu/storystrip.ts - THE HOME STRIP (?storyhub): MONEY, REP and LOAN, always on the top of
// every Story home screen, read live from the Story save. The player's initial (from the name they
// entered at the Story start, nothing else) sits at its end. Plus the hub layout's own style.
import { addElement } from './widgets.ts';
import { storyStore } from '../story/store.ts';
import { FIX } from '../core/fixes.ts';
import type { Menu } from '../menu.ts';

export const pounds = (amount: number): string => '£' + amount.toLocaleString('en-GB');

// the hub's layout (the colours are the pixel menu's: menu/palette.ts, pixelstyle.ts)
export const HUB_CSS = `
#menu.hub { padding-top: 54px; box-sizing: border-box; }
#menu.hub .pane > button { flex: none; }
#menu .hstrip { position: absolute; top: 0; left: 0; right: 0; display: flex; gap: 6px; \
padding: 6px; box-sizing: border-box; z-index: 2; pointer-events: none; }
#menu .hcell { flex: 1; min-width: 0; padding: 4px 8px 5px; background: #2c2128; \
border: 2px solid #000; border-top-color: #3a2a2c; border-left-color: #3a2a2c; \
border-bottom: 4px solid #1a0604; display: flex; flex-direction: column; gap: 1px; }
#menu .hcell .hk { font-size: 10px; color: #b3a39b; letter-spacing: .12em; }
#menu .hcell .hv { font-size: 17px; color: #f6eee6; letter-spacing: .06em; }
#menu .hcell .hv.pos { color: #ffd23a; }
#menu .havatar { flex: none; width: 40px; display: flex; align-items: center; \
justify-content: center; background: #2c2128; border: 2px solid #000; font-size: 18px; \
color: #ff7a2a; }
#menu .hmenu { position: absolute; left: 0; right: 0; bottom: 0; padding: 8px; \
box-sizing: border-box; display: grid; grid-template-columns: 1fr 1fr; gap: 6px; \
background: rgba(20,22,27,.94); border-top: 2px solid #3a2a2c; z-index: 2; \
pointer-events: auto; }
#menu .hmenu .big { grid-column: 1 / -1; }
#menu .hmenu button { min-height: 54px; margin: 0; }
#menu .hcap { position: absolute; z-index: 2; pointer-events: none; padding: 5px 8px; \
background: rgba(20,22,27,.88); border: 2px solid #000; display: flex; flex-direction: column; \
gap: 4px; font-size: 13px; color: #f6eee6; letter-spacing: .08em; }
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
  #menu .hmenu { top: 54px; right: auto; width: min(300px, 38vw); grid-template-columns: 1fr; \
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
    addElement(box, 'span', value, 'hv' + (cls ? ' ' + cls : ''));
  };
  cell('MONEY', save ? pounds(save.money) : '£0');
  cell('REP', String(save ? save.rep : 0));
  // (?storybank: what is owed; the loan itself lives in the bank)
  cell('LOAN', FIX.storybank && save?.loan ? pounds(save.loan.owed) : 'NONE');
  const initial = (menu.profile.name || '').trim().charAt(0).toUpperCase();
  if (initial) addElement(strip, 'div', initial, 'havatar');
  return strip;
}
