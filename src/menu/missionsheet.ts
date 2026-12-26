// menu/missionsheet.ts - THE MISSION END SHEET: the results screen's own pane, table
// ('res' grid) and buttons, with a mission's verdict in place of the race's rows: PASSED or
// FAILED and why, one line per rule, then RETRY / NEXT / MISSIONS / MAIN MENU. Also the MISSIONS
// list (the Test Centre's setup and the sheet both open it). No second results screen: it is
// built from the same widgets (menu/widgets.ts) on the same menu root.
import { FIX } from '../core/fixes.ts';
import { addPane, addButton, addElement } from './widgets.ts';
import { hideMenu, showMenu } from '../menu.ts';
import { showTrackSelect } from './tracks.ts';
import { missionById, missionsOf } from '../missions/engine.ts';
import { missionNumber } from '../missions/testcentre.ts';
import { missionProgress } from '../story/store.ts';
import { fillLicencePicker } from './licencecard.ts';
import { loadProfile } from './profile.ts';
import { DRIVING_TEST_ID } from '../story/save.ts';
import { ARDS_LEGS, ardsLegOf } from '../missions/ardsdata.ts';
import { advancedOf } from '../missions/advancedata.ts';
import { showLicenceSheet } from './licencesheet.ts';
import type { Menu } from '../menu.ts';
import type { Mission, MissionSheet } from '../missions/types.ts';

// the most advisories that stay in the table of a sheet held sideways
const MAX_GRID_NOTES = 2;

/** What the sheet's buttons do (game/menuflow.ts supplies them). */
export interface MissionActions {
  retry: () => void;   // the same mission again (free)
  next: (missionId: string) => void;   // another mission
  missions: () => void;   // back to the list
  menu: () => void;   // the main menu
  launch: (mission: Mission) => void;   // starts a mission from the list the sheet opens
  levelId: string;   // the level the missions are of
}

/**
 * The table's rows: a pair of cells for each line; an advisory is a sentence, one cell across the
 * table (wrapping, not a narrow column) unless the notes are set apart.
 * @param grid the table
 * @param lines the sheet's lines
 * @param setApart the advisories are shown elsewhere (addWideNotes)
 */
function fillGrid(grid: HTMLElement, lines: MissionSheet['lines'], setApart: boolean): void {
  for (const line of lines) {
    if (line.advisory && setApart) continue;
    if (line.advisory) {
      const note = addElement(grid, 'div', line.label + ': ' + line.value, 'adv');
      note.style.cssText = 'grid-column:1 / -1;white-space:normal;max-width:310px;line-height:1.15';
      continue;
    }
    const cls = line.ok ? 'me' : 'pen';
    addElement(grid, 'div', line.label, cls);
    addElement(grid, 'div', line.value, cls);
  }
}

/**
 * The advisories as a block under the table, one line each.
 * @param panel the sheet's pane
 * @param lines the sheet's lines
 */
function addWideNotes(panel: HTMLElement, lines: MissionSheet['lines']): void {
  const notes = addElement(panel, 'div', '');
  notes.style.cssText = 'margin-top:6px;text-align:left';
  for (const line of lines.filter((one) => one.advisory)) {
    addElement(notes, 'div', line.label + ': ' + line.value, 'adv').style.cssText
      = 'white-space:normal;line-height:1.15;margin-bottom:3px';
  }
}

/**
 * The licence handed over (?licacc): the card with the player's name, the helmet and visor to
 * colour; DONE goes back to the sheet.
 * @param menu the menu context
 * @param sheet the sheet it came from
 * @param act the sheet's actions
 */
function showLicenceIssue(menu: Menu, sheet: MissionSheet, act: MissionActions): void {
  const isWide = innerWidth > innerHeight;
  const panel = addPane(menu, isWide);
  addElement(panel, 'h2', 'YOUR DRIVING LICENCE');
  const profile = loadProfile();
  fillLicencePicker(menu, panel, profile.name ?? '', profile.raceNum, 'DONE ▶',
    () => showMissionSheet(menu, sheet, act));
}

/**
 * The COLLECT YOUR LICENCE button (?licacc, on the sheet of the pass that earned it).
 * @param menu the menu context
 * @param parent where the button goes
 * @param sheet the sheet
 * @param act the sheet's actions
 */
function addLicenceButton(menu: Menu, parent: HTMLElement, sheet: MissionSheet,
  act: MissionActions): void {
  if (!FIX.licacc || !sheet.licence) return;
  addButton(menu, parent, 'COLLECT YOUR LICENCE ▶', () => showLicenceIssue(menu, sheet, act),
    'go');
}

/**
 * Shows the end sheet of a mission.
 * @param menu the menu context
 * @param sheet the sheet
 * @param act the buttons' actions
 */
