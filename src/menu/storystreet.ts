// menu/storystreet.ts - THE STREET RACE OFFERS (?streetraces; story/streetrace.ts): the STREET
// RACE card in EVENTS, the list of up to three offers (five with ?earlyevents), and the pre-race
// panel (rivals and their tier, length, road, the declared paid places and their prizes, the entry
// fee, rep by place) with START RACE, which takes the fee once, then launches in YOUR OWNED CAR
// against the rivals.
import { addButton, addElement } from './widgets.ts';
import { hideMenu } from '../menu.ts';
import { addDriversFact, addFact, addGoRow, addLiveFact, carToDrive, fitOfferList,
  fitShortScreen, offerGrid, runForecast, runRow, showOfferEnded, timeOfDayWords,
  watchOffer } from './storyhwrun.ts';
import { showOneCard } from './onecard.ts';
import { changeCarOf } from './pickcar.ts';
import { carShown } from './carflick.ts';
import { addRivalBars } from './limitbars.ts';
import { addCashFact } from './clearcards.ts';
import { classLabel } from '../carclass.ts';
import { LEVEL_MAX, stockLevels } from '../carlevels.ts';
import { rankWords } from '../story/ranks.ts';
import { MENU_COL } from './palette.ts';
import { isCompactMenu } from './panelrow.ts';
import { offerCount, pane, rowButton } from './storyscreens.ts';
import { pounds } from './storystrip.ts';
import { addChallengeRows } from './challengecard.ts';
import { autoSave, storyStore } from '../story/store.ts';
import { clockNow } from '../story/hwclock.ts';
import { litterWords, trafficWords } from '../story/highwayrun.ts';
import { specReason, stateOf, streetTune, takeFee } from '../story/streetrace.ts';
import { racesNow } from '../story/elusive.ts';
import { rivalLine, startSlotByRep } from '../story/gridplace.ts';
import { addRepMark, lowerReason } from './rowmark.ts';
import { RUNG_START, bandKeyOf, gateRepOf } from '../story/eventladder.ts';
import { blendStreet, streetPoints, streetRanks } from '../story/fieldblend.ts';
import { classMates, racingClassOf } from '../carclass.ts';
import { classAdviceOf } from './raceadvice.ts';
import type { Advice } from './raceadvice.ts';
import { classTops } from '../story/events.ts';
import type { RoundForecast } from '../story/forecast.ts';
import { FIX } from '../core/fixes.ts';
import { everySecond } from './pauseclock.ts';
import { carReasonOf, isLocked } from '../story/runcosts.ts';
import { setOnCar } from '../story/tyrebuy.ts';
import { storyDress } from './storycars.ts';
import { ROSTER } from '../cars.ts';
import { HW_ROADS, HW_SCENERY } from '../highway/presets.ts';
import type { Menu } from '../menu.ts';
import type { AiTune } from '../ai/tune.ts';
import type { AiFront, AiUp } from '../game/aiupgrades.ts';
import type { StreetVersion } from '../story/streetrace.ts';
import type { OwnedCar } from '../story/save.ts';

// the endless highway's level id, and the story difficulties in the AI's order (mobile .. real)
const HIGHWAY_LEVEL = 'highway';
const DIFF_ORDER = ['mobile', 'game', 'realish', 'rich', 'real'];

