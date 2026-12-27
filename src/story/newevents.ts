// story/newevents.ts - WHAT IS NEW AND WHAT HAS UNLOCKED (?newevents; owner 12-27): the events
// unlocked but never opened (they carry a NEW ribbon until their card is opened) and the unlocks
// not told yet (one card at the home says them). Both are worked out from the save, never from the
// cause: an unlock is anything the rep and the licences open now that they did not open when the
// last card was told - events, street race classes, the ARDS test, the advanced lessons, a home,
// a licence - so a new cause needs no new code here. The save keeps only the events opened and
// the highest rep and the licences told at (save.opened, save.told). No DOM: node tests it
// (tools/newevents.mjs).
import { FIX } from '../core/fixes.ts';
import { CAR_CLASSES, classLabel } from '../carclass.ts';
import { EVENTS, lockReasonOf } from './events.ts';
import { classRepOf, gateRepOf, isClassOpen } from './eventladder.ts';
import { HOMES } from './homes.ts';
import { ardsLockedReason } from './ards.ts';
import { advancedLockedReason } from './advanced.ts';
import { balanceRep } from './repfloor.ts';
import { FIRST_RUN_ID } from './highwayrun.ts';
import type { StoryEvent } from './events.ts';
import type { StorySave } from './save.ts';

/** What kind of thing unlocked: the card's headline and its confetti follow it. */
export type UnlockKind = 'licence' | 'home' | 'test' | 'lessons' | 'event' | 'class';

/** One unlock: a key that never changes, its kind and its name in capitals. */
export interface Unlock { key: string; kind: UnlockKind; name: string }

// the licences' names, and the most opened events kept (the save's lists are capped)
const LICENCE_NAMES: Record<string, string> = { driving: 'DRIVING LICENCE',
  advanced: 'ADVANCED LICENCE', ards: 'ARDS RACE LICENCE' };
const OPENED_MAX = 200;

/**
 * Whether an event is unlocked by the licences and the rep (a car in the garage is no part of it).
 * @param event the event
 * @param save the save, or a copy with the rep and licences of an earlier day
 * @returns true when its row is open
 */
const isUnlocked = (event: StoryEvent, save: StorySave): boolean => !event.coming
  && !lockReasonOf(event, save.licences, gateRepOf(save));

/**
 * The street race classes the rep has opened, one unlock for each step that opens some.
 * @param save the save (or a copy at another day)
 * @returns the unlocks, lowest step first
 */
function classUnlocks(save: StorySave): Unlock[] {
  const open = CAR_CLASSES.filter((each) => isClassOpen(each, gateRepOf(save)));
  const steps = [...new Set(open.map(classRepOf))].sort((one, two) => one - two);
  return steps.map((step) => {
    const here = open.filter((each) => classRepOf(each) === step);
    return { key: 'classes:' + step, kind: 'class' as const, name: here.length === 1
      ? classLabel(here[0]).toUpperCase() + ' STREET RACES' : here.length
      + ' STREET RACE CLASSES' };
  });
}

/**
 * Everything the licences and the rep open for a save.
 * @param save the save (or a copy at another day)
 * @returns the unlocks: licences, homes, the tests, events (in the table's order), classes
 */
export function unlocksOf(save: StorySave): Unlock[] {
  const out: Unlock[] = save.licences.map((each) => ({ key: 'licence:' + each, kind: 'licence',
    name: LICENCE_NAMES[each] ?? each.toUpperCase() }));
  const rep = balanceRep(save.rep);
  for (const home of HOMES.slice(1)) {
    if (rep >= home.rep) out.push({ key: 'home:' + home.id, kind: 'home', name: home.name });
  }
  const isDriver = save.licences.includes('driving');
  if (FIX.ardstest && isDriver && !ardsLockedReason(save)) {
    out.push({ key: 'test:ards', kind: 'test', name: 'ARDS LICENCE TEST' });
  }
  if (FIX.advlicence && isDriver && !advancedLockedReason(save)) {
    out.push({ key: 'lessons:advanced', kind: 'lessons', name: 'ADVANCED LESSONS' });
  }
  for (const event of EVENTS.filter((each) => isUnlocked(each, save))) {
    out.push({ key: 'event:' + event.id, kind: 'event', name: event.name });
  }
  return FIX.streetraces && isDriver ? [...out, ...classUnlocks(save)] : out;
}

/**
 * Makes the lists of a save that has none: it is an old save (a new career gets them with the
 * save), so what it raced counts as opened and what is open counts as told.
 * @param save the save, changed in place
 * @returns the save has the lists
 */
export function ensureLists(save: StorySave): boolean {
  if (!FIX.newevents) return false;
  if (!save.told) save.told = { rep: gateRepOf(save), licences: [...save.licences] };
  if (!save.opened) save.opened = Object.keys(save.events ?? {});
  return true;
}

