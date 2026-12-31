// menu/storyhwrun.ts - THE HIGHWAY RUN OFFER (?storymoney; story/highwayrun.ts): the card in EVENTS
// that is always there, and the pre-run panel: today's version (name and mood, length, traffic,
// litter, time of day, the pay) and START RUN, which launches the run in YOUR OWNED CAR - its
// levels, its fitted tyre set and that set's wear, its paint. No entry fee; the pay is shown before
// you go; resets are free (every Story event: only damage costs).
import { addButton, addElement } from './widgets.ts';
import { hideMenu } from '../menu.ts';
import { everySecond } from './pauseclock.ts';
import { homeCar, storyDress } from './storycars.ts';
import { offerCount, pane, rowButton } from './storyscreens.ts';
import { isCompactMenu } from './panelrow.ts';
import { driversWords } from '../ai/trafficStyle.ts';
import { pounds } from './storystrip.ts';
import { MENU_COL } from './palette.ts';
import { storyStore } from '../story/store.ts';
import { clockNow } from '../story/hwclock.ts';
import { clockText } from '../story/hwbonus.ts';
import { hourText } from '../world/clock.ts';
import { litterWords, offersNow, trafficWords } from '../story/highwayrun.ts';
import { ownedOfModel } from '../story/upgradebuy.ts';
import { setOnCar } from '../story/tyrebuy.ts';
import { carReasonOf, isLocked } from '../story/runcosts.ts';
import { FIX } from '../core/fixes.ts';
import { showOneCard } from './onecard.ts';
import { changeCarOf } from './pickcar.ts';
import { carShown } from './carflick.ts';
import { addRivalBars } from './limitbars.ts';
import type { OneRow } from './onecard.ts';
import { oneForecast } from './forecastrows.ts';
import { climateOf } from '../world/clock.ts';
import type { RoundForecast } from '../story/forecast.ts';
import { ROSTER } from '../cars.ts';
import { HW_ROADS, HW_SCENERY } from '../highway/presets.ts';
import type { Menu } from '../menu.ts';
import type { HighwayVersion } from '../story/highwayrun.ts';
import type { OwnedCar } from '../story/save.ts';

// the endless highway's level id
const HIGHWAY_LEVEL = 'highway';

/** @returns the runs on offer now (none without a save) */
function offers(): HighwayVersion[] {
  const save = storyStore().save;
  return save ? offersNow(Date.now(), save, clockNow()) : [];
}

/**
 * Time left on an offer in words.
 * @param expires when it times out, ms since 1970
 * @returns e.g. "3H 20M 05S"
 */
export function timeLeft(expires: number): string {
  const seconds = Math.max(0, Math.ceil((expires - Date.now()) / 1000));
  const two = (value: number) => String(value).padStart(2, '0');
  return Math.floor(seconds / 3600) + 'H ' + two(Math.floor(seconds / 60) % 60) + 'M '
    + two(seconds % 60) + 'S';
}

/** @returns the car you would drive: the one at home, as you own it */
export function carToDrive(): OwnedCar | undefined {
  const save = storyStore().save, model = homeCar();
  return save && model ? ownedOfModel(save, model) : undefined;
}

/**
 * The card's line: the one run, or how many are on offer and what they pay.
 * @param list the runs on offer
 * @returns the words
 */
function cardNote(list: HighwayVersion[]): string {
  if (list.length === 1) return list[0].name + ' · ' + list[0].km + ' KM · ' + pounds(list[0].pay);
  return offerCount(list.length, 'RUN', list.map((each) => each.pay));
}

/**
 * The HIGHWAY RUN card in EVENTS: the runs on offer, their lengths and pay; locked with the
 * reason until you hold the driving licence and own a car.
 * @param menu the menu context
 * @param panel the EVENTS pane
 * @param back EVENTS again (where the pre-run panel's BACK goes)
 */
