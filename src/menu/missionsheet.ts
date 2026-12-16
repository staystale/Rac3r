// menu/missionsheet.ts - THE MISSION END SHEET: the results screen's own pane, table
// ('res' grid) and buttons, with a mission's verdict in place of the race's rows: PASSED or
// FAILED and why, one line per rule, then RETRY / NEXT / MISSIONS / MAIN MENU. Also the MISSIONS
// list (the Test Centre's setup and the sheet both open it). No second results screen: it is
// built from the same widgets (menu/widgets.ts) on the same menu root.
import { addPane, addButton, addElement } from './widgets.ts';
import { hideMenu, showMenu } from '../menu.ts';
import { showTrackSelect } from './tracks.ts';
import { missionById, missionsOf } from '../missions/engine.ts';
import { missionNumber } from '../missions/testcentre.ts';
import type { Menu } from '../menu.ts';
import type { Mission, MissionSheet } from '../missions/types.ts';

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
 * Shows the end sheet of a mission.
 * @param menu the menu context
 * @param sheet the sheet
 * @param act the buttons' actions
 */
export function showMissionSheet(menu: Menu, sheet: MissionSheet, act: MissionActions): void {
  menu.root.className = '';
  // (landscape: a wide pane, the rule lines on the left and the buttons on the right, so the
  // whole sheet fits a phone held sideways; portrait stacks them)
  const isWide = innerWidth > innerHeight;
  const panel = addPane(menu, isWide);
  const head = addElement(panel, 'h2', sheet.headline);
  head.style.color = sheet.pass ? '#4fd8ff' : '#ff3a2a';
  addElement(panel, 'div', 'MISSION ' + missionNumber(sheet.id) + ' · ' + sheet.title, 'sub');
  const body = isWide ? addElement(panel, 'div', '') : panel;
  if (isWide) body.style.cssText = 'display:flex;gap:16px;align-items:flex-start';
  const left = isWide ? addElement(body, 'div', '') : panel;
  const right = isWide ? addElement(body, 'div', '') : panel;
  if (isWide) right.style.cssText = 'flex:1;min-width:0';
  const grid = addElement(left, 'div', '', 'res');
  grid.style.gridTemplateColumns = 'repeat(2, auto)';
  for (const line of sheet.lines) {
    if (line.advisory) {
      // (an advisory is a sentence: one cell across the table, wrapping, not a narrow column)
      const note = addElement(grid, 'div', line.label + ': ' + line.value, 'adv');
      note.style.cssText = 'grid-column:1 / -1;white-space:normal;max-width:310px;line-height:1.15';
      continue;
    }
    const cls = line.ok ? 'me' : 'pen';
    addElement(grid, 'div', line.label, cls);
    addElement(grid, 'div', line.value, cls);
  }
  const next = sheet.next ? missionById(sheet.next) : null;
  if (next) addButton(menu, right, 'NEXT: ' + shortTitle(next) + ' ▶', () => {
    hideMenu(menu);
    act.next(next.id);
  }, 'go');
  addButton(menu, right, sheet.pass ? 'DO IT AGAIN ▶' : 'RETRY ▶', () => {
    hideMenu(menu);
    act.retry();
  }, next ? '' : 'go');
  const row = addElement(right, 'div', '', 'row');
  addButton(menu, row, 'MISSIONS', () => {
    act.missions();
    showMenu(menu);
    showMissionList(menu, act.levelId, act.launch, () => showTrackSelect(menu));
  });
  addButton(menu, row, 'MAIN MENU', () => {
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
 */
export function showMissionList(menu: Menu, levelId: string, launch: (mission: Mission) => void,
  back: () => void): void {
  const panel = addPane(menu, false);
  addElement(panel, 'h2', 'MISSIONS');
  addElement(panel, 'div', 'DRIVING LESSONS · THE SCHOOL CAR · RESTART IS FREE', 'sub');
  for (const mission of missionsOf(levelId)) {
    const button = addButton(menu, panel, '', () => {
      hideMenu(menu);
      launch(mission);
    }, 'cat');
    const text = addElement(button, 'div', '', 'tx');   // (as the track types' rows)
    addElement(text, 'span', missionNumber(mission.id) + ' · ' + mission.title, 'nm');
    addElement(text, 'span', mission.blurb, 'k');
  }
  addButton(menu, panel, '◀ BACK', back);
}
