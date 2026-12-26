// menu/clearmore.ts - THE CLEAR CARD'S CAR ROW AND ITS MORE INFO (?clearcards): the car with a tick
// or a cross, and under MORE INFO only what helps a choice: the
// laps and lengths, the field, the prizes, your best times and, drawn as level bars, how your car
// sits against the event's limit and the rivals' usual level. The rules come from story/events.ts
// (specOf, limitOf, fitsEvent); nothing here is a second copy of them.
import { addElement } from './widgets.ts';
import { addSymbol } from './symbols.ts';
import type { SymbolName } from './symbols.ts';
import { addCell, venueTitle } from './clearcards.ts';
import { MENU_COL } from './palette.ts';
import { PIP_COLOURS } from './statsections.ts';
import { pounds } from './storystrip.ts';
import { fmtTime } from '../hud/widgets.ts';
import { FIX } from '../core/fixes.ts';
import { ROSTER } from '../cars.ts';
import { classLabel, racingClassOf } from '../carclass.ts';
import { LEVEL_MAX } from '../carlevels.ts';
import type { CarLevels } from '../carlevels.ts';
import { LAP_METRES } from '../world/levels/laplengths.ts';
import { bracketWords, limitOf, mixWords, OVER_LIMIT_WORDS, specOf } from '../story/events.ts';
import { cardMoneyOf } from '../story/eventrun.ts';
import type { StoryEvent } from '../story/events.ts';
import type { EventRecord } from '../story/eventsave.ts';
import type { OwnedCar, StorySave } from '../story/save.ts';

// the pips' dull gold for room left to upgrade, and the dark of a level past the limit
const ROOM_PIP = '#4a3a14', PAST_PIP = '#14101a';
// the pace arrow's words, behind / level / ahead of the rivals' usual level
const PACE_WORDS = ['BEHIND THE RIVALS', 'LEVEL WITH THE RIVALS', 'AHEAD OF THE RIVALS'];
// a mark under a bar: a chunky block with a hard edge
const MARK_PX = 10;

/**
 * Where the car sits against the rivals' usual level, from the event's own rule.
 * @param event the event
 * @param levels the car's levels
 * @returns 1 ahead, 0 level, -1 behind, or null for an event with no level rule
 */
export function paceOf(event: StoryEvent, levels: CarLevels): number | null {
  const rule = specOf(event);
  if (!rule) return null;
  const gap = levels.engine - rule.engine.aiTop + levels.body - rule.body.aiTop;
  return Math.sign(gap);
}

/**
 * The car row of a card: the car, its name, and a tick (it fits) or a cross with the reason in
 * plain words.
 * @param panel the pane
 * @param event the event
 * @param car the car you would drive, if any
 * @param words 'FITS' or the reason it does not
 */
export function addCarRow(panel: HTMLElement, event: StoryEvent, car: OwnedCar | undefined,
  words: string): void {
  const box = addElement(panel, 'div', ''), row = addElement(box, 'div', '');
  row.style.cssText = 'display:flex;align-items:center;gap:12px';
  addSymbol(row, 'car', 3);
  const model = ROSTER.find((each) => each.id === car?.carId);
  const name = addElement(row, 'div', car ? (model ? model.name : car.carId) : 'NO CAR');
  name.style.cssText = 'flex:1;min-width:0;font-size:15px;line-height:1.3';
  const isFit = words === 'FITS';
  addSymbol(row, isFit ? 'tick' : 'cross', 3);
  if (isFit) return;
  addElement(box, 'div', words).style.cssText = `font-size:14px;color:${MENU_COL.bad};`
    + 'margin-top:6px';
}

/**
 * One bar of ten level pips for a limited part: your level in the garage's colours, the room left
 * to the event's limit in dull gold, a gold cap on the limit's pip, a red cap on any level past
 * it, and a red block under the pip the rivals usually stop at.
 * @param row the bar's row
 * @param level your level
 * @param marks the event's limit (null: none applies) and the rivals' usual level
 */
