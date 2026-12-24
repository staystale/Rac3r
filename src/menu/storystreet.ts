// menu/storystreet.ts - THE STREET RACE OFFERS (?streetraces; story/streetrace.ts): the STREET
// RACE card in EVENTS, the list of up to three offers, and the pre-race panel (rivals and their
// tier, length, road, the declared paid places and their prizes, the entry fee, rep by place) with
// START RACE, which takes the fee once, then launches in YOUR OWNED CAR against the rivals.
import { addButton, addElement } from './widgets.ts';
import { FIX } from '../core/fixes.ts';
import { hideMenu } from '../menu.ts';
import { addDriversFact, addFact, addGoRow, carToDrive, fitShortScreen } from './storyhwrun.ts';
import { isCompactMenu } from './panelrow.ts';
import { offerCount, pane, rowButton } from './storyscreens.ts';
import { pounds } from './storystrip.ts';
import { autoSave, storyStore } from '../story/store.ts';
import { clockNow } from '../story/hwclock.ts';
import { hourText } from '../world/clock.ts';
import { litterWords, trafficWords } from '../story/highwayrun.ts';
import { specReason, stateOf, streetOffers, streetTune, takeFee } from '../story/streetrace.ts';
import { isLocked } from '../story/runcosts.ts';
import { setOnCar } from '../story/tyrebuy.ts';
import { ROSTER } from '../cars.ts';
import { HW_ROADS, HW_SCENERY } from '../highway/presets.ts';
import type { Menu } from '../menu.ts';
import type { StreetVersion } from '../story/streetrace.ts';
import type { OwnedCar } from '../story/save.ts';

// the endless highway's level id, and the story difficulties in the AI's order (mobile .. real)
const HIGHWAY_LEVEL = 'highway';
const DIFF_ORDER = ['mobile', 'game', 'realish', 'rich', 'real'];

/** @returns the offers standing now (none without a save) */
function offers(): StreetVersion[] {
  const save = storyStore().save;
  return save ? streetOffers(Date.now(), save, clockNow()) : [];
}

/**
 * The declared paid places in words ("TOP 3 OF 8", "ALL 6 PAID").
 * @param version the race
 * @returns the words
 */
function paidWords(version: StreetVersion): string {
  const field = version.rivals + 1;
  return version.paidPlaces >= field ? 'ALL PAID' : 'TOP ' + version.paidPlaces + ' OF ' + field
    + ' PAID';
}

// the most characters the race line takes on a phone's card before it would wrap
const RACE_LINE_CHARS = 37;

/**
 * The race line of an offer's card: the field, the length and the class (the word CLASS only
 * while the line still fits one line).
 * @param version the race
 * @returns the line
 */
function raceLine(version: StreetVersion): string {
  const base = version.rivals + ' RIVALS · ' + version.km + ' KM · ' + (version.spec || 'OPEN');
  return base.length + 6 <= RACE_LINE_CHARS ? base + ' CLASS' : base;
}

/**
 * An offer card's lines: the race, the money, with ?careerramp the entry and the field's words
 * on a line of their own (the prizes there run to six figures).
 * @param version the race
 * @returns the lines, one per \n
 */
function cardNote(version: StreetVersion): string {
  const win = 'WIN ' + pounds(version.pay) + ' · ' + paidWords(version);
  const entry = 'ENTRY ' + pounds(version.fee);
  return raceLine(version) + '\n' + (FIX.careerramp ? win + '\n' + entry + ' · ' + version.tier
    : win + ' · ' + entry);
}

/**
 * The STREET RACES card in EVENTS: how many offers stand and the winners' prizes; locked with the
 * reason until you hold the driving licence and a car that owes nothing.
 * @param menu the menu context
 * @param panel the EVENTS pane
 * @param back EVENTS again (where BACK goes)
 */
export function addStreetCard(menu: Menu, panel: HTMLElement, back: () => void): void {
  const save = storyStore().save, list = offers();
  const hasLicence = !!save?.licences.includes('driving'), car = carToDrive();
  const reason = !hasLicence ? 'NEEDS LICENCE' : !car ? 'NEEDS A CAR' : isLocked(car)
    ? 'CAR DAMAGED' : '';
  const note = list.length && hasLicence ? offerCount(list.length, 'RACE',
    list.map((each) => each.pay)) : 'ENTRY FEE · PRIZES BY PLACE';
  rowButton(menu, panel, 'STREET RACES', note, () => showStreetOffers(menu, back), 'cat go',
    reason);
}

/**
 * The list of the offers standing: each a button with its field, length, fee and prize.
 * @param menu the menu context
 * @param back EVENTS again
 */
