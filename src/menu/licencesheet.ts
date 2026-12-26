// menu/licencesheet.ts - THE END OF A LICENCE MISSION OR LESSON, CLEAR AND POSITIVE (?licflow): a
// big PASSED with the lesson's name and what is ticked now, a short flash and the win sound; or
// NOT PASSED YET with the one reason and the one tip and the lose sound. The last part of a
// licence is a bigger moment: the licence's name EARNED and its rep. ACCEPT goes back to the
// licence's own submenu; RETRY goes again. Built from the menu's own widgets, in the same pane as
// the results (menu/missionsheet.ts calls it).
import { addPane, addButton, addElement } from './widgets.ts';
import { hideMenu } from '../menu.ts';
import { MENU_COL } from './palette.ts';
import { addLicenceSymbol } from './licencesymbols.ts';
import { licenceCount } from './storyscreens.ts';
import { storyStore } from '../story/store.ts';
import { ADVANCED_REP_BONUS, advancedPassed } from '../story/advanced.ts';
import { ARDS_REP_BONUS, ardsPassed } from '../story/ards.ts';
import { ADV_LESSONS, advancedOf } from '../missions/advancedata.ts';
import { ARDS_LEGS, ardsLegOf } from '../missions/ardsdata.ts';
import { sfx } from '../audiosfx.ts';
import type { LicenceKind } from './licencesymbols.ts';
import type { Menu } from '../menu.ts';
import type { MissionSheet } from '../missions/types.ts';
import type { MissionActions } from './missionsheet.ts';

// the existing jingles: the winner's for a pass, the low one for a miss (game/moresounds.ts)
const WIN_SOUND = 'finish-1st', LOSE_SOUND = 'finish-low';
// ms of one flash pulse; three of them fill the first second
const PULSE_MS = 300, PULSES = 3;
const CSS = `
@keyframes licflash { 0%, 100% { filter: none; }
  50% { filter: brightness(2.6) drop-shadow(0 0 10px #ffffff); } }
#menu .licflash { animation: licflash ${PULSE_MS}ms ease-in-out ${PULSES}; }
#menu .licbig { margin: 6px 0 2px; letter-spacing: .08em; }
#menu .licnote { font-size: 13px; line-height: 1.25; white-space: normal; margin: 4px 0;
  opacity: 1; }
`;
let isStyled = false;
// the sheet whose sound has played (a sheet shown again, after the licence card, is silent)
let soundedSheet: MissionSheet | null = null;

/** The licence a sheet's mission belongs to (the submenu ACCEPT returns to). */
export function licenceOfSheet(sheet: MissionSheet): LicenceKind {
  if (advancedOf(sheet.id)) return 'advanced';
  return ardsLegOf(sheet.id) ? 'ards' : 'driving';
}

/** @returns what is ticked now, in words: "ADVANCED DRIVING: 2 OF 4 DONE" */
function progressOf(kind: LicenceKind): string {
  const save = storyStore().save;
  if (!save) return '';
  if (kind === 'advanced') {
    return 'ADVANCED DRIVING: ' + advancedPassed(save) + ' OF ' + ADV_LESSONS.length + ' DONE';
  }
  if (kind === 'ards') {
    return 'ARDS TEST: ' + ardsPassed(save) + ' OF ' + ARDS_LEGS.length + ' DONE';
  }
  const count = licenceCount();
  return 'DRIVING LICENCE: ' + count.done + ' OF ' + count.of + ' DONE';
}

/** @returns the earned licence's name and the rep it brought ('' for none) */
function earnedOf(sheet: MissionSheet): { name: string; rep: string } | null {
  if (sheet.advancedLicence) {
    return { name: 'ADVANCED DRIVING LICENCE', rep: '+' + ADVANCED_REP_BONUS + ' REP' };
  }
  if (sheet.ardsLicence) return { name: 'ARDS RACE LICENCE', rep: '+' + ARDS_REP_BONUS + ' REP' };
  return sheet.licence ? { name: 'DRIVING LICENCE', rep: '' } : null;
}

/**
 * The headline block: the big words, flashing three times.
 * @param panel where it goes
 * @param sheet the sheet
 */