/**
 * Whether an event wears the NEW ribbon: unlocked, never opened, and never raced (a result is a
 * card opened, whatever the lists say).
 * @param save the save
 * @param event the event
 * @returns true for a ribbon
 */
export const isNewEvent = (save: StorySave | null | undefined, event: StoryEvent): boolean =>
  !!save && ensureLists(save) && !save.opened!.includes(event.id) && !save.events?.[event.id]
  && isUnlocked(event, save);

/**
 * How many of a list of events wear the ribbon.
 * @param save the save
 * @param events the events
 * @returns the count
 */
export const newCountOf = (save: StorySave | null | undefined, events: StoryEvent[]): number =>
  events.filter((each) => isNewEvent(save, each)).length;

/**
 * Takes the ribbon off an event for good: its card was opened.
 * @param save the save, changed in place
 * @param eventId the event
 * @returns the save changed (write it)
 */
export function markOpened(save: StorySave | null | undefined, eventId: string): boolean {
  if (!save || !ensureLists(save) || save.opened!.includes(eventId)) return false;
  if (save.opened!.length >= OPENED_MAX) save.opened!.shift();
  save.opened!.push(eventId);
  return true;
}

/**
 * The save as it stood when it was last told: the rep and licences told at, with nothing that
 * opens the first rung by itself (the first run done, a result) so that rung tells when it comes.
 * @param save the save
 * @returns a copy for unlocksOf
 */
const toldState = (save: StorySave): StorySave => ({ ...save, rep: save.told!.rep,
  licences: save.told!.licences, done: save.done.filter((each) => each !== FIRST_RUN_ID),
  events: undefined, hw: undefined, street: undefined });

/**
 * What has unlocked since the last card, and told from now on: what is open now that was not at
 * the rep and with the licences told at. A rep lost and earned again opens nothing new.
 * @param save the save, changed in place
 * @returns the unlocks not told before, in the order of unlocksOf (none: nothing to tell)
 */
export function takeUnlocks(save: StorySave | null | undefined): Unlock[] {
  if (!save || !ensureLists(save)) return [];
  const told = save.told!, known = new Set(unlocksOf(toldState(save)).map((each) => each.key));
  const fresh = unlocksOf(save).filter((each) => !known.has(each.key));
  save.told = { rep: Math.max(told.rep, gateRepOf(save)),
    licences: [...new Set([...told.licences, ...save.licences])] };
  return fresh;
}

/** What the unlock card says and does, worked out from what unlocked. */
export interface UnlockWords {
  title: string; lines: string[];
  size: 'small' | 'middle' | 'big';   // the confetti: one thing, several, a licence / home / step
  goes: 'events' | 'licences' | 'ards' | 'advanced' | 'home';   // where SHOW ME leads
}

// the names the card gives before "+N MORE", the headline of each kind alone, SHOW ME's place
const NAMES_SHOWN = 4, NAMES_WITH_STEP = 3;
const ONE_TITLE: Record<UnlockKind, string> = { licence: 'NEW LICENCE!', home: 'NEW HOME!',
  test: 'NEW TEST!', lessons: 'NEW LESSONS!', event: 'NEW EVENT!', class: 'NEW STREET RACES!' };
const GOES: [UnlockKind, UnlockWords['goes']][] = [['event', 'events'], ['licence', 'licences'],
  ['test', 'ards'], ['lessons', 'advanced'], ['home', 'home'], ['class', 'events']];

/**
 * The card for the unlocks, with a career step told at the same moment (one card, not two).
 * @param unlocks what unlocked (not empty unless a step is given)
 * @param step the step's title and lines (a milestone), or null
 * @returns the headline, the lines (names only, the first few, then "+N MORE"), the confetti size
 * and where SHOW ME goes
 */
export function wordsOfUnlocks(unlocks: Unlock[], step: { title: string; lines: string[] } | null):
UnlockWords {
  const count = unlocks.length, shown = step ? NAMES_WITH_STEP : NAMES_SHOWN;
  const names = unlocks.slice(0, shown).map((each) => each.name);
  if (count > shown) names.push('+' + (count - shown) + ' MORE');
  const isAllEvents = count > 0 && unlocks.every((each) => each.kind === 'event');
  const title = step ? step.title : count === 1 ? ONE_TITLE[unlocks[0].kind]
    : count + (isAllEvents ? ' NEW EVENTS!' : ' NEW THINGS!');
  const isBig = !!step || unlocks.some((each) => each.kind === 'licence' || each.kind === 'home');
  const goes = GOES.find(([kind]) => unlocks.some((each) => each.kind === kind))?.[1] ?? 'events';
  return { title, lines: [...(step ? [...step.lines, 'NEW:'] : []), ...(count === 1 && !step
    ? [unlocks[0].name] : names)], size: isBig ? 'big' : count > 1 ? 'middle' : 'small', goes };
}
