// menu/betweenrounds.ts - A CHAMPIONSHIP IN ONE RUN (?onerun; owner 12-25): the series card
// BETWEEN ROUNDS (each round done with your place, the standing, then START ROUND n, CHANGE TYRES,
// UPGRADE, REPAIR when the car owes, BAIL OUT), the question before BAIL OUT, the car's upgrade
// screen for the series, and the FINAL card after the last round. Story opens on the between-rounds
// card while a series is under way (menu/storyhome.ts), so these are the only ways on. Built from
// the series card's own rows (eventcard.ts), the tyre screen, the stat sections and the menu's
// question pop-up; nothing is a second version of any of them.
import { placeWord } from './placewords.ts';
import { addButton, addElement } from './widgets.ts';
import { carToDrive, fitShortScreen } from './storyhwrun.ts';
import { showSeriesUpgrade } from './cardupgrade.ts';
import { showSeriesTyres } from './seriestyres.ts';
import { popQuestion } from './milestonecard.ts';
import { addClearMore } from './clearmore.ts';
import { addGridUp, addRounds, addRow, addStanding, carForSeries, factsColumn, moreDrivers,
  startRound } from './eventcard.ts';
import { suitableCars } from '../story/eventcar.ts';
import { roundForecasts } from './forecastrows.ts';
import { tyreWarningOf } from './tyrewarn.ts';
import { MENU_COL } from './palette.ts';
import { standHomeCars, switchHomeCar } from './storycars.ts';
import { markRepair } from './garagerepair.ts';
import { FIX } from '../core/fixes.ts';
import { isCompactMenu } from './panelrow.ts';
import { pane } from './storyscreens.ts';
import { pounds } from './storystrip.ts';
import { addEventTrophy } from './trophy.ts';
import {
  addFactsBox, addRoundRows, addTyreButton, addTyreStopper, adviceForEvent, clearPane, isClear,
  roundLaps, twoColumns,
} from './clearcards.ts';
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
import type { OwnedCar, StorySave } from '../story/save.ts';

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
 * A button that brings forward another of your cars that fits, when the one you drive does not
 * (a half-done series from before ?onerun, or a part that took your car out of its class).
 * @param menu the menu context
 * @param panel the pane
 * @param event the event
 * @param again the series card
 */
function addCarSwap(menu: Menu, panel: HTMLElement, event: StoryEvent, again: () => void): void {
  // (?onecard: the car is locked once a round has counted: no other car is offered)
  if (FIX.onecard) return;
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
  ways: Ways): void {
  const { event, record } = series, save = storyStore().save!;
  const car = carForSeries(save, record);
  const blocked = blockedBy(event, car);
  // (?clearcards: a damaged car's main button is REPAIR, lit; the damage is said once, by the car)
  const isMended = isClear() && !!car && isLocked(car);
  if (isMended) addRepairMain(menu, panel, { save, car: car!, again: ways.again });
  else {
    addButton(menu, panel, 'START ROUND ' + (record.places.length + 1) + ' ▶', () => {
      if (car) startRound(menu, event, car);
    }, 'go', !!blocked, isClear() ? '' : blocked);
  }
  addCarSwap(menu, panel, event, ways.again);
  addActionGrid(menu, panel, series, { ways, isMended });
}

/**
 * CHANGE TYRES, UPGRADE, REPAIR (when it is not already the main button) and BAIL OUT, in a grid.
 * @param menu the menu context
 * @param panel the pane
 * @param series the series under way
 * @param more the card again and the home, and whether REPAIR is the main button
 */
function addActionGrid(menu: Menu, panel: HTMLElement, series: ActiveSeries,
  more: { ways: Ways; isMended: boolean }): void {
  const { ways, isMended } = more, save = storyStore().save!;
  const car = carForSeries(save, series.record);
  const grid = addElement(panel, 'div', '');
  // (a short wide screen: all the buttons in one row, so BAIL OUT is in view too)
  const columns = isCompactMenu() && !FIX.clearcards ? (car && isLocked(car) ? 4 : 3) : 2;
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(' + columns + ',1fr);gap:8px';
  if (car) addTyresAndUpgrade(menu, grid, { save, car, again: ways.again });
  if (car && isLocked(car) && !isMended) {
    addRepairMain(menu, grid, { save, car, again: ways.again });
  }
  const bail = addButton(menu, grid, 'BAIL OUT', () => askBailOut(menu, series, ways.home));
  if (ways.more) {
    // (two across on a phone: the words must fit on one line)
    const moreButton = addButton(menu, grid, ways.more.words, ways.more.run);
    moreButton.style.cssText += ';padding:12px 8px;font-size:14px';
  }
  const isAlone = isMended || !(car && isLocked(car));
  if (isAlone && columns === 2 && !ways.more) bail.style.gridColumn = '1 / -1';
}

/** What the card's buttons need: the card again, the home, and (?onecard) MORE INFO. */
interface Ways { again: () => void; home: () => void; more?: { words: string; run: () => void } }

/**
 * The tyres and UPGRADE buttons: the clear cards say TYRES on one line, as the event card does.
 * @param menu the menu context
 * @param grid the buttons' grid
 * @param info the save, the car and the card again
 */
