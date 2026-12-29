// menu/storyevents.ts - THE EVENT ROWS (?storyevents; story/events.ts; docs/specs/
// story-events-table.md): one EVENTS row per type (events open, top prize), a type's events as
// buttons with one fact a line, and an open event's card (eventcard.ts, trackday.ts).
import { addButton, addElement } from './widgets.ts';
import { pane, rowButton } from './storyscreens.ts';
import { pounds } from './storystrip.ts';
import { addRepMark, lowerReason, markNoCar } from './rowmark.ts';
import { autoSave, storyStore } from '../story/store.ts';
import { isNewEvent, markOpened, newCountOf } from '../story/newevents.ts';
import { addNewRibbon } from './newribbon.ts';
import {
  EVENTS, bracketWords, eventMoney, lockReasonOf, mixWords,
} from '../story/events.ts';
import {
  RUNG_ARDS, RUNG_GT, gateRepOf, RUNG_NATIONAL, RUNG_REGIONAL, RUNG_TOP, RUNG_WRC,
} from '../story/eventladder.ts';
import { finishesOf, isSeasonDone, nextSeasonOf, recordOf } from '../story/eventrun.ts';
import { activeSeries } from '../story/eventbail.ts';
import { showBetweenRounds, showFinalCard } from './betweenrounds.ts';
import { FIX } from '../core/fixes.ts';
import { isBlended } from '../story/fieldblend.ts';
import { addEventTrophy } from './trophy.ts';
import { carToDrive } from './storyhwrun.ts';
import { groupReasonOf, shutReasonOf, suitableCars } from '../story/eventcar.ts';
import { presentSeasonEnd } from './trophypresent.ts';
import { isTrophyHome } from './trophyhome.ts';
import { driverWords, showSeriesCard } from './eventcard.ts';
import { showTrackDay } from './trackday.ts';
import { addChallengeRows, addRow as addChallengeRow } from './challengecard.ts';
import { challengesOf, listOrder } from '../story/challenge.ts';
import { LEVELS } from '../world/levels/index.ts';
import type { Menu } from '../menu.ts';
import type { StoryEvent } from '../story/events.ts';
import type { StorySave } from '../story/save.ts';

/** A type of event: its row in EVENTS and the kinds of events it holds. */
interface EventGroup { name: string; kinds: StoryEvent['kind'][]; what: string }

// the types (EVENTS lists them by the rep they open at; this order where two open together);
// their names replace the locked placeholder rows of the same name
const TRACK_DAYS: EventGroup = { name: 'TRACK DAY', kinds: ['trackday'],
  what: 'ANY CAR, ANY OPEN TRACK' };
const GROUPS: EventGroup[] = [
  TRACK_DAYS,
  { name: 'GRASS TRACK', kinds: ['grass'], what: 'CHEAP CARS · MUD' },
  { name: 'STOCK CARS', kinds: ['stock'],
    what: (FIX.grassovals ? '' : 'TARMAC ') + 'OVALS · CONTACT' },
  { name: 'HILL CLIMBS', kinds: ['hill'], what: 'SMALL ENGLISH HILLS' },
  { name: 'RALLIES', kinds: ['rally'], what: 'LOCAL FOREST STAGES FIRST' },
  { name: 'RALLYCROSS', kinds: ['rx'], what: 'CLUB RACES FIRST' },
  { name: 'FOLK RACE', kinds: ['folk'], what: 'UPGRADED ROAD CARS, CHEAP RALLYCROSS' },
  { name: 'PARKING · DRIFT', kinds: ['skill', 'drift'], what: 'SKILL EVENTS' },
  { name: 'CIRCUIT RACING', kinds: ['circuit'], what: 'ROAD-CAR CHAMPIONSHIPS' },
];

/** The EVENTS rows these cards replace (the locked placeholders), by name. */
export const EVENT_GROUP_NAMES = ['HILL CLIMBS', 'GRASS TRACK', 'PARKING · DRIFT',
  'CIRCUIT RACING', 'UP THE LADDER'];

