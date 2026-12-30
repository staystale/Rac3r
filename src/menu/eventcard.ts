// menu/eventcard.ts - A STORY CHAMPIONSHIP'S CARD AND ITS ROUNDS (?storyevents; story/eventrun.ts):
// the series card (round n of m, each round's venue, your places and points, the standing, the
// fee, prizes and bonus, SEASON 2 · HALF PAY, START ROUND n) in the street race cards' style, and
// the launcher of one CIRCUIT round: the fee once, then menu.api.launch in your owned car against
// the event's own pool, the laps from story/events.ts, the field dealt from event + season +
// round. Nothing is drawn while driving.
import { addButton, addElement } from './widgets.ts';
import { addEventSponsor } from './eventsponsor.ts';
import { hideMenu } from '../menu.ts';
import { askSwapCar } from './swapcar.ts';
import { addFact, addGoRow, carToDrive, fitShortScreen } from './storyhwrun.ts';
import { isCompactMenu } from './panelrow.ts';
import { pane } from './storyscreens.ts';
import { pounds } from './storystrip.ts';
import { addEventTrophy } from './trophy.ts';
import { addForecastLine, addRoundRow, roundForecasts } from './forecastrows.ts';
import { fmtTime } from '../hud/widgets.ts';
import { autoSave, storyStore } from '../story/store.ts';
import { carReasonOf } from '../story/runcosts.ts';
import { limitNotesOf } from './limitwords.ts';
import { limitsOf, noteCardOpened } from '../story/carlimits.ts';
import { carNameOf, garageReasonOf, lockedCarOf, suitableCars, swapFor, takeName,
} from '../story/eventcar.ts';
import { setOnCar } from '../story/tyrebuy.ts';
import { storyDress, switchHomeCar } from './storycars.ts';
import { rampTune } from '../story/careerramp.ts';
import { kindDialsOfField, kindsOfField } from '../story/eventmix.ts';
import type { AiTune, KindDials } from '../ai/tune.ts';
import { frontClimbAt, frontOf } from '../story/frontrunners.ts';
import { heatOf, kindsByRep, rivalDialsOfField } from '../story/rivalmix2.ts';
import { eventStyles, styleRepOf, styleWords, withStyle } from '../story/packstyle.ts';
import { blendDials, blendOfField, blendWords, isBlended, kindOfDriver, withBlendCars,
  withGradedCars } from '../story/fieldblend.ts';
import type { BlendDriver } from '../story/fieldblend.ts';
import { typesOfField } from '../rivallooks.ts';
import type { RivalLook } from '../rivallooks.ts';
import type { AiFront } from '../game/aiupgrades.ts';
import { streetTune } from '../story/streetrace.ts';
import { FIX } from '../core/fixes.ts';
import { eventGivesWarmers } from '../story/warmer.ts';
import {
  addClearButtons, addFactsBox, addRoundRows, addStopper, addTyreButton, addTyresAndUpgrades,
  addTyreStopper, adviceForEvent, clearPane,
  isClear, twoColumns, roundLaps } from './clearcards.ts';
import { addClearMore } from './clearmore.ts';
import { addFieldBox } from './onecard.ts';
import { showSeriesUpgrade } from './cardupgrade.ts';
import { changeCarOf } from './pickcar.ts';
import { carShown } from './carflick.ts';
import type { ChangeCar } from './pickcar.ts';
import type { GridInfo } from './onecard.ts';
import type { GoWords } from './clearcards.ts';
import { rivalLine, startSlotByRep } from '../story/gridplace.ts';
import { gateRepOf } from '../story/eventladder.ts';
import { ROSTER } from '../cars.ts';
import { LEVELS } from '../world/levels/index.ts';
import { LAP_METRES } from '../world/levels/laplengths.ts';
import {
  bracketWords, fitsBracket, fitsEvent, followOldSeasons, LIMIT_STATS, lockReasonOf, mixWords,
  OVER_LIMIT_WORDS, poolOf,
} from '../story/events.ts';
import {
  cardMoneyOf, dealSeedOf, eventVersionOf, finishesOf, gridSlotOf, isSeasonBeforeLimits,
  isSeasonBeforeFit, isSeasonBeforeOwn, nextSeasonOf, recordOf, standingOf, takeEventFee,
} from '../story/eventrun.ts';
import type { Menu } from '../menu.ts';
import type { OwnedCar, StorySave } from '../story/save.ts';
import type { StoryEvent } from '../story/events.ts';
import type { EventRecord } from '../story/eventsave.ts';

