// menu/clearmore.ts - THE CLEAR CARD'S MORE INFO (?clearcards): under MORE INFO only what helps a
// choice, in the card's own fact rows: your class and the rivals', the laps and lengths, the field,
// the prizes, your best times, what is on your rack that fits; and, drawn as level bars in the
// garage's pips, how your car sits against the event's limit and the rivals' usual level. The rules
// come from story/events.ts (specOf, limitOf, fitsEvent); nothing here is a second copy of them.
import { addElement } from './widgets.ts';
import { addLimitBars, addNoLimitRows, addRivalBars } from './limitbars.ts';
import { addCashFact, fittingRack, setWords, venueTitle } from './clearcards.ts';
import { addFact } from './storyhwrun.ts';
import { MENU_COL } from './palette.ts';
import { eventStyles, styleRepOf, styleWords } from '../story/packstyle.ts';
import { PIP_COLOURS } from './statsections.ts';
import { pounds } from './storystrip.ts';
import { fmtTime } from '../hud/widgets.ts';
import { FIX } from '../core/fixes.ts';
import { bandOfClass, classLabel, racingClassOf } from '../carclass.ts';
import { specAt } from '../seriesspec.ts';
import { LEVEL_MAX } from '../carlevels.ts';
import type { CarLevels } from '../carlevels.ts';
import { LAP_METRES } from '../world/levels/laplengths.ts';
import { bandClassesOf, bracketWords, LIMIT_STATS, limitOf, OVER_LIMIT_WORDS, specOf,
} from '../story/events.ts';
import type { LimitStat } from '../story/events.ts';
import { cardMoneyOf } from '../story/eventrun.ts';
import type { StoryEvent } from '../story/events.ts';
import type { EventRecord } from '../story/eventsave.ts';
import { setOnCar } from '../story/tyrebuy.ts';
import type { OwnedCar, StorySave } from '../story/save.ts';

// the pips' dull gold for room left to upgrade, and the dark of a level past the limit
const ROOM_PIP = '#4a3a14', PAST_PIP = '#14101a';
// how your car sits against the rivals' usual level: the words, behind / level / ahead
const PACE_WORDS = ['BEHIND THE RIVALS', 'LEVEL WITH THE RIVALS', 'AHEAD OF THE RIVALS'];
const PACE_COLOURS = [MENU_COL.bad, MENU_COL.fg, MENU_COL.good];
// a mark under a bar: a chunky block with a hard edge
const MARK_PX = 10;
// the most rack sets MORE INFO lists
const RACK_LINES = 5;

/**
 * Where the car sits against the rivals' usual level, from the event's own rule.
 * @param event the event
 * @param levels the car's levels
 * @returns 1 ahead, 0 level, -1 behind, or null for an event with no level rule
 */
export function paceOf(event: StoryEvent, levels: CarLevels): number | null {
  const rule = specOf(event);
  if (!rule) return null;
  const gap = LIMIT_STATS.reduce((sum, stat) => sum
    + (rule[stat] ? levels[stat] - rule[stat]!.aiTop : 0), 0);
  return Math.sign(gap);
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
  const rivals = Object.fromEntries(LIMIT_STATS.filter((stat) => rule[stat])
    .map((stat) => [stat, rule[stat]!.aiTop])) as Partial<Record<LimitStat, number>>;
  addBarsAgainst(panel, car.levels, rivals, limit);
}

/**
 * The ENGINE and BODY bars of a car against the rivals' level, and the event's limit when it
 * has one (a race that limits by class, not by level, passes none: nothing is drawn that is not
 * enforced); over the limit, plain words.
 * @param panel the pane
 * @param levels the car's levels
 * @param rivals the rivals' usual level in each part
 * @param limit the event's limit (none: the rule is not by level)
 */
