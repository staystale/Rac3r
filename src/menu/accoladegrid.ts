// menu/accoladegrid.ts - ACCOLADES, FULL SCREEN (?trophyhome; owner 12-26): the same collection as
// your house's trophy cabinet (one list, story/trophyplace.ts), shown as a tight grid of small
// trophies, as many on the screen at once as fit, scrolling through the rest. A tap on one names
// it and its best place in the line on top; a second tap opens its big card. Events not won yet
// are dim. Reached from the hub's MORE; the licences and the fastest laps are one button away.
import { addButton, addElement } from './widgets.ts';
import { pane } from './storyscreens.ts';
import { showAccolades } from './accolades.ts';
import { MENU_COL } from './palette.ts';
import { showTrophyCard, smallTrophyOf } from './trophycabinet.ts';
import { diamondKeyOf } from '../story/diamond.ts';
import { bestPlaceOf, trophyEvents } from '../story/trophyplace.ts';
import { storyStore } from '../story/store.ts';
import type { Menu } from '../menu.ts';
import type { StoryEvent } from '../story/events.ts';
import type { StorySave } from '../story/save.ts';

// screen pixels to an art pixel of a grid trophy, and the cell's least width
const GRID_SCALE = 2, CELL_PX = 62;
// the colour of the cell tapped once
const PICKED = '#ffd23a';

/**
 * What a tap says of an event: its name and best place.
 * @param event the event
 * @param save the Story save
 * @returns the words
 */
function wordsOf(event: StoryEvent, save: StorySave): string {
  const place = bestPlaceOf(save, event);
  const isWon = !!save.diamonds?.includes(diamondKeyOf(event));
  return event.name + ' · ' + (isWon ? 'DIAMOND' : place ? 'BEST P' + place : 'NOT YET');
}

/**
 * The grid of small trophies, one cell each, in the order of the career.
 * @param grid the grid element
 * @param save the Story save
 * @param pick what a tap on a cell does, given its event and element
 */
function fillGrid(grid: HTMLElement, save: StorySave,
  pick: (event: StoryEvent, cell: HTMLElement) => void): void {
  for (const event of trophyEvents()) {
    const cell = addElement(grid, 'div', '');
    cell.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:2px;'
      + 'padding:4px 0;background:rgba(12,10,16,.7);border:2px solid #000;cursor:pointer';
    const canvas = smallTrophyOf(event, save, GRID_SCALE);
    if (canvas) cell.appendChild(canvas);
    const place = bestPlaceOf(save, event);
    const isWon = !!save.diamonds?.includes(diamondKeyOf(event));
    const tag = addElement(cell, 'div', isWon ? '◆' : place ? 'P' + place : '·');
    tag.style.cssText = 'font-size:12px;color:' + (place || isWon ? MENU_COL.gold : '#5a4e4a');
    cell.addEventListener('click', () => pick(event, cell));
  }
}

/**
 * Shows ACCOLADES.
 * @param menu the menu context
 * @param back where BACK goes
 */
export function showAccoladeGrid(menu: Menu, back: () => void): void {
  const panel = pane(menu, true), save = storyStore().save ?? undefined;
  addElement(panel, 'h2', 'ACCOLADES');
  const reopen = () => showAccoladeGrid(menu, back);
  if (!save) {
    addElement(panel, 'div', 'Win events in STORY to earn trophies.', 'sub');
  } else {
    const events = trophyEvents();
    const won = events.filter((event) => bestPlaceOf(save, event) > 0).length;
    const line = addElement(panel, 'div', won + ' OF ' + events.length + ' WON · TAP ONE', 'sub');
    const grid = addElement(panel, 'div', '');
    grid.style.cssText = 'display:grid;gap:4px;grid-template-columns:repeat(auto-fill,minmax('
      + CELL_PX + 'px,1fr));margin-bottom:8px';
    let tapped: StoryEvent | null = null, mark: HTMLElement | null = null;
    fillGrid(grid, save, (event, cell) => {
      if (tapped === event) {
        showTrophyCard(menu, event, save, reopen);
        return;
      }
      if (mark) mark.style.borderColor = '#000';
      tapped = event;
      mark = cell;
      cell.style.borderColor = PICKED;
      line.textContent = wordsOf(event, save);
    });
  }
  const row = addElement(panel, 'div', '', 'row');
  addButton(menu, row, 'LICENCES · LAPS ›', () => showAccolades(menu, reopen));
  addButton(menu, row, '◀ BACK', back);
}