function addLevelBar(row: HTMLElement, level: number,
  marks: { limit: number | null; rivals: number }): void {
  const bar = addElement(row, 'div', '');
  bar.style.cssText = 'flex:1;position:relative;padding:3px 3px 0;background:#000';
  const pips = addElement(bar, 'div', '');
  pips.style.cssText = 'display:flex;gap:2px';
  for (let pip = 1; pip <= LEVEL_MAX; pip++) {
    const isOver = marks.limit !== null && pip > marks.limit;
    const colour = pip <= level ? PIP_COLOURS[pip - 1]
      : isOver ? PAST_PIP : marks.limit !== null ? ROOM_PIP : MENU_COL.well;
    const cell = addElement(pips, 'div', '');
    const cap = pip === marks.limit ? MENU_COL.gold : isOver && pip <= level ? MENU_COL.bad : '';
    cell.style.cssText = `flex:1;height:14px;background:${colour}`
      + (cap ? `;box-shadow:inset 0 4px 0 ${cap}` : '');
  }
  const flags = addElement(bar, 'div', '');
  flags.style.cssText = `position:relative;height:${MARK_PX + 3}px`;
  const put = (pip: number, colour: string) => {
    const mark = addElement(flags, 'div', '');
    mark.style.cssText = `position:absolute;top:3px;width:${MARK_PX}px;height:${MARK_PX}px;`
      + `left:calc(${(pip - 0.5) * 10}% - ${MARK_PX / 2}px);background:${colour};`
      + 'box-shadow:0 0 0 2px #000';
  };
  put(marks.rivals, MENU_COL.bad);
  if (FIX.frontrunners && marks.limit !== null) put(marks.limit, MENU_COL.bad);
}

/**
 * The part bars of an event with a level rule: ENGINE and BODY, each with your level, the room to
 * the limit and the rivals' mark; over the limit, plain words.
 * @param panel the pane
 * @param event the event
 * @param car your car
 */
function addPartBars(panel: HTMLElement, event: StoryEvent, car: OwnedCar): void {
  const rule = specOf(event), limit = FIX.eventlimit ? limitOf(event) : null;
  if (!rule) return;
  const box = addElement(panel, 'div', '');
  box.style.cssText = 'display:flex;flex-direction:column;gap:6px';
  let isOver = false;
  for (const stat of ['engine', 'body'] as const) {
    const row = addElement(box, 'div', '');
    row.style.cssText = 'display:flex;align-items:center;gap:10px';
    addElement(row, 'div', stat.toUpperCase(), 'sub').style.width = '64px';
    addLevelBar(row, car.levels[stat],
      { limit: limit ? limit[stat] : null, rivals: rule[stat].aiTop });
    isOver = isOver || (!!limit && car.levels[stat] > limit[stat]);
  }
  addLegend(box, !!limit);
  if (isOver) {
    addElement(box, 'div', OVER_LIMIT_WORDS).style.cssText = `font-size:14px;color:${MENU_COL.bad}`;
  }
}

/**
 * The key under the bars: a gold block for the limit, a red one for the rivals.
 * @param box the bars
 * @param hasLimit the event limits the car
 */
function addLegend(box: HTMLElement, hasLimit: boolean): void {
  const legend = addElement(box, 'div', '');
  legend.style.cssText = 'display:flex;gap:16px;align-items:center';
  const key = (colour: string, words: string) => {
    const item = addElement(legend, 'div', '');
    item.style.cssText = 'display:flex;gap:6px;align-items:center';
    addElement(item, 'div', '').style.cssText = `width:${MARK_PX}px;height:${MARK_PX}px;`
      + `background:${colour};box-shadow:0 0 0 2px #000`;
    addElement(item, 'div', words, 'sub');
  };
  if (hasLimit) key(MENU_COL.gold, 'LIMIT');
  key(MENU_COL.bad, 'RIVALS');
}

/**
 * Your car's class and engine size and the class the rivals race in, each with its symbol, then
 * the part bars.
 * @param panel the pane
 * @param event the event
 * @param car your car (none: only the rivals' class is told)
 */
export function addSpecBlock(panel: HTMLElement, event: StoryEvent, car: OwnedCar | undefined):
void {
  const box = addElement(panel, 'div', '');
  box.style.cssText = 'display:flex;flex-direction:column;gap:10px';
  const line = (symbol: SymbolName, words: string) => {
    const row = addElement(box, 'div', '');
    row.style.cssText = 'display:flex;align-items:center;gap:10px';
    addSymbol(row, symbol, 2);
    addElement(row, 'div', words).style.cssText = 'font-size:14px;min-width:0';
  };
  const own = car ? racingClassOf(car.carId, car.levels) : null;
  const ownWords = own ? classLabel(own).toUpperCase() : 'NO CLASS';
  // (one line when your class is the rivals' own)
  const isSame = !!car && ownWords === bracketWords(event).toUpperCase();
  if (car) {
    if (!isSame) line('car', ownWords);
  }
  line('rivals', bracketWords(event));
  const pace = car ? paceOf(event, car.levels) : null;
  if (pace !== null) {
    line(pace > 0 ? 'ahead' : pace < 0 ? 'behind' : 'level', PACE_WORDS[pace + 1]);
  }
  if (car) addPartBars(box, event, car);
}

