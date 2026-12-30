// menu/storyscreens.ts - THE STORY HOME'S SCREENS (?storyhub; docs/specs/story-hub.md): EVENTS,
// LICENCES (the Test Centre missions inside), the "next" screens (BUY & SELL, BANK), MORE (SAVE
// CODE, RESTART STORY, HOMES). Each is the menu's own pane, with the home strip over it; every BACK
// goes home. Words and order are the agreed mockup's ("RAC3R Story Hub").
import { addPane, addButton, addElement } from './widgets.ts';
import { showMissionList } from './missionsheet.ts';
import { missionsOf } from '../missions/engine.ts';
import { hideMenu } from '../menu.ts';
import { markTried, storyStore } from '../story/store.ts';
import { HOMES, LADDER, nextHome, roomLines } from '../story/homes.ts';
import { homeOfSave } from '../story/homebuy.ts';
import { addStrip, pounds } from './storystrip.ts';
import { showAccoladeGrid } from './accoladegrid.ts';
import { showSettings } from './settings.ts';
import { addStreetCard } from './storystreet.ts';
import { addCarstleTrackRow } from './carstletrack.ts';
import { addHighwayCard } from './storyhwrun.ts';
import { EVENT_GROUP_NAMES, addEventCards, addTrackDayRow } from './storyevents.ts';
import { FIX } from '../core/fixes.ts';
import { DEAL_MIN_REP } from '../story/dealdata.ts';
import { showSponsors, sponsorsNote, unseenCountOf } from './dealscreens.ts';
import { addNewRibbon } from './newribbon.ts';
import { showArdsList } from './ardssheet.ts';
import { showAdvancedList } from './advancedsheet.ts';
import { advancedLockedReason, advancedPassed } from '../story/advanced.ts';
import { ADV_LESSONS } from '../missions/advancedata.ts';
import { ardsLockedReason } from '../story/ards.ts';
import { addHeldSymbols, licencesHeld, showLicenceHub } from './licencehub.ts';
import type { Menu } from '../menu.ts';
import type { Mission } from '../missions/types.ts';

const TEST_CENTRE = 'testcentre';

/** What the screens need of the home: where BACK goes and the MORE items. */
export interface HomeWays {
  /** ?homebuy: looks at a home (its scene and card), given its id */
  view?: (id: string) => void;
  /** ?homebuy: you own another home now: its scene, then the hub */
  movedIn?: () => void;
  home: () => void;
  code: () => void;
  restart: () => void;
}

/** A pane (wide: the 720 px one) with the strip over it and the hub's own layout class. */
export function pane(menu: Menu, wide = false): HTMLElement {
  const panel = addPane(menu, wide);
  menu.root.classList.add('hub');
  addStrip(menu);
  return panel;
}

/**
 * A button that is a row of two lines: a name and its small words.
 * @param menu the menu context
 * @param parent the pane
 * @param name the big words
 * @param note the small words
 * @param onClick what a tap does
 * @param cls extra classes
 * @param locked greyed, with a reason as its tag
 * @returns the button
 */
export function rowButton(menu: Menu, parent: HTMLElement, name: string, note: string,
  onClick: () => void, cls = 'cat', locked = ''): HTMLButtonElement {
  const button = addButton(menu, parent, '', onClick, cls, !!locked, locked);
  const text = document.createElement('div');
  text.className = 'tx';
  addElement(text, 'span', name, 'nm');
  addElement(text, 'span', note, 'k');
  button.insertBefore(text, button.firstChild);
  return button;
}

/**
 * ?trophyhome: the ACCOLADES and SETTINGS rows of MORE, both coming back to MORE.
 * @param menu the menu context
 * @param panel the pane
 * @param again shows MORE again
 */
function addMoreRows(menu: Menu, panel: HTMLElement, again: () => void): void {
  rowButton(menu, panel, 'ACCOLADES', 'EVERYTHING YOU HAVE WON', () => showAccoladeGrid(menu,
    again));
  rowButton(menu, panel, 'SETTINGS', 'NAME · STEERING · SOUND', () => showSettings(menu, again));
}

/**
 * The count lines of an EVENTS row: how many are on offer, and the best first prize among them.
 * @param count how many offers stand
 * @param noun one of them, singular ("RUN")
 * @param pays what each pays the winner, pounds
 * @returns e.g. "3 RUNS ON OFFER" and "TOP PRIZE £900", one per \n
 */
