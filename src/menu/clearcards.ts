// menu/clearcards.ts - THE CLEAR CARDS (?clearcards; owner 12-26: the pre-race cards are crowded):
// the series card, the between-rounds card and the final card as one big name, a row a round (the
// track, its weather symbol and chance), your own car drawn by the game's sprite with a tick or a
// cross and the set on it, then the old facts box rows (ENTRY, WIN, YOUR BEST) and START. Built
// from the same data as eventcard.ts and betweenrounds.ts (the forecast, the car's fit, the fee
// and prizes) and the same helpers (addFact, the picker box, the drawn trophies, rowButton);
// nothing here decides a rule. ?clearcards=1 keeps the pane as it is; =2 widens it over the
// whole screen with a lighter backing so the scene or race behind still shows.
import { addButton, addElement } from './widgets.ts';
import { addSymbol, weatherSymbolOf } from './symbols.ts';
import type { SymbolName } from './symbols.ts';
import { MENU_COL } from './palette.ts';
import type { Livery } from './profile.ts';
import type { LimitNotes } from './limitwords.ts';
import type { ChangeCar } from './pickcar.ts';
import { hasHeats, heatLaps } from '../story/mixrounds.ts';
import { isCompactMenu } from './panelrow.ts';
import { addFact } from './storyhwrun.ts';
import { storyDress } from './storycars.ts';
import { rowButton } from './storyscreens.ts';
import { showSeriesTyres } from './seriestyres.ts';
import { pounds } from './storystrip.ts';
import { addEventTrophy } from './trophy.ts';
import { RAIN_TINT } from '../render/rain.ts';
import { FIX } from '../core/fixes.ts';
import { ROSTER, tyreFits, tyreOf } from '../cars.ts';
import { LEVELS } from '../world/levels/index.ts';
import { roundForecasts } from './forecastrows.ts';
import type { RoundForecast } from '../story/forecast.ts';
import { tyreWarningOf } from './tyrewarn.ts';
import { eventAdviceOf } from './raceadvice.ts';
import { addFlickRow } from './carflick.ts';
import type { Advice } from './raceadvice.ts';
import { carReasonOf } from '../story/runcosts.ts';
import { cardMoneyOf, finishesOf } from '../story/eventrun.ts';
import { lookOfOwned } from '../story/hurtlook.ts';
import { meanWear, setOnCar } from '../story/tyrebuy.ts';
import type { Menu } from '../menu.ts';
import { lapsOf } from '../story/events.ts';
import type { StoryEvent } from '../story/events.ts';
import type { EventRecord } from '../story/eventsave.ts';
import type { OwnedCar, StorySave, TyreSet } from '../story/save.ts';

// the backing of a pane that fills the screen: light enough for the scene behind to show
const FILL_BACKING = 'rgba(12,11,16,.78)';
// a row of the rounds: the picker's dark fill with the burnt edge (menu/pixelstyle.ts)
const ROW_BOX = 'background:#17141b;box-shadow:inset 0 0 0 2px #3a2018';
// the weather symbol's art pixel, and the car's length on the card, px (whole sprite pixels)
const SYMBOL_SCALE = 2, CAR_LENGTH_PX = 90;

/** Whether the clear cards are on. */
export const isClear = (): boolean => FIX.clearcards > 0;

/**
 * Opens a pane the clear way: more room between groups, and (?clearcards=2) over the whole screen.
 * @param panel the pane
 */
