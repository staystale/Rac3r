// menu/behaviourrow.ts - ?behaviour: the TEST setup's RACER BEHAVIOUR picker, under the AI rows
// while VS AI is on (owner 2 January; the same row and button as TRAFFIC MIX, trafficrow.ts). The
// pack STYLE of the rivals (story/packstyle.ts: NERVOUS, DIRTY, CLEAN, QUICK), one for all or one
// each (MIXED), and with a style chosen a STRENGTH +1 / +2 / +3 row. The RANK is the RIVALS slider
// above; the two are separate. The first choice is today's rivals. One short line under it says
// what the style does. Remembered. What the rivals then do is game/behaviour.ts.
import { FIX } from '../core/fixes.ts';
import { BEHAVIOUR_CHOICES } from '../game/behaviour.ts';
import { addChoiceRow } from './trafficrow.ts';
import { addElement } from './widgets.ts';
import type { Menu } from '../menu.ts';
import type { SetupState } from './menutypes.ts';

const STORE = 'carsim.behaviour', STORE_LEVEL = 'carsim.behaviourlevel';
const LEVELS: [string, string][] = [['+1', '1'], ['+2', '2'], ['+3', '3']];

/**
 * The choice kept over a reload (an old choice that is no longer listed: today's).
 * @returns the style's id ('' = today's) and its strength
 */
function readKept(): { style: string; level: number } {
  try {
    const text = localStorage.getItem(STORE) ?? '';
    const level = +(localStorage.getItem(STORE_LEVEL) ?? 3);
    return { style: BEHAVIOUR_CHOICES.some(([key]) => key === text) ? text : '',
      level: level >= 1 && level <= 3 ? Math.floor(level) : 3 };
  } catch { return { style: '', level: 3 }; }
}

/**
 * The launch options of the picker: the style, its strength, and for MIXED its draw.
 * @param state the setup state
 * @returns the options (none: today's rivals)
 */
export function launchBehaviour(state: SetupState): { behaviour?: string; behaviourLevel?: number;
  behaviourSeed?: number } {
  if (!FIX.behaviour || !state.opponents || !state.behaviour) return {};
  return { behaviour: state.behaviour, behaviourLevel: state.behaviourLevel ?? 3,
    behaviourSeed: 1 + Math.floor(Math.random() * 1e6) };
}

/**
 * Adds the RACER BEHAVIOUR picker, its STRENGTH row and the line (with ?behaviour on).
 * @param menu the menu context
 * @param panel the setup pane
 * @param state the setup state (reads / writes behaviour, behaviourLevel; fills ui)
 */
export function addBehaviourRow(menu: Menu, panel: HTMLElement, state: SetupState): void {
  if (!FIX.behaviour) return;
  const kept = readKept();
  state.behaviour ??= kept.style;
  state.behaviourLevel ??= kept.level;
  const choices = BEHAVIOUR_CHOICES.map(([key, word]) => [word, key] as [string, string]);
  const box = addElement(panel, 'div', '');
  let paint = () => {};
  addChoiceRow(menu, box, 'RACER BEHAVIOUR', choices, () => state.behaviour ?? '', (key) => {
    state.behaviour = key;
    try { localStorage.setItem(STORE, key); } catch { /* fine: not kept */ }
    paint();
  });
  const strength = addElement(box, 'div', '');
  addChoiceRow(menu, strength, 'STRENGTH', LEVELS, () => String(state.behaviourLevel ?? 3),
    (key) => {
      state.behaviourLevel = +key;
      try { localStorage.setItem(STORE_LEVEL, key); } catch { /* fine: not kept */ }
    });
  const line = addElement(box, 'div', '', 'sub');
  paint = () => {
    line.textContent = BEHAVIOUR_CHOICES.find(([key]) => key === state.behaviour)![2];
    strength.style.display = state.behaviour ? '' : 'none';
  };
  paint();
  state.ui.bhPaint = () => { box.style.display = state.opponents ? '' : 'none'; };
}