// (a season entered before ?statlimits is finished under the limits it was entered with)
followOldSeasons((event) => isSeasonBeforeLimits(storyStore().save, event),
  (event) => isSeasonBeforeOwn(storyStore().save, event),
  (event) => isSeasonBeforeFit(storyStore().save, event));

// the story difficulties in the AI's order (mobile .. real)
const DIFF_ORDER = ['mobile', 'game', 'realish', 'rich', 'real'];

/**
 * A venue's name for a card.
 * @param venueId a level id
 * @returns the name in capitals
 */
const venueName = (venueId: string): string => (LEVELS.find((level) => level.id === venueId)?.name
  ?? venueId).toUpperCase();

/**
 * Whether a car may take part: the bracket and a car that owes nothing.
 * @param event the event
 * @param car the car
 * @returns the reason it cannot, or ''
 */
function carReason(event: StoryEvent, car: OwnedCar | undefined): string {
  const reason = carReasonOf(car);
  // (?damagelook: the wrong class is not hidden behind the damage)
  if (!car || (reason && !FIX.damagelook)) return reason;
  if (fitsEvent(event, car.carId, car.levels)) return reason;
  return fitsBracket(event, car.carId, car.levels) ? OVER_LIMIT_WORDS : 'NO SUITABLE CAR';
}

/**
 * Why a car cannot go in an event, for the list of your cars (?onecard): not in the class, over a
 * limit with the most it may be, or damaged.
 * @param event the event
 * @param car the car
 * @returns the words, or '' when it can go
 */
function listReason(event: StoryEvent, car: OwnedCar): string {
  if (!carReason(event, car)) return '';
  if (!fitsBracket(event, car.carId, car.levels)) return 'NOT IN THIS CLASS';
  const limits = limitsOf(event, car.carId, car.levels);
  const over = LIMIT_STATS.filter((stat) => limits?.take[stat] != null)
    .map((stat) => stat.toUpperCase() + ' ' + car.levels[stat] + ', MAX ' + limits!.take[stat]);
  return over.join(' · ') || carReasonOf(car) || OVER_LIMIT_WORDS;
}

/**
 * How the car picked now stands with an event, for the card's YOUR CAR line.
 * @param event the event
 * @param car the car picked now
 * @param owned the cars in the garage
 * @returns the words
 */
function carWords(event: StoryEvent, car: OwnedCar, owned: readonly OwnedCar[]): string {
  const reason = carReason(event, car), suited = suitableCars(event, owned);
  return !reason ? 'FITS' : suited.length && !suited.includes(car) ? 'NOT FOR THIS EVENT' : reason;
}

/**
 * Why START is greyed for the car picked now: as carReason, but naming the car to pick when
 * another one in the garage suits the event.
 * @param event the event
 * @param car the car picked now
 * @param owned the cars in the garage
 * @returns the reason, or ''
 */
function startReason(event: StoryEvent, car: OwnedCar | undefined, owned: readonly OwnedCar[]):
string {
  const other = swapFor(event, car, owned);
  if (other) return 'TAP TO TAKE YOUR ' + carNameOf(other);
  return (FIX.damagelook && garageReasonOf(event, car, owned)) || carReason(event, car);
}

// the share of the ramp a field is at rep 100 on the plain line (rep / 1000)
const RAMP_PLAIN_AT_100 = 0.1;

/**
 * The AI dials of a round: the career ramp's (?careerramp; ?eventramp moves its start) or the
 * street races' plain rise, at the rep the field was dealt at; with ?eventmix each driver also
 * gets its kind from the event's mix.
 * @param event the event
 * @param diff the difficulty, 0..4
 * @param dealt the rep it was dealt at
 * @param seed the round's seed
 * @param front the field's front runners
 * @param blend ?fieldblend: the field's drivers
 * @returns the dials
 */