function addHeadline(panel: HTMLElement, sheet: MissionSheet): void {
  const earned = sheet.pass ? earnedOf(sheet) : null;
  const colour = sheet.pass ? MENU_COL.good : MENU_COL.bad;
  const big = addElement(panel, 'h2', sheet.pass ? 'PASSED' : 'NOT PASSED YET', 'licbig licflash');
  big.style.cssText = `color:${colour};font-size:${earned ? 26 : sheet.pass ? 34 : 22}px`;
  addElement(panel, 'div', sheet.title, 'sub').style.cssText = 'opacity:1;font-size:13px';
  if (earned) {
    const box = addElement(panel, 'div', '', 'licflash');
    box.style.cssText = `text-align:center;margin:8px 0;padding:8px;border:3px solid `
      + `${MENU_COL.gold};background:${MENU_COL.well}`;
    addLicenceSymbol(box, licenceOfSheet(sheet), 4);
    addElement(box, 'div', earned.name + ' EARNED', 'licbig').style.cssText
      = `color:${MENU_COL.gold};font-size:16px`;
    if (earned.rep) addElement(box, 'div', earned.rep, 'licnote').style.color = MENU_COL.gold;
  }
}

/**
 * The words under the headline: what is ticked now; on a miss, the one reason and the one tip.
 * @param panel where they go
 * @param sheet the sheet
 */
function addWords(panel: HTMLElement, sheet: MissionSheet): void {
  const kind = licenceOfSheet(sheet);
  if (!sheet.pass) {
    addElement(panel, 'div', 'WHY: ' + (sheet.reason ?? sheet.headline), 'licnote')
      .style.color = MENU_COL.bad;
    addElement(panel, 'div', 'TIP: ' + (sheet.tip ?? ''), 'licnote').style.color = MENU_COL.fg;
  } else if (/,/.test(sheet.headline)) {
    addElement(panel, 'div', sheet.headline.replace('PASSED, ', ''), 'licnote');
  }
  addElement(panel, 'div', progressOf(kind), 'licnote').style.color = MENU_COL.gold;
}

/**
 * The end sheet of a licence mission or lesson (Story: ACCEPT goes to the licence's submenu).
 * @param menu the menu context
 * @param sheet the sheet
 * @param act the sheet's actions
 * @param addCollect puts the COLLECT YOUR LICENCE button in a column (?licacc)
 */
export function showLicenceSheet(menu: Menu, sheet: MissionSheet, act: MissionActions,
  addCollect: (column: HTMLElement) => void): void {
  if (!isStyled) {
    isStyled = true;
    addElement(document.head, 'style', CSS);
  }
  menu.root.className = '';
  const isWide = innerWidth > innerHeight;
  const panel = addPane(menu, isWide);
  const body = isWide ? addElement(panel, 'div', '') : panel;
  if (isWide) body.style.cssText = 'display:flex;gap:16px;align-items:flex-start';
  const left = isWide ? addElement(body, 'div', '') : panel;
  const right = isWide ? addElement(body, 'div', '') : panel;
  if (isWide) right.style.cssText = 'flex:1;min-width:0';
  addHeadline(left, sheet);
  addWords(left, sheet);
  if (soundedSheet !== sheet) {
    soundedSheet = sheet;
    sfx(sheet.pass ? WIN_SOUND : LOSE_SOUND);
  }
  addCollect(right);
  addSheetButtons(menu, right, sheet, act);
}

/**
 * ACCEPT and RETRY: the main one is ACCEPT on a pass, RETRY on a miss.
 * @param menu the menu context
 * @param parent the column
 * @param sheet the sheet
 * @param act what they do
 */
function addSheetButtons(menu: Menu, parent: HTMLElement, sheet: MissionSheet,
  act: MissionActions): void {
  const accept = () => menu.homeBack!(licenceOfSheet(sheet));
  const retry = () => {
    hideMenu(menu);
    act.retry();
  };
  if (sheet.pass) {
    addButton(menu, parent, 'ACCEPT ▶', accept, 'go');
    addButton(menu, parent, 'RETRY', retry);
  } else {
    addButton(menu, parent, 'RETRY ▶', retry, 'go');
    addButton(menu, parent, 'ACCEPT', accept);
  }
}
