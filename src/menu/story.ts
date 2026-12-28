// menu/story.ts - STORY, STAGE 1 (?story; docs/specs/story-stage1.md): the START (difficulty picked
// once and locked, then name and race number - the Settings widgets), the placeholder the player
// lands on, the SAVE CODE screen and RESTART STORY. Every screen is the menu's own (pane, rows,
// buttons). Leaving for the main menu counts as backing out of Story (the Test mode gate).
import { addPane, addButton, addElement } from './widgets.ts';
import { addNameField } from './namefield.ts';
import { addRaceNumberRow } from './racenumrow.ts';
import { saveProfile } from './profile.ts';
import { showMissionList } from './missionsheet.ts';
import { showHome } from './storyhome.ts';
import { FIX } from '../core/fixes.ts';
import { missionsOf } from '../missions/engine.ts';
import { DIFFICULTIES } from '../ai/traits.ts';
import { MENU_COL } from './palette.ts';
import { START_MONEY, STORY_DIFFS, newSave, restartSave } from '../story/save.ts';
import { CODE_WHY_TEXT, decodeSave, encodeSave } from '../story/savecode.ts';
import { markBackedOut, markTried, setSave, storyStore, autoSave } from '../story/store.ts';
import type { StoryDiff } from '../story/save.ts';
import type { Menu } from '../menu.ts';

const TEST_CENTRE = 'testcentre';
const pounds = (amount: number): string => '£' + amount.toLocaleString('en-GB');
const nameOf = (diff: StoryDiff): string => (DIFFICULTIES.find((entry) => entry.id === diff)
  ?.name ?? diff).toUpperCase();

/**
 * STORY pressed in the main menu: the start, the rest of the start, or the placeholder.
 * @param menu the menu context
 * @param leave the main menu again
 */
export function showStory(menu: Menu, leave: () => void): void {
  const out = () => {
    markBackedOut();
    leave();
  };
  const save = storyStore().save;
  if (!save) showStart(menu, out);
  else if (!save.started) showIdentity(menu, out);
  else showHub(menu, out);
}

/**
 * The difficulty buttons: one is marked, CONFIRM keeps it.
 * @param menu the menu context
 * @param panel the pane
 * @param first the difficulty marked at first (null: none)
 * @returns the picked difficulty, read when CONFIRM is pressed
 */
function addDifficultyRows(menu: Menu, panel: HTMLElement, first: StoryDiff | null):
  { picked: () => StoryDiff | null } {
  let picked = first;
  const buttons: HTMLButtonElement[] = [];
  STORY_DIFFS.forEach((diff, index) => {
    const button = addButton(menu, panel, '', () => {
      picked = diff;
      buttons.forEach((other, spot) => other.classList.toggle('on', spot === index));
    }, 'cat' + (diff === first ? ' on' : ''));
    const text = addElement(button, 'div', '', 'tx');
    addElement(text, 'span', nameOf(diff), 'nm');
    addElement(text, 'span', 'START MONEY ' + pounds(START_MONEY[diff]), 'k');
    buttons.push(button);
  });
  return { picked: () => picked };
}

/**
 * A line under a heading that shows a reason (a bad code, nothing picked).
 * @param panel the pane
 * @returns the line's setter
 */
function addNote(panel: HTMLElement): (text: string, good?: boolean) => void {
  const note = addElement(panel, 'div', '', 'msg');
  return (text, good = false) => {
    note.textContent = text;
    note.className = good ? 'msg ok' : 'msg';
  };
}

/**
 * START step 1: pick the difficulty (locked for the save) or paste a save code.
 * @param menu the menu context
 * @param out leaves Story
 */