export function offerCount(count: number, noun: string, pays: number[]): string {
  return count + ' ' + noun + (count === 1 ? '' : 'S') + ' ON OFFER\nTOP PRIZE '
    + pounds(Math.max(...pays));
}

/**
 * How many of the driving licence's missions are passed, and how many there are.
 * @returns the count done and the count of missions
 */
export function licenceCount(): { done: number; of: number } {
  const save = storyStore().save, all = missionsOf(TEST_CENTRE);
  const done = save ? all.filter((mission) => save.done.includes(mission.id)
    || (save.licences.includes('driving') && mission.id === 'tc5')).length : 0;
  return { done, of: all.length };
}

/** What EVENTS says it leads to next. */
export function eventsNext(): string {
  const save = storyStore().save;
  return save && save.licences.includes('driving') ? 'LICENCES · MORE COMING'
    : 'NEXT: YOUR DRIVING LICENCE';
}

// the other groups, locked: name, what it is, and what opens it (mockup order)
const GROUPS: [string, string, string][] = [
  ['HIGHWAY RUNS', 'SOLO, 5-10 KM · ALWAYS PAYS', 'DRIVING'],
  ['STREET RACES', 'ENTRY FEE · POT TO THE TOP', 'DRIVING'],
  ['HILL CLIMBS', 'SMALL ENGLISH HILLS · ROAD CARS', 'DRIVING'],
  ['GRASS TRACK', 'CHEAP CARS · MUD', 'DRIVING'],
  ['PARKING · DRIFT', 'SKILL EVENTS', 'DRIVING'],
  ['CIRCUIT RACING', 'ROAD-CAR CHAMPIONSHIPS', 'ARDS RACE LICENCE'],
  ['UP THE LADDER', 'NATIONAL RALLY · BTCC · GT · WRC · DAKAR · F1', 'REP + CAR SPEC'],
];

/**
 * The LICENCES row of EVENTS: as it was (the driving missions done), or with ?licflow the
 * licences held out of those on offer, with a small symbol for each one held.
 * @param menu the menu context
 * @param panel the pane
 * @param ways where BACK and the other screens go
 */
function addLicencesRow(menu: Menu, panel: HTMLElement, ways: HomeWays): void {
  const open = () => showLicences(menu, ways);
  if (!FIX.licflow) {
    const count = licenceCount();
    rowButton(menu, panel, 'LICENCES', 'DRIVING LICENCE · ' + count.done + ' OF ' + count.of
      + ' DONE', open, 'cat go');
    return;
  }
  const { held, of } = licencesHeld(storyStore().save);
  const button = rowButton(menu, panel, 'LICENCES', held + ' OF ' + of + ' HELD', open, 'cat go');
  addHeldSymbols(button, storyStore().save);
}

/**
 * EVENTS: LICENCES first, then the other groups, locked with what opens them.
 * @param menu the menu context
 * @param ways where BACK and the other screens go
 */
export function showEvents(menu: Menu, ways: HomeWays): void {
  const panel = pane(menu);
  addElement(panel, 'h2', 'EVENTS');
  addElement(panel, 'div', 'WHAT YOU CAN ENTER. LOCKED ROWS SAY WHAT OPENS THEM.', 'sub');
  addLicencesRow(menu, panel, ways);
  addCarstleTrackRow(menu, panel);
  const held = !!storyStore().save?.licences.includes('driving');
  if (FIX.storyevents) addTrackDayRow(menu, panel, () => showEvents(menu, ways));
  if (FIX.storymoney) addHighwayCard(menu, panel, () => showEvents(menu, ways));
  if (FIX.streetraces) addStreetCard(menu, panel, () => showEvents(menu, ways));
  if (FIX.storyevents) addEventCards(menu, panel, () => showEvents(menu, ways));
  const built = (group: string) => (FIX.storymoney && group === 'HIGHWAY RUNS')
    || (FIX.streetraces && group === 'STREET RACES')
    || (FIX.storyevents && EVENT_GROUP_NAMES.includes(group));
  for (const [name, note, needs] of GROUPS.filter(([group]) => !built(group))) {
    const reason = needs === 'DRIVING' ? (held ? 'COMING NEXT' : 'NEEDS LICENCE') : 'NEEDS '
      + needs.replace('REP + CAR SPEC', 'REP + CAR SPEC');
    rowButton(menu, panel, name, note, () => undefined, 'cat', reason);
  }
  addButton(menu, panel, '◀ BACK TO THE GARAGE', ways.home);
}

