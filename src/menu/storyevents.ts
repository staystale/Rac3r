// menu/storyevents.ts - THE EVENT ROWS (?storyevents; story/events.ts; docs/specs/
// story-events-table.md): one EVENTS row per type (events open, top prize), a type's events as
// buttons with one fact a line, and an open event's card (eventcard.ts, trackday.ts).
import { addButton, addElement } from './widgets.ts';
import { pane, rowButton } from './storyscreens.ts';
import { pounds } from './storystrip.ts';
import { storyStore } from '../story/store.ts';
import {
  EVENTS, bracketWords, eventMoney, lockReasonOf, mixWords,
} from '../story/events.ts';
import {
  RUNG_ARDS, RUNG_GT, RUNG_NATIONAL, RUNG_REGIONAL, RUNG_TOP, RUNG_WRC,
} from '../story/eventladder.ts';
import { finishesOf, recordOf } from '../story/eventrun.ts';
import { addTrophy } from './trophy.ts';
import { showSeriesCard } from './eventcard.ts';
import { showTrackDay } from './trackday.ts';
import { LEVELS } from '../world/levels/index.ts';
import type { Menu } from '../menu.ts';
import type { StoryEvent } from '../story/events.ts';

/** A type of event: its row in EVENTS and the kinds of events it holds. */
interface EventGroup { name: string; kinds: StoryEvent['kind'][]; what: string }

// the types (EVENTS lists them by the rep they open at; this order where two open together); their names replace the locked placeholder rows of the same name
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
  'CIRCUIT RACING', 'UP THE LADDER'];

// the second stage of the career (owner 12-25): its events are in the list from the start, greyed
// out, each with the rep it opens at (story/eventladder.ts). None has a race built yet
const LATER: [string, string, number][] = [
  ['REGIONAL RALLIES', 'LONGER STAGES, QUICKER CARS', RUNG_REGIONAL],
  ['BIG RALLYCROSS', 'PROPER RALLYCROSS CARS', RUNG_REGIONAL],
  ['NATIONAL RALLIES', 'THE BEST IN THE COUNTRY', RUNG_NATIONAL],
  ['TOURING CARS', 'DOOR TO DOOR ON THE BIG CIRCUITS', RUNG_NATIONAL],
  ['GT RACING', 'GT CARS ON FAMOUS TRACKS', RUNG_GT],
  ['SPIKES PEAK', 'THE BIG HILL CLIMB', RUNG_GT],
  ['WORLD RALLY', 'STAGES ALL OVER THE WORLD', RUNG_WRC],
  ['DAKAR', 'ACROSS THE DESERT', RUNG_WRC],
  ['F1 · PROTOTYPES', 'THE TOP OF THE LADDER', RUNG_TOP],
];

/**
 * The rep an event can first be entered at: its own, or the ARDS licence's when it needs one.
 * @param event the event
 * @returns rep
 */
const opensAt = (event: StoryEvent): number =>
  Math.max(event.rep, event.licence === 'ards' ? RUNG_ARDS : 0);

/**
 * A type's events, the ones you can enter first at the top.
 * @param group the type
 * @returns its events
 */
const eventsOf = (group: EventGroup): StoryEvent[] =>
  EVENTS.filter((each) => group.kinds.includes(each.kind)).sort((one, two) =>
    opensAt(one) - opensAt(two));

/** @returns the types, the ones that open first at the top (owner 12-25) */
const groupsByRep = (): EventGroup[] => [...GROUPS].sort((one, two) =>
  opensAt(eventsOf(one)[0]) - opensAt(eventsOf(two)[0]));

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
  for (const group of groupsByRep()) {
    const list = eventsOf(group);
    const reasons = list.map((each) => lockReasonOf(each, licences, rep));
    const locked = reasons.every((why) => why) ? reasons[0] : '';
    eventRow(menu, panel, group.name, groupNoteOf(group, list, rep, licences),
      () => showEventGroup(menu, group, list, back), locked);
  }
  for (const [name, what, needs] of LATER) {
    eventRow(menu, panel, name, what, () => undefined, rep < needs ? 'NEEDS REP ' + needs
      : 'COMING');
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
 * @returns the row
 */
function eventRow(menu: Menu, panel: HTMLElement, name: string, note: string,
  onClick: () => void, locked: string): HTMLElement {
  const card = rowButton(menu, panel, name, note, onClick, 'cat go', locked);
  const tag = card.querySelector('.tag'), text = card.querySelector('.tx');
  if (tag && text) text.appendChild(tag);
  return card;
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
    const record = save ? recordOf(save, event.id) : undefined;
    const past = record ? finishesOf(record, event) : { top: 0, last: 0 };
    const note = eventNoteOf(event, rep) + (past.top ? '\nYOUR BEST P' + past.top
      + ' · LAST TIME P' + past.last : '');
    const row = eventRow(menu, panel, event.name, note,
      () => showEventDetail(menu, event, () => showEventGroup(menu, group, list, back)),
      lockReasonOf(event, save?.licences ?? [], rep));
    addTrophy(row, past.top, 4);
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
  const list = eventsOf(group);
  showEventDetail(menu, event, () => showEventGroup(menu, group, list, back));
}

/**
 * An open event's card: a track day's tracks, or a series card (rounds, field, fee, prizes, START).
 * A COMING event is locked in its list and never gets here.
 * @param menu the menu context
 * @param event the event
 * @param back EVENTS again
 */
export function showEventDetail(menu: Menu, event: StoryEvent, back: () => void): void {
  if (event.kind === 'trackday') showTrackDay(menu, back);
  else showSeriesCard(menu, event, back);
}