export function addBarsAgainst(panel: HTMLElement, levels: CarLevels,
  rivals: Partial<Record<LimitStat, number>>, limit: Partial<Record<LimitStat, number>> | null):
  void {
  const box = addElement(panel, 'div', '');
  box.style.cssText = 'display:flex;flex-direction:column;gap:6px';
  let isOver = false;
  const drawn = LIMIT_STATS.filter((stat) => rivals[stat] !== undefined);
  for (const stat of drawn) {
    const row = addElement(box, 'div', '');
    row.style.cssText = 'display:flex;align-items:center;gap:10px';
    addElement(row, 'div', stat.toUpperCase(), 'sub').style.width = '88px';
    const top = limit?.[stat] ?? null;
    addLevelBar(row, levels[stat], { limit: top, rivals: rivals[stat]! });
    isOver = isOver || (top !== null && levels[stat] > top);
  }
  addNoLimitRows(box, levels, drawn);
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
 * Your class and the rivals', as fact rows, then (for an event with a level rule) how you sit
 * against them in words and the part bars.
 * @param panel the pane
 * @param event the event
 * @param car your car (none: only the rivals' class is told)
 */
export function addSpecBlock(panel: HTMLElement, event: StoryEvent, car: OwnedCar | undefined):
void {
  const box = addElement(panel, 'div', '', 'picker');
  const own = car ? racingClassOf(car.carId, car.levels) : null;
  const ownWords = own ? classLabel(own).toUpperCase() : 'NO CLASS';
  const rivalWords = bracketWords(event).toUpperCase();
  // (one row when your class is the rivals' own; ?onecard: the CARS row on top says theirs)
  if (car && ownWords !== rivalWords) addFact(box, 'YOUR CLASS', ownWords);
  if (!FIX.onecard) addFact(box, car && ownWords === rivalWords ? 'CLASS' : 'RIVALS', rivalWords);
  const pace = car && !FIX.clearlimits ? paceOf(event, car.levels) : null;
  if (pace !== null) {
    addFact(box, 'PACE', PACE_WORDS[pace + 1]).style.color = PACE_COLOURS[pace + 1];
  }
  if (car) addBarsOf(box, event, car);
}

/**
 * The bars of the card: every part with the event's limit (?onecard), ENGINE and BODY with their
 * limits (?clearlimits), or the plain rivals' bars.
 * @param box the facts box
 * @param event the event
 * @param car your car
 */
function addBarsOf(box: HTMLElement, event: StoryEvent, car: OwnedCar): void {
  if (FIX.onecard) addEventBars(box, event, car);
  else if (FIX.clearlimits) addLimitBars(box, event, car);
  else addPartBars(box, event, car);
}

/**
 * ?onecard: what the event needs of the car and all five parts with the event's limit in each
 * (NO LIMIT where it has none), for every event whatever its rules.
 * @param box the facts box
 * @param event the event
 * @param car your car
 */
function addEventBars(box: HTMLElement, event: StoryEvent, car: OwnedCar): void {
  addNeedsRows(box, event, car);
  if (!(FIX.clearlimits && addLimitBars(box, event, car))) addRivalBars(box, car.levels,
    event.rivals && FIX.statlimits ? {} : null);
}

// a drive in words
const DRIVE_WORDS: Record<string, string> = { fwd: 'FRONT', rwd: 'REAR', awd: '4WD' };

/**
 * What an event run on a race spec needs (a folk race's upgraded road cars): the power to weight
 * it spans, least and most, and the drives, with your car's own figures.
 * @param box the facts box
 * @param event the event
 * @param car your car
 */
function addNeedsRows(box: HTMLElement, event: StoryEvent, car: OwnedCar): void {
  const bands = event.roadCars ? bandClassesOf(event).map((each) => bandOfClass(each)) : [];
  if (!bands.length) return;
  const low = Math.min(...bands.map((band) => band.low)), high = Math.max(...bands.map(
    (band) => band.high)), drives = [...new Set(bands.flatMap((band) => band.drives))];
  addFact(box, 'NEEDS', Math.round(low) + ' TO ' + Math.round(high) + ' KW/T · '
    + drives.map((drive) => DRIVE_WORDS[drive]).join(' OR ') + ' DRIVE');
  const own = specAt(car.carId, car.levels);
  if (own) addFact(box, 'YOURS', Math.round(own.kwPerTonne) + ' KW/T · ' + DRIVE_WORDS[own.drive]
    + ' DRIVE');
}

/**
 * The laps and lengths: one row when every round is the same race, else a row a round.
 * @param box the facts box
 * @param event the event
 * @param laps each round's laps
 */
function addLapRows(box: HTMLElement, event: StoryEvent, laps: number[]): void {
  const isSame = new Set(event.venues).size === 1 && new Set(laps).size === 1;
  const rounds = isSame ? [0] : event.venues.map((unused, index) => index);
  for (const index of rounds) {
    const metres = LAP_METRES[event.venues[index]];
    addFact(box, isSame ? 'LAPS' : 'R' + (index + 1) + ' ' + venueTitle(event.venues[index]),
      (laps[index] > 1 ? laps[index] + ' LAPS' : 'ONE RUN') + (metres ? ' · ' + Math.round(metres)
      + ' M' : ''));
  }
}

/**
 * The set on the car (gold, first) and the sets on your rack that fit it, newest first, the name
 * and the wear, at most RACK_LINES then how many more.
 * @param panel the pane
 * @param save the save
 * @param car your car
 */
export function addRackRows(panel: HTMLElement, save: StorySave, car: OwnedCar): void {
  const sets = fittingRack(save, car);
  if (!sets.length) return;
  const box = addElement(panel, 'div', '', 'picker');
  addElement(box, 'div', 'ON THE CAR AND ON YOUR RACK', 'sub');
  const own = setWords(setOnCar(car)).split(' · ');
  addFact(box, own[0], own[1]).style.color = MENU_COL.gold;
  sets.slice(0, RACK_LINES).forEach((set) => {
    const words = setWords(set).split(' · ');
    addFact(box, words[0], words[1]);
  });
  if (sets.length > RACK_LINES) addElement(box, 'div', '+ ' + (sets.length - RACK_LINES) + ' MORE',
    'sub');
}

/** What MORE INFO draws. */
export interface MoreInfo {
  save: StorySave; event: StoryEvent; car: OwnedCar | undefined; shown: EventRecord;
  laps: number[]; seasonWords: string;
  drivers: string;   // the rivals of the next round in words
  /** ?onecard: the grid and the rivals are on top of the card, not said here again */
  isFieldUp?: boolean;
}

/**
 * MORE INFO of a series card. Kept from the old card: laps and lengths, the field and its mix,
 * the prizes and bonus, your best times, the leader; new: your class against the rivals', the
 * limit and the rivals' level as bars, and your rack; dropped: points a round, last time's place,
 * the number of cars in the pool and the fee note's long form (one line stays).
 * @param panel the pane
 * @param info the card's data
 */
export function addClearMore(panel: HTMLElement, info: MoreInfo): void {
  const { save, event, car, shown } = info;
  const box = addMoreBox(panel);
  addElement(box, 'div', event.mood + (info.seasonWords ? ' · ' + info.seasonWords : ''), 'sub');
  addSpecBlock(box, event, car);
  const facts = addElement(box, 'div', '', 'picker');
  addLapRows(facts, event, info.laps);
  if (event.rivals && !info.isFieldUp) {
    addFact(facts, 'FIELD', event.rivals + ' · ' + info.drivers);
    const styles = eventStyles(event.id, styleRepOf(shown, save.rep, event.rep));
    if (styles.length) addFact(facts, 'STYLE', styleWords(styles)).style.color = MENU_COL.style;
  }
  const money = cardMoneyOf(save, event);
  addCashFact(facts, 'LAST PAID (P' + money.places + ')', pounds(money.last));
  addCashFact(facts, 'BONUS', pounds(money.bonus));
  shown.times?.forEach((time, index) => {
    if (time) addFact(facts, 'BEST TIME R' + (index + 1), fmtTime(time / 1000));
  });
  if (shown.places.length) addFact(facts, 'LEADER', leaderPoints(info) + ' PTS');
  if (car) addRackRows(box, save, car);
}

/**
 * The box MORE INFO's blocks go in, across both columns of a short wide card.
 * @param panel the pane
 * @returns the box
 */
export function addMoreBox(panel: HTMLElement): HTMLElement {
  const box = addElement(panel, 'div', '');
  box.style.cssText = 'display:flex;flex-direction:column;gap:14px;grid-column:1 / -1';
  return box;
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
