// menu/storyevents.ts - THE EVENT ROWS (?storyevents; story/events.ts; docs/specs/
// story-events-table.md): one EVENTS row per type (events open, top prize), a type's events as
// buttons with one fact a line, and an open event's full conditions. Nothing starts from here yet
// (the launcher is the next step).
import { addButton, addElement } from './widgets.ts';
import { addFact, carToDrive, fitShortScreen } from './storyhwrun.ts';
import { isCompactMenu } from './panelrow.ts';
import { pane, rowButton } from './storyscreens.ts';
import { pounds } from './storystrip.ts';
import { storyStore } from '../story/store.ts';
import {
  EVENTS, bracketWords, eventMoney, fitsEvent, lapsOf, lockReasonOf, mixWords, poolOf,
} from '../story/events.ts';
import { showSeriesCard } from './eventcard.ts';
import { LEVELS } from '../world/levels/index.ts';
import { LAP_METRES } from '../world/levels/laplengths.ts';
import { ROSTER } from '../cars.ts';
import type { Menu } from '../menu.ts';
import type { StoryEvent } from '../story/events.ts';

/** A type of event: its row in EVENTS and the kinds of events it holds. */
interface EventGroup { name: string; kinds: StoryEvent['kind'][]; what: string }

// the types, in the EVENTS order; their names replace the locked placeholder rows of the same name
const GROUPS: EventGroup[] = [
  { name: 'TRACK DAY', kinds: ['trackday'], what: 'ANY CAR, ANY OPEN TRACK' },
  { name: 'GRASS TRACK', kinds: ['grass'], what: 'CHEAP CARS · MUD' },
  { name: 'HILL CLIMBS', kinds: ['hill'], what: 'SMALL ENGLISH HILLS' },
  { name: 'LOCAL RALLIES', kinds: ['rally'], what: 'SHORT FOREST STAGES' },
  { name: 'CLUB RALLYCROSS', kinds: ['rx'], what: 'LOW-POWERED CARS' },
  { name: 'FOLK RACE', kinds: ['folk'], what: 'UPGRADED ROAD CARS, CHEAP RALLYCROSS' },
  { name: 'PARKING · DRIFT', kinds: ['skill', 'drift'], what: 'SKILL EVENTS' },
  { name: 'CIRCUIT RACING', kinds: ['circuit'], what: 'ROAD-CAR CHAMPIONSHIPS' },
];

/** The EVENTS rows these cards replace (the locked placeholders), by name. */
export const EVENT_GROUP_NAMES = ['HILL CLIMBS', 'GRASS TRACK', 'PARKING · DRIFT',
  'CIRCUIT RACING'];

/**
 * A venue's name for a card.
 * @param venueId a level id
 * @returns the level's name in capitals (its id when the level is unknown)
 */
function venueName(venueId: string): string {
  return (LEVELS.find((level) => level.id === venueId)?.name ?? venueId).toUpperCase();
}

/**
 * The rounds line of an event button: how many rounds and where.
 * @param event the event
 * @returns the words
 */
function roundsLine(event: StoryEvent): string {
  if (!event.venues.length) return 'ANY OPEN TRACK · ANY OWNED CAR';
  const places = [...new Set(event.venues)];
  const rounds = event.venues.length + (event.venues.length === 1 ? ' ROUND' : ' ROUNDS');
  return rounds + ' · ' + (places.length === 1 ? venueName(places[0]) : places.length
    + ' TRACKS');
}

/**
 * An event button's lines, ONE FACT A LINE: rounds, bracket, field, entry, prize.
 * @param event the event
 * @param rep the player's rep
 * @returns the lines, one per \n
 */
export function eventNoteOf(event: StoryEvent, rep: number): string {
  if (event.coming) return 'COMING';
  const money = eventMoney(event, rep), lines = [roundsLine(event), bracketWords(event)];
  if (event.rivals) lines.push(event.rivals + ' RIVALS · ' + mixWords(event.mix));
  if (!money.pay) {
    lines.push(event.kind === 'trackday' ? 'NO FEE · NO PRIZE · DAMAGE BILLED' : 'NO FIELD');
  } else lines.push('ENTRY ' + pounds(money.fee), 'WIN ' + pounds(money.pay.ladder[0]));
  return lines.join('\n');
}

