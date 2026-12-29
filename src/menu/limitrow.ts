// menu/limitrow.ts - ?testlimits: THE TEST SETUP'S RACE LIMITS, under the RIVALS slider while VS AI
// is on. CLASS: what the rivals drive: MY CAR (all the same as you), MY CLASS or a class picked.
// LIMITS: the Story card's own bars (menu/limitbars.ts) for ENGINE, BODY, SUSPENSION and
// DRIVETRAIN, drawn the same and made draggable: the highest level the rivals are built to. SAME
// AS MY CAR sets them to your levels, NO LIMIT to the top, STOCK back to rivals at stock (the
// default, until a limit is touched). Your own car's levels show on the bars as on the Story card,
// a stat over its limit told to come down, with one line saying you can still race. Remembered. The
// rivals' builds are game/testlimits.ts.
import { FIX } from '../core/fixes.ts';
import { CAR_CLASSES, canBeRival, classLabel } from '../carclass.ts';
import { LEVEL_MAX, LEVEL_MIN, levelsOf } from '../carlevels.ts';
import type { CarLevels } from '../carlevels.ts';
import { LIMIT_KEYS } from '../game/testlimits.ts';
import type { LimitLevels, TestLimits } from '../game/testlimits.ts';
import { addStatBar, limitsAgainst, viewOf } from './limitbars.ts';
import type { StatView } from './limitbars.ts';
import { addButton, addElement } from './widgets.ts';
import { MENU_COL } from './palette.ts';
import { saveProfile } from './profile.ts';
import type { Menu } from '../menu.ts';
import type { SetupState } from './menutypes.ts';

const STORE = 'carsim.testlimits';
// px a thumb needs under it: the bar's block and the buttons
const THUMB_PX = 44;
// a car with no levels shows empty bars
const ZERO_LEVELS = { engine: 0, body: 0, suspension: 0, drivetrain: 0, quality: 0 } as CarLevels;
// the classes a rival can be dealt from (each has a car that may be a rival)
const CLASS_LIST = CAR_CLASSES.map((carClass, index) => ({ carClass, index }))
  .filter(({ carClass }) => [...carClass.cars, ...(carClass.builds || [])].some(canBeRival));

/** The choices kept: the class (an index into CAR_CLASSES, null: yours) and the four limits. */
interface Kept { cls: number | null; limits: number[] | null; even: boolean }

/**
 * The choices kept over a reload.
 * @returns the class and limits
 */
function readKept(): Kept {
  try {
    const text = localStorage.getItem(STORE);
    const kept = text ? JSON.parse(text) as Kept : null;
    const isListed = kept?.cls != null && CLASS_LIST.some(({ index }) => index === kept.cls);
    const isValid = Array.isArray(kept?.limits) && kept!.limits!.length === LIMIT_KEYS.length;
    return { cls: isListed ? kept!.cls : null, limits: isValid ? kept!.limits : null,
      even: kept?.even === true };
  } catch { /* default */ }
  return { cls: null, limits: null, even: false };
}

/**
 * Keeps the choices.
 * @param state the setup state
 */
function keep(state: SetupState): void {
  try {
    localStorage.setItem(STORE, JSON.stringify({ cls: state.poolClass ?? null,
      limits: state.limits ?? null, even: state.even === true }));
  } catch { /* fine: not kept */ }
}

/**
 * The launch options of the rows: the class's cars and the limits (none: as before).
 * @param state the setup state
 * @returns the options
 */
export function launchLimits(state: SetupState): { aiPool?: string[]; aiLimits?: TestLimits } {
  if (!FIX.testlimits) return {};
  const carClass = state.poolClass != null ? CAR_CLASSES[state.poolClass] : null;
  const pool = carClass ? [...carClass.cars, ...(carClass.builds || [])] : null;
  const limits = state.limits ? Object.fromEntries(LIMIT_KEYS.map((stat, i) => [stat,
    state.limits![i]])) as LimitLevels : null;
  const even = FIX.ownlimits && state.even ? { even: true } : {};
  return { ...(pool ? { aiPool: pool } : {}),
    ...(limits ? { aiLimits: { ...limits, ...even } } : {}) };
}

/**
 * The levels of the car you drive (none: a car with no levels).
 * @param menu the menu context
 * @returns the levels, or null
 */
function myLevels(menu: Menu): CarLevels | null {
  const profile = menu.profile;
  return levelsOf(profile.active, (profile.levels || {})[profile.active]);
}