function tuneOfRound(event: StoryEvent, diff: number, dealt: number, seed: number,
  front: AiFront | null, blend: BlendDriver[] | null): AiTune {
  const tune = FIX.careerramp ? rampTune(diff, dealt, seed,
    (FIX.eventramp - RAMP_PLAIN_AT_100) / (1 - RAMP_PLAIN_AT_100), !!front)
    : streetTune(diff, dealt);
  // (the up-the-ladder rows deal their mix whatever ?eventmix says; today's events do not)
  const kinds: (KindDials | null)[] = blend ? blendDials(event, diff, dealt, blend)
    : FIX.rivalmix2 ? rivalDialsOfField(event, dealt, seed)
    : FIX.eventmix || event.ladder ? kindDialsOfField(event.mix, event.rivals, seed) : [];
  // (?frontrunners: these drivers ride the chosen difficulty itself; ?rivalmix2: and the heat)
  // (?allblend: they are on the blend's own climb)
  if (!blend || !FIX.allblend) front?.slots.forEach((slot) => {
    kinds[slot] = { ceiling: frontClimbAt(dealt), ...(FIX.rivalmix2 ? heatOf(event, dealt) : {}) };
  });
  const styled = withStyle(kinds, event.rivals, eventStyles(event.id, dealt));
  return styled.length ? { ...tune, kinds: styled } : tune;
}

/**
 * How good each driver of a round is, for its car's look (?rivallooks): the kinds its dials are
 * dealt from (tuneOfRound).
 * @param event the event
 * @param dealt the rep it was dealt at
 * @param seed the round's seed
 * @param front the front runners
 * @param blend ?fieldblend: the field's drivers
 * @returns the type by place
 */
const typesOfRound = (event: StoryEvent, dealt: number, seed: number, front: AiFront | null,
  blend: BlendDriver[] | null): (RivalLook | null)[] => FIX.ranklooks
  ? (blend ?? []).map((driver) => driver.rank ?? null) : typesOfField(blend
    ? blend.map(kindOfDriver) : FIX.rivalmix2 ? kindsByRep(event, dealt, seed)
    : kindsOfField(event.mix, event.rivals, seed), front?.slots ?? []);

/**
 * What a round's level adds to the launch, as Test mode runs the same level: a rallycross or folk
 * round on a joker level is the RX race (joker laps, the level's own rules); a hill climb or
 * rally stage starts you in the slot the event, season and round give (not a draw).
 * @param event the event
 * @param venue the round's level id
 * @param season the season
 * @param round the round, 0-based
 * @param rep the rep the season was dealt at
 * @returns launch options to add
 */
function roundRules(event: StoryEvent, venue: string, season: number, round: number, rep: number):
Record<string, unknown> {
  const isCross = event.kind === 'rx' || event.kind === 'folk';
  const isStage = event.kind === 'hill' || event.kind === 'rally';
  return {
    ...(isCross && LEVELS.find((level) => level.id === venue)?.joker ? { rx: true } : {}),
    ...(isStage ? { gridSlot: gridSlotOf(event.id, season, round, event.rivals) }
      : FIX.repgrid ? { gridSlot: startSlotByRep(event.ladder ? 'ladder' : 'lower', rep,
        event.rivals, dealSeedOf(event.id, season, round), event.rep) } : {}),
  };
}

/**
 * Where the rivals of a round line up: the better the driver, the further back (a stage's cars
 * leave as drawn).
 * @param event the event
 * @param seed the round's seed
 * @param blend the drivers (null: none)
 * @returns launch options to add
 */
const lineOfRound = (event: StoryEvent, seed: number, blend: BlendDriver[] | null):
{ aiLine?: number[] } => (FIX.statlimits && FIX.repgrid && blend && event.kind !== 'hill'
  && event.kind !== 'rally' ? { aiLine: rivalLine(blend.map(({ point }) => point), seed) } : {});

/**
 * Who lines up against you in the next round: the front runners, and in a blended event
 * (?fieldblend) every driver's level.
 * @param event the event
 * @param record the season's record
 * @param slot your start slot when the round gives one
 * @returns the front runners and the drivers (null: none, or the switch is off)
 */