export function showMissionSheet(menu: Menu, sheet: MissionSheet, act: MissionActions): void {
  if (FIX.licflow && menu.homeBack) {
    showLicenceSheet(menu, sheet, act, (column) => addLicenceButton(menu, column, sheet, act));
    return;
  }
  menu.root.className = '';
  // (landscape: a wide pane, the rule lines on the left and the buttons on the right, so the
  // whole sheet fits a phone held sideways; portrait stacks them)
  const isWide = innerWidth > innerHeight;
  const panel = addPane(menu, isWide);
  const head = addElement(panel, 'h2', sheet.headline);
  head.style.color = sheet.pass ? '#4fd8ff' : '#ff3a2a';
  addElement(panel, 'div', subtitleOf(sheet), 'sub');
  const body = isWide ? addElement(panel, 'div', '') : panel;
  if (isWide) body.style.cssText = 'display:flex;gap:16px;align-items:flex-start';
  const left = isWide ? addElement(body, 'div', '') : panel;
  const right = isWide ? addElement(body, 'div', '') : panel;
  if (isWide) right.style.cssText = 'flex:1;min-width:0';
  const grid = addElement(left, 'div', '', 'res');
  grid.style.gridTemplateColumns = 'repeat(2, auto)';
  // (landscape, with many advisories: they run full width under the table and the buttons, one
  // line each, so the sheet stays within a phone held sideways)
  const noteCount = sheet.lines.filter((one) => one.advisory).length;
  const wideNotes = FIX.tcmissions2 && isWide && noteCount > MAX_GRID_NOTES;
  fillGrid(grid, sheet.lines, wideNotes);
  if (wideNotes) addWideNotes(panel, sheet.lines);
  addLicenceButton(menu, right, sheet, act);
  addSheetButtons(menu, right, sheet, act);
}

/** @returns the sheet's small line under its headline: which licence part or mission it was */
function subtitleOf(sheet: MissionSheet): string {
  const leg = ardsLegOf(sheet.id), lesson = advancedOf(sheet.id);
  if (lesson) return 'ADVANCED LICENCE · ' + lesson.title;
  if (leg) return 'ARDS TEST ' + (ARDS_LEGS.indexOf(leg) + 1) + ' OF ' + ARDS_LEGS.length + ' · '
    + leg.carName;
  return 'MISSION ' + missionNumber(sheet.id) + ' · ' + sheet.title;
}

/**
 * The end sheet's buttons: NEXT, RETRY, MISSIONS and MAIN MENU - in ?storyhub only RETRY and HOME.
 * @param menu the menu context
 * @param right the column they go in
 * @param sheet the sheet
 * @param act what the buttons do
 */
function addSheetButtons(menu: Menu, right: HTMLElement, sheet: MissionSheet,
  act: MissionActions): void {
  // (?storyhub: two ways out - RETRY and HOME)
  const inStory = !!menu.homeBack;
  const next = sheet.next && !inStory ? missionById(sheet.next) : null;
  if (next) addButton(menu, right, 'NEXT: ' + shortTitle(next) + ' ▶', () => {
    hideMenu(menu);
    act.next(next.id);
  }, 'go');
  addButton(menu, right, sheet.pass && !inStory ? 'DO IT AGAIN ▶' : 'RETRY ▶', () => {
    hideMenu(menu);
    act.retry();
  }, next ? '' : 'go');
  const row = addElement(right, 'div', '', 'row');
  if (!inStory) addButton(menu, row, 'MISSIONS', () => {
    act.missions();
    showMenu(menu);
    showMissionList(menu, act.levelId, act.launch, () => showTrackSelect(menu));
  });
  addButton(menu, row, menu.homeBack ? 'HOME' : 'MAIN MENU', () => {
    if (menu.homeBack) {
      menu.homeBack(ardsLegOf(sheet.id) || advancedOf(sheet.id) ? 'licences' : 'home');
      return;
    }
    act.menu();
    showMenu(menu);
  });
}

/** @returns a mission's short name for a button: its number */
const shortTitle = (mission: Mission): string => 'MISSION ' + missionNumber(mission.id);

/**
 * Shows the MISSIONS list of a level: each mission one button, then BACK.
 * @param menu the menu context
 * @param levelId the level
 * @param launch starts a mission
 * @param back what BACK does
 * @param words ?storyhub: its own heading, line and rows before BACK (the LICENCES screen)
 */
export function showMissionList(menu: Menu, levelId: string, launch: (mission: Mission) => void,
  back: () => void, words?: { title: string; sub: string; extra?: (panel: HTMLElement) => void }):
  void {
  const panel = addPane(menu, false);
  addElement(panel, 'h2', words ? words.title : 'MISSIONS');
  addElement(panel, 'div', words ? words.sub
    : 'DRIVING LESSONS · THE SCHOOL CAR · RESTART IS FREE', 'sub');
  // (?story with a save: a passed mission is ticked and blue; it can still be played again)
  const progress = missionProgress();
  for (const mission of missionsOf(levelId)) {
    const isHeld = !!progress && progress.hasLicence && mission.id === DRIVING_TEST_ID;
    const isPassed = isHeld || (!!progress && progress.done.includes(mission.id));
    const button = addButton(menu, panel, '', () => {
      hideMenu(menu);
      launch(mission);
    }, isPassed ? 'cat passed' : 'cat');
    const text = addElement(button, 'div', '', 'tx');   // (as the track types' rows)
    addElement(text, 'span', missionNumber(mission.id) + ' · ' + mission.title
      + (isPassed ? ' \u2713' : ''), 'nm');
    const status = isHeld ? 'LICENCE HELD \u2713 · ' : isPassed ? 'PASSED \u2713 · ' : '';
    addElement(text, 'span', status + mission.blurb, 'k');
  }
  words?.extra?.(panel);
  addButton(menu, panel, '◀ BACK', back);
}
