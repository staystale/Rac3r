// menu/challengecard.ts - THE CHALLENGES IN THEIR TYPES' LISTS (?challenges; owner 12-28; docs/
// specs/challenges.md): at the top of a type's list (STREET RACES, GRASS TRACK, ...) the
// beaten challenges, the open ones and one locked one with its rep; a card in the circuit card's
// order (the clear cards' own parts); START runs the type's own path with one round.
import { addElement } from './widgets.ts';
import { hideMenu } from '../menu.ts';
import { addFact, carToDrive } from './storyhwrun.ts';
import { pane, rowButton } from './storyscreens.ts';
import { addClearButtons, addRoundRows, carCanvas, clearPane, roundLaps, twoColumns }
  from './clearcards.ts';
import { addSpecBlock } from './clearmore.ts';
import { isCompactMenu } from './panelrow.ts';
import { pounds } from './storystrip.ts';
import { MENU_COL } from './palette.ts';
import { storyDress } from './storycars.ts';
import { autoSave, storyStore } from '../story/store.ts';
import { clockNow } from '../story/hwclock.ts';
import {
  FIRST_LINE, GO_WORDS, LINES, challengeEvent, challengesOf, moneyOfChallenge, stateOfChallenge,
} from '../story/challenge.ts';
import { challengeField } from '../story/challengefield.ts';
import { streetChallengeOf } from '../story/challengestreet.ts';
import { carReasonOf } from '../story/runcosts.ts';
import { lockReasonOf, poolOf } from '../story/events.ts';
import { bandKeyOf } from '../story/eventladder.ts';
import { dealSeedOf, eventVersionOf, gridSlotOf } from '../story/eventrun.ts';
import { groundOf } from '../story/carpace.ts';
import { startSlotByRep } from '../story/gridplace.ts';
import { setOnCar } from '../story/tyrebuy.ts';
import { lookOfRank, rankWords } from '../story/ranks.ts';
import { racingClassOf } from '../carclass.ts';
import { ROSTER } from '../cars.ts';
import { LEVELS } from '../world/levels/index.ts';
import { FIX } from '../core/fixes.ts';
import type { Menu } from '../menu.ts';
import type { OwnedCar } from '../story/save.ts';
import type { ChallengeDef } from '../story/challenge.ts';
import type { StoryEvent } from '../story/events.ts';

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
 * a car that fits).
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
  return fits ? '' : 'NO SUITABLE CAR';
}

/**
 * The words of a challenge's field: its rank and size ("1 AMATEUR", "2 PROS").
 * @param def the challenge
 * @returns the words
 */
const fieldWords = (def: ChallengeDef): string => rankWords(Array(def.rivals).fill(def.rank));

/**
 * One challenge's row.
 * @param menu the menu context
 * @param panel the type's list
 * @param info what the row needs
 * @param info.type the type
 * @param info.def the challenge
 * @param info.back the list again
 */