function fieldOfRound(event: StoryEvent, record: EventRecord, slot: number | undefined):
{ front: AiFront | null; blend: BlendDriver[] | null } {
  const front = FIX.frontrunners ? frontOf(event, record.season, slot,
    FIX.rivalmix2 ? record.dealt : undefined) : null;
  if (!front || !isBlended(event)) return { front, blend: null };
  const blend = blendOfField(event, record.dealt,
    dealSeedOf(event.id, record.season, record.places.length), front.slots);
  return { front, blend };
}

/**
 * A card's words for the drivers you will meet in the next round.
 * @param event the event
 * @param record the season's record
 * @returns the words
 */
export function driverWords(event: StoryEvent, record: EventRecord): string {
  if (!isBlended(event) || !event.venues.length) return mixWords(event.mix);
  // (until the fee is paid the field is dealt at your rep now: story/eventrun.ts)
  const dealt = styleRepOf(record, storyStore().save?.rep ?? 0, event.rep);
  const round = record.places.length;
  const slot = roundRules(event, event.venues[round], record.season, round, dealt).gridSlot;
  const { blend } = fieldOfRound(event, { ...record, dealt }, slot as number | undefined);
  return blend ? blendWords(blend) : mixWords(event.mix);
}

/**
 * The column the car and facts box goes in: on a short wide screen the left one under the rounds,
 * or (?onecard, so the grid box fits above it) the right one above the buttons.
 * @param left the left column (the pane itself on an upright screen)
 * @param right the right column
 * @returns the column
 */
export const factsColumn = (left: HTMLElement, right: HTMLElement): HTMLElement =>
  (isCompactMenu() && !FIX.onecard ? left : right);

/**
 * The grid and the rivals of a circuit event under its rounds (?onecard): the cars on the grid and
 * who they are; no rivals, nothing.
 * @param panel the card's column
 * @param event the event
 * @param record the season's record
 */
export function addGridUp(panel: HTMLElement, event: StoryEvent, record: EventRecord): void {
  if (!FIX.onecard) return;
  const styles = eventStyles(event.id, styleRepOf(record, storyStore().save?.rep ?? 0, event.rep));
  const grid: GridInfo = { entry: bracketWords(event), ...(event.rivals
    ? { cars: event.rivals + 1, rivals: moreDrivers(event, record),
      ...(styles.length ? { style: styleWords(styles) } : {}) } : {}) };
  addFieldBox(panel, grid);
}

// the drivers on MORE INFO of the clear card: ?allblend, those of the next round
export const moreDrivers = (event: StoryEvent, record: EventRecord): string => (FIX.allblend
  ? driverWords(event, record) : mixWords(event.mix));

/**
 * The car a series card shows and runs, whether it is locked, and the way to change it: once a
 * round has counted the season is run in the car it was started in (?onecard), whichever car is
 * at home; before that you may pick one of your cars.
 * @param menu the menu context
 * @param card the event and the card's way back
 * @param record the season's record
 * @returns the car, the lock and CHANGE CAR
 */
function cardCar(menu: Menu, card: { event: StoryEvent; again: () => void }, record: EventRecord):
{ car: OwnedCar | undefined; isLocked: boolean; change?: ChangeCar } {
  const save = storyStore().save!, locked = FIX.onecard ? lockedCarOf(save, record) : undefined;
  if (locked || !FIX.onecard) return { car: locked ?? carToDrive(), isLocked: !!locked };
  const key = 'e' + card.event.id, car = carShown(save, key, carToDrive());
  return { car, isLocked: false, change: changeCarOf(menu, save, car, {
    reasonOf: (each) => listReason(card.event, each), again: card.again, key }) };
}

/**
 * The car between rounds: the one the season is locked to (?onecard), else the car at home.
 * @param save the save
 * @param record the season's record
 * @returns the car
 */
export const carForSeries = (save: StorySave, record: EventRecord): OwnedCar | undefined =>
  (FIX.onecard ? lockedCarOf(save, record) : undefined) ?? carToDrive();

/**
 * Launches the next round of a championship in the owned car, the fee taken first (once).
 * @param menu the menu context
 * @param event the event
 * @param car the owned car
 * @returns the round started (false: the fee could not be paid)
 */
