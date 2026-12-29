// menu/limitbars.ts - THE CAR'S LIMIT BARS (?clearlimits): for ENGINE and BODY, ten blocks, one
// a level: yours in the garage's pip colours, the levels still allowed outlined in gold, the
// blocked ones crossed (red with a dark cross when you already own them), and in words how many
// more levels are allowed. What is allowed comes from story/carlimits.ts, which asks fitsEvent.
import { addElement } from './widgets.ts';
import { MENU_COL } from './palette.ts';
import { FIX } from '../core/fixes.ts';
import { PIP_COLOURS } from './statsections.ts';
import { LEVEL_MAX, STAT_NAMES } from '../carlevels.ts';
import type { CarLevels, StatName } from '../carlevels.ts';
import { limitsOf } from '../story/carlimits.ts';
import type { CarLimits, LimitStat } from '../story/carlimits.ts';
import { LIMIT_STATS, carLimitOf, isFolkLimited, playerLimitOf, specOf } from '../story/events.ts';
import { paceWordsOf } from '../story/ownlimits.ts';
import type { StoryEvent } from '../story/events.ts';
import type { OwnedCar } from '../story/save.ts';

// the crossed block's cross: a pixel-art X on a 7 by 7 grid, shown at this many px
const CROSS_GRID = 7, CROSS_PX = 14;
// the dull fills of a level that is not yours: allowed, blocked
const FREE_FILL = '#0a0810', BLOCKED_FILL = '#1b141f';
// the cross on a blocked level you own (dark on red) and on one you do not (red on dark)
const OWNED_CROSS = '#1a0508', OTHER_CROSS = '#b3202a';

/**
 * A small pixel X.
 * @param colour the cross's colour
 * @returns the canvas
 */
function crossOf(colour: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = CROSS_GRID;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = colour;
  for (let spot = 1; spot < CROSS_GRID - 1; spot++) {
    ctx.fillRect(spot, spot, 1, 1);
    ctx.fillRect(CROSS_GRID - 1 - spot, spot, 1, 1);
  }
  canvas.style.cssText = `width:${CROSS_PX}px;height:${CROSS_PX}px;image-rendering:pixelated`;
  return canvas;
}

/**
 * What a stat's bar says on the right: how many more levels are allowed, or what to take it
 * down to.
 * @param limits the car's limits
 * @param stat the stat
 * @returns the words and their colour
 */
function sayingOf(limits: CarLimits, stat: LimitStat): { words: string; colour: string } {
  const down = limits.take[stat], more = limits.more[stat];
  if (down !== null) return { words: 'TAKE IT DOWN TO ' + down, colour: MENU_COL.bad };
  return { words: more > 0 ? more + ' MORE ALLOWED' : 'AT THE LIMIT', colour: MENU_COL.gold };
}

/** What one part's row says: its allowed levels (none: no limit) and the words on the right. */
export interface StatView {
  allowed: boolean[] | null;
  saying: { words: string; colour: string };
}

/**
 * A part's row from the car's limits: a limit when the rules give one for the part, else none.
 * @param limits the car's limits (none: the event limits no part)
 * @param stat the part
 * @returns the view
 */
export function viewOf(limits: CarLimits | null, stat: StatName): StatView {
  const allowed = (limits?.allowed as Partial<Record<StatName, boolean[]>> | undefined)?.[stat];
  if (!limits || !allowed) {
    return { allowed: null, saying: { words: 'NO LIMIT', colour: MENU_COL.dim } };
  }
  return { allowed, saying: sayingOf(limits, stat as LimitStat) };
}

/**
 * What a part's row says on the right; ?onecard names the limit too ("LIMIT 5 · 2 MORE").
 * @param view the part's limit, or none
 * @param top the highest level allowed (0: none)
 * @returns the words
 */