function showStart(menu: Menu, out: () => void): void {
  const panel = addPane(menu, false);
  addElement(panel, 'h2', 'STORY · NEW GAME');
  addElement(panel, 'div', 'PICK YOUR DIFFICULTY. IT IS LOCKED FOR THIS SAVE.', 'sub');
  const rows = addDifficultyRows(menu, panel, null);
  const note = addNote(panel);
  const foot = addElement(panel, 'div', '', 'row');
  addButton(menu, foot, 'CONFIRM ▶', () => {
    const diff = rows.picked();
    if (!diff) {
      note('PICK A DIFFICULTY FIRST');
      return;
    }
    setSave(newSave(diff));
    showIdentity(menu, out);
  }, 'go');
  addButton(menu, panel, 'PASTE A SAVE CODE ›',
    () => showCode(menu, out, () => showStart(menu, out)));
  addButton(menu, panel, '◀ BACK', out);
}

/**
 * START step 2: the name and the race number, the Settings rows (the profile keeps them).
 * @param menu the menu context
 * @param out leaves Story
 */
function showIdentity(menu: Menu, out: () => void): void {
  const panel = addPane(menu, false);
  addElement(panel, 'h2', 'STORY · WHO ARE YOU');
  const field = addNameField(menu, panel, menu.profile, false);
  field.alsoSave(addRaceNumberRow(menu, panel, menu.profile, true));
  addButton(menu, panel, 'START ▶', () => {
    if (!field.save()) return;
    const save = storyStore().save;
    if (save) save.started = true;
    autoSave();
    showHub(menu, out);
  }, 'go');
  addButton(menu, panel, '◀ BACK', out);
}

/**
 * The placeholder the start lands on (stage 2 onward replaces it with the hub).
 * @param menu the menu context
 * @param out leaves Story
 */
function showHub(menu: Menu, out: () => void): void {
  const save = storyStore().save;
  if (!save) {
    showStart(menu, out);
    return;
  }
  // (?storyhub: YOUR HOME, no placeholder in between)
  if (FIX.storyhub) {
    showHome(menu, out, { code: () => showCode(menu, out, () => showHub(menu, out)),
      restart: () => showRestart(menu, out), startAgain: () => {
        setSave(restartSave(save, save.diff));
        showHub(menu, out);
      } });
    return;
  }
  const panel = addPane(menu, false);
  addElement(panel, 'h2', 'STORY');
  const box = addElement(panel, 'div', '', 'picker');
  const line = (name: string, value: string) => {
    const row = addElement(box, 'div', '', 'prow');
    addElement(row, 'div', name).style.cssText = 'flex:1;font-size:12px';
    addElement(row, 'div', value).style.cssText = 'font-size:12px;color:' + MENU_COL.good;
  };
  line('DIFFICULTY', nameOf(save.diff));
  line('MONEY', pounds(save.money));
  line('REP', String(save.rep));
  line('LICENCES', save.licences.length ? save.licences.join(', ').toUpperCase() : 'NONE');
  addElement(panel, 'div', 'THE REST OF STORY IS COMING', 'sub');
  addButton(menu, panel, 'DRIVING TEST ›', () => showMissionList(menu, TEST_CENTRE, (mission) => {
    markTried();
    menu.api.launch(mission.levelId, mission.car, { mission: mission.id });
  }, () => showHub(menu, out)), missionsOf(TEST_CENTRE).length ? 'go' : '');
  addButton(menu, panel, 'SAVE CODE ›', () => showCode(menu, out, () => showHub(menu, out)));
  addButton(menu, panel, 'RESTART STORY ›', () => showRestart(menu, out));
  addButton(menu, panel, '◀ BACK', out);
}

/**
 * Copies text: the clipboard, else the box selected for a manual copy.
 * @param box the code box
 * @returns the line to show
 */
function copyCode(box: HTMLTextAreaElement): string {
  box.select();
  try {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(box.value).catch(() => {});
      return 'COPIED';
    }
    return document.execCommand('copy') ? 'COPIED' : 'SELECTED · COPY IT BY HAND';
  } catch {
    return 'SELECTED · COPY IT BY HAND';
  }
}

/**
 * The SAVE CODE screen: your code to copy, a box to paste one into, LOAD.
 * @param menu the menu context
 * @param out leaves Story
 * @param back the screen it was opened from
 */