export function startRound(menu: Menu, event: StoryEvent, car: OwnedCar): boolean {
  const save = storyStore().save;
  if (!save || !takeEventFee(save, event)) return false;
  autoSave();
  const record = recordOf(save, event.id) as EventRecord, round = record.places.length;
  // (?onecard: the season is run in this car; it locks once a round has counted)
  if (FIX.onecard && (!round || !record.carUid)) {
    record.carUid = car.id;
    autoSave();
  }
  const seed = dealSeedOf(event.id, record.season, round), venue = event.venues[round];
  const diff = Math.max(0, DIFF_ORDER.indexOf(save.diff));
  const rules = roundRules(event, venue, record.season, round, record.dealt);
  const slot = rules.gridSlot as number | undefined;
  const { front: dealt, blend } = fieldOfRound(event, record, slot);
  const front = !dealt || !blend ? dealt : FIX.allblend
    ? withGradedCars(event, dealt, blend, record.dealt) : withBlendCars(event, dealt, blend);
  hideMenu(menu);
  menu.api.launch(venue, car.carId, { ai: event.rivals, diff, aiCars: 'class',
    ...rules,
    ...lineOfRound(event, seed, blend),
    aiTune: tuneOfRound(event, diff, record.dealt, seed, front, blend),
    ...(front ? { aiFront: front } : {}),
    ...(FIX.rivallooks ? { aiTypes: typesOfRound(event, record.dealt, seed, front, blend) } : {}),
    laps: roundLaps(event, round),
    time: event.hour ?? null,
    levels: car.levels, tyre: setOnCar(car).tyre,
    livery: storyDress(menu, car.carId, car.id) ?? undefined,
    aiPool: front?.pool ?? poolOf(event), dealSeed: seed,
    story: { carUid: car.id, version: eventVersionOf(event, round, record) } });
  return true;
}

/**
 * One fact row whose label stays on one line (the value wraps instead).
 * @param box the facts list
 * @param name the label
 * @param value the words
 * @returns the value's element
 */
export function addRow(box: HTMLElement, name: string, value: string): HTMLElement {
  const words = addFact(box, name, value), label = words.previousElementSibling as HTMLElement;
  label.style.whiteSpace = 'nowrap';
  label.style.flexShrink = '0';
  return words;
}

/**
 * The rounds: each one's venue and laps, and for a round done its place and points.
 * @param box the facts list
 * @param event the event
 * @param record the season's record
 * @param isMore the lengths and laps too
 */
export function addRounds(box: HTMLElement, event: StoryEvent, record: EventRecord,
  isMore: boolean): void {
  const forecasts = roundForecasts(event, record);
  event.venues.forEach((venueId, index) => {
    const length = LAP_METRES[venueId], laps = roundLaps(event, index);
    const done = index < record.places.length, place = record.places[index];
    const size = ' · ' + (length ? Math.round(length) + ' M · ' : '')
      + (laps > 1 ? laps + ' LAPS' : event.kind === 'hill' || event.kind === 'rally' ? 'ONE RUN'
      : '1 LAP');
    const where = venueName(venueId) + (isMore ? size : '');
    const points = isMore ? ' · ' + record.pts[index] + ' PTS' : '';
    const result = done ? ' · ' + (place ? 'P' + place : 'DNF') + points
      : index === record.places.length && !forecasts.length ? ' · NEXT' : '';
    if (forecasts.length) {
      addRoundRow(box, 'R' + (index + 1), where + result,
        done ? undefined : forecasts[index - record.places.length]);
      return;
    }
    addRow(box, 'ROUND ' + (index + 1), where + result);
  });
  addForecastLine(box, forecasts);
}

/**
 * What you have done here before: the series' best and last finish with its cup, and on a hill or a
 * stage the best time of each round.
 * @param box the facts list
 * @param event the event
 * @param record the event's record
 * @param isMore the last finish and the times too
 */
function addPast(box: HTMLElement, event: StoryEvent, record: EventRecord,
  isMore: boolean): void {
  const { top, last } = finishesOf(record, event);
  if (top) {
    addEventTrophy(addRow(box, 'YOUR BEST', 'P' + top
      + (isMore ? ' · LAST TIME P' + last : '')), top, event, 'cup');
  }
  if (!isMore) return;
  record.times?.forEach((time, index) => {
    if (time) addRow(box, 'BEST TIME R' + (index + 1), fmtTime(time / 1000));
  });
}