export function clearPane(panel: HTMLElement): void {
  panel.style.gap = '10px';
  panel.style.padding = '12px 16px';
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
 * A tyre set in the garage's words (menu/tyrerack.ts): its name and how worn.
 * @param set the set
 * @returns e.g. "ALL-SEASON · 12% WORN"
 */
export const setWords = (set: TyreSet): string => tyreOf(set.tyre).name.toUpperCase() + ' · '
  + Math.round(meanWear(set) * 100) + '% WORN';

/**
 * The rack sets that fit a car, newest first.
 * @param save the save
 * @param car the car
 * @returns the sets
 */
export function fittingRack(save: StorySave, car: OwnedCar): TyreSet[] {
  const row = ROSTER.find((each) => each.id === car.carId);
  return (save.rack ?? []).filter((set) => !!row && tyreFits(tyreOf(set.tyre), row)).reverse();
}

/**
 * The laps of a round: the test switch ?evlaps when set, else the event's own.
 * @param event the event
 * @param round the round, 0 first
 * @returns laps
 */
export function roundLaps(event: StoryEvent, round: number): number {
  if (FIX.evlaps) return Math.min(10, FIX.evlaps);
  const laps = lapsOf(event, event.venues[round]);
  return FIX.mixrounds && hasHeats(event) ? heatLaps(event, round, laps) : laps;
}

/** how strongly a round already run is drawn, 0 .. 1 */
const DONE_OPACITY = 0.5;
/** the room for a chance, px, so the weather symbols stand in one column */
const CHANCE_PX = 34;

/** One row of the card's strip: a round, or the one race of an event that has no rounds. */
export interface CardRow {
  label: string;
  /** the row's words: the track or road */
  words: string;
  /** a small line under the words (length, laps, time of day) */
  detail?: string;
  /** the weather: its forecast (none: no symbol) */
  forecast?: RoundForecast;
  /** your place when the round is done, else undefined */
  isDone?: boolean;
  place?: number;
  isNext?: boolean;
}

/**
 * A row's words, with a small detail line under them when it has one.
 * @param row the row
 * @param spec the row's words and detail
 * @returns the detail line's element (the words' own when the row has no detail)
 */
function addRowWords(row: HTMLElement, spec: CardRow): HTMLElement {
  if (spec.detail === undefined) {
    const named = addElement(row, 'div', spec.words);
    named.style.cssText = 'flex:1;font-size:14px;min-width:0' + (FIX.onecard
      ? ';overflow-wrap:anywhere' : '');
    return named;
  }
  const text = addElement(row, 'div', '');
  text.style.cssText = 'flex:1;min-width:0;display:flex;flex-direction:column;gap:2px';
  addElement(text, 'div', spec.words).style.cssText = 'font-size:14px;min-width:0'
    + (FIX.onecard ? ';overflow-wrap:anywhere' : '');
  return addElement(text, 'div', spec.detail, 'sub');
}

/**
 * One row of the strip: its label, the words, the weather symbol with its chance beside it (a row
 * done is greyed and shows your place instead); the next one outlined.
 * @param list the strip
 * @param spec the row
 * @returns the detail line's element (the words' own when the row has no detail)
 */
export function addCardRow(list: HTMLElement, spec: CardRow): HTMLElement {
  const pad = isCompactMenu() ? 2 : 4;
  const row = addElement(list, 'div', '');
  row.style.cssText = `display:flex;align-items:center;gap:10px;padding:${pad}px 10px;${ROW_BOX}`
    + (spec.isNext ? `;box-shadow:inset 0 0 0 3px ${MENU_COL.title}` : '');
  if (spec.label) addElement(row, 'div', spec.label, 'sub').style.width = '28px';
  if (spec.isDone) row.style.opacity = String(DONE_OPACITY);
  const detail = addRowWords(row, spec);
  const symbol = addElement(row, 'div', '');
  symbol.style.cssText = `flex:none;width:${17 * SYMBOL_SCALE}px;display:flex;`
    + 'justify-content:center';
  if (spec.forecast) addSymbol(symbol, weatherSymbolOf(spec.forecast.kind), SYMBOL_SCALE);
  const tail = addElement(row, 'div', spec.isDone ? (spec.place ? 'P' + spec.place : 'DNF')
    : spec.forecast ? spec.forecast.pct + '%' : '', spec.isDone ? '' : 'sub');
  tail.style.cssText = `flex:none;min-width:${CHANCE_PX}px;text-align:right`;
  if (spec.forecast?.kind && !spec.isDone) tail.style.color = RAIN_TINT;
  return detail;
}

/**
 * The strip's list box.
 * @param panel the pane
 * @returns the box rows go in
 */
export function addRowList(panel: HTMLElement): HTMLElement {
  const list = addElement(panel, 'div', '');
  list.dataset.rows = '1';
  list.style.cssText = 'display:flex;flex-direction:column;gap:' + (isCompactMenu() ? 4 : 6) + 'px';
  return list;
}

/**
 * The rounds, a row each: R1, the track, then the weather symbol with its chance beside it (a
 * round done is greyed and shows your place instead); the next round outlined. Every event reads
 * the same, the track named on every row even when they all share it; heats and a final
 * (?mixrounds, all on the one grass track) are named as that, with their laps.
 * @param panel the pane
 * @param event the event
 * @param record the season's record
 */
export function addRoundRows(panel: HTMLElement, event: StoryEvent, record: EventRecord): void {
  const forecasts = roundForecasts(event, record), next = record.places.length;
  const list = addRowList(panel);
  event.venues.forEach((venueId, index) => {
    const heat = index < event.venues.length - 1 ? 'HEAT' : 'FINAL';
    const words = FIX.mixrounds && hasHeats(event) ? heat + ' · ' + roundLaps(event, index)
      + ' LAPS' : venueTitle(venueId);
    // (?onecard: a single race has no round mark)
    const label = event.venues.length > 1 || !FIX.onecard ? 'R' + (index + 1) : '';
    addCardRow(list, { label, words, forecast: forecasts[index - next],
      isDone: index < next, place: record.places[index], isNext: index === next });
  });
}

/**
 * A fact row whose figure is money: gold (?onecard) when it begins with the pound sign; words
 * such as NO FEE keep the fact colour.
 * @param box the facts list
 * @param name the label
 * @param value the words
 * @returns the value's element
 */
export function addCashFact(box: HTMLElement, name: string, value: string): HTMLElement {
  const words = addFact(box, name, value);
  if (FIX.onecard && value.startsWith('£')) words.style.color = MENU_COL.gold;
  return words;
}

/**
 * Your car in the card's box: the game's own sprite of the car as it would start, painted and
 * dressed as in the garage, lying on its side; its name with the set on it under; and a tick or a
 * cross at the end, the reason under it in plain words when it does not fit.
 * @param menu the menu context
 * @param box the facts box
 * @param car the car you would drive, if any
 * @param words 'FITS' or the reason it does not
 * @param isTyreShown the set on the car is told here (else MORE INFO tells it with the rack)
 * @param tip a line under the red one (?clearlimits: the car that fits, or the level to take
 * it down to)
 * @param isSaid ?raceadvice: the advice says what is over, so only the cross, and the car that
 * fits, are left here
 */
export function addCarLine(menu: Menu, box: HTMLElement, car: OwnedCar | undefined,
  words: string, isTyreShown = true, tip?: LimitNotes['tip'], isSaid = false): void {
  const row = addElement(box, 'div', '');
  row.style.cssText = 'display:flex;align-items:center;gap:12px;padding-bottom:'
    + (isCompactMenu() ? 0 : 4) + 'px';
  if (car) row.appendChild(carCanvas(menu, car));
  const model = ROSTER.find((each) => each.id === car?.carId);
  const text = addElement(row, 'div', '');
  text.style.cssText = 'flex:1;min-width:0;display:flex;flex-direction:column;gap:4px';
  addElement(text, 'div', car ? (model ? model.name : car.carId) : 'NO CAR')
    .style.cssText = 'font-size:15px;line-height:1.3';
  if (car && isTyreShown) addElement(text, 'div', setWords(setOnCar(car)), 'sub');
  const isFit = words === 'FITS';
  addSymbol(row, isFit ? 'tick' : 'cross', 3);
  if (isFit) return;
  if (isSaid) {
    if (tip?.colour === MENU_COL.good) {
      addElement(box, 'div', tip.words).style.cssText = `font-size:14px;color:${tip.colour}`;
    }
    return;
  }
  addElement(box, 'div', words).style.cssText = `font-size:14px;color:${MENU_COL.bad}`;
  if (tip) addElement(box, 'div', tip.words).style.cssText = `font-size:14px;color:${tip.colour}`;
}

/**
 * The car's sprite on a canvas of whole pixels, no smoothing, lying on its side.
 * @param menu the menu context
 * @param car the owned car
 * @param lengthPx the car's length on the card
 * @param livery another car's look (a rival's), instead of the owned car's dress
 * @param maxPx the most the picture may be long (whole pixel steps of the art: none = no cap)
 * @returns the canvas
 */
export function carCanvas(menu: Menu, car: OwnedCar, lengthPx = CAR_LENGTH_PX,
  livery?: Livery, maxPx?: number): HTMLCanvasElement {
  const hurt = FIX.damagelook && !livery ? lookOfOwned(car) : null;
  const dress = livery ?? storyDress(menu, car.carId, car.id);
  const sprite = menu.api.carSprite(car.carId, dress, false, hurt).c;
  const isTall = sprite.height > sprite.width;
  const long = Math.max(sprite.width, sprite.height), short = Math.min(sprite.width, sprite.height);
  const cap = maxPx ? Math.floor(maxPx / long) : Infinity;
  const scale = Math.max(1, Math.min(Math.round(lengthPx / long), cap));
  const canvas = document.createElement('canvas');
  canvas.width = long * scale;
  canvas.height = short * scale;
  canvas.style.cssText = `flex:none;width:${canvas.width}px;height:${canvas.height}px;`
    + 'image-rendering:pixelated';
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  if (isTall) {
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate(Math.PI / 2);
    ctx.drawImage(sprite, -sprite.width * scale / 2, -sprite.height * scale / 2,
      sprite.width * scale, sprite.height * scale);
  } else {
    ctx.drawImage(sprite, 0, 0, canvas.width, canvas.height);
  }
  return canvas;
}

/** What the facts box tells. */
export interface FactsInfo {
  save: StorySave; event?: StoryEvent; car: OwnedCar | undefined; words: string;
  /** your place and points once a round is done, else '' */
  standing: string;
  /** the event's record so far (none: never entered) */
  old: EventRecord | undefined;
  /** MORE INFO is open (it tells the set on the car beside the rack) */
  isMore?: boolean;
  /** ?clearlimits: the line under the red one */
  tip?: LimitNotes['tip'];
  /** ?onecard: the money rows of an event that is no series (ENTRY, WIN), in the series' place */
  rows?: [string, string][];
  /** ?onecard: CHANGE CAR under the car line (none: the car is locked, or the only one) */
  change?: ChangeCar;
  /** ?raceadvice: the card's advice (its OVER LIMIT line replaces the red words) */
  advice?: Advice;
}

/**
 * Whether the advice already says a part is over the limit (then the red words are not repeated).
 * @param advice the card's advice, if any
 * @returns true when its OVER LIMIT line is there
 */
const isOverSaid = (advice?: Advice): boolean => !!advice?.over.parts.length;

/**
 * The money rows of the facts box: the card's own (street, run), or ENTRY, WIN and YOUR BEST.
 * @param box the facts box
 * @param info what the box tells
 */
function addMoneyRows(box: HTMLElement, info: FactsInfo): void {
  const { save, event } = info;
  if (info.rows || !event) {
    (info.rows ?? []).forEach(([name, value]) => addCashFact(box, name, value));
    return;
  }
  const money = cardMoneyOf(save, event);
  addCashFact(box, 'ENTRY', money.paid ? 'PAID' : pounds(money.fee));
  addCashFact(box, 'WIN', pounds(money.first) + ' A ROUND');
  const top = info.old ? finishesOf(info.old, event).top : 0;
  if (top) addEventTrophy(addFact(box, 'YOUR BEST', 'P' + top), top, event, 'cup');
}

/**
 * The car's rows of the facts box: the stepping row (?carflick) or the CHANGE CAR button, and the
 * car with its mark.
 * @param menu the menu context
 * @param box the facts box
 * @param info what the box tells
 */
function addCarRows(menu: Menu, box: HTMLElement, info: FactsInfo): void {
  const { save, car } = info;
  if (info.change?.flick) addFlickRow(menu, box, info.change.flick);
  const carLineAt = box.children.length;
  addCarLine(menu, box, car, info.words, !(info.isMore && car && fittingRack(save, car).length),
    info.change?.isLit ? undefined : info.tip, isOverSaid(info.advice));
  // (a car that does not go is dimmed, with its cross and its reason)
  const carPicture = box.children[carLineAt]?.querySelector('canvas');
  if (info.change?.flick && info.words !== 'FITS' && carPicture) carPicture.style.opacity = '0.55';
  if (info.change && !info.change.flick) {
    const change = addButton(menu, box, info.change.words, info.change.run,
      info.change.isLit ? 'go' : '');
    change.style.cssText += ';padding:8px 10px;font-size:14px;min-height:44px';
  }
}

/**
 * The facts box of a card: your car, then the card's old rows: STANDING once a round is done,
 * ENTRY, WIN and YOUR BEST with its cup.
 * @param menu the menu context
 * @param panel the pane
 * @param info what the box tells
 */
export function addFactsBox(menu: Menu, panel: HTMLElement, info: FactsInfo): void {
  const { standing } = info;
  const box = addElement(panel, 'div', '', 'picker');
  // (a short wide screen: the rows close up so the whole box stays in the pane)
  if (isCompactMenu()) box.style.cssText += ';gap:2px;padding:4px 8px;margin:0';
  addCarRows(menu, box, info);
  if (standing) addFact(box, 'STANDING', standing);
  addMoneyRows(box, info);
  // (?raceadvice: the advice is rows at the foot of the car's own box)
  if (info.advice && FIX.raceadvice) addAdviceFacts(box, info.advice);
  // (?carflick: the stepping row takes the CHANGE CAR button's room: the card closes up the same)
  if (info.change?.flick) tightenForAdvice(panel);
}

/**
 * CHANGE TYRES with the rack's count under it, opening the tyre rack for this car and landing
 * back on the card.
 * @param menu the menu context
 * @param panel the pane
 * @param info the save, the car and the card again
 */
export function addTyreButton(menu: Menu, panel: HTMLElement,
  info: { save: StorySave; car: OwnedCar; again: () => void }): void {
  const count = info.save.rack?.length ?? 0;
  const note = count ? count + (count === 1 ? ' SET' : ' SETS') : 'NO SETS';
  const button = rowButton(menu, panel, 'TYRES', note,
    () => showSeriesTyres(menu, info.car, info.again));
  // (one line, the count at the end: the card must keep START, BACK and MORE INFO in view)
  const text = button.querySelector('.tx') as HTMLElement;
  text.style.cssText = 'display:flex;flex-direction:row;justify-content:space-between;'
    + 'align-items:baseline;gap:8px;width:100%';
}

/**
 * TYRES and UPGRADES side by side, half width each (?onecard): the tyre rack for this car and the
 * upgrade screen, each landing back on the card.
 * @param menu the menu context
 * @param panel the pane
 * @param info the save, the car, the card again and the upgrade screen
 */
export function addTyresAndUpgrades(menu: Menu, panel: HTMLElement,
  info: { save: StorySave; car: OwnedCar; again: () => void; upgrade: () => void }): void {
  const grid = addElement(panel, 'div', '');
  grid.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:'
    + (FIX.onecard && isCompactMenu() ? 6 : 10) + 'px';
  const count = info.save.rack?.length ?? 0;
  rowButton(menu, grid, 'TYRES', count ? count + (count === 1 ? ' SET' : ' SETS') : 'NO SETS',
    () => showSeriesTyres(menu, info.car, info.again));
  rowButton(menu, grid, 'UPGRADES', 'FIT PARTS', info.upgrade);
}

/**
 * A row that stops you starting or warns you, in plain words with its symbol.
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
 * One gold line, with the weather's symbol, when the set on the car is plainly wrong for the
 * next round's forecast (menu/tyrewarn.ts).
 * @param panel the pane
 * @param event the event
 * @param record the season's record
 * @param car your car (none: no line)
 */
export function addTyreStopper(panel: HTMLElement, event: StoryEvent, record: EventRecord,
  car: OwnedCar | undefined, advice?: Advice): void {
  addForecastStopper(panel, roundForecasts(event, record)[0], car, advice);
}

/**
 * The advice of an event card (?raceadvice).
 * @param event the event
 * @param forecast the forecast of the round about to run
 * @param car your car
 * @returns the lines, or undefined when the switch is off or there is no car
 */
export function adviceForEvent(event: StoryEvent, forecast: RoundForecast | undefined,
  car: OwnedCar | undefined): Advice | undefined {
  if (!FIX.raceadvice || !car) return undefined;
  return eventAdviceOf(event, car, { forecast, tyreId: setOnCar(car).tyre }, !carReasonOf(car));
}

// the gaps of a card that shows advice, px: the player has to reach TYRES and UPGRADES
const ADVICE_GAP_PX = 8, ADVICE_ROUND_GAP_PX = 4;

/**
 * Closes the empty space of a card that shows advice, so TYRES and UPGRADES stay in view: the gap
 * between the boxes, the rounds' gaps and the margins round the boxes. No text changes.
 * @param panel the column the advice is in
 */
function tightenForAdvice(panel: HTMLElement): void {
  panel.style.gap = ADVICE_GAP_PX + 'px';
  for (const kid of Array.from(panel.children) as HTMLElement[]) {
    // (the boxes close up as the short wide screen's do)
    if (kid.classList.contains('picker')) kid.style.cssText += ';gap:2px;padding:4px 8px;margin:0';
    if (kid.dataset.rows) kid.style.gap = ADVICE_ROUND_GAP_PX + 'px';
    if (kid.dataset.sponsor) shrinkSponsor(kid);
  }
}

/**
 * The sponsor's row on a lower row: no margin round it and its sign a quarter smaller.
 * @param row the sponsor's row
 */
function shrinkSponsor(row: HTMLElement): void {
  row.style.margin = '0';
  const sign = row.querySelector('img');
  if (sign) sign.style.cssText += ';width:33px;height:24px';
}

/**
 * The advice as rows of the card's own kind: the label on the left, the words on the right in their
 * colour (a long value wraps under itself on the right). Only the rows that apply.
 * @param box the box the rows go in
 * @param advice the advice
 */
function addAdviceFacts(box: HTMLElement, advice: Advice): void {
  const rows: [string, string, string][] = [['TYRES', advice.tyres, MENU_COL.bad],
    ['OVER LIMIT', advice.over.parts.join(' · '), MENU_COL.bad],
    ['CAN UPGRADE', advice.room.parts.join(' · '), MENU_COL.gold]];
  for (const [name, words, colour] of rows) {
    if (!words) continue;
    const value = addFact(box, name, words);
    value.style.color = colour;
    // (the label stays on one line; a part's name and figure never part)
    (value.previousElementSibling as HTMLElement).style.whiteSpace = 'nowrap';
    value.textContent = words.replace(/ (?=[+-]\d)/g, '\u00a0');
  }
}

/**
 * Closes the rest of a card that shows advice (the rows are drawn by addFactsBox) so TYRES and
 * UPGRADES stay in view.
 * @param panel the pane
 * @param advice the lines
 */
export function addAdvice(panel: HTMLElement, advice: Advice): void {
  if (advice.tyres || advice.over.parts.length || advice.room.parts.length) {
    tightenForAdvice(panel);
  }
}

/**
 * The same gold line for a forecast of its own (a street race, a run, a track day).
 * @param panel the pane
 * @param forecast the race's forecast (none: no line)
 * @param car your car (none: no line)
 */
export function addForecastStopper(panel: HTMLElement, forecast: RoundForecast | undefined,
  car: OwnedCar | undefined, advice?: Advice): void {
  if (advice) {
    addAdvice(panel, advice);
    return;
  }
  const line = car ? tyreWarningOf(forecast, setOnCar(car).tyre) : '';
  if (line) addStopper(panel, weatherSymbolOf(forecast?.kind ?? null), line);
}

/**
 * Lays START over BACK and MORE INFO, so START is always the one big thing in view.
 * @param menu the menu context
 * @param panel the pane
 * @param start the start button's words, action and blocked reason
 * @param others BACK and MORE INFO, and what goes between START and them (CHANGE TYRES)
 */
export function addClearButtons(menu: Menu, panel: HTMLElement, start: GoWords,
  others: { back: () => void; more: () => void; moreWords: string;
    between?: (row: HTMLElement) => void }): void {
  const row = addElement(panel, 'div', '');
  // (?onecard on a short wide screen: tighter, so the whole card stays in the pane)
  const gap = FIX.onecard && isCompactMenu() ? 6 : 10;
  row.style.cssText = 'display:flex;flex-direction:column;gap:' + gap + 'px';
  const isGrey = !!start.blocked && !start.isAsk;
  addButton(menu, row, start.text, start.run, start.isAsk ? 'cat' : 'go', isGrey,
    start.isQuiet ? '' : start.blocked);
  others.between?.(row);
  const small = addElement(row, 'div', '');
  small.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:' + gap + 'px';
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
  /** the car of yours to take instead (the wrong class, or damaged) */
  swap?: OwnedCar;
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
    column.style.cssText = 'display:flex;flex-direction:column;gap:'
      + (FIX.onecard ? (isCompactMenu() ? 4 : 6) : 10) + 'px;min-width:0';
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