/**
 * The view of one stat's bar: stock words while no limit is set, NO LIMIT at the top, else the
 * Story card's own words (how many more levels, or where to take it down to).
 * @param state the setup state
 * @param stat the stat's place in LIMIT_KEYS
 * @param mine your levels
 * @returns the view
 */
function viewFor(state: SetupState, stat: number, mine: CarLevels): StatView {
  const name = LIMIT_KEYS[stat];
  if (!state.limits) {
    return { allowed: null, saying: { words: 'STOCK', colour: MENU_COL.dim } };
  }
  if (state.limits[stat] >= LEVEL_MAX) return viewOf(null, name);
  const tops = Object.fromEntries(LIMIT_KEYS.map((key, i) => [key, state.limits![i]]));
  const view = viewOf(limitsAgainst(tops, mine, LIMIT_KEYS), name);
  // (short words that fit this pane on one line: UP TO 8, MAX 4 over it)
  const top = state.limits[stat], level = mine[name];
  view.saying = level > top ? { words: 'MAX ' + top, colour: MENU_COL.bad }
    : { words: level === top ? 'AT THE LIMIT' : 'UP TO ' + top, colour: MENU_COL.gold };
  return view;
}

/**
 * Whether one of your levels is over its limit.
 * @param state the setup state
 * @param mine your levels (none: nothing is over)
 * @returns true when over
 */
const isOver = (state: SetupState, mine: CarLevels | null): boolean => !!state.limits && !!mine
  && LIMIT_KEYS.some((stat, i) => mine[stat] > state.limits![i]);

/**
 * Whether the limits are your own car's levels.
 * @param state the setup state
 * @param mine your levels
 * @returns true when they match
 */
const isSameAsMine = (state: SetupState, mine: CarLevels | null): boolean => !!state.limits
  && !!mine && LIMIT_KEYS.every((key, i) => mine[key] === state.limits![i]);

/**
 * Makes a stat's slot draggable: a press or a drag along it sets the level under the thumb.
 * Sideways only, so the pane still scrolls up and down.
 * @param slot the slot
 * @param set called with the level, 1 to 10
 */
function dragSlot(slot: HTMLElement, set: (level: number) => void): void {
  const levelAt = (event: PointerEvent) => {
    const box = slot.getBoundingClientRect();
    const along = box.width > 0 ? (event.clientX - box.left) / box.width : 1;
    return Math.max(LEVEL_MIN, Math.min(LEVEL_MAX, 1 + Math.floor(along * LEVEL_MAX)));
  };
  slot.style.touchAction = 'pan-y';
  slot.addEventListener('pointerdown', (event) => {
    slot.setPointerCapture(event.pointerId);
    set(levelAt(event));
  });
  slot.addEventListener('pointermove', (event) => {
    if (slot.hasPointerCapture(event.pointerId)) set(levelAt(event));
  });
}

/**
 * What the rivals drive, in words.
 * @param state the setup state
 * @returns MY CAR, MY CLASS or the class's name
 */
function rivalCarWords(state: SetupState): string {
  if (state.aiCars === 'same') return 'MY CAR';
  if (state.poolClass == null) return 'MY CLASS';
  const carClass = CAR_CLASSES[state.poolClass];
  const family = carClass.family === 'road' ? '' : carClass.family.toUpperCase() + ' ';
  return family + classLabel(carClass);
}

/**
 * The CLASS row: a stepper through MY CAR, MY CLASS and every class (it is the one place that says
 * what the rivals drive: the two AI buttons of the setup go).
 * @param menu the menu context
 * @param box the rows' box
 * @param state the setup state
 * @returns the label, repainted with the rest
 */
function addClassRow(menu: Menu, box: HTMLElement, state: SetupState): HTMLElement {
  const wrap = addElement(box, 'div', '');
  addElement(wrap, 'div', 'CLASS', 'sub');
  const row = addElement(wrap, 'div', '', 'row');
  const step = (delta: number) => {
    const order = ['same', null, ...CLASS_LIST.map(({ index }) => index)] as const;
    const here = order.indexOf(state.aiCars === 'same' ? 'same' : state.poolClass ?? null);
    const next = order[(here + delta + order.length) % order.length];
    state.aiCars = menu.profile.aiCars = next === 'same' ? 'same' : 'class';
    state.poolClass = next === 'same' ? null : next;
    saveProfile(menu.profile);
    keep(state);
    state.paint();
  };
  addButton(menu, row, '◀', () => step(-1)).style.minHeight = THUMB_PX + 'px';
  const label = addElement(row, 'div', '', 'val');
  label.style.cssText = 'flex:1;text-align:center;align-self:center;font-size:14px';
  addButton(menu, row, '▶', () => step(1)).style.minHeight = THUMB_PX + 'px';
  return label;
}