/**
 * The standing line: your points and rank once a round is done, the leader's points.
 * @param box the facts list
 * @param event the event
 * @param record the season's record
 * @param isMore the field's size and the leader too
 */
export function addStanding(box: HTMLElement, event: StoryEvent, record: EventRecord,
  isMore: boolean): void {
  if (!record.places.length) return;
  const standing = standingOf(record, event);
  addRow(box, 'STANDING', 'P' + standing.rank + (isMore ? ' OF ' + (event.rivals + 1) : '')
    + ' · ' + standing.points + ' PTS' + (isMore ? ' · LEADER ' + standing.leader : ''));
}

/**
 * The money lines: the fee (paid or not), the prizes of a round and the series bonus.
 * @param box the facts list
 * @param save the save
 * @param event the event
 * @param isMore every paid place and the bonus too
 */
function addMoney(box: HTMLElement, save: StorySave, event: StoryEvent, isMore: boolean): void {
  const money = cardMoneyOf(save, event);
  if (!isMore) {
    addRow(box, 'ENTRY', money.paid ? 'PAID' : pounds(money.fee));
    addRow(box, 'WIN', pounds(money.first) + ' A ROUND');
    return;
  }
  addRow(box, 'ENTRY', money.paid ? 'PAID FOR THIS SEASON' : pounds(money.fee)
    + ' ONCE FOR THE SERIES');
  addRow(box, 'PRIZE', 'A ROUND: 1ST ' + pounds(money.first) + ' · P' + money.places + ' '
    + pounds(money.last));
  addRow(box, 'BONUS', pounds(money.bonus) + ' ON THE LAST ROUND');
}

/**
 * The words above the facts: the season, and the half pay of a re-run.
 * @param record the record for the next race
 * @param isNewSeason the last season was finished
 * @returns the line
 */
function seasonWords(record: EventRecord, isNewSeason: boolean): string {
  const season = 'SEASON ' + record.season + (record.season > 1 ? ' · HALF PAY' : '');
  return isNewSeason ? 'SEASON ' + (record.season - 1) + ' DONE · NEXT: ' + season : season;
}

/**
 * The card's facts: the rounds, your standing and best, your car, the fee and the win; the last
 * season's results, the bracket and the field too under MORE INFO.
 * @param facts the facts list
 * @param info the save, event, car and record
 * @param old the event's record so far (none: never entered)
 */
function addFacts(facts: HTMLElement, info: GoInfo, old: EventRecord | undefined): void {
  const { save, event, car, record, isMore } = info;
  const shown = isMore && info.isNewSeason ? old! : record;
  addRounds(facts, event, shown, isMore);
  addStanding(facts, event, shown, isMore);
  if (old) addPast(facts, event, old, isMore);
  // (the bracket is key while no car of yours is in it)
  if (isMore || !car || !fitsEvent(event, car.carId, car.levels)) {
    addRow(facts, 'BRACKET', bracketWords(event) + ' · ' + poolOf(event).length + ' CARS');
  }
  if (isMore) addRow(facts, 'FIELD', event.rivals + ' RIVALS · ' + driverWords(event, record));
  const row = car ? ROSTER.find((each) => each.id === car.carId) : undefined;
  addRow(facts, 'YOUR CAR', car ? (row ? row.name : car.carId) + ' · '
    + carWords(event, car, save.owned) : 'NONE');
  const dealtRep = record.paid ? record.dealt : Math.max(save.rep, event.rep);
  if (FIX.tyrewarmer && eventGivesWarmers(event.kind, dealtRep)) {
    addRow(facts, 'WARMERS', 'PROVIDED FOR ALL');
  }
  addMoney(facts, save, event, isMore);
}

/**
 * The series card of a championship: what you need to choose, and the rest under MORE INFO.
 * @param menu the menu context
 * @param event the event
 * @param back EVENTS again
 * @param isMore everything is shown
 */
