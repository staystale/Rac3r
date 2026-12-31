// menu/challengecard.ts - THE CHALLENGES IN THEIR TYPES' LISTS (?challenges; owner 12-28; docs/
// specs/challenges.md): at the top of a type's list (STREET RACES, GRASS TRACK, ...) the
// beaten challenges, the open ones and one locked one with its rep; a card in the circuit card's
// order (the clear cards' own parts); START runs the type's own path with one round.
import { addElement } from './widgets.ts';
import { hideMenu } from '../menu.ts';
import { carToDrive, runForecast, runRow } from './storyhwrun.ts';
import { rowButton } from './storyscreens.ts';
import { addRepMark, lowerReason, markNoCar } from './rowmark.ts';
import { carCanvas, roundLaps, venueTitle } from './clearcards.ts';
import { showOneCard } from './onecard.ts';
import { eventAdviceOf } from './raceadvice.ts';
import type { OneRow } from './onecard.ts';
import { changeCarOf } from './pickcar.ts';
import { carShown } from './carflick.ts';
import { roundForecasts } from './forecastrows.ts';
import { addSpecBlock } from './clearmore.ts';
import { isCompactMenu } from './panelrow.ts';
import { pounds } from './storystrip.ts';
import { storyDress } from './storycars.ts';
import { autoSave, storyStore } from '../story/store.ts';
import { clockNow } from '../story/hwclock.ts';
import {
  FIRST_LINE, GO_WORDS, LINES, challengeEvent, challengesOf, hashOf, moneyOfChallenge,
  recordOfChallenge, stateOfChallenge,
} from '../story/challenge.ts';
import { lineFor, setTalk } from '../story/chaltalk.ts';
import { challengeField } from '../story/challengefield.ts';
import { challengeStyles, styleWords } from '../story/packstyle.ts';
import { streetChallengeOf } from '../story/challengestreet.ts';
import { carReasonOf, isLocked } from '../story/runcosts.ts';
import {
  OVER_LIMIT_WORDS, bracketWords, limitReasonOf, lockReasonOf, poolOf,
} from '../story/events.ts';
import { bandKeyOf } from '../story/eventladder.ts';
import { dealSeedOf, eventVersionOf, gridSlotOf } from '../story/eventrun.ts';
import { groundOf } from '../story/carpace.ts';
import { startSlotByRep } from '../story/gridplace.ts';
import { setOnCar } from '../story/tyrebuy.ts';
import { lookOfRank, rankWords } from '../story/ranks.ts';
import { sceneOf } from '../rivallooks.ts';
import { isOrganised } from '../world/levels/category.ts';
import { racingClassOf } from '../carclass.ts';
import { ROSTER, stockPaint } from '../cars.ts';
import { LEVELS } from '../world/levels/index.ts';
import { FIX } from '../core/fixes.ts';
import type { Menu } from '../menu.ts';
import type { OwnedCar, StorySave } from '../story/save.ts';
import type { Livery } from './profile.ts';
import type { ChallengeDef } from '../story/challenge.ts';
import type { StoryEvent } from '../story/events.ts';
import type { StreetVersion } from '../story/streetrace.ts';

/** A type of event the challenges sit in: its list's name, its events and when its first opens. */
export interface ChallengeType {
  name: string; slug: string; events: StoryEvent[]; firstRep: number;
}

// the story difficulties in the AI's order (mobile .. real)
const DIFF_ORDER = ['mobile', 'game', 'realish', 'rich', 'real'];
// a challenge is a short race: at most this many laps
const LAPS_MOST = 3;
const STREET_LEVEL = 'highway';

/**
 * Why a challenge cannot be entered by this car (the type's own licence, a car that owes nothing,
 * a car of the class, no part over the limits the card shows).
 * @param type the type
 * @param def the challenge
 * @param car your car
 * @returns the reason, or ''
 */
function carReason(type: ChallengeType, def: ChallengeDef, car: OwnedCar | undefined): string {
  const save = storyStore().save;
  if (!save) return 'NO SAVE';
  const first = type.events.find((each) => !each.coming);
  const licence = first ? lockReasonOf(first, save.licences, Infinity)
    : save.licences.includes('driving') ? '' : 'NEEDS LICENCE';
  if (licence) return licence;
  if (!car) return 'NO CAR';
  const owes = carReasonOf(car);
  if (owes) return owes;
  const fits = type.events.length ? !!challengeEvent(def, type.events, car)
    : !!racingClassOf(car.carId, car.levels);
  return fits ? limitReasonOf(eventOf(type, def, car), car.carId, car.levels) : 'NO SUITABLE CAR';
}