/**
 * The ARDS row of LICENCES: locked with its reason as before; with ?ardstest open from the driving
 * licence and rep 20, ticked once held.
 * @param menu the menu context
 * @param panel the pane
 * @param back shows LICENCES again
 */
function addArdsRow(menu: Menu, panel: HTMLElement, back: () => void): void {
  const save = storyStore().save;
  const why = save ? ardsLockedReason(save) : 'AFTER THE DRIVING LICENCE';
  if (!FIX.ardstest || !save) {
    rowButton(menu, panel, 'ARDS RACE LICENCE', 'ONE CLEAN LAP UNDER TIME · FEE', () => undefined,
      'cat', 'AFTER THE DRIVING LICENCE');
    return;
  }
  const isHeld = save.licences.includes('ards');
  rowButton(menu, panel, 'ARDS RACE LICENCE' + (isHeld ? ' \u2713' : ''),
    isHeld ? 'LICENCE HELD \u2713' : 'ONE CLEAN LAP UNDER TIME · FEE',
    () => showArdsList(menu, back), isHeld ? 'cat passed' : 'cat', why);
}

/**
 * The ADVANCED LICENCE row: as before (coming soon), or with ?advlicence its checklist.
 * @param menu the menu context
 * @param panel the pane
 * @param back shows LICENCES again
 */
function addAdvancedRow(menu: Menu, panel: HTMLElement, back: () => void): void {
  const save = storyStore().save;
  if (!FIX.advlicence || !save) {
    rowButton(menu, panel, 'ADVANCED LICENCE', 'NIGHT · WET · HANDBRAKE · OPTIONAL',
      () => undefined, 'cat', 'COMING SOON');
    return;
  }
  const isHeld = save.licences.includes('advanced'), why = advancedLockedReason(save);
  rowButton(menu, panel, 'ADVANCED LICENCE' + (isHeld ? ' \u2713' : ''),
    isHeld ? 'LICENCE HELD \u2713' : advancedPassed(save) + ' OF ' + ADV_LESSONS.length
      + ' TICKED · OPTIONAL', () => showAdvancedList(menu, back), isHeld ? 'cat passed' : 'cat',
    why);
}

/**
 * LICENCES: the driving licence with the Test Centre missions inside (ticks, LICENCE HELD), then
 * the licences that come after it, locked.
 * @param menu the menu context
 * @param ways where BACK goes
 */
export function showLicences(menu: Menu, ways: HomeWays): void {
  if (FIX.licflow) {
    showLicenceHub(menu, ways);
    return;
  }
  const start = (mission: Mission) => {
    markTried();
    hideMenu(menu);
    menu.api.launch(mission.levelId, mission.car, { mission: mission.id });
  };
  showMissionList(menu, TEST_CENTRE, start, () => showEvents(menu, ways), {
    title: 'LICENCES',
    sub: 'IN THE SCHOOL CAR AT THE TEST CENTRE. RESTARTS ARE FREE.',
    extra: (panelEl) => {
      addAdvancedRow(menu, panelEl, () => showLicences(menu, ways));
      addArdsRow(menu, panelEl, () => showLicences(menu, ways));
    },
  });
  menu.root.classList.add('hub');
  addStrip(menu);
}

/**
 * A "next" screen: the screen is built in a later step; it says so and goes home.
 * @param menu the menu context
 * @param title the screen's name
 * @param note what it will hold
 * @param ways where BACK goes
 */
export function showNext(menu: Menu, title: string, note: string, ways: HomeWays): void {
  const panel = pane(menu);
  addElement(panel, 'h2', title);
  addElement(panel, 'div', note, 'sub');
  addElement(panel, 'div', 'THIS COMES NEXT', 'sub');
  addButton(menu, panel, '◀ BACK', ways.home);
}

/**
 * MORE: the save code, restart story, the homes.
 * @param menu the menu context
 * @param ways where the items go
 */
export function showMore(menu: Menu, ways: HomeWays): void {
  const panel = pane(menu);
  // (?trophyhome: two more rows; on a screen on its side CSS lays them two across, so MORE fits)
  if (FIX.trophyhome && FIX.trophyset) panel.classList.add('hmore');
  addElement(panel, 'h2', 'MORE');
  rowButton(menu, panel, 'HOMES', 'YOUR HOME GROWS WITH YOUR REP', () => showHomes(menu, ways));
  if (FIX.trophyhome && FIX.trophyset) addMoreRows(menu, panel, () => showMore(menu, ways));
  const dealSave = FIX.deals ? storyStore().save : null;
  const showDeals = !!dealSave && (dealSave.rep >= DEAL_MIN_REP || !!dealSave.deals?.live.length);
  if (dealSave && showDeals) {
    const sponsorsRow = rowButton(menu, panel, 'SPONSORS', sponsorsNote(dealSave),
      () => showSponsors(menu, dealSave, () => showMore(menu, ways)));
    const unseen = unseenCountOf(dealSave);
    if (unseen) addNewRibbon(sponsorsRow, unseen);
  }
  rowButton(menu, panel, 'SAVE CODE', 'COPY OR PASTE YOUR SAVE', ways.code);
  rowButton(menu, panel, 'RESTART STORY', 'ONLY THE LICENCES STAY', ways.restart);
  addButton(menu, panel, '◀ BACK', ways.home);
}

