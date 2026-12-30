// menu/trackday.ts - A STORY TRACK DAY (?storyevents; story/trackday.ts): the track picker (Test
// mode's categories and order, every track open), the launch in the owned car with no field, and
// the costs screen shown when you leave: the damage billed, no fee, no prize. ACCEPT settles it.
import { addButton, addElement } from './widgets.ts';
import { hideMenu } from '../menu.ts';
import { addFact, carToDrive } from './storyhwrun.ts';
import { showOneCard } from './onecard.ts';
import { changeCarOf } from './pickcar.ts';
import { carShown } from './carflick.ts';
import { addRivalBars } from './limitbars.ts';
import { oneForecast } from './forecastrows.ts';
import { MENU_COL } from './palette.ts';
import { climateOf } from '../world/clock.ts';
import { pane, rowButton } from './storyscreens.ts';
import { storyDress } from './storycars.ts';
import { trackDayCategories } from './tracks.ts';
import { addCostButtons, addCostLines } from './storyresults.ts';
import { carReasonOf, isLocked } from '../story/runcosts.ts';
import { carNameOf, takeName } from '../story/eventcar.ts';
import { askSwapCar } from './swapcar.ts';
import { setOnCar } from '../story/tyrebuy.ts';
import { FIX } from '../core/fixes.ts';
import { storyStore } from '../story/store.ts';
import { isOpenTrackLevel, openTuneOf } from '../game/opentrack.ts';
import type { LaunchOpts } from '../game/state.ts';
import { trackDayVersionOf } from '../story/trackday.ts';
import { LAP_METRES } from '../world/levels/laplengths.ts';
import { ROSTER } from '../cars.ts';
import type { Menu } from '../menu.ts';
import type { Level } from '../world/types.ts';
import type { OwnedCar } from '../story/save.ts';
import type { StoryCosts } from './menutypes.ts';

// (the Story difficulties in order: the save's name -> the AI's index)
const DIFF_ORDER = ['mobile', 'game', 'realish', 'rich', 'real'];

/**
 * ?opentrack: the launch options that put the class's cars on a track day's track as rolling
 * traffic (game/opentrack.ts); none on a track that gets none.
 * @param level the track
 * @returns the options
 */
function openTrackOpts(level: Level): LaunchOpts {
  if (!FIX.opentrack || !isOpenTrackLevel(level)) return {};
  const diff = Math.max(0, DIFF_ORDER.indexOf(storyStore().save?.diff ?? 'game'));
  return { openTrack: true, aiCars: 'class', diff, aiTune: openTuneOf(diff) };
}

/**
 * Starts a track day: your owned car on the track, alone, or (?opentrack) among the class's cars
 * on the lap; the pause menu's EXIT ends it and shows the costs.
 * @param menu the menu context
 * @param level the track
 * @param car the owned car
 */
function startTrackDay(menu: Menu, level: Level, car: OwnedCar): void {
  hideMenu(menu);
  menu.api.launch(level.id, car.carId, { ...openTrackOpts(level), ai: 0, laps: 0,
    time: null, levels: car.levels,
    tyre: setOnCar(car).tyre, livery: storyDress(menu, car.carId, car.id) ?? undefined,
    story: { carUid: car.id, version: trackDayVersionOf(level.id, level.name.toUpperCase()) } });
}

/**
 * Why the car cannot go out, in the card's words.
 * @param car the car, if any
 * @returns the reason, or ''
 */
const carBlock = (car: OwnedCar | undefined): string => carReasonOf(car);

/**
 * The car to take out instead of a damaged one (?damagelook).
 * @param car the car picked now
 * @returns the first of yours that owes nothing (none: the picked one can go, or none can)
 */
const wholeCar = (car: OwnedCar | undefined): OwnedCar | undefined => (FIX.damagelook
  && isLocked(car) ? storyStore().save?.owned.find((each) => !isLocked(each)) : undefined);

/**
 * MORE INFO of a track day: how you leave and what is billed, and who else is on the track.
 * @param box MORE INFO's box
 * @param car your car (every part's level, and that none is limited)
 * @param level the track
 */
function addTrackDayMore(box: HTMLElement, level: Level, car: OwnedCar): void {
  addElement(box, 'div', 'THE DAMAGE IS BILLED WHEN YOU LEAVE', 'sub');
  addRivalBars(addElement(box, 'div', '', 'picker'), car.levels, null);
  const facts = addElement(box, 'div', '', 'picker');
  addFact(facts, 'LEAVE BY', 'PAUSE > HOME');
  if (FIX.opentrack && isOpenTrackLevel(level)) {
    addFact(facts, 'ON THE TRACK', 'CARS OF YOUR CLASS');
  }
}

