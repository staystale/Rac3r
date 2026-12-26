// menu/trophyroom.ts - THE TROPHY ROOM (?trophyhome; owner 12-26): your trophies in a room of your
// home, the whole screen of it: wall, furniture, floor (menu/roomart.ts is the home's look,
// menu/roomlayout.ts the picture). It is the same collection as ACCOLADES (story/trophyplace.ts):
// every event's best trophy stands on the furniture with a small plaque under it; one not won yet
// is dim. A tap on a trophy opens its big card. The room is taller than the screen when the home is
// small and crowded: it scrolls. Reached by a tap on the house; BACK goes to the hub.
import { addButton, addElement, addPane } from './widgets.ts';
import { showTrophyCard, smallTrophyOf } from './trophycabinet.ts';
import { showAccolades } from './accolades.ts';
import { roomFor } from './roomart.ts';
import { layoutRoom } from './roomlayout.ts';
import { startHome } from '../story/homes.ts';
import { trophyEvents } from '../story/trophyplace.ts';
import { storyStore } from '../story/store.ts';
import type { Menu } from '../menu.ts';
import type { Slot } from './roomlayout.ts';
import type { StoryEvent } from '../story/events.ts';
import type { StorySave } from '../story/save.ts';

// screen pixels to an art pixel (the trophies' own art is drawn at the same size)
const SCALE = 2;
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
 * The police tickets you hold. They are not kept yet, so none: 0, or the number ?tickets= gives
 * (for pictures only).
 * @returns the count
 */
function ticketsHeld(): number {
  return Number(new URLSearchParams(location.search).get('tickets')) || 0;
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
  look: ReturnType<typeof roomFor> }, open: () => void): void {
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
  const plaque = addElement(stage, 'div', event.name);
  plaque.style.cssText = `position:absolute;left:${(slot.col - slot.plaqueWide / 2) * SCALE}px;`
    + `top:${slot.plaqueTop * SCALE}px;width:${slot.plaqueWide * SCALE}px;`
    + `height:${8 * SCALE}px;line-height:${8 * SCALE}px;font-family:R3Small,monospace;`
    + `font-size:11px;text-transform:none;text-align:center;overflow:hidden;`
    + `white-space:nowrap;text-overflow:ellipsis;color:${look.plaque.ink};cursor:pointer`;
  plaque.addEventListener('click', open);
}

/**
 * Shows the trophy room.
 * @param menu the menu context
 * @param back where BACK goes
 */
export function showTrophyRoom(menu: Menu, back: () => void): void {
  const holder = addPane(menu, true), look = roomFor(roomHomeId());
  holder.style.cssText = 'position:absolute;left:0;top:0;right:0;bottom:0;margin:0;padding:0;'
    + 'width:auto;max-width:none;border:0;box-shadow:none;background:#000;overflow-x:hidden;'
    + 'overflow-y:auto;-webkit-overflow-scrolling:touch';
  const save = storyStore().save ?? undefined, events = trophyEvents();
  const picture = layoutRoom(look.id, { widthPx: window.innerWidth, heightPx: window.innerHeight,
    scale: SCALE }, { count: events.length, tickets: ticketsHeld() });
  const stage = addElement(holder, 'div', '');
  stage.style.cssText = 'position:relative;width:100%;line-height:0';
  stage.appendChild(picture.canvas);
  const reopen = () => showTrophyRoom(menu, back);
  if (save) {
    events.forEach((event, index) => addTrophy(stage, { event, slot: picture.slots[index], save,
      look }, () => showTrophyCard(menu, event, save, reopen)));
  }
  addBar(menu, holder, look, { back, licences: () => showAccolades(menu, reopen) });
}

/**
 * The bar at the foot of the room: its name and line, then LICENCES and BACK.
 * @param menu the menu context
 * @param holder the room's scroller
 * @param look the room
 * @param ways where the buttons go
 * @param ways.back BACK
 * @param ways.licences the plain screen of licences and fastest laps
 */
function addBar(menu: Menu, holder: HTMLElement, look: ReturnType<typeof roomFor>,
  ways: { back: () => void; licences: () => void }): void {
  const bar = addElement(holder, 'div', '');
  bar.style.cssText = 'position:sticky;bottom:0;padding:6px 8px;background:rgba(12,10,16,.92);'
    + 'border-top:2px solid #000;line-height:normal';
  const name = addElement(bar, 'div', look.name + ' · ' + look.words, 'sub');
  name.style.cssText = 'font-size:11px;margin:0 0 4px;white-space:nowrap;overflow:hidden;'
    + 'text-overflow:ellipsis;text-align:left';
  const row = addElement(bar, 'div', '', 'row');
  addButton(menu, row, 'LICENCES · LAPS ›', ways.licences);
  addButton(menu, row, '◀ BACK', ways.back);
}
