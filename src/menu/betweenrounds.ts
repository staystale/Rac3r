// menu/betweenrounds.ts - A CHAMPIONSHIP IN ONE RUN (?onerun; owner 12-25): the series card
// BETWEEN ROUNDS (each round done with your place, the standing, then START ROUND n, CHANGE TYRES,
// UPGRADE, REPAIR when the car owes, BAIL OUT), the question before BAIL OUT, the car's upgrade
// screen for the series, and the FINAL card after the last round. Story opens on the between-rounds
// card while a series is under way (menu/storyhome.ts), so these are the only ways on. Built from
// the series card's own rows (eventcard.ts), the tyre screen, the stat sections and the menu's
// question pop-up; nothing is a second version of any of them.
import { addButton, addElement, lockButton } from './widgets.ts';
import { carToDrive, fitShortScreen } from './storyhwrun.ts';
import { addStatSections } from './statsections.ts';
import { showUpgrades } from './upgrades.ts';
import { showTyreScreen } from './tyrescreen.ts';
import { popQuestion } from './milestonecard.ts';
import { addRounds, addRow, addStanding, startRound, suitableCars } from './eventcard.ts';
import { roundForecasts } from './forecastrows.ts';
import { tyreWarningOf } from './tyrewarn.ts';
import { MENU_COL } from './palette.ts';
import { switchHomeCar } from './storycars.ts';
import { isCompactMenu } from './panelrow.ts';
import { pane } from './storyscreens.ts';
import { pounds } from './storystrip.ts';
import { addEventTrophy } from './trophy.ts';
import {
  addCell, addRoundStrip, addStopper, clearPane, isClear, twoColumns,
} from './clearcards.ts';
import { addCarRow } from './clearmore.ts';
import { weatherSymbolOf } from './symbols.ts';
import { FIX } from '../core/fixes.ts';
import { autoSave, storyStore } from '../story/store.ts';
import { bandClassesOf, fitsEvent } from '../story/events.ts';
import { CAR_CLASSES, racingClassOf } from '../carclass.ts';
import { activeSeries, bailFigures, bailOut, prizesWon } from '../story/eventbail.ts';
import { finishesOf, standingOf } from '../story/eventrun.ts';
import { carReasonOf, isLocked, repairOwed } from '../story/runcosts.ts';
import { setOnCar } from '../story/tyrebuy.ts';
import { ROSTER } from '../cars.ts';
import type { Menu } from '../menu.ts';
import type { ActiveSeries } from '../story/eventbail.ts';
import type { StoryEvent } from '../story/events.ts';
import type { EventRecord } from '../story/eventsave.ts';
import type { OwnedCar } from '../story/save.ts';

/**
 * Why a car out of the bracket is out: over its fastest class, or under its slowest (classes run
 * from slow to fast within a type).
 * @param event the event
 * @param car the car
 * @returns the words for START ROUND's grey tag
 */
function outWords(event: StoryEvent, car: OwnedCar): string {
  const own = racingClassOf(car.carId, car.levels);
  const slots = bandClassesOf(event).map((each) => CAR_CLASSES.indexOf(each));
  const ownIndex = own ? CAR_CLASSES.indexOf(own) : -1;
  const isSlow = ownIndex >= 0 && slots.length > 0 && ownIndex < Math.min(...slots);
  return isSlow ? 'TOO SLOW FOR THIS ONE NOW' : 'TOO FAST FOR THIS ONE NOW';
}

/**
 * Why the next round cannot start with this car, or ''.
 * @param event the event
 * @param car the car you would drive
 * @returns the reason
 */
function blockedBy(event: StoryEvent, car: OwnedCar | undefined): string {
  const reason = carReasonOf(car);
  if (reason || !car) return reason;
  return fitsEvent(event, car.carId, car.levels) ? '' : outWords(event, car);
}

/**
 * The bail out question: what is lost and what is kept, in pounds, then the season ends.
 * @param menu the menu context
 * @param series the series under way
 * @param home where the player goes once it is over (the home, free again)
 */
