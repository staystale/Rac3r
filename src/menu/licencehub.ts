// menu/licencehub.ts - LICENCES AS THREE BUTTONS (?licflow): DRIVING LICENCE, ADVANCED DRIVING and
// ARDS RACE LICENCE, each with its name and one short state (held, n of m done, or what opens
// it), each opening its own submenu; BACK from a submenu returns here. A licence held shows its
// small symbol on its button (menu/licencesymbols.ts). Greyed when locked, as elsewhere.
import { addButton, addElement } from './widgets.ts';
import { showMissionList } from './missionsheet.ts';
import { showAdvancedList } from './advancedsheet.ts';
import { showArdsList } from './ardssheet.ts';
import { addLicenceSymbol, addLicenceSymbols } from './licencesymbols.ts';
import { addStrip } from './storystrip.ts';
import { rowButton, pane, licenceCount, showEvents } from './storyscreens.ts';
import type { HomeWays } from './storyscreens.ts';
import { hideMenu } from '../menu.ts';
import { markTried, storyStore } from '../story/store.ts';
import { advancedPassed } from '../story/advanced.ts';
import { ardsLockedReason, ardsPassed } from '../story/ards.ts';
import { ADV_LESSONS } from '../missions/advancedata.ts';
import { ARDS_LEGS } from '../missions/ardsdata.ts';
import { FIX } from '../core/fixes.ts';
import type { Menu } from '../menu.ts';
import type { LicenceKind } from './licencesymbols.ts';
import type { Mission } from '../missions/types.ts';
import type { StorySave } from '../story/save.ts';

const TEST_CENTRE = 'testcentre';
// art pixels to screen pixels for the symbols on a row (the small cups' scale)
const SYMBOL_SCALE = 2;
// the rows on a sideways phone: low enough that BACK stays on screen with all three above it
const LOW_ROW = ';min-height:44px;padding-top:4px;padding-bottom:4px;margin:0 0 6px';

/**
 * The licences that exist on this link: the driving licence always, the advanced one with
 * ?advlicence, the ARDS one with ?ardstest.
 * @returns their kinds
 */
export function licencesOnOffer(): LicenceKind[] {
  const kinds: LicenceKind[] = ['driving'];
  if (FIX.advlicence) kinds.push('advanced');
  if (FIX.ardstest) kinds.push('ards');
  return kinds;
}

/**
 * How many of the licences on offer a save holds.
 * @param save the Story save
 * @returns the count held and the count on offer
 */
export function licencesHeld(save: StorySave | null): { held: number; of: number } {
  const kinds = licencesOnOffer();
  return { held: save ? kinds.filter((kind) => save.licences.includes(kind)).length : 0,
    of: kinds.length };
}

/**
 * A button of the hub: name, one state, and the licence's symbol when it is held.
 * @param menu the menu context
 * @param panel the pane
 * @param row the button's words and what a tap does
 * @param isHeld the licence is held
 * @param kind which licence
 * @param locked why it is greyed ('' when open)
 */
function addLicenceRow(menu: Menu, panel: HTMLElement, row: { name: string; note: string;
  open: () => void }, isHeld: boolean, kind: LicenceKind, locked = ''): void {
  const button = rowButton(menu, panel, row.name, row.note, row.open,
    isHeld ? 'cat passed' : 'cat', locked);
  if (isHeld) addLicenceSymbol(button, kind, SYMBOL_SCALE);
}

/**
 * LICENCES: three buttons, then BACK to EVENTS.
 * @param menu the menu context
 * @param ways where BACK goes
 */
export function showLicenceHub(menu: Menu, ways: HomeWays): void {
  const panel = pane(menu);
  const save = storyStore().save!;
  const open = (kind: LicenceKind) => () => showLicenceSub(menu, ways, kind);
  addElement(panel, 'h2', 'LICENCES');
  const driving = save.licences.includes('driving'), count = licenceCount();
  addLicenceRow(menu, panel, { name: 'DRIVING LICENCE', open: open('driving'),
    note: driving ? 'LICENCE HELD' : count.done + ' OF ' + count.of + ' DONE' }, driving,
  'driving');
  const advanced = save.licences.includes('advanced');
  addLicenceRow(menu, panel, { name: 'ADVANCED DRIVING', open: open('advanced'),
    note: !FIX.advlicence ? 'COMING SOON' : advanced ? 'LICENCE HELD'
      : advancedPassed(save) + ' OF ' + ADV_LESSONS.length + ' DONE' }, advanced, 'advanced',
  FIX.advlicence ? '' : 'LOCKED');
  const ards = save.licences.includes('ards');
  const ardsWhy = FIX.ardstest ? ardsLockedReason(save) : 'AFTER THE DRIVING LICENCE';
  addLicenceRow(menu, panel, { name: 'ARDS RACE LICENCE', open: open('ards'),
    note: ards ? 'LICENCE HELD' : ardsWhy || ardsPassed(save) + ' OF ' + ARDS_LEGS.length
      + ' DONE' }, ards, 'ards', ards || !ardsWhy ? '' : 'LOCKED');
  addButton(menu, panel, '◀ BACK', () => showEvents(menu, ways));
  if (innerWidth > innerHeight) {
    for (const button of panel.querySelectorAll('button')) button.style.cssText += LOW_ROW;
  }
}

/**
 * One licence's own submenu: the driving missions, the four lessons, or the three circuits.
 * BACK returns to LICENCES.
 * @param menu the menu context
 * @param ways where the screens go
 * @param kind which licence
 */
export function showLicenceSub(menu: Menu, ways: HomeWays, kind: LicenceKind): void {
  const back = () => showLicenceHub(menu, ways);
  if (kind === 'advanced') showAdvancedList(menu, back);
  else if (kind === 'ards') showArdsList(menu, back);
  else {
    const start = (mission: Mission) => {
      markTried();
      hideMenu(menu);
      menu.api.launch(mission.levelId, mission.car, { mission: mission.id });
    };
    showMissionList(menu, TEST_CENTRE, start, back, { title: 'DRIVING LICENCE',
      sub: 'IN THE SCHOOL CAR AT THE TEST CENTRE. RESTARTS ARE FREE.' });
    menu.root.classList.add('hub');
    addStrip(menu);
  }
}

/**
 * The symbols of the licences held at the end of a row.
 * @param parent the row's button
 * @param save the Story save
 */
export function addHeldSymbols(parent: HTMLElement, save: StorySave | null): void {
  if (save) addLicenceSymbols(parent, save.licences.filter((kind) => licencesOnOffer()
    .includes(kind as LicenceKind)), SYMBOL_SCALE);
}