/** @returns the offers standing now (none without a save) */
function offers(): StreetVersion[] {
  const save = storyStore().save;
  return save ? racesNow(Date.now(), save, clockNow()) : [];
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

/**
 * @param version the race
 * @returns the class a car must be in, in capitals ("OPEN" for any)
 */
function specWords(version: StreetVersion): string {
  return (version.spec || 'OPEN').toUpperCase();
}

/**
 * An offer card's lines, one fact each: the field and its paid places, the length, the class,
 * the entry fee and the winner's prize.
 * @param version the race
 * @returns the lines, one per \n
 */
function cardNote(version: StreetVersion): string {
  return [version.rivals + ' RIVALS · ' + paidWords(version),
    version.km + ' KM · ' + specWords(version) + ' CLASS', 'ENTRY ' + pounds(version.fee),
    'WIN ' + pounds(version.pay)].join('\n');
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
  const reason = !hasLicence ? 'NEEDS LICENCE' : gateRepOf(save) < RUNG_START ? 'REP ' + RUNG_START
    : carReasonOf(car);
  const note = list.length && hasLicence ? offerCount(list.length, 'RACE',
    list.map((each) => each.pay)) : 'ENTRY FEE · PRIZES BY PLACE';
  const row = rowButton(menu, panel, 'STREET RACES', note, () => showStreetOffers(menu, back),
    'cat go', reason);
  lowerReason(row);
  addRepMark(row, RUNG_START, gateRepOf(save));
}

/**
 * The list of the offers standing: each a button with its field, length, fee and prize.
 * @param menu the menu context
 * @param back EVENTS again
 */
export function showStreetOffers(menu: Menu, back: () => void): void {
  const panel = pane(menu, true);
  fitOfferList(panel);
  addElement(panel, 'h2', 'STREET RACES');
  addElement(panel, 'div', 'PICK ONE. THE FEE IS PAID ONCE; THE OFFERS CHANGE EVERY FEW HOURS.',
    'sub');
  // (?challenges: the locals' street challenges first)
  if (FIX.challenges) {
    addChallengeRows(menu, panel, { name: 'STREET RACES', slug: 'street', events: [],
      firstRep: RUNG_START }, () => showStreetOffers(menu, back));
  }
  const car = carToDrive(), list = offers();
  const reasons = list.map((version) => (car ? specReason(version, car.carId, car.levels) : ''));
  if (car && reasons.every((why) => why)) addElement(panel, 'div', 'NO OFFER FITS THIS CAR: PICK '
    + 'ANOTHER OF YOUR CARS IN THE GARAGE', 'sub');
  const grid = offerGrid(panel, list.length);
  for (const version of list) {
    const why = reasons[list.indexOf(version)];
    const card = rowButton(menu, grid, version.name, cardNote(version),
    () => showStreetRace(menu, version, () => showStreetOffers(menu, back)), 'cat go pick', why);
    // (a locked card's reason is its own last line, not a tag beside the text)
    lowerReason(card);
  }
  addButton(menu, panel, '◀ BACK', back);
  // (the list changes under you as a race's time comes or goes)
  const keysOf = (races: StreetVersion[]) => races.map((each) => each.key).join();
  const shown = keysOf(list);
  everySecond(() => {
    if (!panel.isConnected) return false;
    if (keysOf(offers()) === shown) return true;
    showStreetOffers(menu, back);
    return false;
  });
}

/** What ?allblend changes of a launch. */
interface GradedLaunch { aiTune?: AiTune; aiFront?: AiFront; aiUp?: AiUp; aiPool?: string[];
  aiLine?: number[] }

/**
 * The race's field, graded (?allblend), in the class your car races in.
 * @param version the race
 * @param diff the difficulty, 0..4
 * @param car the owned car
 * @returns its drivers and cars (the switch is off: nothing)
 */
function gradedField(version: StreetVersion, diff: number, car: OwnedCar): GradedLaunch {
  const raced = racingClassOf(car.carId, car.levels), { key, rivals, rampRep, tune } = version;
  if (!FIX.allblend || !tune || !raced) return {};
  const graded = blendStreet({ key, rivals, rampRep, tune }, diff,
    classMates(car.carId, car.levels), bandKeyOf(raced));
  // (a rally or RX class's cars race at their class's own build: they are left at it)
  const aiTune = graded.tune, isRoad = raced.family === 'road';
  // (the better the rival, the further back)
  const line = FIX.statlimits && FIX.repgrid
    ? { aiLine: rivalLine(streetPoints({ key, rivals, rampRep }), key) } : {};
  if (!version.upgraded) {
    return isRoad ? { aiTune, ...line, aiFront: graded.front, aiPool: graded.front.pool }
      : { aiTune, ...line };
  }
  // (a race whose rivals are built as your car is keeps those builds, inside the class)
  return { aiTune, ...line, aiUp: isRoad ? { ...version.upgraded, inClass: true } : undefined };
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
    livery: storyDress(menu, car.carId, car.id) ?? undefined,
    aiUp: version.upgraded,
    ...gradedField(version, diff, car),
    ...(FIX.repgrid ? { gridSlot: startSlotByRep('street', save.rep, version.rivals,
      version.key) } : {}),
    story: { carUid: car.id, version } });
  return true;
}

/**
 * The exact prizes: first place and the last paid place (on a short wide screen's narrow column
 * the last place goes without its words).
 * @param version the race
 * @returns e.g. "1ST £1,000 · LAST PAID (P11) £285"
 */
