// menu/onecard.ts - ONE CARD FOR EVERY EVENT (?onecard; owner 12-27: "street races / highway runs
// need the same style of pre race screen as circuit events - all events should"): the circuit
// event's clear card (eventcard.ts showClearCard) as a shape any event can fill: the name, the
// race's row or rows (where, length or laps, the weather's symbol and chance, the time of day),
// the GRID and who the rivals are, your car with its tick or cross, ENTRY and WIN, START, TYRES,
// BACK and MORE INFO, laid out as the circuit card is, both ways up. The pieces are the circuit
// card's own (clearcards.ts, clearmore.ts); this file only puts them together for an event that
// is not a series, and draws the grid and the rivals once, for every card.
import { addElement } from './widgets.ts';
import { addFact } from './storyhwrun.ts';
import { everySecond } from './pauseclock.ts';
import { pane } from './storyscreens.ts';
import { isCompactMenu } from './panelrow.ts';
import { addCardRow, addClearButtons, addFactsBox, addForecastStopper, addRowList,
  addTyresAndUpgrades, clearPane, twoColumns } from './clearcards.ts';
import { showSeriesUpgrade } from './cardupgrade.ts';
import type { ChangeCar } from './pickcar.ts';
import type { CardRow, GoWords } from './clearcards.ts';
import { addMoreBox, addRackRows } from './clearmore.ts';
import type { LimitNotes } from './limitwords.ts';
import { FIX } from '../core/fixes.ts';
import { MENU_COL } from './palette.ts';
import { adviceOf } from './raceadvice.ts';
import type { Advice } from './raceadvice.ts';
import { setOnCar } from '../story/tyrebuy.ts';
import type { RoundForecast } from '../story/forecast.ts';
import type { Menu } from '../menu.ts';
import type { OwnedCar, StorySave } from '../story/save.ts';

/** One row of the card's strip; its detail line may be read again every second. */
export interface OneRow extends CardRow { live?: () => string }

/**
 * Makes each " · " part of a fact's words one unbreakable piece, so a rank such as SEMI-PRO or a
 * style with its strength never splits over two lines (?packstyle).
 * @param words the fact's value
 */
function keepWhole(words: HTMLElement): void {
  if (!FIX.packstyle) return;
  const parts = (words.textContent ?? '').split(' · ');
  words.textContent = '';
  parts.forEach((part, index) => {
    if (index) words.append(' · ');
    const piece = document.createElement('span');
    piece.textContent = part;
    piece.style.whiteSpace = 'nowrap';
    words.append(piece);
  });
}

/**
 * The grid box: what may enter in the game's class words (every event), and, with rivals, how many
 * cars line up and who the rivals are in words.
 */
export interface GridInfo { entry: string; cars?: number; rivals?: string; style?: string }

/** What a card tells. */
export interface OneCard {
  name: string;
  rows: OneRow[];
  /** the grid box; a run alone has the CARS row only */
  grid: GridInfo;
  save: StorySave;
  car: OwnedCar | undefined;
  /** 'FITS' or the reason the car does not */
  words: string;
  tip?: LimitNotes['tip'];
  /** ENTRY and WIN, as the facts box shows them */
  money: [string, string][];
  /** the forecast the tyre warning reads (none: no warning) */
  forecast?: RoundForecast;
  /** ?raceadvice: the three lines (none: the tyre line alone is worked out here) */
  advice?: Advice;
  start: GoWords;
  /** CHANGE CAR (none: only one car) */
  change?: ChangeCar;
  /** the car can have its tyres changed from here (it is not waiting to be swapped or mended) */
  canTyre: boolean;
  back: () => void;
  /** a line under the name (the challenges' call-out) */
  line?: string;
  /** draws one more box under the grid (the challenge's rival car) */
  rival?: (panel: HTMLElement) => void;
  /** draws the card again with MORE INFO open or shut */
  again: (isMore: boolean) => void;
  /** MORE INFO's blocks, under the buttons; the rack of tyres follows them */
  more: (box: HTMLElement) => void;
}

/**
 * The grid, the rivals and what may enter, as fact rows: said here once, never under MORE INFO.
 * @param panel the column the box goes in
 * @param grid the grid
 */
export function addFieldBox(panel: HTMLElement, grid: GridInfo): void {
  const box = addElement(panel, 'div', '', 'picker');
  if (isCompactMenu()) box.style.cssText += ';gap:0;padding:2px 8px;margin:0';
  if (grid.cars) addFact(box, 'GRID', grid.cars + ' CARS');
  if (grid.rivals) keepWhole(addFact(box, 'RIVALS', grid.rivals));
  if (grid.style) {
    const words = addFact(box, 'STYLE', grid.style);
    words.style.color = MENU_COL.style;
    keepWhole(words);
  }
  addFact(box, 'CARS', grid.entry);
}

/**
 * The strip's rows, the live ones read again every second while they are on the page.
 * @param panel the column
 * @param rows the rows
 */
function addStrip(panel: HTMLElement, rows: OneRow[]): void {
  const list = addRowList(panel);
  rows.forEach((spec) => {
    const detail = addCardRow(list, spec), live = spec.live;
    if (!live) return;
    everySecond(() => {
      if (detail.isConnected) detail.textContent = live();
      return detail.isConnected;
    });
  });
}

/**
 * The card: the name, the strip, the grid, your car with ENTRY and WIN, the weather's tyre
 * warning, START and the small buttons; MORE INFO opens under them.
 * @param menu the menu context
 * @param card what it tells
 * @param isMore MORE INFO is open
 * @returns the pane (an offer's watcher keeps it true)
 */
export function showOneCard(menu: Menu, card: OneCard, isMore: boolean): HTMLElement {
  const panel = pane(menu, true), { save, car } = card;
  clearPane(panel);
  const [left, right] = twoColumns(panel);
  addElement(left, 'h2', card.name);
  if (card.line) addElement(left, 'div', card.line, 'sub');
  // (a single race has no round mark)
  const isSingle = card.rows.length === 1;
  addStrip(left, isSingle ? card.rows.map((row) => ({ ...row, label: '' })) : card.rows);
  addFieldBox(left, card.grid);
  card.rival?.(left);
  const advice = FIX.raceadvice && car ? card.advice ?? adviceOf({ forecast: card.forecast,
    tyreId: setOnCar(car).tyre, levels: car.levels, isPlain: false }) : undefined;
  addFactsBox(menu, right, { save, car, words: card.words, tip: card.tip, advice,
    isMore, standing: '', old: undefined, rows: card.money, change: card.change });
  addForecastStopper(right, card.forecast, car, advice);
  const isTyres = !!car && card.canTyre && FIX.tyrescreens && !!menu.api.hub;
  // (?carflick: the car shown becomes the car at home when you start with it or leave on it)
  const flick = card.change?.flick;
  const go: GoWords = flick ? { ...card.start, run: () => {
    flick.settle();
    card.start.run();
  } } : card.start;
  const leave = flick ? () => {
    flick.settle();
    card.back();
  } : card.back;
  addClearButtons(menu, right, go, { back: leave,
    moreWords: isMore ? 'LESS INFO ▲' : 'MORE INFO ▼', more: () => card.again(!isMore),
    between: isTyres ? (row) => addTyresAndUpgrades(menu, row, { save, car: car!,
      again: () => card.again(isMore), upgrade: () => showSeriesUpgrade(menu, car!,
        () => card.again(isMore), '◀ BACK TO THE CARD') }) : undefined });
  if (isMore) {
    const box = addMoreBox(panel);
    card.more(box);
    if (car) addRackRows(box, save, car);
  }
  return panel;
}
