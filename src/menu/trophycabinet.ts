// menu/trophycabinet.ts - THE TROPHY CABINET (?trophyset; SETTINGS > ACCOLADES > TROPHIES): one
// shelf per type of event; each event has ONE place on it: your best trophy there (the small
// diamond over a 1st over a 2nd over a 3rd), the event's name and best place. Events not won yet
// are dim with NOT YET. A tap opens
// the event's BIG trophy alone on a dark card (the big diamond when won) with its name, best
// place and BACK. A shelf scrolls sideways when it holds more than fit across the screen.
// Street races have no stored best place yet, so none is here.
import { addElement, addButton, addPane } from './widgets.ts';
import { MENU_COL } from './palette.ts';
import {
  artKeyFor, makeDiamondCanvas, makeSmallDiamondCanvas, makeTrophyCanvas,
} from './trophyset.ts';
import { EVENTS } from '../story/events.ts';
import { finishesOf, recordOf } from '../story/eventrun.ts';
import { diamondKeyOf, isTimedEvent } from '../story/diamond.ts';
import type { ShelfLook } from './roomart.ts';
import type { StoryEvent } from '../story/events.ts';
import type { StorySave } from '../story/save.ts';

/** What the cabinet needs of the menu. */
interface CabinetMenu { root: HTMLElement; openedAt: number }

// the shelves, in the order of the career, by event kind
const SHELVES: { kind: StoryEvent['kind']; name: string }[] = [
  { kind: 'grass', name: 'GRASS TRACK' }, { kind: 'stock', name: 'STOCK CARS' },
  { kind: 'hill', name: 'HILL CLIMBS' },
  { kind: 'rally', name: 'RALLIES' }, { kind: 'rx', name: 'RALLYCROSS' },
  { kind: 'folk', name: 'FOLK RACE' }, { kind: 'circuit', name: 'CIRCUIT RACING' }];
// the cells, the shelf and its plank, in the menu's own dark and its brown
const SHELF_CSS = 'display:flex;gap:4px;overflow-x:auto;align-items:flex-end;background:#0c0b10;'
  + 'padding:8px 4px 0;border:2px solid #000;border-bottom:0;-webkit-overflow-scrolling:touch';
const PLANK_CSS = 'flex:none;height:10px;margin-top:-6px;background:#4a3440;border:2px solid #000;'
  + 'box-shadow:inset 0 3px 0 #7a5868,inset 0 -3px 0 #2a1c24';
const CELL_CSS = 'flex:none;width:104px;display:flex;flex-direction:column;align-items:center;'
  + 'gap:3px;text-align:center;cursor:pointer';
const SMALL_TEXT = 'font-family:R3Small,monospace;font-size:15px;line-height:1;text-transform:none;'
  + 'letter-spacing:.02em;color:#f6eee6';
// screen pixels to an art pixel: the shelf's trophies, the card's big trophy (a short screen less)
const SHELF_SCALE = 2, CARD_SCALE = 3, CARD_SCALE_SHORT = 2, SHORT_SCREEN_PX = 500;

/**
 * What a room's look adds to the shelf's and the plank's styles (later declarations win).
 * @param look a room's shelf look (none: the menu's own, nothing added)
 * @returns the two additions
 */
function roomCss(look?: ShelfLook): { shelf: string; plank: string } {
  if (!look) return { shelf: '', plank: '' };
  return { shelf: ';background:' + look.back + ';border-color:' + look.frame
    + (look.glow ? ';box-shadow:inset 0 6px 8px -4px ' + look.glow : ''),
  plank: ';background:' + look.plank + ';border-color:' + look.frame + ';box-shadow:inset 0 3px 0 '
    + look.plankLight + ',inset 0 -3px 0 ' + look.plankDark
    + (look.tilt ? ';transform:rotate(' + look.tilt + 'deg)' : '') };
}

/**
 * The events that can have a trophy: fixed events with a race result (not track days, not the
 * ones still listed as coming).
 * @returns the events
 */
function trophyEvents(): StoryEvent[] {
  return EVENTS.filter((event) => !event.coming
    && SHELVES.some((each) => each.kind === event.kind));
}

/**
 * Your best finish in an event.
 * @param save the Story save
 * @param event the event
 * @returns the place, 1-based (0 = none yet)
 */
function bestOf(save: StorySave, event: StoryEvent): number {
  const record = recordOf(save, event.id);
  return record ? finishesOf(record, event).top : 0;
}