/**
 * A group row's lines (the short mode): what it is, how many are open, the top first prize.
 * @param group the type
 * @param list its events
 * @param rep the player's rep
 * @param licences the licences held
 * @returns the lines, one per \n
 */
function groupNoteOf(group: EventGroup, list: StoryEvent[], rep: number,
  licences: readonly string[]): string {
  if (list.every((each) => each.coming)) return 'COMING\nCHALLENGES ONE BY ONE';
  const open = list.filter((each) => !lockReasonOf(each, licences, rep)).length;
  const top = Math.max(0, ...list.map((each) => eventMoney(each, rep).pay?.ladder[0] ?? 0));
  return list.length + (list.length === 1 ? ' EVENT' : ' EVENTS') + ' · ' + open + ' OPEN\n'
    + (top ? 'TOP PRIZE ' + pounds(top) : 'NO PRIZE');
}

/**
 * The rows of EVENTS for the types: each locked with the reason its first event opens at, or a
 * door to its events.
 * @param menu the menu context
 * @param panel the EVENTS pane
 * @param back EVENTS again (where BACK goes)
 */
export function addEventCards(menu: Menu, panel: HTMLElement, back: () => void): void {
  const save = storyStore().save, rep = save?.rep ?? 0, licences = save?.licences ?? [];
  for (const group of GROUPS) {
    const list = EVENTS.filter((each) => group.kinds.includes(each.kind));
    const reasons = list.map((each) => lockReasonOf(each, licences, rep));
    const locked = reasons.every((why) => why) ? reasons[0] : '';
    eventRow(menu, panel, group.name, groupNoteOf(group, list, rep, licences),
      () => showEventGroup(menu, group, list, back), locked);
  }
}

/**
 * An event row: the card, a locked one with its reason as the last line of its own text (a
 * narrow phone would put the tag over the lines).
 * @param menu the menu context
 * @param panel the pane
 * @param name the title
 * @param note the lines
 * @param onClick what a tap does
 * @param locked the reason, or ''
 */
function eventRow(menu: Menu, panel: HTMLElement, name: string, note: string,
  onClick: () => void, locked: string): void {
  const card = rowButton(menu, panel, name, note, onClick, 'cat go', locked);
  const tag = card.querySelector('.tag'), text = card.querySelector('.tx');
  if (tag && text) text.appendChild(tag);
}

/**
 * One type's events, each a button with one fact a line.
 * @param menu the menu context
 * @param group the type
 * @param list its events
 * @param back EVENTS again
 */
function showEventGroup(menu: Menu, group: EventGroup, list: StoryEvent[], back: () => void) {
  const panel = pane(menu, true), save = storyStore().save, rep = save?.rep ?? 0;
  addElement(panel, 'h2', group.name);
  addElement(panel, 'div', group.what + '. PICK ONE FOR ITS FULL CONDITIONS.', 'sub');
  for (const event of list) {
    eventRow(menu, panel, event.name, eventNoteOf(event, rep),
      () => showEventDetail(menu, event, () => showEventGroup(menu, group, list, back)),
      lockReasonOf(event, save?.licences ?? [], rep));
  }
  addButton(menu, panel, '◀ BACK', back);
}

/**
 * Opens an event's card again (back from a round's results): its type's list is the card's BACK.
 * @param menu the menu context
 * @param eventId the event
 * @param back EVENTS again
 */
export function openEventCard(menu: Menu, eventId: string, back: () => void): void {
  const event = EVENTS.find((each) => each.id === eventId);
  const group = GROUPS.find((each) => event && each.kinds.includes(event.kind));
  if (!event || !group) {
    back();
    return;
  }
  const list = EVENTS.filter((each) => group.kinds.includes(each.kind));
  showEventDetail(menu, event, () => showEventGroup(menu, group, list, back));
}

