// menu/upgrades.ts - THE TEST GARAGE'S UPGRADES (?upgrades; step 1 of docs/specs/upgrades.md): the
// car's ENGINE and DRIVETRAIN levels, 1-10. Each stat is a section headed by its ten-pip level bar
// (the agreed garage: the level bars head their sections), a picker row (◀ level ▶) and
// what that level does against the car's stock. Free to try: TRY ✓ keeps the levels on the car
// (profile.levels, carried into the launch); BUY comes with Story. BODY, SUSPENSION and QUALITY
// come with their own steps. A purpose-built car is fixed spec: no levels.
import { ROSTER } from '../cars.ts';
import { makeCar } from '../vehicle.ts';
import { LIMITERS } from '../physics/limiter.ts';
import {
  levelsOf, levelMods, peakPowerKw, stockLevels, LEVEL_MIN, LEVEL_MAX, STAT_NAMES, FAULTS_PER_RACE,
  type CarLevels, type StatName,
} from '../carlevels.ts';
import { measureLaunch, type LaunchFigures } from '../carmeasure.ts';
import { FIX } from '../core/fixes.ts';
import { saveProfile } from './profile.ts';
import { addPane, addButton, addElement, addStepRow } from './widgets.ts';
import { MENU_COL } from './palette.ts';
import type { Menu } from '../menu.ts';

/** A section: its stat, heading and what it moves. */
interface Section { stat: StatName; title: string; blurb: string }
const SECTIONS: Section[] = [
  { stat: 'engine', title: 'ENGINE', blurb: 'top speed, acceleration' },
  { stat: 'drivetrain', title: 'DRIVETRAIN', blurb: 'acceleration, shift speed' },
];
// ?faults: QUALITY's section (physics/faults.ts)
const QUALITY_SECTION: Section = { stat: 'quality', title: 'QUALITY', blurb: 'random faults' };

/**
 * A stat's ten-pip bar: filled to its level - white up to the stock level, blue above it
 * (upgraded), red where a worn car falls short of its stock.
 * @param level the level
 * @param stock the car's stock level
 * @returns the markup
 */
function pipBar(level: number, stock: number): string {
  let cells = '';
  for (let pip = LEVEL_MIN; pip <= LEVEL_MAX; pip++) {
    const fill = pip <= level ? (pip <= stock ? MENU_COL.fg : MENU_COL.good)
      : pip <= stock ? MENU_COL.bad : MENU_COL.well;
    const mark = pip === stock ? `;box-shadow:inset 0 -3px 0 ${MENU_COL.accent}` : '';
    cells += `<div style="flex:1;height:12px;background:${fill};border:1px solid #000${mark}">`
      + '</div>';
  }
  return `<div style="display:flex;gap:2px;margin:4px 0">${cells}</div>`;
}

/**
 * What a level does against stock, one line: the stat's number now, and stock's.
 * @param carId the car
 * @param stat the stat
 * @param levels the levels shown
 * @param stock the car's stock levels
 * @returns the markup
 */
function effectLine(carId: string, stat: StatName, levels: CarLevels, stock: CarLevels): string {
  const now = levelMods(carId, levels), spec = makeCar(carId).spec;
  const tone = (better: boolean, same: boolean) => same ? MENU_COL.dim
    : better ? MENU_COL.good : MENU_COL.bad;
  if (stat === 'quality') {
    const faults = FAULTS_PER_RACE[levels.quality - 1];
    const stockFaults = FAULTS_PER_RACE[stock.quality - 1];
    return `<span style="color:${tone(faults < stockFaults, levels.quality === stock.quality)}">`
      + `FAULTS ${faults} A RACE</span> · STOCK ${stockFaults}`;
  }
  if (stat === 'engine') {
    const stockKw = peakPowerKw(spec.curve), powerKw = stockKw * now.power;
    const limiter = LIMITERS[carId] && now.topLimit > 1 ? ' · LIMITER OFF' : '';
    return `<span style="color:${tone(powerKw > stockKw, levels.engine === stock.engine)}">POWER `
      + `${Math.round(powerKw)} KW</span> · STOCK ${Math.round(stockKw)} KW${limiter}`;
  }
  const stockS = spec.shiftTime, shift = stockS * now.shiftTime;
  return `<span style="color:${tone(shift < stockS, levels.drivetrain === stock.drivetrain)}">`
    + `GEAR CHANGE ${shift.toFixed(2)} S</span> · STOCK ${stockS.toFixed(2)} S`;
}

/**
 * One stat's section: its heading, its pip bar, its ◀ level ▶ row and its effect.
 * @param menu the menu context
 * @param parent where it goes
 * @param section the stat
 * @param state the car, its stock and the levels being tried
 * @param state.carId the car
 * @param state.stock its stock levels
 * @param state.levels the levels being tried (changed in place)
 */
