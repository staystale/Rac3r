// menu/clearcards.ts - THE CLEAR CARDS (?clearcards; owner 12-26: the pre-race cards are crowded):
// the series card, the between-rounds card, the final card and the results' costs drawn as one big
// thing, the few facts, then the small print, with pixel symbols for what a word said before
// (menu/symbols.ts) and room round each group. Built from the same rows' data as eventcard.ts and
// betweenrounds.ts (the forecast, the car's fit, the fee and prizes); nothing here decides a rule.
// ?clearcards=1 keeps the pane as it is; =2 widens it over the whole screen with a lighter backing
// so the scene or race behind still shows.
import { addButton, addElement } from './widgets.ts';
import { addSymbol, weatherSymbolOf } from './symbols.ts';
import type { SymbolName } from './symbols.ts';
import { MENU_COL } from './palette.ts';
import { isCompactMenu } from './panelrow.ts';
import { pounds } from './storystrip.ts';
import { addEventTrophy } from './trophy.ts';
import { RAIN_TINT } from '../render/rain.ts';
import { FIX } from '../core/fixes.ts';
import { LEVELS } from '../world/levels/index.ts';
import { roundForecasts } from './forecastrows.ts';
import { cardMoneyOf, finishesOf } from '../story/eventrun.ts';
import type { Menu } from '../menu.ts';
import type { StoryEvent } from '../story/events.ts';
import type { EventRecord } from '../story/eventsave.ts';
import type { StorySave } from '../story/save.ts';

// the backing of a pane that fills the screen: light enough for the scene behind to show
const FILL_BACKING = 'rgba(12,11,16,.78)';
// a box on a card: the picker's dark fill with the burnt edge (menu/pixelstyle.ts)
const BOX = 'background:#17141b;box-shadow:inset 0 0 0 2px #3a2018';
// a tile of the round strip: its width range and the symbol's art pixel
const TILE_MIN_PX = 44, SYMBOL_SCALE = 3, SYMBOL_SCALE_MANY = 2, MANY_ROUNDS = 6;

/** Whether the clear cards are on. */
export const isClear = (): boolean => FIX.clearcards > 0;

/**
 * Opens a pane the clear way: more room between groups, and (?clearcards=2) over the whole screen.
 * @param panel the pane
 */
export function clearPane(panel: HTMLElement): void {
  panel.style.gap = '16px';
  panel.style.padding = '16px';
  if (FIX.clearcards < 2) return;
  panel.style.width = 'calc(100% - 16px)';
  panel.style.margin = '8px';
  panel.style.maxHeight = 'calc(100% - 16px)';
  panel.style.background = FILL_BACKING;
}

/**
 * A venue's name for a card.
 * @param venueId a level id
 * @returns the name in capitals
 */
export const venueTitle = (venueId: string): string => (LEVELS.find((level) => level.id === venueId)
  ?.name ?? venueId).toUpperCase();

/**
 * A label over a figure: the small words dim, the figure in the block face.
 * @param parent the row
 * @param label the small words
 * @param value the figure
 * @param colour the figure's colour (menu/palette.ts)
 * @returns the cell
 */
export function addCell(parent: HTMLElement, label: string, value: string, colour: string):
HTMLElement {
  const cell = addElement(parent, 'div', '');
  cell.style.cssText = 'display:flex;flex-direction:column;gap:2px;min-width:0;flex:1 1 0';
  addElement(cell, 'div', label, 'sub');
  const figure = addElement(cell, 'div', value);
  figure.style.cssText = `font-size:18px;color:${colour};overflow-wrap:anywhere`;
  return cell;
}

/**
 * One tile of the round strip: its number, its weather symbol with the chance under it, or for a
 * round done your place.
 * @param strip the strip
 * @param index the round, 0-based
 * @param info what the tile shows
 */
function addTile(strip: HTMLElement, index: number, info: TileInfo): void {
  const tile = addElement(strip, 'div', '');
  tile.style.cssText = `flex:1 1 0;min-width:${TILE_MIN_PX}px;max-width:96px;display:flex;`
    + `flex-direction:column;align-items:center;gap:4px;padding:8px 2px;${BOX}`
    + (info.isNext ? `;box-shadow:inset 0 0 0 3px ${MENU_COL.title}` : '');
  addElement(tile, 'div', 'R' + (index + 1), 'sub');
  const scale = info.many ? SYMBOL_SCALE_MANY : SYMBOL_SCALE;
  if (info.place !== undefined) {
    const place = addElement(tile, 'div', info.place ? 'P' + info.place : 'DNF');
    place.style.cssText = `font-size:20px;min-height:${15 * scale}px;color:`
      + (info.place === 1 ? MENU_COL.gold : MENU_COL.fg);
  } else {
    addSymbol(tile, info.symbol, scale);
  }
  const under = addElement(tile, 'div', info.under, 'sub');
  if (info.isWet) under.style.color = RAIN_TINT;
}

