// menu/trophyroom.ts - THE TROPHY ROOM (?trophyhome; owner 12-26): your trophies in a room of your
// home, the whole screen of it: wall, furniture, floor (menu/roomart.ts is the home's look,
// menu/roomlayout.ts the picture). It is the same collection as ACCOLADES (story/trophyplace.ts):
// every event's best trophy stands on the furniture with a small plaque under it; one not won yet
// is dim. A tap on a trophy opens its big card. The room is taller than the screen when the home is
// small and crowded: it scrolls. Reached by a tap on the house; BACK goes to the hub.
import { addButton, addElement, addPane } from './widgets.ts';
import { showTrophyCard, smallTrophyOf } from './trophycabinet.ts';
import { showAccolades } from './accolades.ts';
import { lookOfHome } from './roomart.ts';
import { HOLDER, TICKET_PLAQUE } from './roomtickets.ts';
import { showTickets, ticketCountWords, ticketsHeldNow } from './ticketlist.ts';
import { FIX } from '../core/fixes.ts';
import { rebuildOnTurn } from './roomturn.ts';
import { TITLE_ROWS, layoutRoom } from './roomlayout.ts';
import { startHome } from '../story/homes.ts';
import { trophyEvents } from '../story/trophyplace.ts';
import { storyStore } from '../story/store.ts';
import type { Menu } from '../menu.ts';
import type { RoomPicture, Slot } from './roomlayout.ts';
import type { StoryEvent } from '../story/events.ts';
import type { StorySave } from '../story/save.ts';

// screen pixels to an art pixel (the trophies' own art is drawn at the same size), and the
// plaque's height in art pixels (roomlayout.ts)
const SCALE = 2, PLAQUE_ROWS = 12;
// the shadow a trophy throws on the wall, and the lighter dim of one not won yet
const SHADOW = 'drop-shadow(2px 2px 0 rgba(0,0,0,0.4))', DIM = 'brightness(0.5) saturate(0.25)';

/**
 * The home whose room is shown: the player's (always the start home until moving home exists), or
 * the one named by ?room= for looking at every room.
 * @returns the home's id
 */
export function roomHomeId(): string {
  return new URLSearchParams(location.search).get('room') ?? startHome().id;
}

/**
 * The police tickets you hold (?ticketlog: the save's; off, none are kept), or the number
 * ?tickets= gives (for pictures only).
 * @returns the count
 */
function ticketsHeld(): number {
  return Number(new URLSearchParams(location.search).get('tickets'))
    || (FIX.ticketlog ? ticketsHeldNow().length : 0);
}

/**
 * Puts one event's trophy and plaque in its place on the stage.
 * @param stage the room's layer
 * @param spot what stands there
 * @param spot.event the event
 * @param spot.slot where it stands
 * @param spot.save the Story save
 * @param spot.look the plaque's ink
 * @param open what a tap on the trophy does
 */
function addTrophy(stage: HTMLElement, spot: { event: StoryEvent; slot: Slot; save: StorySave;
  look: ReturnType<typeof lookOfHome> }, open: () => void): void {
  const { event, slot, save, look } = spot;
  const canvas = smallTrophyOf(event, save, SCALE);
  if (canvas) {
    const isDim = canvas.style.filter !== '';
    canvas.style.filter = (isDim ? DIM + ' ' : '') + SHADOW;
    canvas.style.opacity = '1';
    canvas.style.cssText += `;position:absolute;left:${slot.col * SCALE - parseInt(canvas.style
      .width, 10) / 2}px;top:${slot.feet * SCALE - parseInt(canvas.style.height, 10)}px;`
      + 'cursor:pointer';
    canvas.addEventListener('click', open);
    stage.appendChild(canvas);
  }
  // (the whole name, in two short lines: a plaque is wide enough for about 12 letters a line)
  const plaque = addElement(stage, 'div', event.name);
  plaque.style.cssText = `position:absolute;left:${(slot.col - slot.plaqueWide / 2) * SCALE}px;`
    + `top:${slot.plaqueTop * SCALE}px;width:${slot.plaqueWide * SCALE}px;`
    + `height:${PLAQUE_ROWS * SCALE}px;display:flex;align-items:center;justify-content:center;`
    + 'font-family:R3Small,monospace;font-size:11px;line-height:11px;text-transform:none;'
    + `text-align:center;overflow:hidden;color:${look.plaque.ink};cursor:pointer`;
  // (a long name in smaller letters, so all of it is on the plaque)
  for (let size = 10; size >= 8 && plaque.scrollHeight > plaque.clientHeight; size--) {
    plaque.style.fontSize = `${size}px`;
  }
  plaque.addEventListener('click', open);
}

/**
 * The words on the plaque under the police tickets' holder: how many you hold (at most 10 are
 * kept).
 * @param stage the room's layer
 * @param plaque where the plaque is
 * @param look the room
 * @param count how many tickets are held
 */