export function addHighwayCard(menu: Menu, panel: HTMLElement, back: () => void): void {
  const list = offers(), save = storyStore().save;
  const hasLicence = !!save?.licences.includes('driving');
  const reason = !hasLicence ? 'NEEDS LICENCE' : carReasonOf(carToDrive());
  const note = list.length && hasLicence ? cardNote(list) : 'SOLO · NO ENTRY FEE · ALWAYS PAYS';
  rowButton(menu, panel, 'HIGHWAY RUN', note, () => showHighwayRun(menu, back), 'cat go', reason);
}

/**
 * The DRIVERS line of a pre-run panel: who is on the road and how they drive, in plain words
 * (?hwtraffic).
 * @param box the list
 * @param version the run
 */
export function addDriversFact(box: HTMLElement, version: HighwayVersion): void {
  if (FIX.hwtraffic) addFact(box, 'DRIVERS', version.drivers ?? driversWords(version.style));
}

/**
 * One line of the pre-run panel: a name and its value.
 * @param box the list
 * @param name the left words
 * @param value the right words
 */
export function addFact(box: HTMLElement, name: string, value: string): HTMLElement {
  const row = addElement(box, 'div', '', 'prow');
  addElement(row, 'div', name).style.cssText = 'flex:1;font-size:12px';
  const words = addElement(row, 'div', value);
  words.style.cssText = 'font-size:12px;color:' + MENU_COL.good;
  return words;
}

/**
 * A fact whose words are read again every second while it is on the page.
 * @param box the list
 * @param name the left words
 * @param words the right words, now
 */
export function addLiveFact(box: HTMLElement, name: string, words: () => string): void {
  const value = addFact(box, name, words());
  everySecond(() => {
    if (value.isConnected) value.textContent = words();
    return value.isConnected;
  });
}

/**
 * The time of day of a run: the game clock's hour now (a run starts at the live time), and
 * whether it is dark; the fixed first run keeps its own.
 * @param version the run (or race)
 * @returns e.g. "DAY 16:45"
 */
export function timeOfDayWords(version: { isFirst: boolean; hour: number; isNight: boolean }):
string {
  const now = version.isFirst ? version : clockNow();
  return (now.isNight ? 'NIGHT ' : 'DAY ') + hourText(now.hour);
}

/**
 * The hour of a run or race on the clock alone (a run starts at the live time); NIGHT stands for
 * it when there is no clock.
 * @param version the run (or race)
 * @returns e.g. "16:45"
 */
export function clockWords(version: { isFirst: boolean; hour: number; isNight: boolean }):
string {
  const now = version.isFirst ? version : clockNow();
  return Number.isFinite(now.hour) ? hourText(now.hour) : now.isNight ? 'NIGHT' : '';
}

/**
 * Keeps an offer's panel true while it is open: when the offer times out, or the day turns to
 * night (or back), which changes the run and its pay, the panel is drawn again - from the offer's
 * fresh version, or as ended.
 * @param anchor an element of the panel (the timer stops when it leaves the page)
 * @param version the offer shown
 * @param fresh the offers standing now
 * @param redraw draws the panel for a version
 * @param ended draws the offer-ended panel
 */
export function watchOffer<V extends { key: number; expires: number; isFirst: boolean;
  isNight: boolean }>(anchor: HTMLElement, version: V, fresh: () => V[], redraw: (next: V) => void,
  ended: () => void): void {
  everySecond(() => {
    if (!anchor.isConnected) return false;
    if (version.isFirst) return true;
    if (version.expires && Date.now() >= version.expires) ended();
    else if (clockNow().isNight !== version.isNight) {
      const next = fresh().find((each) => each.key === version.key);
      if (next) redraw(next);
      else ended();
    } else return true;
    return false;
  });
}

/**
 * The panel for an offer that has timed out.
 * @param menu the menu context
 * @param back where BACK goes
 * @param wide a wide pane
 */
export function showOfferEnded(menu: Menu, back: () => void, wide: boolean): void {
  const panel = pane(menu, wide);
  addElement(panel, 'h2', 'OFFER ENDED');
  addElement(panel, 'div', 'THIS OFFER HAS ENDED. NEW ONES ARE ON OFFER', 'sub');
  addButton(menu, panel, '◀ BACK', back);
}