/**
 * Adds the rows. They show with VS AI (menu/setup.ts paintSetupOpponents).
 * @param menu the menu context
 * @param panel the setup pane
 * @param state the setup state (reads / writes poolClass, limits; fills ui)
 */
export function addLimitRows(menu: Menu, panel: HTMLElement, state: SetupState): void {
  if (!FIX.testlimits) return;
  const kept = readKept();
  state.poolClass ??= kept.cls;
  state.limits ??= kept.limits;
  state.even ??= kept.even;
  const box = addElement(panel, 'div', '');
  const classLabelEl = addClassRow(menu, box, state);
  const words = addElement(box, 'div', '', 'sub');
  words.style.marginTop = '6px';
  const warning = addElement(box, 'div', '', 'sub');
  warning.style.color = MENU_COL.bad;
  const slots = LIMIT_KEYS.map((stat, i) => {
    const slot = addElement(box, 'div', '');
    slot.style.cssText = `min-height:${THUMB_PX}px;padding:6px 0;user-select:none`;
    dragSlot(slot, (level) => {
      const limits = state.limits ?? LIMIT_KEYS.map((key) => (myLevels(menu)?.[key] ?? LEVEL_MAX));
      state.limits = limits.map((each, place) => (place === i ? level : each));
      keep(state);
      state.ui.lPaint!();
    });
    return slot;
  });
  const set = (limits: number[] | null, isEven = false) => {
    state.limits = limits;
    state.even = isEven;
    keep(state);
    state.ui.lPaint!();
  };
  const same = addButton(menu, addElement(box, 'div', '', 'row'), 'SAME AS MY CAR', () => {
    const mine = myLevels(menu);
    if (mine) set(LIMIT_KEYS.map((stat) => mine[stat]));
  });
  const buttons = addElement(box, 'div', '', 'row');
  const none = addButton(menu, buttons, 'NO LIMIT', () => set(LIMIT_KEYS.map(() => LEVEL_MAX)));
  const stock = addButton(menu, buttons, 'STOCK', () => set(null));
  // (?ownlimits: each rival only as far as its car's pace allows)
  const even = FIX.ownlimits ? addButton(menu, buttons, 'EVEN PACE', () => set(
    state.limits ?? LIMIT_KEYS.map(() => LEVEL_MAX), !state.even)) : null;
  for (const each of [same, none, stock, ...(even ? [even] : [])]) {
    each.style.cssText += `;flex:1;min-height:${THUMB_PX}px`;
  }
  state.ui.lRow = box;
  state.ui.lPaint = () => {
    box.style.display = state.opponents ? '' : 'none';
    const mine = myLevels(menu);
    classLabelEl.textContent = rivalCarWords(state);
    words.textContent = state.limits ? (state.even ? 'EVEN PACE · RIVALS UP TO' : 'RIVALS UP TO')
      : 'RIVALS AT STOCK · DRAG A BAR TO LIMIT';
    warning.textContent = isOver(state, mine) ? 'YOUR CAR IS OVER · RACE ANYWAY' : '';
    warning.style.display = warning.textContent ? '' : 'none';
    same.classList.toggle('is-locked', !mine);
    // (the button whose choice the bars show is lit)
    same.classList.toggle('on', isSameAsMine(state, mine));
    none.classList.toggle('on', !!state.limits && !state.even
      && state.limits.every((each) => each >= LEVEL_MAX));
    stock.classList.toggle('on', !state.limits);
    even?.classList.toggle('on', state.even === true && !!state.limits);
    slots.forEach((slot, i) => {
      slot.replaceChildren();
      const block = addStatBar(slot, viewFor(state, i, mine ?? ZERO_LEVELS),
        { stat: LIMIT_KEYS[i], level: mine?.[LIMIT_KEYS[i]] ?? 0 });
      // (the words on the right wrap in this narrow pane: they stay against the right edge)
      const saying = block.firstElementChild!.lastElementChild as HTMLElement;
      saying.style.cssText += ';flex:1;text-align:right';
    });
  };
  state.ui.lPaint();
}