/**
 * The laps and lengths: one line when every round is on one track, else a line a round.
 * @param box the more-info block
 * @param event the event
 * @param laps each round's laps
 */
function addLapLines(box: HTMLElement, event: StoryEvent, laps: number[]): void {
  const isSame = new Set(event.venues).size === 1;
  const rounds = isSame ? [0] : event.venues.map((unused, index) => index);
  for (const index of rounds) {
    const row = addElement(box, 'div', '');
    row.style.cssText = 'display:flex;align-items:center;gap:10px';
    addSymbol(row, event.kind === 'hill' || event.kind === 'rally' ? 'rounds' : 'laps', 2);
    const metres = LAP_METRES[event.venues[index]];
    addElement(row, 'div', (isSame ? '' : 'R' + (index + 1) + ' ' + venueTitle(event.venues[index])
      + ' · ') + (laps[index] > 1 ? laps[index] + ' LAPS' : 'ONE RUN')
      + (metres ? ' · ' + Math.round(metres) + ' M' : '')).style.cssText = 'font-size:14px';
  }
}

/** What MORE INFO draws. */
export interface MoreInfo {
  save: StorySave; event: StoryEvent; car: OwnedCar | undefined; shown: EventRecord;
  laps: number[]; seasonWords: string;
}

/**
 * MORE INFO of a series card. Kept from the old card: laps and lengths, the field and its mix,
 * the prizes and bonus, your best times, the leader; drawn as symbols or bars: the class, the
 * limit and the rivals; dropped: points a round, last time's place, the number of cars in the
 * pool, and the fee note (PAID is a tick on the card).
 * @param panel the pane
 * @param info the card's data
 */
export function addClearMore(panel: HTMLElement, info: MoreInfo): void {
  const { save, event, car, shown } = info;
  const box = addElement(panel, 'div', '');
  box.style.cssText = 'display:flex;flex-direction:column;gap:14px;grid-column:1 / -1';
  addElement(box, 'div', event.mood + (info.seasonWords ? ' · ' + info.seasonWords : ''), 'sub');
  addSpecBlock(box, event, car);
  addLapLines(box, event, info.laps);
  if (event.rivals) {
    const field = addElement(box, 'div', '');
    field.style.cssText = 'display:flex;align-items:center;gap:10px';
    addSymbol(field, 'rivals', 2);
    addElement(field, 'div', event.rivals + ' · ' + mixWords(event.mix))
      .style.cssText = 'font-size:14px;min-width:0';
  }
  const money = cardMoneyOf(save, event), cells = addElement(box, 'div', '');
  cells.style.cssText = 'display:flex;gap:12px';
  addCell(cells, 'LAST (P' + money.places + ')', pounds(money.last), MENU_COL.gold);
  addCell(cells, 'BONUS', pounds(money.bonus), MENU_COL.gold);
  addElement(box, 'div', 'THE FEE IS PAID ONCE A SERIES · REPAIRS ARE SETTLED WHEN YOU ACCEPT A '
    + 'ROUND', 'sub');
  if (shown.times?.some((time) => time)) {
    const times = addElement(box, 'div', '');
    times.style.cssText = 'display:flex;gap:12px';
    shown.times.forEach((time, index) => {
      if (time) addCell(times, 'BEST R' + (index + 1), fmtTime(time / 1000), MENU_COL.good);
    });
  }
  if (shown.places.length) {
    addElement(box, 'div', 'LEADER ' + leaderPoints(info) + ' PTS', 'sub');
  }
}

/**
 * The leader's points in the season shown.
 * @param info the card's data
 * @returns points
 */
function leaderPoints(info: MoreInfo): number {
  const rivals = Array.from({ length: info.event.rivals },
    (unused, slot) => info.shown.rv[slot] ?? 0);
  return Math.max(info.shown.pts.reduce((sum, each) => sum + each, 0), ...rivals);
}

