// menu/raceadvice.ts - THE ADVICE ON THE PRE-RACE CARD (?raceadvice): up to three short lines above
// START, each shown only when true: WRONG TYRES for the weather (the rule of menu/tyrewarn.ts),
// OVER LIMIT (every part above the event's limit and by how much) and CAN UPGRADE (every part with
// room, up to what the event allows and no further than the rivals usually go where the event
// sets no limit). Advice only: it never blocks or unblocks START. All numbers come from
// story/carlimits.ts and story/events.ts. No DOM: node tests it (tools/raceadvicecheck.mjs).
import { wrongTyreOf } from './tyrewarn.ts';
import { limitsOf } from '../story/carlimits.ts';
import { LIMIT_STATS, carLimitOf, isFolkLimited, specOf } from '../story/events.ts';
import { LEVEL_MAX } from '../carlevels.ts';
import type { CarLevels } from '../carlevels.ts';
import type { LimitStat, StoryEvent } from '../story/events.ts';
import type { RoundForecast } from '../story/forecast.ts';

/** OVER LIMIT or CAN UPGRADE: its head and each part with its signed figure (none: not true). */
export interface AdviceRow {
  head: string;
  parts: string[];
}

/** The lines: the tyres' words ('' when fine) and the two rows of parts. */
export interface Advice {
  tyres: string;
  over: AdviceRow;
  room: AdviceRow;
}

/** What the advice is worked from; each part a map by part, a missing part says nothing. */
export interface AdviceInput {
  forecast?: RoundForecast;
  /** the tyre now on the car (none: no tyre line) */
  tyreId?: string;
  levels: CarLevels;
  /** the level to take a part down to (null: not over) */
  take?: Partial<Record<LimitStat, number | null>>;
  /** how many more levels the event allows in a part (its limit and its class) */
  more?: Partial<Record<LimitStat, number>>;
  /** parts with NO limit in the event: the level the rivals usually have there */
  rivalTop?: Partial<Record<LimitStat, number>>;
  /** the car is of the right class and sound: lines 2 and 3 are only for such a car */
  isPlain: boolean;
}

// the part names in full
const NAMES: Record<LimitStat, string> = { engine: 'ENGINE', body: 'BODY',
  suspension: 'SUSPENSION', drivetrain: 'DRIVETRAIN' };
/** the most text rows the advice may take; over it the gold row is left out */
export const MAX_ROWS = 3;

/**
 * One row: the head and each part with its signed number.
 * @param head OVER LIMIT or CAN UPGRADE
 * @param parts the parts and their figures, in the garage's order
 * @param sign '-' or '+'
 * @returns the row (no parts when there is nothing to say)
 */
const rowOf = (head: string, parts: [LimitStat, number][], sign: string): AdviceRow => ({ head,
  parts: parts.map(([stat, count]) => NAMES[stat] + ' ' + sign + count) });

/**
 * Lays a row out in lines: the head and as many parts as fit on the first, the rest on lines
 * under it, parts joined by dots, full names always.
 * @param row the row
 * @param fits tells whether some words fit one line
 * @returns the lines (none when the row has no parts)
 */
export function layoutRow(row: AdviceRow, fits: (words: string) => boolean): string[] {
  if (!row.parts.length) return [];
  const lines: string[] = [];
  let current = row.head;
  for (const part of row.parts) {
    const next = current ? current + ' · ' + part : part;
    if (current && current !== row.head && !fits(next)) {
      lines.push(current);
      current = part;
    } else {
      current = next;
    }
  }
  lines.push(current);
  return lines;
}

/**
 * How many levels of room a part has: what the event allows, and where it sets no limit no more
 * than the rivals usually have.
 * @param input what the advice is worked from
 * @param stat the part
 * @returns the levels, 0 when none
 */
function roomOf(input: AdviceInput, stat: LimitStat): number {
  const allowed = input.more?.[stat] ?? 0, rivals = input.rivalTop?.[stat];
  const level = input.levels[stat];
  return Math.max(0, rivals === undefined ? allowed : Math.min(allowed, rivals - level));
}

/**
 * The advice for a card.
 * @param input what it is worked from
 * @returns the three lines
 */
export function adviceOf(input: AdviceInput): Advice {
  const wrong = input.tyreId ? wrongTyreOf(input.forecast, input.tyreId) : null;
  const tyres = wrong ? wrong.weather + ' · ' + wrong.tyres + ' ON' : '';
  const none: AdviceRow = { head: '', parts: [] };
  if (!input.isPlain) return { tyres, over: none, room: none };
  const over = LIMIT_STATS.filter((stat) => input.take?.[stat] != null)
    .map((stat): [LimitStat, number] => [stat, input.levels[stat] - input.take![stat]!]);
  const overStats = over.map(([stat]) => stat);
  const room = LIMIT_STATS.filter((stat) => !overStats.includes(stat))
    .map((stat): [LimitStat, number] => [stat, roomOf(input, stat)]).filter(([, left]) => left > 0);
  return { tyres, over: rowOf('OVER LIMIT', over, '-'), room: rowOf('CAN UPGRADE', room, '+') };
}

/**
 * The advice for a car in an event with a level rule.
 * @param event the event (its limits, class and rivals)
 * @param car your car's model and levels
 * @param car.carId the model
 * @param car.levels its levels
 * @param spot the forecast and the tyre now on the car
 * @param spot.forecast the race's forecast
 * @param spot.tyreId the tyre
 * @param isSound the car is not damaged
 * @returns the three lines
 */
export function eventAdviceOf(event: StoryEvent, car: { carId: string; levels: CarLevels },
  spot: { forecast?: RoundForecast; tyreId?: string }, isSound: boolean): Advice {
  const limits = limitsOf(event, car.carId, car.levels);
  const input: AdviceInput = { ...spot, levels: car.levels, isPlain: isSound && !!limits };
  if (!limits) return adviceOf(input);
  const limit = carLimitOf(event, car.carId), rule = specOf(event);
  const rivalTop: Partial<Record<LimitStat, number>> = {};
  const held = isFolkLimited(event) ? ['engine', 'body'] : [];
  for (const stat of LIMIT_STATS) {
    // (no limit: none set, or the top level; a folk race holds ENGINE and BODY by its class)
    const isFree = (limit?.[stat] ?? LEVEL_MAX) >= LEVEL_MAX && !held.includes(stat);
    // (a part the rivals have no level in says nothing)
    if (isFree) rivalTop[stat] = rule?.[stat]?.aiTop ?? 0;
  }
  return adviceOf({ ...input, take: limits.take, more: limits.more, rivalTop });
}

/**
 * The advice for a race that limits by class only (a street race): room is how many more levels
 * in a part keep the car in the race's class, up to the rivals' usual level.
 * @param base the forecast, the tyre, the levels and the rivals' usual level by part
 * @param fits tells whether a car at some levels is of the race's class
 * @param isSound the car is not damaged
 * @returns the three lines
 */
export function classAdviceOf(base: Omit<AdviceInput, 'more' | 'isPlain'>,
  fits: (levels: CarLevels) => boolean, isSound: boolean): Advice {
  const more: Partial<Record<LimitStat, number>> = {};
  for (const stat of LIMIT_STATS) {
    const top = Math.min(LEVEL_MAX, base.rivalTop?.[stat] ?? 0);
    let count = 0;
    while (base.levels[stat] + count < top
      && fits({ ...base.levels, [stat]: base.levels[stat] + count + 1 })) count++;
    more[stat] = count;
  }
  return adviceOf({ ...base, more, isPlain: isSound && fits(base.levels) });
}