function addRow(menu: Menu, panel: HTMLElement,
  info: { type: ChallengeType; def: ChallengeDef; back: () => void }): void {
  const { type, def } = info, save = storyStore().save, car = carToDrive();
  if (!save) return;
  const state = stateOfChallenge(save, def), money = moneyOfChallenge(save, def);
  const reason = state === 'locked' ? 'REP ' + def.openRep
    : state === 'tomorrow' ? 'BACK TOMORROW' : carReason(type, def, car);
  const lines = [(state === 'beaten' ? 'BEATEN · REMATCH' : 'VS ' + def.names[0]
    + (def.rivals > 1 ? ' +' + (def.rivals - 1) : '')) + ' · ' + fieldWords(def),
  'WIN ' + pounds(money.prize) + ' · REP +' + money.rep];
  rowButton(menu, panel, 'CHALLENGE · ' + def.rank, lines.join('\n'),
    () => car && showChallenge(menu, info.type, def, car, info.back), 'cat go', reason);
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
 * A car in the card: its sprite, its name and whose it is.
 * @param menu the menu context
 * @param box the box
 * @param car the car
 * @param whose YOUR CAR, or the driver's name
 */
function addDriver(menu: Menu, box: HTMLElement, car: OwnedCar, whose: string): void {
  const row = addElement(box, 'div', '');
  row.style.cssText = 'display:flex;align-items:center;gap:12px';
  row.appendChild(carCanvas(menu, car));
  const text = addElement(row, 'div', '');
  text.style.cssText = 'flex:1;min-width:0;display:flex;flex-direction:column;gap:4px';
  addElement(text, 'div', ROSTER.find((each) => each.id === car.carId)?.name ?? car.carId)
    .style.cssText = 'font-size:15px;line-height:1.3';
  addElement(text, 'div', whose, 'sub');
}

/**
 * One fact with its figure in gold on the right.
 * @param box the facts box
 * @param name the label
 * @param value the figure
 */
function addGold(box: HTMLElement, name: string, value: string): void {
  addFact(box, name, value).style.color = MENU_COL.gold;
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
  const own = racingClassOf(car.carId, car.levels);
  return { id: def.id, name: 'CHALLENGE', mood: '', kind: 'circuit', venues: [STREET_LEVEL],
    bands: own ? [bandKeyOf(own)] : [], rivals: def.rivals, mix: { base: lookOfRank(def.rank),
      extra: [] }, licence: 'driving', rep: def.openRep };
}

/**
 * The card, in the circuit card's order: the name and the locals' line, the race row with its
 * weather, the grid and the rivals' rank, your car and theirs, ENTRY and WIN in gold, then START,
 * BACK and MORE INFO (class, limits and the ENGINE and BODY bars below).
 * @param menu the menu context
 * @param type the type
 * @param def the challenge
 * @param car your car
 * @param back the type's list again
 * @param isMore MORE INFO is open
 */
export function showChallenge(menu: Menu, type: ChallengeType, def: ChallengeDef, car: OwnedCar,
  back: () => void, isMore = false): void {
  const save = storyStore().save!, panel = pane(menu, true), event = eventOf(type, def, car);
  const money = moneyOfChallenge(save, def);
  clearPane(panel);
  const [left, right] = twoColumns(panel);
  addElement(left, 'h2', 'CHALLENGE · ' + def.rank);
  const isFirst = !Object.values(save.challenges ?? {}).some((each) => each.won);
  addElement(left, 'div', isFirst ? FIRST_LINE : LINES[def.slug], 'sub');
  addRoundRows(left, event, { season: 1, paid: false, dealt: 0, places: [], pts: [], best: [],
    bonus: false, rv: [] });
  const grid = addElement(left, 'div', '', 'picker');
  addFact(grid, 'GRID SIZE', def.rivals + 1 + ' CARS');
  addFact(grid, 'RIVALS', fieldWords(def));
  const cars = addElement(right, 'div', '', 'picker');
  if (isCompactMenu()) cars.style.cssText += ';gap:2px;padding:4px 8px;margin:0';
  addDriver(menu, cars, car, 'YOUR CAR');
  const field = fieldOf(type, def, car, event);
  const rival = field.front.pool?.[0] ?? car.carId;
  addDriver(menu, cars, { ...car, id: 'rival', carId: rival }, def.names.join(' · '));
  addFact(cars, 'ENTRY', 'FREE');
  addGold(cars, 'WIN', pounds(money.prize));
  addGold(cars, 'REP', '+' + money.rep);
  const reason = carReason(type, def, car);
  addClearButtons(menu, right, { text: GO_WORDS + ' ▶', run: () => startChallenge(menu, type, def,
    car, event), blocked: reason }, { back, moreWords: isMore ? 'LESS INFO ▲' : 'MORE INFO ▼',
    more: () => showChallenge(menu, type, def, car, back, !isMore) });
  if (!isMore) return;
  const more = addElement(panel, 'div', '');
  more.style.cssText = 'display:flex;flex-direction:column;gap:14px;grid-column:1 / -1';
  addSpecBlock(more, event, car);
}

/**
 * The rivals of the challenge.
 * @param type the type
 * @param def the challenge
 * @param car your car
 * @param event the event
 * @returns their dials, cars and looks
 */
function fieldOf(type: ChallengeType, def: ChallengeDef, car: OwnedCar, event: StoryEvent) {
  const save = storyStore().save!;
  return challengeField(def.rank, def.rivals, car, { rep: save.rep, bands: event.bands,
    diff: Math.max(0, DIFF_ORDER.indexOf(save.diff)),
    ground: type.events.length ? groundOf(event) : 'tarmac',
    pool: type.events.length ? poolOf(event) : undefined });
}

/**
 * Starts the race on the type's own path: a street race on the highway, or one round of an event
 * (laps, or a stage run).
 * @param menu the menu context
 * @param type the type
 * @param def the challenge
 * @param car your car
 * @param event the event
 */
function startChallenge(menu: Menu, type: ChallengeType, def: ChallengeDef, car: OwnedCar,
  event: StoryEvent): void {
  const save = storyStore().save;
  if (!save) return;
  const diff = Math.max(0, DIFF_ORDER.indexOf(save.diff)), field = fieldOf(type, def, car, event);
  const common = { ai: def.rivals, diff, aiCars: 'class', aiTune: field.tune,
    aiFront: field.front, aiPool: field.front.pool, levels: car.levels,
    tyre: setOnCar(car).tyre, livery: storyDress(menu, car.carId, car.id) ?? undefined,
    ...(FIX.rivallooks ? { aiTypes: field.types } : {}) };
  autoSave();
  hideMenu(menu);
  if (!type.events.length) {
    const version = streetChallengeOf(def, save, clockNow().hour);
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