/**
 * The words of a challenge's field: its rank and size ("1 AMATEUR", "2 PROS").
 * @param def the challenge
 * @returns the words
 */
const fieldWords = (def: ChallengeDef): string => rankWords(Array(def.rivals).fill(def.rank));

/**
 * A challenge's name in the list: whose it is (?chaltalk; with several rivals, the one who speaks).
 * @param def the challenge
 * @returns the words
 */
function rowTitle(def: ChallengeDef): string {
  const whose = FIX.chaltalk ? def.names[0] : undefined;
  if (!whose) return 'CHALLENGE';
  return whose + (whose.endsWith('S') ? "' CHALLENGE" : "'S CHALLENGE");
}

/**
 * One challenge's row.
 * @param menu the menu context
 * @param panel the type's list
 * @param info what the row needs
 * @param info.type the type
 * @param info.def the challenge
 * @param info.back the list again
 */
export function addRow(menu: Menu, panel: HTMLElement,
  info: { type: ChallengeType; def: ChallengeDef; back: () => void }): void {
  const { type, def } = info, save = storyStore().save, car = carToDrive();
  if (!save) return;
  const state = stateOfChallenge(save, def), money = moneyOfChallenge(save, def);
  const reason = state === 'locked' ? 'REP ' + def.unlockRep
    : state === 'tomorrow' ? 'BACK TOMORROW' : carReason(type, def, car);
  const lines = [(state === 'beaten' ? 'BEATEN · REMATCH · ' : 'VS ') + fieldWords(def),
    'WIN ' + pounds(money.prize) + ' · REP +' + money.rep];
  // (over the limits: the row opens, so the card shows them and offers another car)
  const isOver = reason === OVER_LIMIT_WORDS;
  const row = rowButton(menu, panel, rowTitle(def), lines.join('\n'),
    () => car && showChallenge(menu, info.type, def, car, info.back), 'cat go',
    isOver ? '' : reason);
  lowerReason(row);
  if (isOver) markNoCar(row, reason);
  addRepMark(row, def.unlockRep, state === 'locked' ? save.rep : def.unlockRep);
}

/**
 * The challenges at the top of a type's list: beaten ones, the open ones, then one locked one
 * with its rep. A type none of whose events is open yet shows none (never before its first event).
 * @param menu the menu context
 * @param panel the type's pane
 * @param type the type
 * @param back the list again (where BACK goes)
 */
export function addChallengeRows(menu: Menu, panel: HTMLElement, type: ChallengeType,
  back: () => void): void {
  const save = storyStore().save;
  if (!save || !FIX.challenges) return;
  const defs = challengesOf(type.slug, type.name, type.firstRep);
  const lockedFirst = defs.findIndex((def) => stateOfChallenge(save, def) === 'locked');
  defs.filter((def, index) => lockedFirst < 0 || index <= lockedFirst)
    .forEach((def) => addRow(menu, panel, { type, def, back }));
}

/**
 * The rival's car in the card: its sprite, its name and who drives it.
 * @param menu the menu context
 * @param panel the column
 * @param car the car the race deals
 * @param whose the driver's name (or names)
 * @param livery the look the race gives it
 */
function addRivalCar(menu: Menu, panel: HTMLElement, car: OwnedCar, whose: string,
  livery?: Livery): void {
  const box = addElement(panel, 'div', '', 'picker');
  if (isCompactMenu()) box.style.cssText += ';gap:0;padding:2px 8px;margin:0';
  const row = addElement(box, 'div', '');
  row.style.cssText = 'display:flex;align-items:center;gap:12px';
  row.appendChild(carCanvas(menu, car, undefined, livery));
  const text = addElement(row, 'div', '');
  text.style.cssText = 'flex:1;min-width:0;display:flex;flex-direction:column;gap:4px';
  addElement(text, 'div', ROSTER.find((each) => each.id === car.carId)?.name ?? car.carId)
    .style.cssText = 'font-size:15px;line-height:1.3';
  addElement(text, 'div', 'RIVAL · ' + whose, 'sub');
}