// the second stage of the career (owner 12-25): its events are in the list from the start, greyed
// out, each with the rep it opens at (story/eventladder.ts). None has a race built yet
// (`group`: the type it is listed inside; none = a row of its own in EVENTS)
const LATER: { name: string; what: string; rep: number; group?: string }[] = [
  { name: 'REGIONAL RALLIES', what: 'LONGER STAGES, QUICKER CARS', rep: RUNG_REGIONAL,
    group: 'RALLIES' },
  { name: 'PRO RALLYCROSS', what: 'PROPER RALLYCROSS CARS', rep: RUNG_REGIONAL,
    group: 'RALLYCROSS' },
  { name: 'NATIONAL RALLIES', what: 'THE BEST IN THE COUNTRY', rep: RUNG_NATIONAL,
    group: 'RALLIES' },
  { name: 'TOURING CARS', what: 'DOOR TO DOOR ON THE BIG CIRCUITS', rep: RUNG_NATIONAL },
  { name: 'GT RACING', what: 'GT CARS ON FAMOUS TRACKS', rep: RUNG_GT },
  { name: 'SPIKES PEAK', what: 'THE BIG HILL CLIMB', rep: RUNG_GT, group: 'HILL CLIMBS' },
  { name: 'WORLD RALLY', what: 'STAGES ALL OVER THE WORLD', rep: RUNG_WRC, group: 'RALLIES' },
  { name: 'DAKAR', what: 'ACROSS THE DESERT', rep: RUNG_WRC },
  { name: 'F1 · PROTOTYPES', what: 'THE TOP OF THE LADDER', rep: RUNG_TOP },
];

/**
 * The greyed-out events still to come, each with what it waits for.
 * @param menu the menu context
 * @param panel the pane
 * @param rep the player's rep
 * @param group the type they belong inside; none = EVENTS' own rows
 */
function addLater(menu: Menu, panel: HTMLElement, rep: number, group?: string): void {
  // (?moreevents: SPIKES PEAK is a real event, so its placeholder goes)
  for (const each of LATER.filter((row) => row.group === group
    && !(FIX.moreevents && row.name === 'SPIKES PEAK'))) {
    const row = eventRow(menu, panel, each.name, each.what, () => undefined, rep < each.rep
      ? 'REP ' + each.rep : 'COMING');
    addRepMark(row, each.rep, rep);
  }
}

/**
 * Whether an event is open by licence and rep but no car in the garage suits it. It stays open;
 * its row and its type's say so, so nobody has to go in to find out (owner 12-25).
 * @param event the event
 * @param save the save
 * @returns true when a car is missing
 */
const lacksCar = (event: StoryEvent, save: StorySave | null | undefined): boolean =>
  !rowReasonOf(event, save) && !suitableCars(event, save?.owned ?? []).length;

/**
 * Why an event's row is greyed (story/eventcar.ts), for the car at home.
 * @param event the event
 * @param save the save
 * @returns the reason, or ''
 */
const rowReasonOf = (event: StoryEvent, save: StorySave | null | undefined): string =>
  shutReasonOf(event, save, carToDrive());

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