function prizeWords(version: StreetVersion): string {
  const first = '1ST ' + pounds(version.ladder[0]);
  if (version.paidPlaces < 2) return first;
  const place = 'P' + version.paidPlaces, prize = pounds(version.ladder[version.paidPlaces - 1]);
  // (the last place's words stay together: a narrow phone wraps them whole)
  const last = isCompactMenu() ? place + ' ' + prize : 'LAST PAID (' + place + ') ' + prize;
  return first + ' · ' + last.replace(/ /g, '\u00a0');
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
  addFact(box, 'CLASS', specWords(version));
  addFact(box, 'LENGTH', version.km + ' KM');
  addFact(box, 'ROAD', (HW_ROADS[version.road]?.name ?? version.road) + ' · '
    + (HW_SCENERY[version.scenery]?.name ?? version.scenery));
  addFact(box, 'TRAFFIC', trafficWords(version.traffic) + ' · LITTER ' + litterWords(
    version.litter));
  addDriversFact(box, version);
  addLiveFact(box, 'TIME OF DAY', () => timeOfDayWords(version));
  addFact(box, 'PAID PLACES', paidWords(version));
  addFact(box, 'PRIZES', prizeWords(version));
  addFact(box, 'ENTRY', paid ? 'PAID: RE-RACE FREE' : pounds(version.fee));
  addFact(box, 'REP', '1ST +' + version.repLadder[0] + ' · LAST ' + version.repLadder[
    version.repLadder.length - 1]);
}

/**
 * The levels the rivals usually race at in your car's class: the stock levels of its cars, and the
 * steps a race builds them up by.
 * @param version the race
 * @param car your car
 * @returns ENGINE and BODY, or null when the class's cars have no stock levels
 */
function rivalLevels(version: StreetVersion, car: OwnedCar):
Record<'engine' | 'body', number> | null {
  const stocks = classMates(car.carId, car.levels).map((model) => stockLevels(model))
    .filter((levels) => !!levels);
  if (!stocks.length) return null;
  const level = (stat: 'engine' | 'body') => Math.min(LEVEL_MAX, Math.round(stocks.reduce(
    (sum, each) => sum + each![stat], 0) / stocks.length) + (version.upgraded?.steps ?? 0));
  return { engine: level('engine'), body: level('body') };
}

/**
 * The advice of a street race's card (?raceadvice): the tyres, and the parts with room before the
 * car leaves the race's class, up to the level the rivals usually have (all four parts with
 * ?statlimits, else ENGINE and BODY, as MORE INFO tells).
 * @param version the race
 * @param car your car
 * @param forecast the race's forecast
 * @returns the lines, or undefined when the switch is off
 */
function streetAdviceOf(version: StreetVersion, car: OwnedCar, forecast?: RoundForecast):
Advice | undefined {
  if (!FIX.raceadvice) return undefined;
  const rivals = version.rivals ? rivalLevels(version, car) : null;
  const tops = FIX.statlimits ? classTops(classMates(car.carId, car.levels), version.rampRep)
    : rivals;
  return classAdviceOf({ forecast, tyreId: setOnCar(car).tyre, levels: car.levels,
    rivalTop: version.rivals && tops ? tops : {} },
  (levels) => !specReason(version, car.carId, levels), !isLocked(car));
}

/**
 * The class box of MORE INFO: yours and the race's, what the class allows (a street race limits by
 * class, not by level, so no limit is drawn), and your levels against the rivals'.
 * @param box MORE INFO's box
 * @param version the race
 * @param car your car
 */
function addClassBlock(box: HTMLElement, version: StreetVersion, car: OwnedCar): void {
  const facts = addElement(box, 'div', '', 'picker'), own = racingClassOf(car.carId, car.levels);
  const ownWords = own ? classLabel(own).toUpperCase() : 'NO CLASS';
  // (the CARS row on top says the race's class: only yours is told here, when it differs)
  if (version.specIndex >= 0 && ownWords !== specWords(version)) {
    addFact(facts, 'YOUR CLASS', ownWords);
  }
  addRivalBars(facts, car.levels, version.rivals ? rivalLevels(version, car) : null);
}

/**
 * MORE INFO of a street race: the class and the bars, the rest of the prizes, the rep, the road's
 * traffic and drivers, the fee's rule.
 * @param box MORE INFO's box
 * @param version the race
 * @param car your car
 */
