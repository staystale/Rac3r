// menu/warmerrow.ts - THE TEST SETUP'S WARMERS ROW (?tyrewarmer): OFF / ON for the whole grid,
// you included. ON puts every car on a tyre warmer at the heat that suits its tyres
// (game/warmgrid.ts); OFF (the start) as before. Kept for the session only.
import { FIX } from '../core/fixes.ts';
import { setTestWarmers, testWarmersOn } from '../game/warmgrid.ts';
import { addButton, addElement } from './widgets.ts';
import type { Menu } from '../menu.ts';

/**
 * Adds the WARMERS row to the Test setup.
 * @param menu the menu context
 * @param panel the setup pane
 */
export function addWarmerRow(menu: Menu, panel: HTMLElement): void {
  if (!FIX.tyrewarmer) return;
  const row = addElement(panel, 'div', '', 'row');
  const label = addElement(row, 'div', 'WARMERS');
  label.style.cssText = 'width:120px;font-size:12px;align-self:center';
  const offButton = addButton(menu, row, 'OFF', () => choose(false));
  const onButton = addButton(menu, row, 'ON', () => choose(true));
  const paint = () => {
    offButton.classList.toggle('on', !testWarmersOn());
    onButton.classList.toggle('on', testWarmersOn());
  };
  const choose = (isOn: boolean) => {
    setTestWarmers(isOn);
    paint();
  };
  paint();
}