function sayingWords(view: StatView, top: number): string {
  const { words } = view.saying;
  if (!FIX.onecard || !top) return words;
  if (words === 'AT THE LIMIT') return 'LIMIT ' + top + ' · AT IT';
  return words.endsWith('MORE ALLOWED') ? 'LIMIT ' + top + ' · ' + words.replace(' ALLOWED', '')
    : words;
}

/**
 * One block of a part's bar: yours in the garage's colours, an allowed level outlined in gold, a
 * blocked one crossed, a red mark under the one the rivals usually stop at.
 * @param bar the bar
 * @param view the part's limit, or none
 * @param spec the pip, your level and the rivals' level
 */
function addPip(bar: HTMLElement, view: StatView,
  spec: { pip: number; level: number; rival?: number }): void {
  const { pip } = spec, isOwned = pip <= spec.level;
  const isOk = view.allowed ? view.allowed[pip - 1] : true;
  const fill = isOwned ? (isOk ? PIP_COLOURS[pip - 1] : MENU_COL.bad)
    : isOk ? FREE_FILL : BLOCKED_FILL;
  const marks = [!isOwned && isOk && view.allowed ? `inset 0 0 0 2px ${MENU_COL.gold}` : '',
    pip === spec.rival ? `inset 0 -4px 0 ${MENU_COL.bad}` : ''].filter((mark) => mark);
  const cell = addElement(bar, 'div', '');
  cell.style.cssText = `flex:1;height:${FIX.onecard ? 14 : 18}px;display:flex;align-items:center;`
    + `justify-content:center;background:${fill}`
    + (marks.length ? ';box-shadow:' + marks.join(',') : '');
  if (!isOk) cell.appendChild(crossOf(isOwned ? OWNED_CROSS : OTHER_CROSS));
}

/**
 * One part's block: its name and level, the saying, then the ten blocks (a red mark under the one
 * the rivals usually stop at, when that is known).
 * @param box the bars' box
 * @param view the part's limit, or none
 * @param spec the part, your level in it and the rivals' level
 * @returns the part's block
 */
export function addStatBar(box: HTMLElement, view: StatView,
  spec: { stat: StatName; level: number; rival?: number }): HTMLElement {
  const { stat, level } = spec;
  const block = addElement(box, 'div', '');
  block.style.cssText = 'display:flex;flex-direction:column;gap:' + (FIX.onecard ? 3 : 5) + 'px';
  const head = addElement(block, 'div', '');
  head.style.cssText = 'display:flex;justify-content:space-between;align-items:baseline;gap:6px';
  const top = view.allowed ? view.allowed.lastIndexOf(true) + 1 : 0, isOne = FIX.onecard;
  // (?onecard: one line each, the part's long names and the limit words side by side)
  addElement(head, 'div', stat.toUpperCase() + ' ' + level).style.cssText = 'white-space:nowrap;'
    + `font-size:${isOne ? 14 : 15}px`;
  addElement(head, 'div', sayingWords(view, top)).style.cssText = `font-size:${isOne ? 13 : 14
  }px;color:${view.saying.colour}` + (isOne ? ';white-space:nowrap' : '');
  const bar = addElement(block, 'div', '');
  bar.style.cssText = 'display:flex;gap:2px;padding:3px;background:#000';
  for (let pip = 1; pip <= LEVEL_MAX; pip++) addPip(bar, view, { pip, level, rival: spec.rival });
  return block;
}

/**
 * All five parts in the garage's order, one row style: the limit where the rules give one for the
 * part, NO LIMIT where not.
 * @param box the bars' box
 * @param levels the car's levels
 * @param limits the car's limits (none: no part is limited)
 * @param rivals the rivals' level in the parts where it is known
 */