function addStreetMore(box: HTMLElement, version: StreetVersion, car: OwnedCar): void {
  addElement(box, 'div', version.mood, 'sub');
  addClassBlock(box, version, car);
  const facts = addElement(box, 'div', '', 'picker');
  addFact(facts, 'PAID PLACES', paidWords(version));
  if (version.paidPlaces > 1) {
    addCashFact(facts, 'LAST PAID (P' + version.paidPlaces + ')', pounds(version.ladder[
      version.paidPlaces - 1]));
  }
  addFact(facts, 'REP', '1ST +' + version.repLadder[0] + ' · LAST ' + version.repLadder[
    version.repLadder.length - 1]);
  addFact(facts, 'TRAFFIC', trafficWords(version.traffic) + ' · LITTER ' + litterWords(
    version.litter));
  // (the ranks on top say who the rivals are: DRIVERS would disagree with them)
  if (!(FIX.allblend && version.tune)) addDriversFact(facts, version);
  addElement(box, 'div', isCompactMenu() ? 'THE FEE IS PAID ONCE. QUITTING KEEPS THE OFFER.'
    : 'THE FEE IS PAID ONCE, NO REFUND. QUITTING KEEPS THE OFFER. IF THEY GET AWAY THE RACE '
    + 'ENDS UNPAID: RESTART INSTEAD. DAMAGE AND FINES COST.', 'sub');
}

/**
 * The pre-race card (?onecard): the circuit event's clear card for a street race.
 * @param menu the menu context
 * @param version the race
 * @param back the list again
 * @param isMore MORE INFO is open
 */
function showOneStreet(menu: Menu, version: StreetVersion, back: () => void,
  isMore: boolean): void {
  const save = storyStore().save!, key = 's' + version.key;
  const car = carShown(save, key, carToDrive())!, paid = stateOf(save).paid.includes(
    version.key);
  const forecast = runForecast(version, 'street'), why = specReason(version, car.carId,
    car.levels) || carReasonOf(car);
  const short = !paid && save.money < version.fee
    ? 'NEED\u00a0' + pounds(version.fee - save.money) : '';
  const ranks = FIX.allblend && version.tune && version.rivals
    ? rankWords(streetRanks(version)) : version.tier;
  const panel = showOneCard(menu, { name: version.name, rows: [runRow(version, forecast)],
    grid: { entry: version.specIndex < 0 ? 'ANY CAR' : specWords(version),
      ...(version.rivals ? { cars: version.rivals + 1, rivals: ranks } : {}) }, save, car,
    words: why || 'FITS', forecast, canTyre: !isLocked(car),
    advice: streetAdviceOf(version, car, forecast),
    tip: why && specReason(version, car.carId, car.levels) ? { words: 'THIS RACE: ' + specWords(
      version) + ' CLASS', colour: MENU_COL.gold } : undefined,
    money: [['ENTRY', paid ? 'PAID: RE-RACE FREE' : pounds(version.fee)],
      ['WIN', pounds(version.ladder[0])]],
    start: { text: 'START RACE ▶', run: () => startRace(menu, version, car),
      blocked: why || short, isQuiet: !!why },
    change: changeCarOf(menu, save, car, { again: () => showOneStreet(menu, version, back, isMore),
      key, reasonOf: (each) => specReason(version, each.carId, each.levels) || carReasonOf(each) }),
    back, again: (more) => showOneStreet(menu, version, back, more),
    more: (box) => addStreetMore(box, version, car) }, isMore);
  watchOffer(panel, version, offers, (next) => showOneStreet(menu, next, back, isMore),
    () => showOfferEnded(menu, back, true));
}

/**
 * The pre-race panel: the field, the road, the declared prizes, the fee, the rep.
 * @param menu the menu context
 * @param version the race
 * @param back the list again
 */
export function showStreetRace(menu: Menu, version: StreetVersion, back: () => void): void {
  if (FIX.onecard && storyStore().save && carToDrive()) {
    showOneStreet(menu, version, back, false);
    return;
  }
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
  watchOffer(facts, version, offers, (next) => showStreetRace(menu, next, back),
    () => showOfferEnded(menu, back, true));
  addElement(panel, 'div', compact ? 'THE FEE IS PAID ONCE. QUITTING KEEPS THE OFFER.'
    : 'THE FEE IS PAID ONCE, NO REFUND. QUITTING KEEPS THE OFFER. IF THEY GET AWAY THE RACE '
    + 'ENDS UNPAID: RESTART INSTEAD. DAMAGE AND FINES COST.', 'sub');
  const blocked = isLocked(car) ? 'CAR DAMAGED' : !paid && save.money < version.fee
    ? 'NEED ' + pounds(version.fee - save.money) : '';
  addGoRow(menu, panel, { text: 'START RACE ▶', run: () => startRace(menu, version, car), blocked },
    back);
}