/** What a tile shows. */
interface TileInfo {
  place?: number; symbol: SymbolName; under: string; isWet: boolean; isNext: boolean;
  many: boolean;
}

/**
 * The round strip: one tile a round with its weather symbol and chance, a place for a round done,
 * the next round outlined. Rounds on different tracks list the track beside each instead.
 * @param panel the pane
 * @param event the event
 * @param record the season's record
 * @param standing your place and points once a round is done (else '')
 */
export function addRoundStrip(panel: HTMLElement, event: StoryEvent, record: EventRecord,
  standing: string): void {
  const forecasts = roundForecasts(event, record), next = record.places.length;
  const isSame = new Set(event.venues).size === 1;
  const many = event.venues.length > MANY_ROUNDS;
  const infoOf = (index: number): TileInfo => {
    const forecast = forecasts[index - next];
    const done = index < next;
    return { place: done ? record.places[index] || 0 : undefined,
      symbol: forecast ? weatherSymbolOf(forecast.kind) : 'rounds',
      under: done ? '' : forecast ? forecast.pct + '%' : '', isWet: !!forecast?.kind,
      isNext: index === next, many };
  };
  const track = isSame ? venueTitle(event.venues[0]) : '';
  if (track || standing) addStripHeader(panel, track, standing);
  const strip = addElement(panel, 'div', '');
  strip.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;justify-content:center';
  if (isSame) {
    event.venues.forEach((unused, index) => addTile(strip, index, infoOf(index)));
    return;
  }
  strip.style.flexDirection = 'column';
  event.venues.forEach((venueId, index) => addTrackRow(strip, index, venueId, infoOf(index)));
}

/**
 * The line over the strip: the track's name once when every round is on it, and your standing.
 * @param panel the pane
 * @param track the track's name, or ''
 * @param standing your place and points, or ''
 */
function addStripHeader(panel: HTMLElement, track: string, standing: string): void {
  const line = addElement(panel, 'div', '');
  line.style.cssText = 'display:flex;gap:12px;justify-content:space-between;margin-bottom:-6px';
  addElement(line, 'div', track).style.cssText = `font-size:16px;color:${MENU_COL.fg}`;
  addElement(line, 'div', standing).style.cssText = `font-size:16px;color:${MENU_COL.gold}`;
}

/**
 * One round of a series on different tracks: number, weather symbol, track, chance or place.
 * @param strip the list
 * @param index the round, 0-based
 * @param venueId the round's track
 * @param info what the row shows
 */
function addTrackRow(strip: HTMLElement, index: number, venueId: string, info: TileInfo): void {
  const row = addElement(strip, 'div', '');
  row.style.cssText = `display:flex;align-items:center;gap:10px;padding:6px 10px;${BOX}`
    + (info.isNext ? `;box-shadow:inset 0 0 0 3px ${MENU_COL.title}` : '');
  addElement(row, 'div', 'R' + (index + 1), 'sub');
  if (info.place === undefined) addSymbol(row, info.symbol, SYMBOL_SCALE_MANY);
  addElement(row, 'div', venueTitle(venueId)).style.cssText = 'flex:1;font-size:14px;min-width:0';
  const end = info.place !== undefined ? (info.place ? 'P' + info.place : 'DNF') : info.under;
  const tail = addElement(row, 'div', end, info.place !== undefined ? '' : 'sub');
  if (info.isWet) tail.style.color = RAIN_TINT;
}

/**
 * The money of a card: the entry (PAID with a tick once paid) and the win a round, in gold.
 * @param panel the pane
 * @param save the save
 * @param event the event
 * @param record the season's record, for your best
 */
export function addMoneyCells(panel: HTMLElement, save: StorySave, event: StoryEvent,
  record: EventRecord | undefined): void {
  const money = cardMoneyOf(save, event), row = addElement(panel, 'div', '');
  row.style.cssText = 'display:flex;gap:12px;align-items:flex-start';
  addCell(row, 'ENTRY', money.paid ? 'PAID' : pounds(money.fee),
    money.paid ? MENU_COL.good : MENU_COL.gold);
  addCell(row, 'WIN', pounds(money.first), MENU_COL.gold);
  const top = record ? finishesOf(record, event).top : 0;
  if (!top) return;
  const best = addCell(row, 'BEST', 'P' + top, MENU_COL.fg);
  addEventTrophy(best.lastElementChild as HTMLElement, top, event, 'cup');
}