/**
 * A pre-run panel on a short wide screen: tighter spacing, the facts in two columns.
 * @param panel the pane
 * @param facts the facts list
 */
export function fitShortScreen(panel: HTMLElement, facts: HTMLElement): void {
  panel.style.cssText += ';gap:6px;padding:10px';
  facts.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;column-gap:20px;row-gap:3px';
}

/**
 * The go button and BACK: stacked, or side by side on a short wide screen (both in view).
 * @param menu the menu context
 * @param panel the pane
 * @param action the go button: its words, what it does, and (when it cannot be pressed) why not;
 *   isAsk: it can be pressed all the same, and asks about that reason
 * @param back where BACK goes
 */
export function addGoRow(menu: Menu, panel: HTMLElement,
  action: { text: string; run: () => void; blocked?: string; isAsk?: boolean },
  back: () => void): void {
  const row = isCompactMenu() ? addElement(panel, 'div', '') : panel;
  if (row !== panel) row.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:8px';
  addButton(menu, row, action.text, action.run, action.isAsk ? 'cat' : 'go',
    !!action.blocked && !action.isAsk, action.blocked);
  addButton(menu, row, '◀ BACK', back);
}

/**
 * Launches the run in the owned car.
 * @param menu the menu context
 * @param version the run
 * @param car the owned car
 */
export function startRun(menu: Menu, version: HighwayVersion, car: OwnedCar): void {
  hideMenu(menu);
  menu.api.launch(HIGHWAY_LEVEL, car.carId, { road: version.road, scenery: version.scenery, ai: 0,
    traffic: version.traffic, litter: version.litter, finish: version.finishCode,
    time: version.isFirst ? version.hour : null, levels: car.levels, tyre: setOnCar(car).tyre,
    livery: storyDress(menu, car.carId, car.id) ?? undefined,
    story: { carUid: car.id, version } });
}

/**
 * The runs on offer, one button each (name, length, pay, time left); a tap opens its pre-run
 * panel. A run you quit stays here, free to run again, until it times out.
 * @param menu the menu context
 * @param back EVENTS again
 */
export function showHighwayRun(menu: Menu, back: () => void): void {
  const list = offers();
  if (list.length === 1) {
    openRun(menu, list[0], back);
    return;
  }
  const compact = isCompactMenu(), panel = pane(menu, compact);
  fitOfferList(panel);
  addElement(panel, 'h2', 'HIGHWAY RUNS');
  if (!list.length || !carToDrive()) {
    addElement(panel, 'div', 'YOU NEED A CAR AND YOUR DRIVING LICENCE', 'sub');
    addButton(menu, panel, '◀ BACK', back);
    return;
  }
  const rule = 'A RUN YOU QUIT STAYS TILL IT TIMES OUT; ONE YOU FINISH IS GONE';
  addElement(panel, 'div', compact ? rule + '.' : 'PICK ONE. ' + rule + ' AND A NEW ONE COMES.',
    'sub');
  const grid = offerGrid(panel, list.length);
  for (const version of list) {
    const words = () => [version.km + ' KM', 'PAYS ' + pounds(version.pay),
      timeLeft(version.expires) + ' LEFT'].join('\n');
    const card = rowButton(menu, grid, version.name, words(), () => openRun(menu, version,
      () => showHighwayRun(menu, back)), 'cat go pick');
    const note = card.querySelector('.k');
    everySecond(() => {
      if (!card.isConnected || !note) return false;
      if (Date.now() < version.expires && clockNow().isNight === version.isNight) {
        note.textContent = words();
        return true;
      }
      showHighwayRun(menu, back);
      return false;
    });
  }
  addButton(menu, panel, '◀ BACK', back);
}

/**
 * A list of offers on a short wide screen: tighter spacing, so BACK stays in view.
 * @param panel the pane
 */
export function fitOfferList(panel: HTMLElement): void {
  if (isCompactMenu()) panel.style.cssText += ';gap:6px;padding:10px';
}

// the most offer cards side by side on a short wide screen
const OFFER_COLUMNS_MAX = 3;