export function showSeriesCard(menu: Menu, event: StoryEvent, back: () => void,
  isMore = false): void {
  if (isClear()) {
    showClearCard(menu, event, back, isMore);
    return;
  }
  const save = storyStore().save, car = carToDrive(), compact = isCompactMenu();
  const panel = pane(menu, true);
  addElement(panel, 'h2', event.name);
  if (FIX.deals) addEventSponsor(panel, event.id);
  addElement(panel, 'div', event.mood, 'sub');
  if (!save) {
    addButton(menu, panel, '◀ BACK', back);
    return;
  }
  const old = recordOf(save, event.id), record = nextSeasonOf(save, event);
  const isNewSeason = !!old && old.season < record.season;
  if (isMore || record.season > 1) {
    addElement(panel, 'div', seasonWords(record, isNewSeason), 'sub');
  }
  const info = { save, event, car, record, isNewSeason, isMore };
  // (a short wide screen: START and BACK above the facts, so they stay in view)
  if (compact) addGo(menu, panel, info, back);
  const facts = addElement(panel, 'div', '', 'picker');
  if (compact) fitShortScreen(panel, facts);
  addFacts(facts, info, old);
  addButton(menu, panel, isMore ? 'LESS INFO ▲' : 'MORE INFO ▼',
    () => showSeriesCard(menu, event, back, !isMore));
  if (!compact) addGo(menu, panel, info, back);
}

/** What the go button needs. */
interface GoInfo {
  save: StorySave; event: StoryEvent; car: OwnedCar | undefined; record: EventRecord;
  isNewSeason: boolean; isMore: boolean;
  /** ?onecard: the season is under way in this car: no other car is offered */
  isLocked?: boolean;
  /** the car box's stepping (?carflick) */
  change?: ChangeCar;
}

/**
 * START ROUND n and BACK, the button blocked with its reason.
 * @param menu the menu context
 * @param panel the pane
 * @param info the save, event, car and record
 * @param back EVENTS again
 */
function addGo(menu: Menu, panel: HTMLElement, info: GoInfo, back: () => void): void {
  if (info.isMore && !isCompactMenu()) {
    addElement(panel, 'div', 'THE FEE IS PAID ONCE FOR THE SERIES. A RESTART MEANS THAT ROUND '
      + 'NEVER HAPPENED. REPAIRS ARE SETTLED WHEN YOU ACCEPT A ROUND; BETWEEN ROUNDS YOU MAY '
      + 'REPAIR OR UPGRADE.', 'sub');
  }
  addGoRow(menu, panel, goWords(menu, info, back), back);
}

/**
 * The series card the clear way (?clearcards): the name, the round strip, your car with its mark,
 * the entry and the win, then START; MORE INFO opens under the buttons.
 * @param menu the menu context
 * @param event the event
 * @param back EVENTS again
 * @param isMore the more-info block is open
 */
function showClearCard(menu: Menu, event: StoryEvent, back: () => void, isMore: boolean): void {
  const save = storyStore().save, panel = pane(menu, true);
  clearPane(panel);
  if (!save) {
    addElement(panel, 'h2', event.name);
    addButton(menu, panel, '◀ BACK', back);
    return;
  }
  const [left, right] = twoColumns(panel);
  addElement(left, 'h2', event.name);
  if (FIX.deals) addEventSponsor(left, event.id);
  const old = recordOf(save, event.id), record = nextSeasonOf(save, event);
  const isNewSeason = !!old && old.season < record.season;
  const { car, isLocked, change } = cardCar(menu, { event,
    again: () => showSeriesCard(menu, event, back, isMore) }, record);
  const info = { save, event, car, record, isNewSeason, isMore, isLocked, change };
  const shown = isMore && isNewSeason ? old! : record;
  const standing = shown.places.length ? 'P' + standingOf(shown, event).rank + ' · '
    + standingOf(shown, event).points + ' PTS' : '';
  addRoundRows(left, event, shown);
  addGridUp(left, event, record);
  // (a short wide screen: the car and facts under the rounds, the buttons alone on the right)
  const today = car ? carWords(event, car, save.owned) : 'NO CAR';
  const notes = FIX.clearlimits && car ? limitNotesOf(event, car, save.owned, today) : null;
  const advice = adviceForEvent(event, roundForecasts(event, record)[0], car);
  addFactsBox(menu, factsColumn(left, right), { save, event, car, standing, old, isMore,
    words: notes ? notes.red : today, tip: notes?.tip, change, advice });
  if (FIX.clearlimits) noteCardOpened(event);
  const locked = lockReasonOf(event, save.licences, gateRepOf(save));
  if (locked) addStopper(right, 'padlock', locked);
  else addTyreStopper(right, event, record, car, advice);
  addCardButtons(menu, right, info, back);
  if (isMore) {
    addClearMore(panel, { save, event, car, shown, seasonWords: seasonWords(record, isNewSeason),
      laps: event.venues.map((unused, index) => roundLaps(event, index)),
      drivers: moreDrivers(event, record), isFieldUp: FIX.onecard });
  }
}

