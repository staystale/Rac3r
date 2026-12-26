// menu/ticketlist.ts - YOUR POLICE TICKETS, ONE BY ONE (?ticketlog): the last 10 (story/tickets.ts),
// newest first, each what for, why, on which run, the fine and the game day. Opened by a tap on
// the ticket on the trophy room's wall or on the tickets' cell in ACCOLADES; BACK goes there.
import { addButton, addElement } from './widgets.ts';
import { pane } from './storyscreens.ts';
import { pounds } from './storystrip.ts';
import { MENU_COL } from './palette.ts';
import { SPRITES, blit } from './roomart.ts';
import { TICKETS_KEPT, readTicket, ticketReasons, ticketTitle } from '../story/tickets.ts';
import { storyStore } from '../story/store.ts';
import { DAY_S, YEAR_DAYS, calendarAt } from '../world/clock.ts';
import { SEASON_NAMES } from '../world/weather.ts';
import type { Menu } from '../menu.ts';
import type { Ticket } from '../story/tickets.ts';

// screen pixels to an art pixel of the slip beside each ticket
const SLIP_SCALE = 3;
const SMALL = 'font-family:R3Small,monospace;font-weight:400;font-size:17px;line-height:17px;'
  + 'letter-spacing:0;color:';

/** @returns the tickets held, newest first */
export const ticketsHeldNow = (): Ticket[] => (storyStore().save?.tickets ?? []).map(readTicket)
  .filter((each): each is Ticket => !!each);

/**
 * The count in words, as the plaque under the wall's ticket says it.
 * @param count how many tickets
 * @returns the words
 */
export const ticketCountWords = (count: number): string => (count === 0 ? 'NO TICKETS. YET.'
  : count + ' POLICE TICKET' + (count === 1 ? '' : 'S'));

/**
 * The police slip on a canvas of its own (the wall's own art).
 * @param scale screen pixels to an art pixel
 * @returns the canvas
 */
export function ticketCanvas(scale: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = SPRITES.ticket[0].length * scale;
  canvas.height = SPRITES.ticket.length * scale;
  canvas.style.cssText = `flex:none;width:${canvas.width}px;height:${canvas.height}px;`
    + 'image-rendering:pixelated';
  blit(canvas.getContext('2d')!, 'ticket', 0, 0, scale);
  return canvas;
}

/**
 * A game day in words, as the clock says it, with the year.
 * @param day whole game days since the clock began
 * @returns e.g. "SUMMER DAY 3, YEAR 1"
 */
function dayWords(day: number): string {
  const when = calendarAt(day * DAY_S);
  return SEASON_NAMES[when.season] + ' DAY ' + (when.dayInSeason + 1) + ', YEAR '
    + (Math.floor(day / YEAR_DAYS) + 1);
}

/**
 * One ticket's box.
 * @param list the list
 * @param ticket the ticket
 */
function addTicketRow(list: HTMLElement, ticket: Ticket): void {
  const box = addElement(list, 'div', '');
  box.style.cssText = 'display:flex;gap:10px;padding:8px 10px;background:#17141b;'
    + 'border:2px solid #000;box-shadow:inset 0 0 0 2px ' + MENU_COL.edge;
  box.appendChild(ticketCanvas(SLIP_SCALE));
  const words = addElement(box, 'div', '');
  words.style.cssText = 'flex:1;min-width:0';
  addElement(words, 'div', ticketTitle(ticket)).style.cssText = 'font-size:14px;line-height:18px';
  const reasons = ticketReasons(ticket);
  if (reasons) addElement(words, 'div', reasons).style.cssText = SMALL + MENU_COL.gold;
  const where = addElement(words, 'div', '');
  where.style.cssText = 'display:flex;gap:8px;align-items:baseline';
  addElement(where, 'div', ticket.run).style.cssText = 'flex:1;min-width:0;' + SMALL
    + MENU_COL.dim;
  addElement(where, 'div', 'FINE ' + pounds(ticket.fine)).style.cssText = 'flex:none;'
    + 'font-size:13px;line-height:17px;color:' + MENU_COL.bad;
  addElement(words, 'div', dayWords(ticket.day)).style.cssText = SMALL + MENU_COL.dim;
}

/**
 * Shows the tickets held, one by one.
 * @param menu the menu context
 * @param back where BACK goes
 */
export function showTickets(menu: Menu, back: () => void): void {
  const panel = pane(menu, true), tickets = ticketsHeldNow();
  addElement(panel, 'h2', 'POLICE TICKETS');
  addElement(panel, 'div', !tickets.length ? ticketCountWords(0) : tickets.length < TICKETS_KEPT
    ? 'NEWEST FIRST' : 'THE LAST ' + TICKETS_KEPT + ', NEWEST FIRST', 'sub');
  if (!tickets.length) {
    addElement(panel, 'div', 'GET CAUGHT BY A SPEED CAMERA OR THE POLICE ON A HIGHWAY AND THE '
      + 'TICKET IS PINNED UP HERE.', 'sub').style.color = MENU_COL.fg;
  }
  const list = addElement(panel, 'div', '');
  list.style.cssText = 'display:grid;gap:6px 8px;align-items:start;'
    + 'grid-template-columns:repeat(auto-fit,minmax(300px,1fr))';
  for (const ticket of tickets) addTicketRow(list, ticket);
  addButton(menu, addElement(panel, 'div', '', 'row'), '◀ BACK', back);
}