function addTyresAndUpgrade(menu: Menu, grid: HTMLElement,
  info: { save: StorySave; car: OwnedCar; again: () => void }): void {
  const { car, again } = info;
  if (isClear()) addTyreButton(menu, grid, info);
  else addButton(menu, grid, 'CHANGE TYRES', () => showSeriesTyres(menu, car, again));
  addButton(menu, grid, FIX.onecard ? 'UPGRADES' : 'UPGRADE',
    () => showSeriesUpgrade(menu, car, again));
}

/**
 * REPAIR £x for the damaged car: it keeps its glow and says how much is short when it cannot be
 * paid (menu/garagerepair.ts markRepair).
 * @param menu the menu context
 * @param parent where the button goes
 * @param info the save, the car and the card again
 */
function addRepairMain(menu: Menu, parent: HTMLElement,
  info: { save: StorySave; car: OwnedCar; again: () => void }): void {
  const { save, car } = info, owed = car.owed ?? 0;
  const repair = addButton(menu, parent, 'REPAIR ' + pounds(owed), () => {
    if (repairOwed(save, car)) {
      autoSave();
      if (FIX.damagelook) standHomeCars(menu);
    }
    info.again();
  }, 'go');
  markRepair(repair, owed - save.money);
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
export function showBetweenRounds(menu: Menu, series: ActiveSeries, home: () => void,
  isMore = false): void {
  const { event, record } = series, panel = pane(menu, true);
  const car = carForSeries(storyStore().save!, record);
  const again = () => {
    const save = storyStore().save, now = save ? activeSeries(save) : null;
    if (now) showBetweenRounds(menu, now, home, isMore);
    else home();
  };
  if (isClear()) {
    const more = FIX.onecard ? { words: isMore ? 'LESS INFO ▲' : 'MORE INFO ▼',
      run: () => showBetweenRounds(menu, series, home, !isMore) } : undefined;
    showClearBetween(menu, series, { again, home, more }, isMore);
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
  addEventTrophy(addRow(facts, 'YOU FINISHED', placeWord(rank) + ' PLACE'), rank,
    event, 'big');
  addTopThree(facts, event, record);
  const isBonus = (record.places[event.venues.length - 1] ?? 0) >= 1;
  addRow(facts, 'PRIZES', pounds(prizesWon(record, event)) + ' OVER ' + event.venues.length
    + ' ROUNDS');
  addRow(facts, 'BONUS', isBonus ? pounds(bailFigures({ event, record }).bonus) : 'NONE');
  addButton(menu, panel, 'DONE ▶', home, 'go');
}

/**
 * Between rounds the clear way (?clearcards): a row a round with your places and the next one's
 * weather, your car with the set on it and the standing, a gold tyre line when it matters, then
 * the same buttons.
 * @param menu the menu context
 * @param series the series under way
 * @param ways the card again, and the home
 */
function showClearBetween(menu: Menu, series: ActiveSeries, ways: Ways, isMore: boolean): void {
  const { event, record } = series, panel = pane(menu, true);
  const car = carForSeries(storyStore().save!, record);
  clearPane(panel);
  const [left, right] = twoColumns(panel);
  addElement(left, 'h2', event.name);
  addRoundRows(left, event, record);
  addGridUp(left, event, record);
  const standing = standingOf(record, event), reason = blockedBy(event, car);
  const advice = adviceForEvent(event, roundForecasts(event, record)[0], car);
  addFactsBox(menu, factsColumn(left, right), { save: storyStore().save!, event, car,
    old: undefined,
    standing: 'P' + standing.rank + ' · ' + standing.points + ' PTS',
    words: car ? (reason ? reason.replace(' FOR THIS ONE NOW', '') : 'FITS') : 'NO CAR',
    advice });
  addTyreStopper(right, event, record, car, advice);
  addButtons(menu, right, series, ways);
  if (isMore) addBetweenMore(panel, series, car);
}

/**
 * MORE INFO between rounds (?onecard): the same block as the card before round 1, so the limits
 * stay in view while you upgrade (the grid and the rivals are on top of the card).
 * @param panel the pane
 * @param series the series under way
 * @param car the car the season is run in
 */
function addBetweenMore(panel: HTMLElement, series: ActiveSeries, car: OwnedCar | undefined):
void {
  const { event, record } = series;
  addClearMore(panel, { save: storyStore().save!, event, car, shown: record, seasonWords: '',
    laps: event.venues.map((unused, index) => roundLaps(event, index)),
    drivers: moreDrivers(event, record), isFieldUp: true });
}

/**
 * The final card the clear way: your place and cup as the one big thing, then the top three, the
 * prizes and the bonus in the card's own rows.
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
  const big = addElement(left, 'div', placeWord(rank) + ' PLACE');
  big.style.cssText = 'font-size:28px;display:flex;align-items:center;gap:12px;color:'
    + (rank === 1 ? MENU_COL.gold : MENU_COL.fg);
  addEventTrophy(big, rank, event, 'big');
  const facts = addElement(right, 'div', '', 'picker');
  addTopThree(facts, event, record);
  const isBonus = (record.places[event.venues.length - 1] ?? 0) >= 1;
  addRow(facts, 'PRIZES', pounds(prizesWon(record, event)) + ' OVER ' + event.venues.length
    + ' ROUNDS');
  addRow(facts, 'BONUS', isBonus ? pounds(bailFigures({ event, record }).bonus) : 'NONE');
  addButton(menu, right, 'DONE ▶', home, 'go');
}