/** The NEXT HOME bar: the rep so far toward the rep the next home opens at. */
function addNextHomeBar(panel: HTMLElement, rep: number): void {
  const next = nextHome(rep);
  const box = addElement(panel, 'div', '', 'hcap hnext');
  const bar = addElement(box, 'div', '', 'hbar');
  addElement(bar, 'i', '').style.width = (next.need ? Math.round(100 * next.have / next.need) : 100)
    + '%';
  const row = addElement(box, 'div', '', 'hrow');
  addElement(row, 'span', next.home ? 'NEXT HOME: ' + next.home.name : 'TOP HOME');
  addElement(row, 'span', 'REP ' + rep + (next.home ? '/' + next.home.rep : ''));
}

/**
 * ?homebuy: the HOMES page: each home's row says YOURS, its rep or its price, and what it holds
 * (story/homes.ts, the one table); a tap looks at it (VIEW).
 * @param menu the menu context
 * @param ways where the rows go
 * @param back where BACK goes
 */
function showHomesBuy(menu: Menu, ways: HomeWays, back: () => void): void {
  const panel = pane(menu), save = storyStore().save!, rep = save.rep;
  const mine = homeOfSave(save), mineAt = LADDER.indexOf(mine);
  addElement(panel, 'h2', 'HOMES');
  addElement(panel, 'div', 'TAP A HOME TO LOOK AT IT. IT HOLDS THE CARS AND TYRE SETS SHOWN.',
    'sub');
  addNextHomeBar(panel, rep);
  LADDER.forEach((home, index) => {
    // (YOURS in the row's own blue, a price in gold as every figure, REP n as a locked row's tag)
    const kind = home === mine ? 'mine' : index < mineAt || rep < home.rep ? '' : 'gold';
    const tag = home === mine ? 'YOURS' : index < mineAt ? 'MOVED ON' : rep < home.rep
      ? 'REP ' + home.rep : pounds(home.price);
    const row = rowButton(menu, panel, home.name, roomLines(home).join('\n'),
      () => ways.view?.(home.id), 'cat' + (home === mine ? ' passed' : ''));
    (row.querySelector('.k') as HTMLElement).style.whiteSpace = 'pre-line';
    row.insertAdjacentHTML('beforeend', '<span class="tag ' + kind + '">' + tag + '</span>');
  });
  addButton(menu, panel, '◀ BACK', back);
}

/** HOMES: each home, the rep it opens at and the cars it holds (story/homes.ts). */
export function showHomes(menu: Menu, ways: HomeWays,
  back = () => showMore(menu, ways)): void {
  if (FIX.homebuy) {
    showHomesBuy(menu, ways, back);
    return;
  }
  const panel = pane(menu);
  addElement(panel, 'h2', 'HOMES');
  addElement(panel, 'div', 'YOUR HOME GROWS WITH YOUR REP. EACH ONE IS A NEW HUB SCENE, WITH ROOM '
    + 'FOR MORE CARS.', 'sub');
  const rep = storyStore().save?.rep ?? 0;
  addNextHomeBar(panel, rep);
  HOMES.forEach((home, index) => rowButton(menu, panel, home.name + (index === 0 ? ' ✓' : ''),
    (index === 0 ? 'START · ' : 'REP ' + home.rep + ' · ') + home.cars
      + (home.cars === 1 ? ' CAR' : ' CARS'), () => undefined,
    'cat' + (index === 0 ? ' passed' : ''), index > 0 && rep < home.rep ? 'LOCKED' : ''));
  addElement(panel, 'div', 'REP NUMBERS AND CAR SPACES ARE EXAMPLES. MOVING IS YOUR CHOICE: A '
    + 'NEW HOME COSTS MONEY.', 'sub');
  addButton(menu, panel, '◀ BACK', () => showMore(menu, ways));
}