function showCode(menu: Menu, out: () => void, back: () => void): void {
  const panel = addPane(menu, false);
  addElement(panel, 'h2', 'SAVE CODE');
  const save = storyStore().save;
  const note = addNote(panel);
  const area = (label: string, readOnly: boolean): HTMLTextAreaElement => {
    addElement(panel, 'div', label, 'sub').style.textAlign = 'left';
    const box = document.createElement('textarea');
    box.className = 'namein';
    box.rows = 3;
    box.readOnly = readOnly;
    box.spellcheck = false;
    box.setAttribute('autocomplete', 'off');
    box.setAttribute('autocapitalize', 'off');
    // (the code shown and copied exactly as it is: no capitals styling over it)
    box.style.cssText = 'height:78px;padding:8px 10px;resize:none;word-break:break-all;'
      + 'text-transform:none';
    panel.appendChild(box);
    return box;
  };
  if (save) {
    const mine = area('YOUR CODE · KEEP IT SAFE (SAFARI CLEARS OLD SITE DATA)', true);
    mine.value = encodeSave(save, { name: menu.profile.name, raceNum: menu.profile.raceNum });
    addButton(menu, panel, 'COPY', () => note(copyCode(mine), true));
  }
  const theirs = area('PASTE A CODE', false);
  addButton(menu, panel, 'LOAD ›', () => loadCode(menu, theirs.value, note, out, !!save));
  addButton(menu, panel, '◀ BACK', back);
}

/**
 * Reads the pasted code; with a save already there it asks first.
 * @param menu the menu context
 * @param text the pasted text
 * @param note the line to show the answer on
 * @param out leaves Story
 * @param replacing a save is there to be replaced
 */
function loadCode(menu: Menu, text: string, note: (text: string, good?: boolean) => void,
  out: () => void, replacing: boolean): void {
  const found = decodeSave(text);
  if ('why' in found) {
    note(CODE_WHY_TEXT[found.why]);
    return;
  }
  const apply = () => {
    setSave(found.save);
    // (the identity copy: the name was checked again when the code was read)
    if (found.identity.name) menu.profile.name = found.identity.name;
    if (found.identity.raceNum) menu.profile.raceNum = found.identity.raceNum;
    saveProfile(menu.profile);
    showStory(menu, out);
  };
  if (replacing) showSure(menu, 'REPLACE YOUR SAVE?', 'THE CODE REPLACES YOUR SAVE ON THIS DEVICE.',
    apply, () => showCode(menu, out, () => showHub(menu, out)));
  else apply();
}

/**
 * An "are you sure?" screen.
 * @param menu the menu context
 * @param title its heading
 * @param text what will happen
 * @param yes what CONFIRM does
 * @param cancel what CANCEL does
 */
function showSure(menu: Menu, title: string, text: string, yes: () => void,
  cancel: () => void): void {
  const panel = addPane(menu, false);
  addElement(panel, 'h2', title);
  addElement(panel, 'div', text, 'sub');
  addButton(menu, panel, 'CONFIRM ▶', yes, 'go');
  addButton(menu, panel, 'CANCEL', cancel);
}

/**
 * RESTART STORY: are you sure; only the licences stay; the difficulty can change.
 * @param menu the menu context
 * @param out leaves Story
 */
function showRestart(menu: Menu, out: () => void): void {
  const save = storyStore().save;
  if (!save) return;
  const panel = addPane(menu, false);
  addElement(panel, 'h2', 'RESTART STORY');
  addElement(panel, 'div', 'ARE YOU SURE? YOU KEEP ONLY THE LICENCES YOU HAVE EARNED. MONEY, REP, '
    + 'CARS, EVENTS AND TROPHIES GO. PICK THE DIFFICULTY (YOU CAN CHANGE IT NOW).', 'sub');
  const rows = addDifficultyRows(menu, panel, save.diff);
  addButton(menu, panel, 'RESTART ▶', () => {
    setSave(restartSave(save, rows.picked() ?? save.diff));
    showHub(menu, out);
  }, 'go');
  addButton(menu, panel, 'CANCEL', () => showHub(menu, out));
}