/**
 * The box the offer buttons go in: a column, or on a short wide screen side by side (three at
 * most in a row, so five street races take two rows).
 * @param panel the pane
 * @param count how many offers
 * @returns the box
 */
export function offerGrid(panel: HTMLElement, count: number): HTMLElement {
  const grid = addElement(panel, 'div', '');
  grid.style.cssText = 'display:grid;gap:6px;grid-template-columns:repeat('
    + (isCompactMenu() ? Math.min(count, OFFER_COLUMNS_MAX) : 1) + ',minmax(0,1fr))';
  return grid;
}

/**
 * The line of rules under a pre-run panel's facts (short on a short wide screen).
 * @param version the run
 * @param compact a short wide screen
 * @returns the words
 */
function ruleWords(version: HighwayVersion, compact: boolean): string {
  // (?onecard: the card's ENTRY row says there is no fee)
  const first = (FIX.onecard ? '' : 'NO ENTRY FEE. ') + (version.isFirst ? 'JUST SURVIVE. ' : '');
  if (compact) return first + 'RESETS ARE FREE. DAMAGE AND FINES COST.';
  if (!FIX.storycosts) {
    return first + 'RESETS ARE FREE. CRASH OUT OR GIVE UP: NO PAY, NO COST. YOUR TYRES KEEP THEIR '
      + 'WEAR.';
  }
  return first + 'RESETS ARE FREE; DAMAGE AND FINES COST, SHOWN ON THE RESULTS. BUSTED: THE RUN '
    + 'ENDS UNPAID. YOUR TYRES KEEP THEIR WEAR.';
}

/**
 * Opens a run's pre-run screen: the clear card (?onecard) or the old panel.
 * @param menu the menu context
 * @param version the run
 * @param back where BACK goes
 */
function openRun(menu: Menu, version: HighwayVersion, back: () => void): void {
  if (FIX.onecard) showOneRun(menu, version, back);
  else showRunPanel(menu, version, back);
}

/**
 * The weather of a run or street race: the forecast where its road is, for the time it starts.
 * @param version the run (or race)
 * @param seedName what it is, for the forecast's seed
 * @returns the forecast (none: the forecast is off)
 */
export const runForecast = (version: { scenery: string; key: number }, seedName: string):
RoundForecast | undefined => oneForecast(seedName + version.key, climateOf({ id: 'highway',
  scenery: version.scenery }));

/**
 * The card's one row for a run or a street race: the road, and under it the length and the time
 * of day (read again every second: a run starts at the live time).
 * @param version the run (or race)
 * @param forecast its weather
 * @returns the row
 */
export function runRow(version: HighwayVersion, forecast: RoundForecast | undefined): OneRow {
  const detail = () => (HW_SCENERY[version.scenery]?.name ?? version.scenery) + ' · ' + version.km
    + ' KM · ' + clockWords(version);
  return { label: 'R1', words: HW_ROADS[version.road]?.name ?? version.road, detail: detail(),
    live: detail, forecast, isNext: true };
}

/**
 * MORE INFO of a run: its mood and the road's traffic, its drivers, the target, the rep and the
 * time the offer lasts, then the rules.
 * @param box MORE INFO's box
 * @param car your car (every part's level, and that none is limited)
 * @param version the run
 */
function addRunMore(box: HTMLElement, version: HighwayVersion, car: OwnedCar): void {
  addElement(box, 'div', version.mood, 'sub');
  addRivalBars(addElement(box, 'div', '', 'picker'), car.levels, null);
  const facts = addElement(box, 'div', '', 'picker');
  addFact(facts, 'TRAFFIC', trafficWords(version.traffic));
  addFact(facts, 'LITTER', litterWords(version.litter));
  addDriversFact(facts, version);
  if (version.target) addFact(facts, 'TARGET', clockText(version.target));
  addFact(facts, 'REP FOR A FINISH', '+' + version.rep);
  if (version.expires) addLiveFact(facts, 'OFFER ENDS IN', () => timeLeft(version.expires));
  addElement(box, 'div', ruleWords(version, false), 'sub');
}