function addStatBars(box: HTMLElement, levels: CarLevels, limits: CarLimits | null,
  rivals: Partial<Record<StatName, number>>, held: readonly StatName[] = []): void {
  box.style.cssText = 'display:flex;flex-direction:column;gap:' + (FIX.onecard ? 8 : 12) + 'px';
  // (off ?onecard the card draws ENGINE and BODY only, and no rivals' mark)
  const shown = FIX.onecard ? STAT_NAMES : STAT_NAMES.filter((stat) => limits?.allowed[
    stat as LimitStat]);
  shown.forEach((stat) => addStatBar(box, held.includes(stat) ? HELD_VIEW : viewOf(limits, stat),
    { stat, level: levels[stat], rival: FIX.onecard ? rivals[stat] : undefined }));
}

/**
 * The rivals' line under the bars: the most they usually have in ENGINE and BODY. Not with
 * ?statlimits: the limits on the card are your car's own, and nothing is said of the rivals'.
 * @param box the bars' box
 * @param rivals the rivals' levels
 * @param isSame whether theirs are the event's limits for you
 */
function addRivalsLine(box: HTMLElement, rivals: Partial<Record<StatName, number>>,
  isSame = false): void {
  if (FIX.statlimits) return;
  const row = addElement(box, 'div', '');
  row.style.cssText = 'display:flex;justify-content:space-between;align-items:baseline;gap:8px';
  // (one row says so where they are the same, the list only where they differ)
  addElement(row, 'div', isSame ? 'RIVALS' : 'RIVALS UP TO', 'sub').style.flex = 'none';
  const words = addElement(row, 'div', isSame ? 'SAME LIMITS' : LIMIT_STATS
    .filter((stat) => rivals[stat] !== undefined)
    .map((stat) => stat.toUpperCase() + ' ' + rivals[stat]).join(' · '));
  words.style.cssText = 'font-size:14px;text-align:right';
}

/**
 * The five parts of a race that limits by class, not by level: each NO LIMIT, with the rivals'
 * level marked where it is known.
 * @param panel the pane
 * @param levels the car's levels
 * @param rivals the rivals' ENGINE and BODY (none: no rivals, no marks)
 */
export function addRivalBars(panel: HTMLElement, levels: CarLevels,
  rivals: Partial<Record<StatName, number>> | null): void {
  const box = addElement(panel, 'div', '');
  addStatBars(box, levels, null, FIX.statlimits ? {} : rivals ?? {});
  if (rivals) addRivalsLine(box, rivals);
}

/**
 * A slim row for a part the event does not limit: its name and your level, and NO LIMIT (it may be
 * taken to the top).
 * @param box the bars' box
 * @param stat the part
 * @param level your level in it
 */
export function addNoLimitRow(box: HTMLElement, stat: StatName, level: number): void {
  const row = addElement(box, 'div', '');
  row.style.cssText = 'display:flex;justify-content:space-between;align-items:baseline;gap:8px';
  addElement(row, 'div', stat.toUpperCase() + ' ' + level).style.fontSize = '14px';
  addElement(row, 'div', 'NO LIMIT').style.cssText = `font-size:14px;color:${MENU_COL.dim}`;
}

/**
 * The slim NO LIMIT rows of the parts the bars above do not draw, in the garage's order.
 * @param box the bars' box
 * @param levels the car's levels
 * @param drawn the parts already drawn as bars
 */
export function addNoLimitRows(box: HTMLElement, levels: CarLevels, drawn: StatName[]): void {
  if (!FIX.onecard) return;
  STAT_NAMES.filter((stat) => !drawn.includes(stat))
    .forEach((stat) => addNoLimitRow(box, stat, levels[stat]));
}

/**
 * Limits (the highest level of each stat) read against a car's levels: each level up to the limit
 * is allowed, and a stat over it is told to come down.
 * @param limit the highest level of each stat
 * @param levels the car's levels
 * @param stats the stats that are limited (the event's own by default)
 * @returns the limits
 */