function askBailOut(menu: Menu, series: ActiveSeries, home: () => void): void {
  const figures = bailFigures(series);
  popQuestion(menu, 'BAIL OUT?', ['YOU LOSE THE ' + pounds(figures.fee) + ' ENTRY AND THE '
    + pounds(figures.bonus) + ' BONUS. YOU KEEP ' + pounds(figures.kept) + '.',
  'THE SEASON ENDS HERE. NO TROPHY.'],
  { safe: 'STAY IN', risky: 'BAIL OUT', onRisky: () => {
    const save = storyStore().save;
    if (save && bailOut(save, series.event)) autoSave();
    home();
  } });
}

/**
 * The car's upgrade screen for the series: its stat sections, each opening the stat's own upgrade
 * screen, BACK landing on the series card (never the garage or the home).
 * @param menu the menu context
 * @param car the car you drive
 * @param again the series card
 */
function showSeriesUpgrade(menu: Menu, car: OwnedCar, again: () => void): void {
  const panel = pane(menu, true), row = ROSTER.find((each) => each.id === car.carId);
  addElement(panel, 'h2', 'UPGRADE');
  addElement(panel, 'div', (row ? row.name.toUpperCase() : car.carId.toUpperCase())
    + ' · PARTS COST MONEY', 'sub');
  const box = addElement(panel, 'div', '', 'garage widepick upgr');
  const stats = addElement(box, 'div', '');
  const paint = () => addStatSections(menu, stats, car.carId, {
    open: (stat) => showUpgrades(menu, car.carId, () => showSeriesUpgrade(menu, car, again), stat),
    repaint: () => {
      if (stats.isConnected) paint();
    } });
  paint();
  addButton(menu, panel, '◀ BACK TO THE SERIES', again);
}

/**
 * CHANGE TYRES: the tyre rack for this car in the home scene, BACK landing on the series card.
 * @param menu the menu context
 * @param car the car you drive
 * @param again the series card
 */
function showSeriesTyres(menu: Menu, car: OwnedCar, again: () => void): void {
  const hub = menu.api.hub!;
  hub.zoomIn(() => showTyreScreen(menu, { mode: 'rack', carId: car.carId, back: () => {
    hub.zoomOut();
    again();
  } }));
}

/**
 * A button that brings forward another of your cars that fits, when the one you drive does not
 * (a half-done series from before ?onerun, or a part that took your car out of its class).
 * @param menu the menu context
 * @param panel the pane
 * @param event the event
 * @param again the series card
 */
function addCarSwap(menu: Menu, panel: HTMLElement, event: StoryEvent, again: () => void): void {
  const car = carToDrive(), save = storyStore().save!;
  if (car && fitsEvent(event, car.carId, car.levels)) return;
  const other = suitableCars(event, save.owned).find((each) => each !== car);
  if (!other) return;
  const name = ROSTER.find((each) => each.id === other.carId)?.name ?? other.carId;
  addButton(menu, panel, 'USE YOUR ' + name.toUpperCase(), () => {
    switchHomeCar(menu, other.carId, other.id);
    again();
  }, 'go');
}

/**
 * The buttons under the card: START ROUND n, then CHANGE TYRES + UPGRADE, REPAIR (when owed) +
 * BAIL OUT, in a two column grid so START ROUND stays in view on a short screen.
 * @param menu the menu context
 * @param panel the pane
 * @param series the series under way
 * @param ways the card again, and the home
 */
function addButtons(menu: Menu, panel: HTMLElement, series: ActiveSeries,
  ways: { again: () => void; home: () => void }): void {
  const { event, record } = series, car = carToDrive(), save = storyStore().save!;
  const blocked = blockedBy(event, car);
  addButton(menu, panel, 'START ROUND ' + (record.places.length + 1) + ' ▶', () => {
    if (car) startRound(menu, event, car);
  }, 'go', !!blocked, isClear() ? '' : blocked);
  addCarSwap(menu, panel, event, ways.again);
  const grid = addElement(panel, 'div', '');
  // (a short wide screen: all the buttons in one row, so BAIL OUT is in view too)
  const columns = isCompactMenu() && !FIX.clearcards ? (car && isLocked(car) ? 4 : 3) : 2;
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(' + columns + ',1fr);gap:8px';
  if (car) {
    addButton(menu, grid, 'CHANGE TYRES', () => showSeriesTyres(menu, car, ways.again));
    addButton(menu, grid, 'UPGRADE', () => showSeriesUpgrade(menu, car, ways.again));
  }
  if (car && isLocked(car)) {
    const owed = car.owed ?? 0, repair = addButton(menu, grid, 'REPAIR ' + pounds(owed), () => {
      if (repairOwed(save, car)) autoSave();
      ways.again();
    }, 'go');
    lockButton(repair, save.money < owed);
  }
  const bail = addButton(menu, grid, 'BAIL OUT', () => askBailOut(menu, series, ways.home));
  if (!(car && isLocked(car)) && columns === 2) bail.style.gridColumn = '1 / -1';
}