/** @returns the types that have events, the ones that open first at the top */
const groupsByRep = (): EventGroup[] => GROUPS.filter((group) => eventsOf(group).length > 0)
  .sort((one, two) => opensAt(eventsOf(one)[0]) - opensAt(eventsOf(two)[0]));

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
 * @param save the save (none: a blended event's drivers go unnamed)
 * @returns the lines, one per \n
 */
export function eventNoteOf(event: StoryEvent, rep: number, save?: StorySave | null): string {
  if (event.coming) return 'COMING';
  const money = eventMoney(event, rep), lines = [roundsLine(event), bracketWords(event)];
  // (a blended event's drivers are dealt by round: ?allblend names the next one's, as its card)
  if (event.rivals) {
    const drivers = !isBlended(event) ? mixWords(event.mix)
      : FIX.allblend && save ? driverWords(event, nextSeasonOf(save, event)) : '';
    lines.push(event.rivals + ' RIVALS' + (drivers && ' · ' + drivers));
  }
  if (!money.pay) {
    lines.push(event.kind === 'trackday' ? 'NO FEE · NO PRIZE · DAMAGE BILLED' : 'NO FIELD');
  } else lines.push('ENTRY ' + pounds(money.fee), 'WIN ' + pounds(money.pay.ladder[0]));
  return lines.join('\n');
}

/**
 * A group row's lines (the short mode): what it is, how many are open, the top first prize.
 * @param group the type
 * @param list its events
 * @param save the save
 * @param isShut the row is greyed
 * @returns the lines, one per \n
 */
function groupNoteOf(group: EventGroup, list: StoryEvent[],
  save: StorySave | null | undefined, isShut: boolean): string {
  const rep = save?.rep ?? 0;
  if (list.every((each) => each.coming)) return 'COMING\nCHALLENGES ONE BY ONE';
  const open = isShut ? 0 : list.filter((each) => !rowReasonOf(each, save)).length;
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
  for (const group of groupsByRep()) {
    if (group !== TRACK_DAYS) addGroupRow(menu, panel, group, back);
  }
  addLater(menu, panel, storyStore().save?.rep ?? 0);
}

/**
 * The TRACK DAY row, which stands on its own under LICENCES, over the highway runs.
 * @param menu the menu context
 * @param panel the EVENTS pane
 * @param back EVENTS again (where BACK goes)
 */
export function addTrackDayRow(menu: Menu, panel: HTMLElement, back: () => void): void {
  addGroupRow(menu, panel, TRACK_DAYS, back);
}

/**
 * One type's row in EVENTS.
 * @param menu the menu context
 * @param panel the EVENTS pane
 * @param group the type
 * @param back EVENTS again (where BACK goes)
 */
function addGroupRow(menu: Menu, panel: HTMLElement, group: EventGroup, back: () => void): void {
  const save = storyStore().save;
  const list = eventsOf(group);
  const locked = groupReasonOf(list, save, carToDrive());
  const row = eventRow(menu, panel, group.name, groupNoteOf(group, list, save, !!locked),
    () => showEventGroup(menu, group, list, back), locked);
  // (the type is marked when no car of yours, whole or damaged, suits an event you may enter)
  const open = list.filter((each) => !lockReasonOf(each, save?.licences ?? [], gateRepOf(save)));
  if (!locked && open.every((each) => lacksCar(each, save))) markNoCar(row);
  const fresh = FIX.newevents ? newCountOf(save, list) : 0;
  if (fresh) addNewRibbon(row, fresh);
  addRepMark(row, opensAt(list[0]), gateRepOf(save));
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
  lowerReason(card);
  return card;
}

/**
 * A type's rows: its events, and with ?chaltalk its challenges among them (story/challenge.ts).
 * @param group the type
 * @param list its events
 * @returns the challenge type's figures and the rows
 */
function rowsOf(group: EventGroup, list: StoryEvent[]) {
  const type = { name: group.name, slug: list[0]?.kind, events: list,
    firstRep: Math.min(...list.map(opensAt)) };
  const spread = FIX.challenges && FIX.chaltalk && list.length && !group.kinds.includes('skill');
  const rows = spread ? listOrder(list, opensAt, challengesOf(type.slug, type.name, type.firstRep))
    : list.map((event) => ({ event }));
  return { type, rows };
}

/**
 * One event's row in its type's list.
 * @param menu the menu context
 * @param panel the pane
 * @param event the event
 * @param again the list again (where BACK from the card goes)
 */
function addEventListRow(menu: Menu, panel: HTMLElement, event: StoryEvent, again: () => void) {
  const save = storyStore().save, rep = save?.rep ?? 0;
  const record = save ? recordOf(save, event.id) : undefined;
  const past = record ? finishesOf(record, event) : { top: 0, last: 0 };
  const note = eventNoteOf(event, rep, save) + (past.top ? '\nYOUR BEST P' + past.top
    + ' · LAST TIME P' + past.last : '');
  const row = eventRow(menu, panel, event.name, note,
    () => showEventDetail(menu, event, again), rowReasonOf(event, save));
  if (lacksCar(event, save)) markNoCar(row);
  addEventTrophy(row, past.top, event, 'big');
  if (!event.coming) addRepMark(row, opensAt(event), gateRepOf(save));
  if (FIX.newevents && isNewEvent(save, event)) addNewRibbon(row);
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
  // (?challenges: the locals' challenges first, in the types that have them)
  if (FIX.challenges && !FIX.chaltalk && list.length && !group.kinds.includes('skill')) {
    addChallengeRows(menu, panel, { name: group.name, slug: list[0].kind, events: list,
      firstRep: Math.min(...list.map(opensAt)) }, () => showEventGroup(menu, group, list, back));
  }
  // (?chaltalk: the challenges stand among the events, in the order they open)
  const { type, rows } = rowsOf(group, list);
  for (const item of rows) {
    if ('def' in item) {
      addChallengeRow(menu, panel, { type, def: item.def,
        back: () => showEventGroup(menu, group, list, back) });
      continue;
    }
    addEventListRow(menu, panel, item.event, () => showEventGroup(menu, group, list, back));
  }
  addLater(menu, panel, rep, group.name);
  addButton(menu, panel, '◀ BACK', back);
}

/**
 * ?onerun: after a round is accepted, the final card of a series just finished, or the between
 * rounds card of one still under way.
 * @param menu the menu context
 * @param event the event
 * @param home shows the home (renderHome sends a series under way back to its card)
 * @returns the screen was shown
 */
function afterRound(menu: Menu, event: StoryEvent, home: () => void): boolean {
  const save = storyStore().save, record = save ? recordOf(save, event.id) : undefined;
  if (!save || !record) return false;
  if (isSeasonDone(record, event)) {
    // (the series' trophy is presented first; ?trophyset)
    // (?trophyhome showed it at ACCEPT already)
    const final = () => showFinalCard(menu, event, record, home);
    if (isTrophyHome()) final(); else presentSeasonEnd(menu, event.id, final);
    return true;
  }
  const series = activeSeries(save);
  if (!series) return false;
  showBetweenRounds(menu, series, home);
  return true;
}

/**
 * Opens an event's card again (back from a round's results): its type's list is the card's BACK.
 * @param menu the menu context
 * @param eventId the event
 * @param back EVENTS again
 * @param home shows the home (?onerun: where the final card of a finished series goes)
 * @returns the final card of a finished series is shown (or its trophy, then it)
 */
export function openEventCard(menu: Menu, eventId: string, back: () => void,
  home?: () => void): boolean {
  const event = EVENTS.find((each) => each.id === eventId);
  if (FIX.onerun && event && afterRound(menu, event, home ?? back)) {
    return !activeSeries(storyStore().save!);
  }
  const group = GROUPS.find((each) => event && each.kinds.includes(event.kind));
  if (!event || !group) {
    back();
    return false;
  }
  const list = eventsOf(group);
  showEventDetail(menu, event, () => showEventGroup(menu, group, list, back));
  return false;
}

/**
 * An open event's card: a track day's tracks, or a series card (rounds, field, fee, prizes, START).
 * A COMING event is locked in its list and never gets here.
 * @param menu the menu context
 * @param event the event
 * @param back EVENTS again
 */
export function showEventDetail(menu: Menu, event: StoryEvent, back: () => void): void {
  // (the ribbon goes for good once the card is opened, from any way in)
  if (FIX.newevents && markOpened(storyStore().save, event.id)) autoSave();
  if (event.kind === 'trackday') showTrackDay(menu, back);
  else showSeriesCard(menu, event, back);
}
