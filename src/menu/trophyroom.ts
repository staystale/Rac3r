// menu/trophyroom.ts - THE TROPHY ROOM (?trophyhome; owner 12-26): ACCOLADES as a room of your
// home. It is the present cabinet (menu/trophycabinet.ts: shelves by event type, your best only,
// NOT YET dim, a tap for the big card, a shelf that scrolls sideways) on the back wall of a room
// that grows with the home (menu/roomart.ts): damp and a bucket in the caravan, a marble hall in
// the mansion. Reached from MORE and by a tap on the house; the licences and the test mode's
// fastest laps stay one button away (menu/accolades.ts).
import { addElement, addButton } from './widgets.ts';
import { pane } from './storyscreens.ts';
import { addCabinet, showTrophyCard } from './trophycabinet.ts';
import { showAccolades } from './accolades.ts';
import { roomFor, roomHeader, tileSizePx, wallUrl } from './roomart.ts';
import { startHome } from '../story/homes.ts';
import { storyStore } from '../story/store.ts';
import type { Menu } from '../menu.ts';

// screen pixels to an art pixel of the room: a phone upright, a short screen
const SCALE_TALL = 3, SCALE_SHORT = 2, SHORT_PX = 500;
// px: the narrow pane's widest, and the room kept at each side of the screen
const PANE_PX = 320, SIDE_PX = 24;

/**
 * The home whose room is shown: the player's (always the start home until moving home exists), or
 * the one named by ?room= for looking at every room.
 * @returns the home's id
 */
export function roomHomeId(): string {
  return new URLSearchParams(location.search).get('room') ?? startHome().id;
}

/**
 * The police tickets you hold. They are not kept yet, so none: 0, or the number ?tickets= gives
 * (for pictures only).
 * @returns the count
 */
function ticketsHeld(): number {
  return Number(new URLSearchParams(location.search).get('tickets')) || 0;
}

/**
 * The plaque that names the room, on a dark card so it reads on any wall.
 * @param panel the pane
 * @param name the room's name
 * @param words its line
 */
function addPlaque(panel: HTMLElement, name: string, words: string): void {
  const plaque = addElement(panel, 'div', '');
  plaque.style.cssText = 'background:rgba(12,10,16,.88);border:2px solid #000;padding:6px 8px;'
    + 'margin-bottom:8px;text-align:center';
  const title = addElement(plaque, 'h2', name);
  title.style.margin = '0 0 2px';
  addElement(plaque, 'div', words, 'sub').style.margin = '0';
}

/**
 * Shows the trophy room.
 * @param menu the menu context
 * @param back where BACK goes
 */
export function showTrophyRoom(menu: Menu, back: () => void): void {
  const panel = pane(menu), room = roomFor(roomHomeId());
  const scale = window.innerHeight < SHORT_PX ? SCALE_SHORT : SCALE_TALL;
  const style = panel.style;
  style.backgroundColor = room.wall.base;
  style.backgroundImage = wallUrl(room);
  style.backgroundSize = tileSizePx(scale) + 'px';
  style.setProperty('image-rendering', 'pixelated');
  style.backgroundAttachment = 'local';
  panel.appendChild(roomHeader(room, Math.min(PANE_PX, window.innerWidth - SIDE_PX), scale,
    ticketsHeld()));
  addPlaque(panel, room.name, room.words);
  const save = storyStore().save ?? undefined, reopen = () => showTrophyRoom(menu, back);
  const box = addElement(panel, 'div', '');
  addCabinet(box, save, (event) => showTrophyCard(menu, event, save, reopen), room.shelf);
  addButton(menu, panel, 'LICENCES AND FASTEST LAPS ›', () => showAccolades(menu, reopen));
  addButton(menu, panel, '◀ BACK', back);
}
