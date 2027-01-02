// menu/trafficrow.ts - the TEST highway setup's TRAFFIC MIX and TRAFFIC DRIVING pickers
// (?hwtraffic; owner 12-22): who is on the road (more vans, lorries, buses, quick cars) and how
// they drive (slow and steady, fast, sudden lane changes, drifting, hesitant), the same choices
// the Story highway versions are made from (ai/trafficStyle.ts). Each is a button that steps to
// the next choice; the first is today's traffic. Traffic only: the racing AI is not touched.
import { FIX } from '../core/fixes.ts';
import { DRIVING_CHOICES, MIX_CHOICES } from '../ai/trafficStyle.ts';
import { addButton, addElement } from './widgets.ts';
import type { Menu } from '../menu.ts';
import type { Level } from '../world/types.ts';
import type { SetupState } from './menutypes.ts';

/**
 * One picker: a button that reads its label and the choice, and steps to the next on a tap.
 * @param menu the menu context
 * @param panel the setup pane
 * @param label the picker's name
 * @param choices the words and the preset each makes
 * @param get reads the chosen preset
 * @param set stores the chosen preset
 */
export function addChoiceRow(menu: Menu, panel: HTMLElement, label: string, choices: [string, string][],
  get: () => string, set: (preset: string) => void) {
  const row = addElement(panel, 'div', '', 'row');
  const nameOf = () => (choices.find(([, preset]) => preset === get()) ?? choices[0])[0];
  const button = addButton(menu, row, label + ': ' + nameOf(), () => {
    const current = choices.findIndex(([, preset]) => preset === get());
    set(choices[(current + 1) % choices.length][1]);
    button.textContent = label + ': ' + nameOf();
  });
  button.style.flex = '1';
}

/**
 * The preset names a setup picked, joined for the launch.
 * @param state the setup state
 * @returns the presets joined by '+' ('' = today's traffic)
 */
export const trafficStyleOfSetup = (state: SetupState): string =>
  [state.mix, state.driving].filter(Boolean).join('+');

/**
 * Adds the MIX and DRIVING pickers to an endless level's setup (with ?hwtraffic on).
 * @param menu the menu context
 * @param panel the setup pane
 * @param level the chosen level
 * @param state the setup state (reads / writes mix, driving)
 */
export function addTrafficStyleRows(menu: Menu, panel: HTMLElement, level: Level,
  state: SetupState) {
  if (!FIX.hwtraffic || !level.endless) return;
  addChoiceRow(menu, panel, 'TRAFFIC MIX', MIX_CHOICES, () => state.mix ?? '',
    (preset) => { state.mix = preset; });
  addChoiceRow(menu, panel, 'TRAFFIC DRIVING', DRIVING_CHOICES, () => state.driving ?? '',
    (preset) => { state.driving = preset; });
}
