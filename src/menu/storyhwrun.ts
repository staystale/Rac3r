// menu/storyhwrun.ts - THE HIGHWAY RUN OFFER (?storymoney; story/highwayrun.ts): the card in EVENTS
// that is always there, and the pre-run panel: today's version (name and mood, length, traffic,
// litter, time of day, the pay) and START RUN, which launches the run in YOUR OWNED CAR - its
// levels, its fitted tyre set and that set's wear, its paint. No entry fee; the pay is shown before
// you go; resets are free (every Story event: only damage costs).
import { addButton, addElement } from './widgets.ts';
import { hideMenu } from '../menu.ts';
import { homeCar } from './storycars.ts';
import { offerCount, pane, rowButton } from './storyscreens.ts';
import { isCompactMenu } from './panelrow.ts';
import { driversWords } from '../ai/trafficStyle.ts';
import { pounds } from './storystrip.ts';
import { MENU_COL } from './palette.ts';
import { storyStore } from '../story/store.ts';
import { storyLivery } from '../story/stickerdeals.ts';
import { clockNow } from '../story/hwclock.ts';
import { clockText } from '../story/hwbonus.ts';
import { hourText } from '../world/clock.ts';
import { litterWords, offersNow, trafficWords } from '../story/highwayrun.ts';
import { ownedOfModel } from '../story/upgradebuy.ts';
import { setOnCar } from '../story/tyrebuy.ts';
import { isLocked } from '../story/runcosts.ts';
import { FIX } from '../core/fixes.ts';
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
 * @returns e.g. "3H 20M"
 */
function timeLeft(expires: number): string {
  const minutes = Math.max(0, Math.ceil((expires - Date.now()) / 60000));
  return Math.floor(minutes / 60) + 'H ' + String(minutes % 60).padStart(2, '0') + 'M';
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
  const reason = !hasLicence ? 'NEEDS LICENCE' : !carToDrive() ? 'NEEDS A CAR'
    : FIX.storycosts && isLocked(carToDrive()) ? 'CAR DAMAGED' : '';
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
export function addFact(box: HTMLElement, name: string, value: string): void {
  const row = addElement(box, 'div', '', 'prow');
  addElement(row, 'div', name).style.cssText = 'flex:1;font-size:12px';
  addElement(row, 'div', value).style.cssText = 'font-size:12px;color:' + MENU_COL.good;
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
 * @param action the go button: its words, what it does, and (when it cannot be pressed) why not
 * @param back where BACK goes
 */
export function addGoRow(menu: Menu, panel: HTMLElement,
  action: { text: string; run: () => void; blocked?: string }, back: () => void): void {
  const row = isCompactMenu() ? addElement(panel, 'div', '') : panel;
  if (row !== panel) row.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:8px';
  addButton(menu, row, action.text, action.run, 'go', !!action.blocked, action.blocked);
  addButton(menu, row, '◀ BACK', back);
}

/**
 * Launches the run in the owned car.
 * @param menu the menu context
 * @param version the run
 * @param car the owned car
 */
function startRun(menu: Menu, version: HighwayVersion, car: OwnedCar): void {
  hideMenu(menu);
  menu.api.launch(HIGHWAY_LEVEL, car.carId, { road: version.road, scenery: version.scenery, ai: 0,
    traffic: version.traffic, litter: version.litter, finish: version.finishCode,
    time: version.isFirst ? version.hour : null, levels: car.levels, tyre: setOnCar(car).tyre,
    livery: storyLivery((menu.profile.livery || {})[car.carId], storyStore().save) ?? undefined,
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
    showRunPanel(menu, list[0], back);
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
    rowButton(menu, grid, version.name, [version.km + ' KM', 'PAYS ' + pounds(version.pay),
      timeLeft(version.expires) + ' LEFT'].join('\n'), () => showRunPanel(menu, version,
      () => showHighwayRun(menu, back)), 'cat go pick');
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

/**
 * The box the offer buttons go in: a column, or on a short wide screen side by side.
 * @param panel the pane
 * @param count how many offers
 * @returns the box
 */
export function offerGrid(panel: HTMLElement, count: number): HTMLElement {
  const grid = addElement(panel, 'div', '');
  grid.style.cssText = 'display:grid;gap:6px;grid-template-columns:repeat('
    + (isCompactMenu() ? count : 1) + ',minmax(0,1fr))';
  return grid;
}

/**
 * The line of rules under a pre-run panel's facts (short on a short wide screen).
 * @param version the run
 * @param compact a short wide screen
 * @returns the words
 */
function ruleWords(version: HighwayVersion, compact: boolean): string {
  const first = 'NO ENTRY FEE. ' + (version.isFirst ? 'JUST SURVIVE. ' : '');
  if (compact) return first + 'RESETS ARE FREE. DAMAGE AND FINES COST.';
  if (!FIX.storycosts) {
    return first + 'RESETS ARE FREE. CRASH OUT OR GIVE UP: NO PAY, NO COST. YOUR TYRES KEEP THEIR '
      + 'WEAR.';
  }
  return first + 'RESETS ARE FREE; DAMAGE AND FINES COST, SHOWN ON THE RESULTS. BUSTED: THE RUN '
    + 'ENDS UNPAID. YOUR TYRES KEEP THEIR WEAR.';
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
    addElement(panel, 'h2', 'HIGHWAY RUN');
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
  addFact(box, 'TIME OF DAY', (version.isNight ? 'NIGHT ' : 'DAY ') + hourText(version.hour));
  if (version.target) addFact(box, 'TARGET', clockText(version.target));
  addFact(box, 'PAYS WHEN YOU FINISH', pounds(version.pay));
  addFact(box, 'REP FOR A FINISH', '+' + version.rep);
  if (version.expires) addFact(box, 'OFFER ENDS IN', timeLeft(version.expires));
  addElement(panel, 'div', ruleWords(version, compact), 'sub');
  addGoRow(menu, panel, { text: 'START RUN ▶', run: () => startRun(menu, version, car) }, back);
}