function addSection(menu: Menu, parent: HTMLElement, section: Section,
  state: { carId: string; stock: CarLevels; levels: CarLevels }) {
  const box = addElement(parent, 'div', '', 'picker');
  const head = addElement(box, 'div', `${section.title} <span style="color:${MENU_COL.dim};`
    + `font-size:${MENU_COL.small}">${section.blurb}</span>`);
  head.style.color = MENU_COL.accent;
  const bar = addElement(box, 'div', '');
  const move = (delta: number) => {
    const level = state.levels[section.stat] + delta;
    state.levels[section.stat] = Math.min(LEVEL_MAX, Math.max(LEVEL_MIN, level));
    paint();
  };
  const value = addStepRow(menu, box, 'LEVEL', MENU_COL.fg, () => move(-1), () => move(1));
  const effect = addElement(box, 'div', '', 'sub');
  const paint = () => {
    const level = state.levels[section.stat], stock = state.stock[section.stat];
    bar.innerHTML = pipBar(level, stock);
    const diff = level - stock;
    value.textContent = `${level} / ${LEVEL_MAX} · ${diff ? (diff > 0 ? '+' : '') + diff
      : 'STOCK'}`;
    effect.innerHTML = effectLine(state.carId, section.stat, state.levels, state.stock);
  };
  paint();
}

// the garage's figures for a car at its levels, measured once (key: the car and its levels);
// 'pending' while its run goes
const FIGURES = new Map<string, LaunchFigures | 'pending'>();

/**
 * Runs a measurement a slice at a time, between frames, so the menu never stalls.
 * @param run the measurement
 * @param done called with its figures
 */
function runSliced(run: Generator<void, LaunchFigures>, done: (figures: LaunchFigures) => void) {
  const slice = () => {
    const next = run.next();
    if (next.done) done(next.value);
    else setTimeout(slice, 0);
  };
  setTimeout(slice, 0);
}

/**
 * The garage's top speed and 0-100 for a car AT ITS LEVELS (?upgrades): measured by driving it
 * (carmeasure.ts, as tools/carstats.mjs measures the stock ones). Nothing at stock (the garage's
 * saved figures stand); nothing yet while the run goes (onReady repaints when it is done).
 * @param saved the profile's saved levels
 * @param carId the car
 * @param onReady called once its figures are measured
 * @returns the figures, or nothing to change
 */
export function levelFigures(saved: Record<string, Partial<CarLevels>> | undefined, carId: string,
  onReady: () => void): Partial<LaunchFigures> {
  const stock = stockLevels(carId), levels = levelsOf(carId, (saved || {})[carId]);
  if (!FIX.upgrades || !stock || !levels) return {};
  if (STAT_NAMES.every((stat) => levels[stat] === stock[stat])) return {};
  const key = carId + ':' + STAT_NAMES.map((stat) => levels[stat]).join(',');
  const known = FIGURES.get(key);
  if (known && known !== 'pending') return known;
  if (!known) {
    FIGURES.set(key, 'pending');
    runSliced(measureLaunch(carId, levelMods(carId, levels)), (figures) => {
      FIGURES.set(key, figures);
      onReady();
    });
  }
  return { topKph: undefined, zeroTo100: undefined };
}

/**
 * UPGRADES: the car's levels, tried for free in the test garage.
 * @param menu the menu context
 * @param carId the car being looked at in the garage
 * @param back back to the garage
 */
export function showUpgrades(menu: Menu, carId: string, back: () => void) {
  const panel = addPane(menu, true), car = ROSTER.find((row) => row.id === carId)!;
  addElement(panel, 'h2', 'UPGRADES · ' + car.name);
  addElement(panel, 'div', 'TEST GARAGE · free to try', 'sub');
  const stock = levelsOf(carId);
  if (!stock) {
    addElement(panel, 'div', 'FIXED SPEC: a purpose-built car, raced as it was built.', 'sub');
    addButton(menu, panel, '◀ BACK', back);
    return;
  }
  const saved = (menu.profile.levels || {})[carId];
  const state = { carId, stock, levels: levelsOf(carId, saved)! };
  const box = addElement(panel, 'div', '', 'garage');
  const sections = FIX.faults ? [...SECTIONS, QUALITY_SECTION] : SECTIONS;
  for (const section of sections) addSection(menu, addElement(box, 'div', ''), section, state);
  const row = addElement(panel, 'div', '', 'row');
  addButton(menu, row, 'TRY ✓', () => {
    menu.profile.levels = menu.profile.levels || {};
    menu.profile.levels[carId] = { engine: state.levels.engine,
      drivetrain: state.levels.drivetrain,
      ...(FIX.faults ? { quality: state.levels.quality } : {}) };
    saveProfile(menu.profile);
    back();
  }, 'go');
  addButton(menu, row, 'BUY', () => {}, '', true, 'STORY');
  addButton(menu, panel, '◀ BACK', back);
}
