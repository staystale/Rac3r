// menu/rankrow.ts - ?rankslider (owner 12-28): the Test setup's RIVALS slider, under SOLO / VS AI
// and shown while VS AI is on: how strong the MIX of drivers is. At the bottom the field is
// rookies and amateurs, at the top experts and veterans, a few ranks at a time as a Story field
// has; its words count the drivers of each rank. Each driver is dealt the dials of its own place on
// the climb at the chosen difficulty - the career's own way (story/careerramp.ts climbDials) - so
// the difficulty makes the big steps and the slider the small ones. Remembered; CUSTOM once the AI
// DRIVERS dials moved.
import { FIX } from '../core/fixes.ts';
import { RIVAL_RANKS, rankAt, rankWords } from '../story/ranks.ts';
import { climbDials } from '../story/careerramp.ts';
import { OWN_SPREAD } from '../story/fieldblend.ts';
import { storedTune } from './aidrivers.ts';
import { addElement } from './widgets.ts';
import { MENU_COL } from './palette.ts';
import type { Menu } from '../menu.ts';
import type { AiTune } from '../ai/tune.ts';
import type { SetupState } from './menutypes.ts';

const STORE = 'carsim.aimix';
// the slider's stops, 0 .. STOPS, and a fresh profile's: the middle
const STOPS = 10, DEFAULT_STOP = 5;
// how many ranks wide a field is: two in full and a little of a third
const FIELD_RANKS = 2.2;
// where on the climb each rank begins (a ROOKIE where the Story's slowest stand, not at the
// beginners' floor) and where the last one ends
const RANK_STARTS = [0.45, ...RIVAL_RANKS.slice(1).map(({ from }) => from), 2];

/** Adds one labelled range slider row to a panel (menu/setup.ts addSetupSlider). */
export type SliderAdder = (menu: Menu, panel: HTMLElement, label: string, min: number, max: number,
  step: number, val: number, fmt: (value: number) => string, set: (value: number) => void) => void;

/**
 * Where each driver of a field stands on the career climb, slowest first.
 * @param stop the slider's stop, 0 .. STOPS
 * @param count the drivers
 * @returns the points, 0 .. 2
 */
export function pointsOfMix(stop: number, count: number): number[] {
  // (one rival alone runs from ROOKIE to EXPERT)
  const wide = Math.min(FIELD_RANKS, count), low = stop / STOPS * (RIVAL_RANKS.length - wide);
  return Array.from({ length: count }, (unused, i) => {
    const place = low + wide * (i + 0.5) / count, rank = Math.floor(place);
    const from = RANK_STARTS[rank];
    return from + (RANK_STARTS[rank + 1] - from) * (place - rank);
  });
}

/**
 * The field's own dials at a stop: its middle driver's.
 * @param diff the difficulty, 0..4
 * @param stop the slider's stop
 * @returns the dials
 */
const middleTune = (diff: number, stop: number): AiTune => climbDials(diff,
  pointsOfMix(stop, 1)[0]);

/**
 * The dials of a mixed field, every driver on its own, dealt to the grid in no order.
 * @param diff the difficulty, 0..4
 * @param stop the slider's stop
 * @param count the drivers
 * @returns the dials
 */
export function mixTune(diff: number, stop: number, count: number): AiTune {
  const points = pointsOfMix(stop, count);
  for (let i = points.length - 1; i > 0; i--) {
    const swap = Math.floor(Math.random() * (i + 1));
    [points[i], points[swap]] = [points[swap], points[i]];
  }
  return { ...middleTune(diff, stop), stop,
    kinds: points.map((point) => ({ own: { ...climbDials(diff, point), spread: OWN_SPREAD } })) };
}

/**
 * The stop kept, or null for CUSTOM (the AI DRIVERS dials were set by hand).
 * @returns the stop
 */
function storedStop(): number | null {
  try {
    const text = localStorage.getItem(STORE);
    if (text === 'c') return null;
    if (text != null) return Math.max(0, Math.min(STOPS, +text | 0));
  } catch { /* default */ }
  return storedTune() ? null : DEFAULT_STOP;
}

const keepStop = (stop: number | null) => {
  try {
    localStorage.setItem(STORE, stop === null ? 'c' : String(stop));
  } catch { /* fine: not kept */ }
};

/**
 * The slider and, over it, the field in words, hidden while the race is solo.
 * @param menu the menu context
 * @param panel the setup pane
 * @param state the setup state (reads / writes rank, the stop; fills ui.rRow and ui.rPaint)
 * @param addSlider the setup's slider
 */
export function addRankRow(menu: Menu, panel: HTMLElement, state: SetupState,
  addSlider: SliderAdder) {
  if (!FIX.rankslider) return;
  if (state.rank === undefined) state.rank = storedStop();
  const wrap = addElement(panel, 'div', '', 'row');
  wrap.style.flexDirection = 'column';
  wrap.style.alignItems = 'stretch';
  const words = addElement(wrap, 'div', '', 'val');
  // (two lines kept, so the slider does not move under the thumb as the words change)
  words.style.cssText = 'text-align:center;font-size:14px;line-height:20px;min-height:40px;color:'
    + MENU_COL.accent;
  state.ui.rPaint = () => {
    words.textContent = state.rank == null ? 'CUSTOM'
      : rankWords(pointsOfMix(state.rank, state.aiN).map(rankAt));
  };
  addSlider(menu, wrap, 'RIVALS', 0, STOPS, 1, state.rank ?? DEFAULT_STOP, () => '', (value) => {
    state.rank = value;
    keepStop(value);
    state.ui.rPaint!();
  });
  state.ui.rRow = wrap;
}

/**
 * The dials the race is launched with: the slider's, or what it was before (the AI DRIVERS dials in
 * developer mode, else the difficulty's preset).
 * @param state the setup state
 * @param dev developer mode (the AI DRIVERS dials count)
 * @returns the dials, or null for the preset
 */
export function launchTune(state: SetupState, dev: boolean): AiTune | null {
  if (FIX.rankslider && state.rank != null) return mixTune(state.diff, state.rank, state.aiN);
  return dev ? state.aiTune || null : null;
}

/**
 * The dials the AI DRIVERS panel opens on: the slider's when the slider is set, else the kept ones.
 * @param state the setup state
 * @returns the dials, or null for the preset
 */
export function shownTune(state: SetupState): AiTune | null {
  return FIX.rankslider && state.rank != null ? middleTune(state.diff, state.rank)
    : state.aiTune || null;
}

/**
 * The stop after the AI DRIVERS panel: kept if its dials are the slider's, else CUSTOM.
 * @param state the setup state
 * @param diff the difficulty the panel returned
 * @param tune the dials the panel returned
 * @returns the stop, or null for CUSTOM
 */
export function rankAfterPanel(state: SetupState, diff: number, tune: AiTune | null) {
  if (!FIX.rankslider || state.rank == null) return state.rank;
  const same = tune && JSON.stringify(tune) === JSON.stringify(middleTune(diff, state.rank));
  const stop = same ? state.rank : null;
  keepStop(stop);
  return stop;
}