/**
 * One line when the tyres on the car are plainly wrong for the next round's forecast.
 * @param facts the facts list
 * @param event the event
 * @param record the season's record
 * @param car the car you drive
 */
function addTyreWarning(facts: HTMLElement, event: StoryEvent, record: EventRecord,
  car: OwnedCar | undefined): void {
  if (!car) return;
  const line = tyreWarningOf(roundForecasts(event, record)[0], setOnCar(car).tyre);
  if (line) addRow(facts, 'TYRES', line).style.color = MENU_COL.gold;
}

/**
 * Between rounds: each round done with your place, the standing, your car, then the buttons.
 * @param menu the menu context
 * @param series the series under way
 * @param home shows the home (free again, after a bail out)
 */
export function showBetweenRounds(menu: Menu, series: ActiveSeries, home: () => void): void {
  const { event, record } = series, car = carToDrive(), panel = pane(menu, true);
  const again = () => {
    const save = storyStore().save, now = save ? activeSeries(save) : null;
    if (now) showBetweenRounds(menu, now, home);
    else home();
  };
  if (isClear()) {
    showClearBetween(menu, series, { again, home });
    return;
  }
  addElement(panel, 'h2', event.name);
  addElement(panel, 'div', 'ROUND ' + record.places.length + ' OF ' + event.venues.length
    + ' DONE · ' + (record.season > 1 ? 'SEASON ' + record.season + ' · ' : '')
    + 'NO WAITING: FINISH IT OR BAIL OUT', 'sub');
  const facts = addElement(panel, 'div', '', 'picker');
  if (isCompactMenu()) fitShortScreen(panel, facts);
  addRounds(facts, event, record, false);
  addStanding(facts, event, record, false);
  const row = car ? ROSTER.find((each) => each.id === car.carId) : undefined;
  const reason = blockedBy(event, car);
  addRow(facts, 'YOUR CAR', car ? (row ? row.name : car.carId) : 'NONE');
  addRow(facts, 'SPEC', reason ? reason.replace(' FOR THIS ONE NOW', '') : 'FITS');
  addTyreWarning(facts, event, record, car);
  addButtons(menu, panel, series, { again, home });
}

/**
 * The standings' top three and you: place, who, points.
 * @param box the facts list
 * @param event the event
 * @param record the finished season
 */
function addTopThree(box: HTMLElement, event: StoryEvent, record: EventRecord): void {
  const mine = standingOf(record, event).points;
  // (a rival's name is dealt anew each round, so a season holds points by slot only)
  const field = [{ who: 'YOU', points: mine }, ...Array.from({ length: event.rivals },
    (unused, slot) => ({ who: '', points: record.rv[slot] ?? 0 }))];
  // (a rival level with you is behind you, as standingOf ranks)
  field.sort((one, two) => two.points - one.points || (Boolean(one.who) ? -1 : 1));
  field.slice(0, 3).forEach((entry, index) => addRow(box, 'P' + (index + 1),
    (entry.who ? 'YOU · ' : '') + entry.points + ' PTS'));
  const rank = standingOf(record, event).rank;
  if (rank > 3) addRow(box, 'P' + rank, 'YOU · ' + mine + ' PTS');
}

/**
 * The final card after the last round: your place in the championship and its cup, the top three,
 * the prize money and the bonus, then free again.
 * @param menu the menu context
 * @param event the event
 * @param record the finished season
 * @param home shows the home
 */
