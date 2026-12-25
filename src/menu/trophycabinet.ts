// menu/trophycabinet.ts - THE TROPHY CABINET (?trophyset; SETTINGS > ACCOLADES > TROPHIES): one
// shelf per type of event, each event's best trophy on it with the event's name and best place,
// the events not won yet dim with NOT YET, and a count. A shelf scrolls sideways when it holds
// more than fit across the screen. Street races have no stored best place yet, so no place here.
import { addElement } from './widgets.ts';
import { MENU_COL } from './palette.ts';
import { artKeyFor, makeTrophyCanvas } from './trophyset.ts';
import { EVENTS } from '../story/events.ts';
import { finishesOf, recordOf } from '../story/eventrun.ts';
import type { StoryEvent } from '../story/events.ts';
import type { StorySave } from '../story/save.ts';

// the shelves, in the order of the career, by event kind
const SHELVES: { kind: StoryEvent['kind']; name: string }[] = [
  { kind: 'grass', name: 'GRASS TRACK' }, { kind: 'hill', name: 'HILL CLIMBS' },
  { kind: 'rally', name: 'RALLIES' }, { kind: 'rx', name: 'RALLYCROSS' },
  { kind: 'folk', name: 'FOLK RACE' }, { kind: 'circuit', name: 'CIRCUIT RACING' }];
// the cells, the shelf and its plank, in the menu's own dark and its brown
const SHELF_CSS = 'display:flex;gap:4px;overflow-x:auto;align-items:flex-end;background:#0c0b10;'
  + 'padding:8px 4px 0;border:2px solid #000;border-bottom:0;-webkit-overflow-scrolling:touch';
const PLANK_CSS = 'flex:none;height:10px;margin-top:-6px;background:#4a3440;border:2px solid #000;'
  + 'box-shadow:inset 0 3px 0 #7a5868,inset 0 -3px 0 #2a1c24';
const CELL_CSS = 'flex:none;width:96px;display:flex;flex-direction:column;align-items:center;'
  + 'gap:3px;text-align:center';
const SMALL_TEXT = 'font-family:R3Small,monospace;font-size:15px;line-height:1;text-transform:none;'
  + 'letter-spacing:.02em;color:#f6eee6';
const CABINET_SCALE = 2;

/**
 * One event's place on a shelf: its trophy (dim when not won), its name and best place.
 * @param shelf the shelf
 * @param event the event
 * @param place the best finish, 1-based (0 = not won yet)
 */
function addCell(shelf: HTMLElement, event: StoryEvent, place: number): void {
  const cell = addElement(shelf, 'div', '');
  cell.style.cssText = CELL_CSS;
  const shown = place >= 1 && place <= 3 ? place : 3;
  const canvas = makeTrophyCanvas(artKeyFor(event.id, event.kind, shown), shown, CABINET_SCALE,
    shown !== place);
  if (canvas) cell.appendChild(canvas);
  const name = addElement(cell, 'div', event.name);
  name.style.cssText = SMALL_TEXT + (place ? '' : ';color:#7a6d68');
  const best = addElement(cell, 'div', place ? 'BEST P' + place : 'NOT YET');
  best.style.cssText = 'font-size:12px;color:' + (place ? MENU_COL.gold : '#5a4e4a');
}

/**
 * The events that can have a trophy: fixed events with a race result (not track days, not the
 * ones still listed as coming).
 * @returns the events by shelf kind
 */
function trophyEvents(): StoryEvent[] {
  return EVENTS.filter((event) => !event.coming && SHELVES.some((each) => each.kind === event.kind));
}

/**
 * Fills the TROPHIES box with the cabinet.
 * @param box the box
 * @param save the Story save (none: a line says how trophies are won)
 */
export function addCabinet(box: HTMLElement, save: StorySave | undefined): void {
  if (!save) {
    addElement(box, 'div', 'Win events in STORY to earn trophies.', 'sub');
    return;
  }
  const best = new Map<string, number>();
  for (const event of trophyEvents()) {
    const record = recordOf(save, event.id);
    best.set(event.id, record ? finishesOf(record, event).top : 0);
  }
  const won = [...best.values()].filter((place) => place > 0).length;
  const golds = [...best.values()].filter((place) => place === 1).length;
  addElement(box, 'div', won + ' OF ' + best.size + ' WON · ' + golds + ' GOLD', 'sub');
  for (const shelf of SHELVES) {
    const list = trophyEvents().filter((event) => event.kind === shelf.kind);
    if (!list.length) continue;
    const title = addElement(box, 'div', shelf.name);
    title.style.cssText = 'font-size:13px;color:' + MENU_COL.accent;
    const row = addElement(box, 'div', '');
    row.style.cssText = SHELF_CSS;
    for (const event of list) addCell(row, event, best.get(event.id) ?? 0);
    addElement(box, 'div', '').style.cssText = PLANK_CSS;
  }
}