/**
 * A row that stops you starting, in plain words with its symbol.
 * @param panel the pane
 * @param symbol the symbol
 * @param words what is wrong
 */
export function addStopper(panel: HTMLElement, symbol: SymbolName, words: string): void {
  const row = addElement(panel, 'div', '');
  row.style.cssText = 'display:flex;align-items:center;gap:10px';
  addSymbol(row, symbol, 2);
  addElement(row, 'div', words).style.cssText = `font-size:14px;color:${MENU_COL.gold}`;
}

/**
 * Lays START over BACK and MORE INFO, so START is always the one big thing in view.
 * @param menu the menu context
 * @param panel the pane
 * @param start the start button's words, action and blocked reason
 * @param others BACK and MORE INFO
 */
export function addClearButtons(menu: Menu, panel: HTMLElement, start: GoWords,
  others: { back: () => void; more: () => void; moreWords: string }): void {
  const row = addElement(panel, 'div', '');
  row.style.cssText = 'display:flex;flex-direction:column;gap:10px';
  const isGrey = !!start.blocked && !start.isAsk;
  addButton(menu, row, start.text, start.run, start.isAsk ? 'cat' : 'go', isGrey,
    start.isQuiet ? '' : start.blocked);
  const small = addElement(row, 'div', '');
  small.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:10px';
  const back = addButton(menu, small, '◀ BACK', others.back);
  const more = addButton(menu, small, others.moreWords, others.more);
  // (two across on a phone: the label must fit on one line)
  back.style.cssText += ';padding:12px 8px;font-size:14px';
  more.style.cssText += ';padding:12px 8px;font-size:14px';
}

/** The go button's words, action and why it is greyed. */
export interface GoWords {
  text: string; run: () => void; blocked: string;
  /** it can be pressed all the same and asks about the reason */
  isAsk?: boolean;
  /** the reason is already on the card (the padlock line, the car's red line): not said again */
  isQuiet?: boolean;
}

/**
 * The results' costs: the pay in one chunky figure with the other costs as cells beside it.
 * @param panel the pane
 * @param cells the label, figure and colour of each cell, the first one the biggest
 */
export function addCostCells(panel: HTMLElement, cells: [string, string, string][]): void {
  const box = addElement(panel, 'div', '');
  box.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(104px,1fr));'
    + 'gap:12px 16px';
  cells.forEach(([label, value, colour], index) => {
    const cell = addCell(box, label, value, colour);
    if (index === 0) {
      (cell.lastElementChild as HTMLElement).style.fontSize = '26px';
      cell.style.gridColumn = '1 / -1';
    }
  });
}

/**
 * A short wide screen: the card in two columns (what it says left, what you do right), so START
 * never falls below the fold; on an upright screen both are the pane itself.
 * @param panel the pane
 * @returns the left and right columns
 */
export function twoColumns(panel: HTMLElement): [HTMLElement, HTMLElement] {
  if (!isCompactMenu()) return [panel, panel];
  panel.style.cssText += ';display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);'
    + 'column-gap:20px;gap:8px 20px;padding:10px;align-items:start';
  const make = (): HTMLElement => {
    const column = addElement(panel, 'div', '');
    column.style.cssText = 'display:flex;flex-direction:column;gap:10px;min-width:0';
    return column;
  };
  return [make(), make()];
}

/**
 * On a short wide screen the results page goes in two columns, the table left and the costs with
 * ACCEPT right, so ACCEPT never falls below the fold.
 * @param panel the results pane
 * @param split how many children of the pane belong to the table side
 */
export function splitResults(panel: HTMLElement, split: number): void {
  if (!isCompactMenu()) return;
  const kids = [...panel.children] as HTMLElement[];
  const left = addElement(panel, 'div', ''), right = addElement(panel, 'div', '');
  left.style.cssText = right.style.cssText = 'display:flex;flex-direction:column;gap:10px;'
    + 'min-width:0';
  kids.forEach((kid, index) => (index < split ? left : right).appendChild(kid));
  panel.style.cssText += ';display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);'
    + 'column-gap:20px;align-items:start;overflow-y:auto';
}
