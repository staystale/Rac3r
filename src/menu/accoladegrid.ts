// menu/accoladegrid.ts - ACCOLADES, FULL SCREEN (?trophyhome; owner 12-26): the same collection as
// your house's trophy cabinet (one list, story/trophyplace.ts), shown as a tight grid of small
// trophies, as many on the screen at once as fit, scrolling through the rest. A tap on one names
// it and its best place in the line on top; a second tap opens its big card. Events not won yet
// are dim. Reached from the hub's MORE; the licences and the fastest laps are one button away.
import { addButton, addElement } from './widgets.ts';
import { pane } from './storyscreens.ts';
import { showAccolades } from './accolades.ts';
import { showTickets, ticketCanvas, ticketsHeldNow } from './ticketlist.ts';
import { FIX } from '../core/fixes.ts';
import { rebuildOnTurn } from './roomturn.ts';
import { MENU_COL } from './palette.ts';
import { showTrophyCard, smallTrophyOf } from './trophycabinet.ts';
import { diamondKeyOf } from '../story/diamond.ts';
import { bestPlaceOf, earnedPlace, trophyEvents } from '../story/trophyplace.ts';
import { storyStore } from '../story/store.ts';
import type { Menu } from '../menu.ts';
import type { StoryEvent } from '../story/events.ts';
import type { StorySave } from '../story/save.ts';

// the tallest and widest trophy art, art pixels (the small diamond's plinth); the cell's least
// width upright and on its side, px; the gap between cells; the room a cell keeps for its tag
const ART_MAX = 44, CELL_MIN = [62, 88], GAP_PX = 4, TAG_PX = 22, SIDE_PX = 24;
// the tickets' slip is small art (11 high): this many times the trophies' scale
const TICKET_SCALE = 3;
// a cell's look, and its height at the trophies' scale
const CELL_CSS = 'display:flex;flex-direction:column;align-items:center;'
  + 'justify-content:flex-end;gap:2px;padding:4px 0;overflow:hidden;box-sizing:border-box;'
  + 'background:rgba(12,10,16,.7);border:2px solid #000;cursor:pointer;';
const cellHeight = (scale: number): number => ART_MAX * scale + TAG_PX + 12;
// a trophy not won yet: lighter than the shelves' dim, so its shape reads
const DIM = 'brightness(0.5) saturate(0.25)';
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
function fillGrid(grid: HTMLElement, save: StorySave, scale: number,
  pick: (event: StoryEvent, cell: HTMLElement) => void): void {
  for (const event of trophyEvents()) {
    const cell = addElement(grid, 'div', '');
    cell.style.cssText = CELL_CSS + 'height:' + cellHeight(scale) + 'px';
    const canvas = smallTrophyOf(event, save, scale);
    if (canvas) {
      if (canvas.style.filter) canvas.style.filter = DIM;
      canvas.style.opacity = '1';
      cell.appendChild(canvas);
    }
    const place = bestPlaceOf(save, event);
    const isWon = !!save.diamonds?.includes(diamondKeyOf(event));
    const tag = addElement(cell, 'div', isWon ? '◆' : place ? 'P' + place : '·');
    tag.style.cssText = 'font-size:12px;color:'
      + (earnedPlace(place) || isWon ? MENU_COL.gold : '#5a4e4a');
    cell.addEventListener('click', () => pick(event, cell));
  }
}

/**
 * ?ticketlog: the police tickets' cell, last in the grid and two cells wide so its words fit.
 * @param grid the grid element
 * @param scale screen pixels to an art pixel
 * @param open what a tap does
 */
function addTicketCell(grid: HTMLElement, scale: number, open: () => void): void {
  const count = ticketsHeldNow().length, cell = addElement(grid, 'div', '');
  cell.style.cssText = CELL_CSS + 'grid-column:span 2;height:' + cellHeight(scale) + 'px';
  cell.dataset.tap = 'tickets';
  const slip = ticketCanvas(scale * TICKET_SCALE);
  if (!count) slip.style.filter = DIM;
  cell.appendChild(slip);
  const tag = addElement(cell, 'div', (count || 'NO') + ' TICKET' + (count === 1 ? '' : 'S'));
  tag.style.cssText = 'font-size:12px;color:' + (count ? MENU_COL.gold : '#5a4e4a');
  cell.addEventListener('click', open);
}

/**
 * Shows ACCOLADES.
 * @param menu the menu context
 * @param back where BACK goes
 */
export function showAccoladeGrid(menu: Menu, back: () => void): void {
  const panel = pane(menu, true), save = storyStore().save ?? undefined;
  panel.style.width = 'calc(100% - ' + SIDE_PX + 'px)';
  panel.style.maxWidth = 'none';
  addElement(panel, 'h2', 'ACCOLADES');
  const reopen = () => showAccoladeGrid(menu, back);
  rebuildOnTurn(panel, reopen);
  if (!save) {
    addElement(panel, 'div', 'Win events in STORY to earn trophies.', 'sub');
  } else {
    const events = trophyEvents();
    const won = events.filter((event) => earnedPlace(bestPlaceOf(save, event)) > 0).length;
    const line = addElement(panel, 'div', won + ' OF ' + events.length + ' WON · TAP ONE', 'sub');
    const grid = addElement(panel, 'div', '');
    const isWide = window.innerWidth > window.innerHeight, room = window.innerWidth - SIDE_PX - 28;
    const columns = Math.max(4, Math.floor((room + GAP_PX) / (CELL_MIN[isWide ? 1 : 0] + GAP_PX)));
    const cellPx = (room - GAP_PX * (columns - 1)) / columns;
    const scale = Math.max(1, Math.floor((cellPx - 8) / ART_MAX));
    grid.style.cssText = 'display:grid;gap:' + GAP_PX + 'px;grid-template-columns:repeat('
      + columns + ',1fr);margin-bottom:8px';
    let tapped: StoryEvent | null = null, mark: HTMLElement | null = null;
    fillGrid(grid, save, scale, (event, cell) => {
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
    if (FIX.ticketlog) addTicketCell(grid, scale, () => showTickets(menu, reopen));
  }
  const row = addElement(panel, 'div', '', 'row');
  addButton(menu, row, 'LICENCES · LAPS ›', () => showAccolades(menu, reopen));
  addButton(menu, row, '◀ BACK', back);
}