export function showStreetOffers(menu: Menu, back: () => void): void {
  const panel = pane(menu, true);
  addElement(panel, 'h2', 'STREET RACES');
  addElement(panel, 'div', 'PICK ONE. THE FEE IS PAID ONCE; THE OFFERS CHANGE EVERY FEW HOURS.',
    'sub');
  const car = carToDrive(), list = offers();
  const reasons = list.map((version) => (car ? specReason(version, car.carId, car.levels) : ''));
  if (car && reasons.every((why) => why)) addElement(panel, 'div', 'NO OFFER FITS THIS CAR: PICK '
    + 'ANOTHER OF YOUR CARS IN THE GARAGE', 'sub');
  for (const version of list) {
    const why = reasons[list.indexOf(version)];
    const card = rowButton(menu, panel, version.name, cardNote(version),
    () => showStreetRace(menu, version, () => showStreetOffers(menu, back)), 'cat go pick', why);
    // (a locked card's reason is its own last line, not a tag beside the text)
    const tag = card.querySelector('.tag'), text = card.querySelector('.tx');
    if (tag && text) text.appendChild(tag);
  }
  addButton(menu, panel, '◀ BACK', back);
}

/**
 * Launches the race in the owned car, the fee taken first (once).
 * @param menu the menu context
 * @param version the race
 * @param car the owned car
 * @returns the race started (false: the fee could not be paid)
 */
function startRace(menu: Menu, version: StreetVersion, car: OwnedCar): boolean {
  const save = storyStore().save;
  if (!save || !takeFee(save, version)) return false;
  autoSave();
  const diff = Math.max(0, DIFF_ORDER.indexOf(save.diff));
  hideMenu(menu);
  menu.api.launch(HIGHWAY_LEVEL, car.carId, { road: version.road, scenery: version.scenery,
    ai: version.rivals, diff, aiCars: 'class',
    aiTune: version.tune ?? streetTune(diff, save.rep),
    traffic: version.traffic, litter: version.litter, finish: version.finishCode, time: null,
    levels: car.levels, tyre: setOnCar(car).tyre,
    livery: (menu.profile.livery || {})[car.carId], story: { carUid: car.id, version } });
  return true;
}

/**
 * The facts of a race: the field, class, road, declared prizes, fee and rep.
 * @param box the facts list
 * @param version the race
 * @param car the car you would race
 * @param paid the fee was paid for this offer already
 */
function addRaceFacts(box: HTMLElement, version: StreetVersion, car: OwnedCar, paid: boolean) {
  const row = ROSTER.find((each) => each.id === car.carId);
  addFact(box, 'CAR', row ? row.name : car.carId);
  addFact(box, 'RIVALS', version.rivals + ' · ' + version.tier);
  addFact(box, 'CLASS', version.spec || 'OPEN');
  addFact(box, 'LENGTH', version.km + ' KM');
  addFact(box, 'ROAD', (HW_ROADS[version.road]?.name ?? version.road) + ' · '
    + (HW_SCENERY[version.scenery]?.name ?? version.scenery));
  addFact(box, 'TRAFFIC', trafficWords(version.traffic) + ' · LITTER ' + litterWords(
    version.litter));
  addDriversFact(box, version);
  addFact(box, 'TIME OF DAY', (version.isNight ? 'NIGHT ' : 'DAY ') + hourText(version.hour));
  addFact(box, 'PAID PLACES', paidWords(version));
  addFact(box, 'PRIZES', version.ladder.slice(0, 3).map((prize, i) => (i + 1) + ': '
    + pounds(prize)).join('  ') + (version.paidPlaces > 3 ? '  ... LAST PAID: '
    + pounds(version.ladder[version.paidPlaces - 1]) : ''));
  addFact(box, 'ENTRY', paid ? 'PAID: RE-RACE FREE' : pounds(version.fee));
  addFact(box, 'REP', '1ST +' + version.repLadder[0] + ' · LAST ' + version.repLadder[
    version.repLadder.length - 1]);
}

/**
 * The pre-race panel: the field, the road, the declared prizes, the fee, the rep.
 * @param menu the menu context
 * @param version the race
 * @param back the list again
 */
export function showStreetRace(menu: Menu, version: StreetVersion, back: () => void): void {
  const panel = pane(menu, true), save = storyStore().save, car = carToDrive();
  addElement(panel, 'h2', version.name);
  addElement(panel, 'div', version.mood, 'sub');
  if (!save || !car) {
    addElement(panel, 'div', 'YOU NEED A CAR AND YOUR DRIVING LICENCE', 'sub');
    addButton(menu, panel, '◀ BACK', back);
    return;
  }
  const paid = stateOf(save).paid.includes(version.key);
  const facts = addElement(panel, 'div', '', 'picker'), compact = isCompactMenu();
  // (a short wide screen: the facts in two columns and the buttons side by side, so START RACE
  // and BACK stay in view)
  if (compact) fitShortScreen(panel, facts);
  addRaceFacts(facts, version, car, paid);
  addElement(panel, 'div', compact ? 'THE FEE IS PAID ONCE. QUITTING KEEPS THE OFFER.'
    : 'THE FEE IS PAID ONCE, NO REFUND. QUITTING KEEPS THE OFFER. IF THEY GET AWAY THE RACE '
    + 'ENDS UNPAID: RESTART INSTEAD. DAMAGE AND FINES COST.', 'sub');
  const blocked = isLocked(car) ? 'CAR DAMAGED' : !paid && save.money < version.fee
    ? 'NEED ' + pounds(version.fee - save.money) : '';
  addGoRow(menu, panel, { text: 'START RACE ▶', run: () => startRace(menu, version, car), blocked },
    back);
}
