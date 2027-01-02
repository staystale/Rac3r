// menu/behaviourrow.ts - ?behaviour: the TEST setup's RACER BEHAVIOUR picker, under the AI rows
// while VS AI is on (owner 2 January; the same row and button as TRAFFIC MIX, trafficrow.ts). One
// driver type for the whole grid (story/eventmix.ts KIND_DIALS) or MIXED, a share of each; the
// first choice is today's rivals. One short line under it says what the type does. Remembered.
// What the rivals then do is game/behaviour.ts.
import { FIX } from '../core/fixes.ts';
import { BEHAVIOUR_CHOICES } from '../game/behaviour.ts';
import { addChoiceRow } from './trafficrow.ts';
import { addElement } from './widgets.ts';
import type { Menu } from '../menu.ts';
import type { SetupState } from './menutypes.ts';

const STORE = 'carsim.behaviour';

/**
 * The choice kept over a reload.
 * @returns the choice's key ('' = today's)
 */
function readKept(): string {
  try {
    const text = localStorage.getItem(STORE) ?? '';
    return BEHAVIOUR_CHOICES.some(([key]) => key === text) ? text : '';
  } catch { return ''; }
}

/**
 * The launch options of the picker: the choice, and for MIXED the draw its grid is dealt from.
 * @param state the setup state
 * @returns the options (none: today's rivals)
 */
export function launchBehaviour(state: SetupState): { behaviour?: string;
  behaviourSeed?: number } {
  if (!FIX.behaviour || !state.opponents || !state.behaviour) return {};
  return { behaviour: state.behaviour,
    behaviourSeed: 1 + Math.floor(Math.random() * 1e6) };
}

/**
 * Adds the RACER BEHAVIOUR picker and its line (with ?behaviour on).
 * @param menu the menu context
 * @param panel the setup pane
 * @param state the setup state (reads / writes behaviour; fills ui)
 */
export function addBehaviourRow(menu: Menu, panel: HTMLElement, state: SetupState): void {
  if (!FIX.behaviour) return;
  state.behaviour ??= readKept();
  const choices = BEHAVIOUR_CHOICES.map(([key, word]) => [word, key] as [string, string]);
  const box = addElement(panel, 'div', '');
  let line: HTMLElement | null = null;
  const words = () => BEHAVIOUR_CHOICES.find(([key]) => key === state.behaviour)![2];
  addChoiceRow(menu, box, 'RACER BEHAVIOUR', choices, () => state.behaviour ?? '', (key) => {
    state.behaviour = key;
    try { localStorage.setItem(STORE, key); } catch { /* fine: not kept */ }
    line!.textContent = words();
  });
  line = addElement(box, 'div', words(), 'sub');
  state.ui.bhPaint = () => { box.style.display = state.opponents ? '' : 'none'; };
}