/**
 * One event's place on a shelf: its best trophy, name and best place.
 * @param shelf the shelf
 * @param event the event
 * @param save the Story save
 * @param open what a tap does
 */
function addCell(shelf: HTMLElement, event: StoryEvent, save: StorySave,
  open: (event: StoryEvent) => void): void {
  const place = bestOf(save, event), isWon = !!save.diamonds?.includes(diamondKeyOf(event));
  const cell = addElement(shelf, 'div', '');
  cell.style.cssText = CELL_CSS;
  cell.addEventListener('click', () => open(event));
  const shown = place >= 1 && place <= 3 ? place : 3;
  const canvas = (isWon ? makeSmallDiamondCanvas(event.id, SHELF_SCALE) : undefined)
    ?? makeTrophyCanvas(artKeyFor(event.id, event.kind, shown), shown, SHELF_SCALE, !place);
  if (canvas) cell.appendChild(canvas);
  const name = addElement(cell, 'div', event.name);
  name.style.cssText = SMALL_TEXT + (place ? '' : ';color:#7a6d68');
  const best = addElement(cell, 'div', isWon ? 'DIAMOND' : place ? 'BEST P' + place : 'NOT YET');
  best.style.cssText = 'font-size:12px;color:' + (place ? MENU_COL.gold : '#5a4e4a');
}

/**
 * Fills the TROPHIES box with the cabinet.
 * @param box the box
 * @param save the Story save (none: a line says how trophies are won)
 * @param open what a tap on an event's place does
 * @param look a room's shelves (none: the menu's own)
 */
export function addCabinet(box: HTMLElement, save: StorySave | undefined,
  open: (event: StoryEvent) => void, look?: ShelfLook): void {
  if (!save) {
    addElement(box, 'div', 'Win events in STORY to earn trophies.', 'sub');
    return;
  }
  const events = trophyEvents();
  const won = events.filter((event) => bestOf(save, event) > 0).length;
  const golds = events.filter((event) => bestOf(save, event) === 1).length;
  const diamonds = events.filter((event) => save.diamonds?.includes(diamondKeyOf(event))).length;
  addElement(box, 'div', won + ' OF ' + events.length + ' WON · ' + golds + ' GOLD · '
    + diamonds + ' DIAMOND', 'sub');
  const css = roomCss(look);
  for (const shelf of SHELVES) {
    const list = events.filter((event) => event.kind === shelf.kind);
    if (!list.length) continue;
    const title = addElement(box, 'div', shelf.name);
    title.style.cssText = 'font-size:13px;color:' + MENU_COL.accent;
    const row = addElement(box, 'div', '');
    row.style.cssText = SHELF_CSS + css.shelf;
    for (const event of list) addCell(row, event, save, open);
    addElement(box, 'div', '').style.cssText = PLANK_CSS + css.plank;
  }
}

/**
 * The card of one event's trophy: the big diamond when it is won, else the best place's trophy
 * (dim when none), alone on a dark card with the event's name, best place and BACK.
 * @param menu the menu context
 * @param event the event
 * @param save the Story save
 * @param back shows the cabinet again
 */
export function showTrophyCard(menu: CabinetMenu, event: StoryEvent, save: StorySave | undefined,
  back: () => void): void {
  const panel = addPane(menu, false) as HTMLElement;
  panel.style.background = '#0c0b10';
  addElement(panel, 'h2', event.name);
  const place = save ? bestOf(save, event) : 0;
  const isWon = !!save?.diamonds?.includes(diamondKeyOf(event));
  const scale = window.innerHeight < SHORT_SCREEN_PX ? CARD_SCALE_SHORT : CARD_SCALE;
  const shown = place >= 1 && place <= 3 ? place : 3;
  const canvas = (isWon ? makeDiamondCanvas(event.id, isTimedEvent(event), scale) : undefined)
    ?? makeTrophyCanvas(artKeyFor(event.id, event.kind, shown), shown, scale + 1, !place);
  if (canvas) {
    canvas.style.margin = '0 auto';
    panel.appendChild(canvas);
  }
  const words = isWon ? 'DIAMOND WON' + (place ? ' · BEST P' + place : '')
    : place ? 'BEST P' + place : 'NOT YET';
  const best = addElement(panel, 'div', words, 'sub');
  best.style.textAlign = 'center';
  addButton(menu, panel, '◀ BACK', back);
}