/**
 * The track day's card (?onecard): the circuit event's clear card for one track, alone on it.
 * @param menu the menu context
 * @param level the track
 * @param back the track list again
 * @param isMore MORE INFO is open
 */
function showTrackDayCard(menu: Menu, level: Level, back: () => void, isMore = false): void {
  const save = storyStore().save, key = 't' + level.id;
  const car = carShown(save, key, carToDrive()), other = wholeCar(car);
  if (!save || !car) return;
  const reason = other ? '' : carBlock(car), length = LAP_METRES[level.id];
  const forecast = oneForecast('trackday/' + level.id, climateOf(level));
  const again = (more: boolean) => showTrackDayCard(menu, level, back, more);
  showOneCard(menu, { name: 'TRACK DAY', save, car, grid: { entry: 'ANY CAR' },
    canTyre: !other && !reason,
    rows: [{ label: 'R1', words: level.name.toUpperCase(), isNext: true,
      detail: (length ? Math.round(length) + ' M · ' : '') + 'FREE LAPS',
      forecast }],
    words: carBlock(car) || 'FITS', forecast,
    tip: other ? { words: 'YOUR ' + takeName(other) + ' FITS', colour: MENU_COL.good } : undefined,
    money: [['ENTRY', 'NO FEE'], ['WIN', 'NO PRIZE']],
    start: other ? { text: 'TAKE YOUR ' + takeName(other) + ' ▶', blocked: '', isAsk: true,
      run: () => askSwapCar(menu, car, other, () => again(isMore)) }
      : { text: 'START ▶', run: () => startTrackDay(menu, level, car), blocked: reason,
        isQuiet: !!reason },
    change: changeCarOf(menu, save, car, { again: () => again(isMore), reasonOf: carBlock, key }),
    back, again, more: (box) => addTrackDayMore(box, level, car) }, isMore);
}

/**
 * One category's tracks, a button each (its name and length).
 * @param menu the menu context
 * @param name the category's name
 * @param levels its tracks
 * @param back the category list again
 */
function showTrackDayList(menu: Menu, name: string, levels: Level[], back: () => void): void {
  const panel = pane(menu, true), car = carToDrive(), other = wholeCar(car);
  const blocked = other ? '' : carBlock(car);
  addElement(panel, 'h2', 'TRACK DAY · ' + name);
  addElement(panel, 'div', blocked || (other ? 'TAP TO TAKE YOUR ' + carNameOf(other) + '. ' : '')
    + 'PICK A TRACK. LEAVE BY PAUSE > HOME: THE DAMAGE IS '
    + 'BILLED.', 'sub');
  for (const level of levels) {
    const length = LAP_METRES[level.id];
    rowButton(menu, panel, level.name.toUpperCase(), length ? Math.round(length) + ' M' : 'OPEN',
      () => (FIX.onecard ? showTrackDayCard(menu, level, () => showTrackDayList(menu, name, levels,
        back)) : other ? askSwapCar(menu, car, other, () => showTrackDayList(menu, name, levels,
        back)) : startTrackDay(menu, level, car!)), 'cat go', blocked);
  }
  addButton(menu, panel, '◀ BACK', back);
}

/**
 * The TRACK DAY card: the fee and prize words, your car, and the track categories.
 * @param menu the menu context
 * @param back EVENTS again
 */
export function showTrackDay(menu: Menu, back: () => void): void {
  const panel = pane(menu, true), car = carToDrive(), row = ROSTER.find((each) =>
    each.id === car?.carId);
  addElement(panel, 'h2', 'TRACK DAY');
  addElement(panel, 'div', 'NO FEE · NO PRIZE · THE DAMAGE IS BILLED WHEN YOU LEAVE', 'sub');
  addElement(panel, 'div', 'YOUR CAR: ' + (car ? row?.name ?? car.carId : 'NONE'), 'sub');
  for (const cat of trackDayCategories()) {
    rowButton(menu, panel, cat.name, cat.levels.length + ' TRACKS', () => showTrackDayList(menu,
      cat.name, cat.levels, () => showTrackDay(menu, back)), 'cat go');
  }
  addButton(menu, panel, '◀ BACK', back);
}

/**
 * A track day's costs, shown when you leave it: the repairs and what is left, ACCEPT to settle.
 * Nothing is retried; ACCEPT goes home.
 * @param menu the menu context
 * @param costs the run's costs
 */
export function showTrackDayCosts(menu: Menu, costs: StoryCosts): void {
  menu.root.className = '';
  const panel = pane(menu, true);
  addElement(panel, 'h2', 'TRACK DAY');
  addElement(panel, 'div', costs.name, 'sub');
  addCostLines(panel, costs.settlement());
  addCostButtons(menu, panel, costs, { retry: null, leave: () => menu.homeBack!('home'),
    again: () => showTrackDayCosts(menu, costs) });
}
