// menu/rankrow.ts - ?rankslider (owner 12-28): the Test setup's RANK slider, under SOLO / VS AI and
// shown while VS AI is on. Six stops, the career's ranks; every rival of the race is dealt the
// dials of that rank at the chosen difficulty - the career's own way (story/careerramp.ts
// climbDials), so a Test EXPERT drives as a career EXPERT does. Remembered; CUSTOM once the AI
// DRIVERS dials moved.
import { FIX } from '../core/fixes.ts';
import { RIVAL_RANKS } from '../story/ranks.ts';
import { climbDials } from '../story/careerramp.ts';
import { storedTune } from './aidrivers.ts';
import { addElement } from './widgets.ts';
import { MENU_COL } from './palette.ts';
import type { Menu } from '../menu.ts';
import type { AiTune } from '../ai/tune.ts';
import type { SetupState } from './menutypes.ts';

const STORE = 'carsim.airank';
// a fresh profile's rank: PRO
const DEFAULT_RANK = 3;

/** Adds one labelled range slider row to a panel (menu/setup.ts addSetupSlider). */
export type SliderAdder = (menu: Menu, panel: HTMLElement, label: string, min: number, max: number,
  step: number, val: number, fmt: (value: number) => string, set: (value: number) => void) => void;

/**
 * The dials of a rank at a difficulty: the career's own (the rank's place on the climb).
 * @param diff the difficulty, 0..4
 * @param rank the rank's place in RIVAL_RANKS
 * @returns the dials
 */
export const rankTune = (diff: number, rank: number): AiTune => climbDials(diff,
  RIVAL_RANKS[rank].from);

/**
 * The rank kept, 0..5, or null for CUSTOM (the AI DRIVERS dials were set by hand).
 * @returns the rank
 */
function storedRank(): number | null {
  try {
    const text = localStorage.getItem(STORE);
    if (text === 'c') return null;
    if (text != null) return Math.max(0, Math.min(RIVAL_RANKS.length - 1, +text | 0));
  } catch { /* default */ }
  return storedTune() ? null : DEFAULT_RANK;
}

const keepRank = (rank: number | null) => {
  try {
    localStorage.setItem(STORE, rank === null ? 'c' : String(rank));
  } catch { /* fine: not kept */ }
};

/**
 * The slider and the rank's name large above it, hidden while the race is solo.
 * @param menu the menu context
 * @param panel the setup pane
 * @param state the setup state (reads / writes rank; fills ui.rRow)
 * @param addSlider the setup's slider
 */
export function addRankRow(menu: Menu, panel: HTMLElement, state: SetupState,
  addSlider: SliderAdder) {
  if (!FIX.rankslider) return;
  if (state.rank === undefined) state.rank = storedRank();
  const wrap = addElement(panel, 'div', '', 'row');
  wrap.style.flexDirection = 'column';
  wrap.style.alignItems = 'stretch';
  const name = addElement(wrap, 'div', '', 'val');
  name.style.cssText = 'text-align:center;font-size:26px;font-weight:bold;letter-spacing:2px;'
    + 'color:' + MENU_COL.accent;
  const words = () => (state.rank == null ? 'CUSTOM' : RIVAL_RANKS[state.rank].rank);
  name.textContent = words();
  addSlider(menu, wrap, 'RIVALS', 0, RIVAL_RANKS.length - 1, 1,
    state.rank ?? DEFAULT_RANK, () => words(), (value) => {
      state.rank = value;
      keepRank(value);
      name.textContent = words();
    });
  state.ui.rRow = wrap;
}

/**
 * The dials the race is launched with: the rank's, or what it was before (the AI DRIVERS dials in
 * developer mode, else the difficulty's preset).
 * @param state the setup state
 * @param dev developer mode (the AI DRIVERS dials count)
 * @returns the dials, or null for the preset
 */
export function launchTune(state: SetupState, dev: boolean): AiTune | null {
  if (FIX.rankslider && state.rank != null) return rankTune(state.diff, state.rank);
  return dev ? state.aiTune || null : null;
}

/**
 * The dials the AI DRIVERS panel opens on: the rank's when the slider is set, else the kept ones.
 * @param state the setup state
 * @returns the dials, or null for the preset
 */
export function shownTune(state: SetupState): AiTune | null {
  return FIX.rankslider && state.rank != null ? rankTune(state.diff, state.rank)
    : state.aiTune || null;
}

/**
 * The rank after the AI DRIVERS panel: kept if its dials are the rank's, else CUSTOM.
 * @param state the setup state
 * @param diff the difficulty the panel returned
 * @param tune the dials the panel returned
 * @returns the rank, or null for CUSTOM
 */
export function rankAfterPanel(state: SetupState, diff: number, tune: AiTune | null) {
  if (!FIX.rankslider || state.rank == null) return state.rank;
  const same = tune && JSON.stringify(tune) === JSON.stringify(rankTune(diff, state.rank));
  const rank = same ? state.rank : null;
  keepRank(rank);
  return rank;
}