export function showFinalCard(menu: Menu, event: StoryEvent, record: EventRecord,
  home: () => void): void {
  const panel = pane(menu, true), rank = finishesOf(record, event).last;
  if (isClear()) {
    showClearFinal(menu, { event, record, rank }, home);
    return;
  }
  addElement(panel, 'h2', event.name);
  addElement(panel, 'div', 'CHAMPIONSHIP OVER · SEASON ' + record.season, 'sub');
  const facts = addElement(panel, 'div', '', 'picker');
  if (isCompactMenu()) fitShortScreen(panel, facts);
  addEventTrophy(addRow(facts, 'YOU FINISHED', 'P' + rank + ' OF ' + (event.rivals + 1)), rank,
    event, 'big');
  addTopThree(facts, event, record);
  const isBonus = (record.places[event.venues.length - 1] ?? 0) >= 1;
  addRow(facts, 'PRIZES', pounds(prizesWon(record, event)) + ' OVER ' + event.venues.length
    + ' ROUNDS');
  addRow(facts, 'BONUS', isBonus ? pounds(bailFigures({ event, record }).bonus) : 'NONE');
  addButton(menu, panel, 'DONE ▶', home, 'go');
}

/**
 * Between rounds the clear way (?clearcards): the strip of rounds with your places and the next
 * one's weather, the standing, your car with its mark, a gold tyre line when it matters, START.
 * @param menu the menu context
 * @param series the series under way
 * @param ways the card again, and the home
 */
function showClearBetween(menu: Menu, series: ActiveSeries,
  ways: { again: () => void; home: () => void }): void {
  const { event, record } = series, car = carToDrive(), panel = pane(menu, true);
  clearPane(panel);
  const [left, right] = twoColumns(panel);
  addElement(left, 'h2', event.name);
  const standing = standingOf(record, event);
  addRoundStrip(left, event, record, 'P' + standing.rank + ' · ' + standing.points + ' PTS');
  const reason = blockedBy(event, car);
  addCarRow(right, event, car, car ? (reason ? reason.replace(' FOR THIS ONE NOW', '') : 'FITS')
    : 'NO CAR');
  const forecast = roundForecasts(event, record)[0];
  const warning = car ? tyreWarningOf(forecast, setOnCar(car).tyre) : '';
  if (warning) addStopper(right, weatherSymbolOf(forecast?.kind ?? null), warning);
  addButtons(menu, right, series, ways);
}

/**
 * The final card the clear way: your place and cup as the one big thing, the top three, then the
 * prizes and the bonus as figures.
 * @param menu the menu context
 * @param season the event, the finished season and your place
 * @param home shows the home
 */
function showClearFinal(menu: Menu, season: { event: StoryEvent; record: EventRecord;
  rank: number }, home: () => void): void {
  const { event, record, rank } = season, panel = pane(menu, true);
  clearPane(panel);
  const [left, right] = twoColumns(panel);
  addElement(left, 'h2', event.name);
  const big = addElement(left, 'div', 'P' + rank + ' OF ' + (event.rivals + 1));
  big.style.cssText = 'font-size:28px;display:flex;align-items:center;gap:12px;color:'
    + (rank === 1 ? MENU_COL.gold : MENU_COL.fg);
  addEventTrophy(big, rank, event, 'big');
  addElement(left, 'div', 'CHAMPIONSHIP OVER · SEASON ' + record.season, 'sub');
  const top = addElement(right, 'div', '');
  top.style.cssText = 'display:flex;gap:12px';
  addTopCells(top, event, record);
  const money = addElement(right, 'div', '');
  money.style.cssText = 'display:flex;gap:12px';
  addCell(money, 'PRIZES', pounds(prizesWon(record, event)), MENU_COL.gold);
  const isBonus = (record.places[event.venues.length - 1] ?? 0) >= 1;
  addCell(money, 'BONUS', isBonus ? pounds(bailFigures({ event, record }).bonus) : 'NONE',
    isBonus ? MENU_COL.gold : MENU_COL.dim);
  addButton(menu, right, 'DONE ▶', home, 'go');
}

/**
 * The top three's points as cells, and you where you are.
 * @param box the row
 * @param event the event
 * @param record the finished season
 */
function addTopCells(box: HTMLElement, event: StoryEvent, record: EventRecord): void {
  const mine = standingOf(record, event).points;
  const field = [{ isYou: true, points: mine }, ...Array.from({ length: event.rivals },
    (unused, slot) => ({ isYou: false, points: record.rv[slot] ?? 0 }))];
  field.sort((one, two) => two.points - one.points || (one.isYou ? -1 : 1));
  field.slice(0, 3).forEach((entry, index) => addCell(box, 'P' + (index + 1)
    + (entry.isYou ? ' YOU' : ''), entry.points + ' PTS', entry.isYou ? MENU_COL.good
    : MENU_COL.fg));
}