export function limitsAgainst(limit: Partial<Record<LimitStat, number>>, levels: CarLevels,
  stats: readonly LimitStat[] = LIMIT_STATS): CarLimits {
  const out = { goal: {}, allowed: {}, more: {}, take: {} } as unknown as {
    goal: Record<string, number>; allowed: Record<string, boolean[]>;
    more: Record<string, number>; take: Record<string, number | null> };
  for (const stat of stats) {
    const top = limit[stat] ?? LEVEL_MAX;
    out.goal[stat] = Math.min(levels[stat], top);
    out.allowed[stat] = Array.from({ length: LEVEL_MAX }, (unused, index) => index < top);
    out.more[stat] = Math.max(0, top - levels[stat]);
    out.take[stat] = levels[stat] > top ? top : null;
  }
  return out as unknown as CarLimits;
}

/**
 * The event's own limits read against a car's levels, for a car no build of which fits the event
 * (limitsOf has nothing then).
 * @param event the event
 * @param levels the car's levels
 * @returns the limits, or null when the event limits no part
 */
function plainLimits(event: StoryEvent, levels: CarLevels): CarLimits | null {
  const limit = FIX.eventlimit ? playerLimitOf(event) : null;
  return limit ? limitsAgainst(limit, levels) : null;
}

// ENGINE and BODY of a folk race are held by the kW per tonne its class spans (weight counts too)
const FOLK_HELD: readonly StatName[] = ['engine', 'body'];
const HELD_VIEW: StatView = { allowed: null,
  saying: { words: 'HELD BY KW/T', colour: MENU_COL.dim } };
// the parts a folk race limits
const FOLK_STATS: readonly LimitStat[] = ['suspension', 'drivetrain'];

/**
 * A car's limits cut down to some parts (the others read NO LIMIT).
 * @param limits the limits
 * @param stats the parts to keep
 * @returns the limits of those parts only
 */
function onlyParts(limits: CarLimits, stats: readonly LimitStat[]): CarLimits {
  const keep = <Value>(from: Record<LimitStat, Value>) => Object.fromEntries(
    stats.map((stat) => [stat, from[stat]])) as unknown as Record<LimitStat, Value>;
  return { goal: limits.goal, allowed: keep(limits.allowed), more: keep(limits.more),
    take: keep(limits.take) };
}

/**
 * The bars of a car against an event with a level rule, and the rivals' usual level under them.
 * @param panel the pane
 * @param event the event
 * @param car your car
 * @returns false when there is nothing to draw (no level rule, or the car cannot fit the event
 * however far its levels come off): the caller keeps the class rows only
 */
export function addLimitBars(panel: HTMLElement, event: StoryEvent, car: OwnedCar): boolean {
  // (?onecard: a car that cannot fit the event however far it is taken down still shows the
  // event's own limits)
  const isFolk = isFolkLimited(event), rule = specOf(event);
  const found = limitsOf(event, car.carId, car.levels)
    ?? (FIX.onecard ? plainLimits(event, car.levels) : null);
  if (!found || !(rule || isFolk)) return false;
  // (a folk race: only SUSPENSION and DRIVETRAIN have a limit; the other two read NO LIMIT)
  const limits = isFolk ? onlyParts(found, FOLK_STATS) : found;
  const box = addElement(panel, 'div', '');
  // (?ownlimits: a rival in this car has this car's limits, and the card says what that means)
  const own = FIX.ownlimits ? carLimitOf(event, car.carId) : null;
  const words = own ? paceWordsOf(event, car.carId) : '';
  if (words) addElement(box, 'div', words).style.cssText = `font-size:14px;color:${MENU_COL.gold}`;
  const rivals = Object.fromEntries(LIMIT_STATS.filter((stat) => rule?.[stat])
    .map((stat) => [stat, rule![stat]!.aiTop])) as Partial<Record<StatName, number>>;
  const isSame = FIX.onecard && LIMIT_STATS.every((stat) => !rule?.[stat]
    || rule![stat]!.top === rule![stat]!.aiTop);
  addStatBars(box, car.levels, limits, isSame || FIX.statlimits ? {} : rivals,
    isFolk ? FOLK_HELD : []);
  addRivalsLine(box, rivals, isSame);
  return true;
}