/**
 * The event the card and the race use: the type's own (a copy: its venue, licence and limits), or
 * for the street a plain one on the highway in your class.
 * @param type the type
 * @param def the challenge
 * @param car your car
 * @returns the event
 */
function eventOf(type: ChallengeType, def: ChallengeDef, car: OwnedCar): StoryEvent {
  const made = type.events.length ? challengeEvent(def, type.events, car) : null;
  if (made) return made;
  const own = racingClassOf(car.carId, car.levels), key = own ? bandKeyOf(own) : '';
  // (the class in the id: an event's limits are kept by it, and each class has its own)
  return { id: def.id + '~' + key, name: 'CHALLENGE', mood: '', kind: 'circuit',
    venues: [STREET_LEVEL], bands: own ? [key] : [], rivals: def.rivals,
    mix: { base: lookOfRank(def.rank), extra: [] }, licence: 'driving', rep: def.openRep };
}

/**
 * The card's one race row: the type's track with its weather, or the street's road.
 * @param event the event
 * @param version the street race (none: an event of laps or a stage)
 * @returns the row
 */
function rowOf(event: StoryEvent, version: StreetVersion | undefined): OneRow {
  if (version) return runRow(version, runForecast(version, 'street'));
  const record = { season: 1, paid: false, dealt: 0, places: [], pts: [], best: [], bonus: false,
    rv: [] };
  return { label: '', words: venueTitle(event.venues[0]), isNext: true,
    forecast: roundForecasts(event, record)[0] };
}

/**
 * The challenge's card, the one card every event has (menu/onecard.ts): its name and the locals'
 * line, the race row with weather, the grid and the rivals' rank, the rival's car, your car with
 * ENTRY and WIN, SHOW THEM, UPGRADES, CHANGE CAR; MORE INFO holds the class and all five stats.
 * @param menu the menu context
 * @param type the type
 * @param def the challenge
 * @param car your car
 * @param back the type's list again
 * @param isMore MORE INFO is open
 */
export function showChallenge(menu: Menu, type: ChallengeType, def: ChallengeDef, car: OwnedCar,
  back: () => void, isMore = false): void {
  const save = storyStore().save!, event = eventOf(type, def, car);
  const money = moneyOfChallenge(save, def), field = fieldOf(menu, type, def, car, event);
  const version = type.events.length ? undefined : streetChallengeOf(def, save,
    clockNow().hour);
  const reason = carReason(type, def, car), rival = field.front.pool?.[0] ?? car.carId;
  const styles = challengeStyles(type.slug, def.rank);
  const isFirst = !Object.values(save.challenges ?? {}).some((each) => each.won);
  const again = (more: boolean) => {
    const now = carShown(save, 'c' + def.id, carToDrive());
    if (now) showChallenge(menu, type, def, now, back, more);
    else back();
  };
  const row = rowOf(event, version), forecast = FIX.raceadvice ? row.forecast : undefined;
  const advice = FIX.raceadvice ? eventAdviceOf(event, car, { forecast: row.forecast,
    tyreId: setOnCar(car).tyre }, !isLocked(car)) : undefined;
  showOneCard(menu, { name: 'CHALLENGE · ' + def.rank, line: isFirst ? FIRST_LINE
    : LINES[def.slug], rows: [row], forecast, advice,
  grid: { entry: bracketWords(event).toUpperCase(), cars: def.rivals + 1,
    rivals: fieldWords(def),
    ...(styles.length ? { style: styleWords(styles) } : {}) },
  rival: (panel) => addRivalCar(menu, panel, { ...car, id: 'rival', carId: rival },
    def.names.join(' · '), field.front.liveries?.[0] && { ...field.front.liveries[0],
      num: field.nums[0] }),
  save, car, words: reason || 'FITS', canTyre: !isLocked(car),
  money: [['ENTRY', 'FREE'], ['WIN', pounds(money.prize)], ['REP', '+' + money.rep]],
  start: { text: GO_WORDS + ' ▶', run: () => startChallenge(menu, { type, def, car, event,
    field, version }), blocked: reason, isQuiet: !!reason },
  change: changeCarOf(menu, save, car, { again: () => again(isMore), key: 'c' + def.id,
    reasonOf: (each) => carReason(type, def, each) }),
  back, again, more: (box) => addSpecBlock(box, event, car) }, isMore);
}