/**
 * The pre-run card (?onecard): the circuit event's clear card for a highway run.
 * @param menu the menu context
 * @param version the run
 * @param back where BACK goes
 * @param isMore MORE INFO is open
 */
function showOneRun(menu: Menu, version: HighwayVersion, back: () => void, isMore = false): void {
  const save = storyStore().save, key = 'r' + version.key;
  const car = carShown(save, key, carToDrive());
  if (!save || !car) {
    showRunPanel(menu, version, back);
    return;
  }
  const reason = FIX.storycosts && isLocked(car) ? carReasonOf(car) : '', forecast = runForecast(
    version, 'run');
  const panel = showOneCard(menu, { name: version.name, rows: [runRow(version, forecast)],
    grid: { entry: 'ANY CAR' }, save, car, words: reason || 'FITS', forecast, canTyre: !reason,
    money: [['ENTRY', 'NO FEE'], ['WIN', pounds(version.pay)]],
    start: { text: 'START RUN ▶', run: () => startRun(menu, version, car), blocked: reason,
      isQuiet: !!reason },
    change: changeCarOf(menu, save, car, { again: () => showOneRun(menu, version, back, isMore),
      key, reasonOf: (each) => (FIX.storycosts && isLocked(each) ? carReasonOf(each) : '') }),
    back, again: (more) => showOneRun(menu, version, back, more),
    more: (box) => addRunMore(box, version, car) }, isMore);
  watchOffer(panel, version, offers, (next) => showOneRun(menu, next, back, isMore),
    () => showOfferEnded(menu, back, true));
}

/**
 * The pre-run panel: what the run is, what it pays, and START RUN.
 * @param menu the menu context
 * @param version the run
 * @param back where BACK goes
 */
function showRunPanel(menu: Menu, version: HighwayVersion, back: () => void): void {
  const compact = isCompactMenu(), panel = pane(menu, compact), car = carToDrive();
  addElement(panel, 'h2', 'HIGHWAY RUN');
  if (car && FIX.storycosts && isLocked(car)) {
    addElement(panel, 'div',
      'THIS CAR OWES REPAIRS: REPAIR IT IN THE GARAGE, OR PICK ANOTHER CAR', 'sub');
    addButton(menu, panel, '◀ BACK', back);
    return;
  }
  if (!car) {
    addElement(panel, 'div', 'YOU NEED A CAR AND YOUR DRIVING LICENCE', 'sub');
    addButton(menu, panel, '◀ BACK', back);
    return;
  }
  addElement(panel, 'div', version.name + ' · ' + version.mood, 'sub');
  const box = addElement(panel, 'div', '', 'picker');
  if (compact) fitShortScreen(panel, box);
  const row = ROSTER.find((each) => each.id === car.carId);
  addFact(box, 'CAR', row ? row.name : car.carId);
  addFact(box, 'LENGTH', version.km + ' KM');
  addFact(box, 'ROAD', (HW_ROADS[version.road]?.name ?? version.road) + ' · '
    + (HW_SCENERY[version.scenery]?.name ?? version.scenery));
  addFact(box, 'TRAFFIC', trafficWords(version.traffic));
  addFact(box, 'LITTER', litterWords(version.litter));
  addDriversFact(box, version);
  addLiveFact(box, 'TIME OF DAY', () => timeOfDayWords(version));
  if (version.target) addFact(box, 'TARGET', clockText(version.target));
  addFact(box, 'PAYS WHEN YOU FINISH', pounds(version.pay));
  addFact(box, 'REP FOR A FINISH', '+' + version.rep);
  if (version.expires) addLiveFact(box, 'OFFER ENDS IN', () => timeLeft(version.expires));
  watchOffer(box, version, offers, (next) => showRunPanel(menu, next, back),
    () => showOfferEnded(menu, back, compact));
  addElement(panel, 'div', ruleWords(version, compact), 'sub');
  addGoRow(menu, panel, { text: 'START RUN ▶', run: () => startRun(menu, version, car) }, back);
}