function addTicketWords(stage: HTMLElement, plaque: RoomPicture['ticketPlaque'],
  look: ReturnType<typeof lookOfHome>, count: number): void {
  const label = addElement(stage, 'div', ticketCountWords(count));
  label.style.cssText = `position:absolute;left:${plaque.col * SCALE}px;`
    + `top:${plaque.row * SCALE}px;width:${plaque.wide * SCALE}px;height:${plaque.high * SCALE}px;`
    + 'display:flex;'
    + 'align-items:center;justify-content:center;font-family:R3Small,monospace;font-size:10px;'
    + `line-height:10px;text-transform:none;white-space:nowrap;color:${look.plaque.ink};`
    + 'pointer-events:none';
}

/**
 * ?ticketlog: a tap on the ticket's holder or its plaque opens the list.
 * @param stage the room's layer
 * @param plaque where the plaque is, art pixels (the holder is right over it)
 * @param open opens the list
 */
function addTicketTap(stage: HTMLElement, plaque: RoomPicture['ticketPlaque'],
  open: () => void): void {
  const above = HOLDER.high + TICKET_PLAQUE.gap, zone = addElement(stage, 'div', '');
  zone.style.cssText = `position:absolute;left:${plaque.col * SCALE}px;`
    + `top:${(plaque.row - above) * SCALE}px;width:${plaque.wide * SCALE}px;`
    + `height:${(above + plaque.high) * SCALE}px;cursor:pointer`;
  zone.dataset.tap = 'tickets';
  zone.addEventListener('click', open);
}

/**
 * The home's name, big and plain, on the title board, and its joke line whole under it.
 * @param stage the room's layer
 * @param look the room
 */
function addTitle(stage: HTMLElement, look: ReturnType<typeof lookOfHome>): void {
  const board = addElement(stage, 'div', '');
  board.style.cssText = `position:absolute;left:0;top:0;width:100%;height:${TITLE_ROWS * SCALE}px;`
    + 'display:flex;flex-direction:column;align-items:center;justify-content:center;'
    + `color:${look.plaque.ink};text-align:center;pointer-events:none;line-height:normal`;
  const title = addElement(board, 'div', look.title);
  title.style.cssText = 'font-family:R3Head,monospace;font-size:28px;line-height:30px;'
    + 'text-transform:none;letter-spacing:.04em';
  const words = addElement(board, 'div', look.words);
  words.style.cssText = 'font-family:R3Small,monospace;font-size:12px;line-height:13px;'
    + 'text-transform:none;max-width:88%;margin-top:2px';
}

/**
 * Shows the trophy room.
 * @param menu the menu context
 * @param back where BACK goes
 */
export function showTrophyRoom(menu: Menu, back: () => void): void {
  const holder = addPane(menu, true), look = lookOfHome(roomHomeId());
  holder.style.cssText = 'position:absolute;left:0;top:0;right:0;bottom:0;margin:0;padding:0;'
    + 'width:auto;max-width:none;max-height:none;border:0;gap:0;box-shadow:none;'
    + 'background:#000;overflow-x:hidden;overflow-y:auto;-webkit-overflow-scrolling:touch';
  const save = storyStore().save ?? undefined, events = trophyEvents();
  const picture = layoutRoom(look.id, { widthPx: window.innerWidth, heightPx: window.innerHeight,
    scale: SCALE }, { count: events.length, tickets: ticketsHeld() });
  const stage = addElement(holder, 'div', '');
  stage.style.cssText = 'position:relative;width:100%;line-height:0';
  stage.appendChild(picture.canvas);
  addTitle(stage, look);
  addTicketWords(stage, picture.ticketPlaque, look, ticketsHeld());
  const reopen = () => showTrophyRoom(menu, back);
  rebuildOnTurn(holder, reopen);
  if (save) {
    events.forEach((event, index) => addTrophy(stage, { event, slot: picture.slots[index], save,
      look }, () => showTrophyCard(menu, event, save, reopen)));
  }
  if (FIX.ticketlog) {
    addTicketTap(stage, picture.ticketPlaque, () => showTickets(menu, reopen));
  }
  addBar(menu, holder, { back, licences: () => showAccolades(menu, reopen) });
}

/**
 * The bar at the foot of the room: LICENCES and BACK.
 * @param menu the menu context
 * @param holder the room's scroller
 * @param ways where the buttons go
 * @param ways.back BACK
 * @param ways.licences the plain screen of licences and fastest laps
 */
function addBar(menu: Menu, holder: HTMLElement,
  ways: { back: () => void; licences: () => void }): void {
  const bar = addElement(holder, 'div', '');
  bar.style.cssText = 'position:sticky;bottom:0;padding:6px 8px;background:rgba(12,10,16,.92);'
    + 'border-top:2px solid #000;line-height:normal';
  const row = addElement(bar, 'div', '', 'row');
  addButton(menu, row, 'LICENCES · LAPS ›', ways.licences);
  addButton(menu, row, '◀ BACK', ways.back);
}