/**
 * The rivals of the challenge.
 * @param type the type
 * @param def the challenge
 * @param car your car
 * @param event the event
 * @returns their dials, cars and looks
 */
function fieldOf(menu: Menu, type: ChallengeType, def: ChallengeDef, car: OwnedCar,
  event: StoryEvent) {
  const save = storyStore().save!, level = LEVELS.find((each) => each.id === event.venues[0]);
  return challengeField(def.rank, def.rivals, car, { rep: save.rep, bands: event.bands,
    diff: Math.max(0, DIFF_ORDER.indexOf(save.diff)), seed: hashOf(def.id), names: def.names,
    scene: sceneOf(level ?? { id: STREET_LEVEL, endless: true }),
    yours: String(storyDress(menu, car.carId, car.id)?.paint || stockPaint(car.carId).paint),
    isNumbered: !(FIX.hwnonum && !isOrganised(level ?? { id: STREET_LEVEL, endless: true })),
    ground: type.events.length ? groundOf(event) : 'tarmac',
    pool: type.events.length ? poolOf(event) : undefined,
    styles: challengeStyles(type.slug, def.rank) });
}

/** What a start needs. */
interface Start {
  type: ChallengeType; def: ChallengeDef; car: OwnedCar; event: StoryEvent;
  field: ReturnType<typeof challengeField>; version: StreetVersion | undefined;
}

/** ?chaltalk: the challenger's line, said once the race is away (none: nothing). */
function armTalk(save: StorySave, def: ChallengeDef): void {
  const won = !!recordOfChallenge(save, def.id)?.won;
  setTalk(FIX.chaltalk ? lineFor(def.id, def.names, won) : null);
}

/**
 * Starts the race on the type's own path: a street race on the highway, or one round of an event
 * (laps, or a stage run).
 * @param menu the menu context
 * @param start the challenge, your car, the event and the rivals
 */
function startChallenge(menu: Menu, start: Start): void {
  const { def, car, event, field, version } = start, save = storyStore().save;
  if (!save) return;
  const diff = Math.max(0, DIFF_ORDER.indexOf(save.diff));
  const common = { ai: def.rivals, diff, aiCars: 'class', aiTune: field.tune,
    aiFront: field.front, aiPool: field.front.pool, levels: car.levels,
    tyre: setOnCar(car).tyre, livery: storyDress(menu, car.carId, car.id) ?? undefined,
    ...(FIX.rivallooks ? { aiTypes: field.types } : {}) };
  autoSave();
  hideMenu(menu);
  armTalk(save, def);
  if (version) {
    menu.api.launch(STREET_LEVEL, car.carId, { ...common, road: version.road,
      scenery: version.scenery, traffic: version.traffic, litter: version.litter,
      finish: version.finishCode, time: null,
      ...(FIX.repgrid ? { gridSlot: startSlotByRep('street', save.rep, def.rivals,
        version.key) } : {}), story: { carUid: car.id, version } });
    return;
  }
  const venue = event.venues[0], seed = dealSeedOf(event.id, 1, 0);
  const isStage = event.kind === 'hill' || event.kind === 'rally';
  const isCross = event.kind === 'rx' || event.kind === 'folk';
  const record = { season: 1, paid: true, dealt: Math.max(save.rep, def.openRep), places: [],
    pts: [], best: [], bonus: false, rv: [] };
  menu.api.launch(venue, car.carId, { ...common,
    ...(isCross && LEVELS.find((level) => level.id === venue)?.joker ? { rx: true } : {}),
    ...(isStage ? { gridSlot: gridSlotOf(event.id, 1, 0, def.rivals) } : FIX.repgrid
      ? { gridSlot: startSlotByRep('lower', save.rep, def.rivals, seed, event.rep) } : {}),
    laps: Math.min(LAPS_MOST, roundLaps(event, 0)), time: event.hour ?? null, dealSeed: seed,
    story: { carUid: car.id, version: eventVersionOf(event, 0, record) } });
}
