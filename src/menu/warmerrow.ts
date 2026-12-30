// menu/warmerrow.ts - THE TEST SETUP'S TYRE WARMER ROW (?tyrewarmer): OFF, or the heat your tyres
// start the race at - COOL, WARM or HOT, the Story warmer's own three (story/warmer.ts). With one
// chosen every rival is on a warmer too, at the heat that suits its tyres (game/warmgrid.ts); OFF
// (the start) as before. Only the race launched from this page has it.
import { FIX } from '../core/fixes.ts';
import { armTestWarmers, setTestWarmer, testWarmerHeat } from '../game/warmgrid.ts';
import { HEATS } from '../story/warmer.ts';
import { addButton, addElement } from './widgets.ts';
import type { Menu } from '../menu.ts';

/**
 * Adds the TYRE WARMER row to the Test setup.
 * @param menu the menu context
 * @param panel the setup pane
 */
export function addWarmerRow(menu: Menu, panel: HTMLElement): void {
  if (!FIX.tyrewarmer) return;
  addElement(panel, 'div', 'TYRE WARMER', 'sub');
  const row = addElement(panel, 'div', '', 'row');
  row.style.flexWrap = 'nowrap';
  const choices = [{ words: 'OFF', celsius: undefined as number | undefined },
    ...HEATS.map((heat) => ({ words: `${heat.name}<br>${heat.celsius}°`, celsius: heat.celsius }))];
  const buttons = choices.map(({ words, celsius }) => {
    const button = addButton(menu, row, words, () => {
      setTestWarmer(celsius);
      paint();
    });
    button.style.cssText += ';flex:1;padding:8px 0;min-width:0;text-align:center;font-size:11px';
    return button;
  });
  const paint = (): void => buttons.forEach((button, index) =>
    button.classList.toggle('on', choices[index].celsius === testWarmerHeat()));
  paint();
  // (the page's own LAUNCH carries the row's choice into its race, and no other launch does)
  panel.addEventListener('click', (event) => {
    if ((event.target as HTMLElement).closest('button')?.textContent?.startsWith('LAUNCH')) {
      armTestWarmers();
    }
  }, true);
}