/**
 * One fact row whose label stays on one line (the value wraps instead).
 * @param box the facts list
 * @param name the label
 * @param value the words
 */
function addEventFact(box: HTMLElement, name: string, value: string): void {
  const label = addFact(box, name, value).previousElementSibling as HTMLElement;
  label.style.whiteSpace = 'nowrap';
  label.style.flexShrink = '0';
}

/**
 * The facts of the rounds: each round's venue and its laps.
 * @param box the facts list
 * @param event the event
 */
function addRoundFacts(box: HTMLElement, event: StoryEvent): void {
  event.venues.forEach((venueId, index) => {
    const length = LAP_METRES[venueId], laps = lapsOf(event, venueId);
    const how = laps > 1 ? laps + ' LAPS' : 'ONE RUN';
    addEventFact(box, 'ROUND ' + (index + 1), venueName(venueId) + ' · ' + (length
      ? Math.round(length) + ' M · ' : '') + how);
  });
}

/**
 * The facts of the money and the lock.
 * @param box the facts list
 * @param event the event
 * @param rep the player's rep
 */
function addMoneyFacts(box: HTMLElement, event: StoryEvent, rep: number): void {
  const money = eventMoney(event, rep);
  if (money.pay) {
    const ladder = money.pay.ladder;
    addEventFact(box, 'ENTRY', pounds(money.fee) + ' ONCE FOR THE SERIES');
    addEventFact(box, 'PRIZE', 'A ROUND: 1ST ' + pounds(ladder[0]) + ' · LAST PAID (PLACE '
      + ladder.length + ') ' + pounds(ladder[ladder.length - 1]));
    addEventFact(box, 'PAID PLACES', money.pay.paid + ' OF ' + money.field);
    if (event.venues.length > 1) addEventFact(box, 'BONUS', pounds(money.bonus)
      + ' ON THE LAST ROUND');
  } else addEventFact(box, 'ENTRY AND PRIZE', 'NONE');
  addEventFact(box, 'OPENS', (event.licence === 'ards' ? 'ARDS LICENCE · ' : 'DRIVING LICENCE · ')
    + 'REP ' + event.rep);
}

/**
 * An open event's facts: the rounds, the bracket and its cars, the field, the money. No start yet.
 * @param menu the menu context
 * @param event the event
 * @param back EVENTS again
 */
export function showEventDetail(menu: Menu, event: StoryEvent, back: () => void): void {
  if (event.kind === 'circuit') {
    showSeriesCard(menu, event, back);
    return;
  }
  const panel = pane(menu, true), save = storyStore().save, car = carToDrive();
  addElement(panel, 'h2', event.name);
  addElement(panel, 'div', event.mood, 'sub');
  // (a short wide screen: BACK stays in view above the facts)
  const compact = isCompactMenu();
  if (compact) addButton(menu, panel, '◀ BACK', back);
  const facts = addElement(panel, 'div', '', 'picker');
  if (compact) fitShortScreen(panel, facts);
  addRoundFacts(facts, event);
  addEventFact(facts, 'BRACKET', bracketWords(event) + (event.bands.length ? ' · '
    + poolOf(event).length + ' CARS' : ''));
  if (event.rivals) addEventFact(facts, 'FIELD', event.rivals + ' RIVALS · ' + mixWords(event.mix));
  if (car) {
    const row = ROSTER.find((each) => each.id === car.carId);
    addEventFact(facts, 'YOUR CAR', (row ? row.name : car.carId) + ' · ' + (!event.bands.length
      || fitsEvent(event, car.carId, car.levels) ? 'FITS' : 'NOT IN THIS BRACKET'));
  }
  addMoneyFacts(facts, event, save?.rep ?? 0);
  addElement(panel, 'div', 'STARTING AN EVENT COMES IN A LATER STEP.', 'sub');
  if (!compact) addButton(menu, panel, '◀ BACK', back);
}