/**
 * START (or TAKE YOUR car), CHANGE TYRES and BACK / MORE INFO of the clear card. Another car of
 * yours that suits, or this one damaged: the main button takes that car and CHANGE TYRES waits (its
 * rack would be the wrong car's).
 * @param menu the menu context
 * @param panel the buttons' column
 * @param info the save, event, car and record
 * @param back EVENTS again
 */
function addCardButtons(menu: Menu, panel: HTMLElement, info: GoInfo, back: () => void): void {
  const { save, event, car, isMore } = info;
  const base = goWords(menu, info, back), swap = base.swap;
  const again = () => showSeriesCard(menu, event, back, isMore);
  // (the button says it: a tap takes the car and the card shows it; the next tap starts)
  const start: GoWords = swap ? { text: 'TAKE YOUR ' + takeName(swap) + ' ▶', run: () => {
    switchHomeCar(menu, swap.carId, swap.id);
    again();
  }, blocked: '' } : base;
  const locked = lockReasonOf(event, save.licences, gateRepOf(save));
  const isTyres = !!car && !locked && !base.swap && FIX.tyrescreens && !!menu.api.hub;
  // (?carflick: the car shown becomes the car at home when you start with it or leave on it)
  const flick = info.change?.flick;
  const go: GoWords = flick ? { ...start, run: () => {
    flick.settle();
    start.run();
  } } : start;
  const leave = flick ? () => {
    flick.settle();
    back();
  } : back;
  addClearButtons(menu, panel, go, { back: leave, moreWords: isMore ? 'LESS INFO ▲' : 'MORE INFO ▼',
    more: () => showSeriesCard(menu, event, back, !isMore),
    between: isTyres ? (row) => addTyres(menu, row, { save, car: car!, again }) : undefined });
}

/**
 * TYRES, and beside it UPGRADES (?onecard: half width each, landing back on the card).
 * @param menu the menu context
 * @param row the buttons' column
 * @param info the save, the car and the card again
 */
function addTyres(menu: Menu, row: HTMLElement,
  info: { save: StorySave; car: OwnedCar; again: () => void }): void {
  if (!FIX.onecard) {
    addTyreButton(menu, row, info);
    return;
  }
  addTyresAndUpgrades(menu, row, { ...info, upgrade: () => showSeriesUpgrade(menu, info.car,
    info.again, '◀ BACK TO THE CARD') });
}

/**
 * START ROUND n: its words, its action and why it is greyed.
 * @param menu the menu context
 * @param info the save, event, car and record
 * @param back EVENTS again
 * @returns the go button's words
 */
function goWords(menu: Menu, info: GoInfo, back: () => void): GoWords {
  const { save, event, car, record } = info, round = record.places.length;
  const money = cardMoneyOf(save, event);
  const locked = lockReasonOf(event, save.licences, gateRepOf(save));
  const short = !money.paid && save.money < money.fee
    ? 'NEED' + (FIX.onecard ? '\u00a0' : ' ') + pounds(money.fee - save.money) : '';
  // (only the wrong car stands in the way: a tap offers the right one)
  const swap = locked || short || info.isLocked ? undefined : swapFor(event, car, save.owned);
  const blocked = locked || startReason(event, car, save.owned) || short;
  return { text: (record.season > 1 ? 'SEASON ' + record.season + ' · ' : '')
    + 'START ROUND ' + (round + 1) + ' ▶',
  run: () => {
    if (swap) askSwapCar(menu, car, swap, () => showSeriesCard(menu, event, back, info.isMore));
    else if (car) startRound(menu, event, car);
  }, blocked, isAsk: !!swap, swap,
  isQuiet: !swap && !!(locked || startReason(event, car, save.owned)) };
}
