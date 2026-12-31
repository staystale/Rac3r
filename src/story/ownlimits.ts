// story/ownlimits.ts - EACH CAR HAS ITS OWN LIMITS IN AN EVENT (?ownlimits): quick cars may be
// upgraded less, slow ones more, so the class races close and a better car is only a little
// better: one TARGET FIGURE per event (story/carpace.ts: the middle car of the pool built right up
// to the event's class limits, which climb with the rep), and for every car the levels that bring
// it to the target and no further, the four stats raised evenly from stock. A car at or over the
// target as sold has its stock levels as its limits: it is never shut out of its own event. The
// player and every rival in the same car have the same limits. No DOM: node tests it
// (tools/statlimitscheck.mjs, tools/carlimitscheck.mjs).
import { LEVEL_MAX, stockLevels } from '../carlevels.ts';
import type { CarLevels } from '../carlevels.ts';
import { roadIdOf } from '../raceversions.ts';
import { specAt } from '../seriesspec.ts';
import { groundOf, paceFigure, partsWorth } from './carpace.ts';
import type { Ground } from './carpace.ts';
import { LIMIT_STATS, fitsBracket, isBeforeFit, limitOf, poolOf } from './events.ts';
import type { EventLimit, LimitStat, StoryEvent } from './events.ts';

// how far over the middle car's figure a car's limits may reach (1: not at all)
const TARGET_SLACK = 1;
// how many levels one stat may be raised over another (so no ENGINE 10 with BODY 3)
const MOST_APART = 2;
// the order a tie is raised in: what a tuner does first
const RAISE_ORDER: readonly LimitStat[] = ['engine', 'suspension', 'body', 'drivetrain'];

/**
 * A build's figure on a ground.
 * @param carId the roster id
 * @param levels its levels
 * @param ground the ground
 * @returns the figure (NaN: the car has none)
 */
export const figureOf = (carId: string, levels: CarLevels, ground: Ground): number =>
  paceFigure(carId, specAt(carId, levels)?.kwPerTonne ?? NaN, ground)
  * partsWorth(carId, levels, ground);

// whether a build is one of the event's classes (racingClassOf is slow, so the answers are kept)
const IN_BRACKET = new Map<string, boolean>();
const isInBracket = (event: StoryEvent, carId: string, levels: CarLevels): boolean => {
  const key = [event.id, carId, ...LIMIT_STATS.map((stat) => levels[stat]),
    isBeforeFit(event) ? 'old' : ''].join('/');
  let known = IN_BRACKET.get(key);
  if (known === undefined) {
    known = fitsBracket(event, carId, levels);
    IN_BRACKET.set(key, known);
  }
  return known;
};

/** What a build must be to count: of the event's classes (none to ask: any build). */
type IsAllowed = (levels: CarLevels) => boolean;

/**
 * A car's levels raised evenly from stock, one level at a time on the stat raised least so far
 * (no stat more than MOST_APART over another), while the build stays under a figure, inside the
 * caps and in the event's classes.
 * @param carId the roster id
 * @param ground the ground the figure is for
 * @param caps the highest level of each stat
 * @param most the figure the build must stay at or under (Infinity: none)
 * @param isAllowed whether a build may be raced (an event: it is one of its classes)
 * @returns the levels reached (the stock levels when the car is over the figure as sold)
 */
export function raisedUnder(carId: string, ground: Ground, caps: EventLimit, most: number,
  isAllowed: IsAllowed = () => true): CarLevels | null {
  const stock = stockLevels(carId);
  if (!stock) return null;
  const levels = { ...stock }, stuck = new Set<LimitStat>();
  const raise = (stat: LimitStat) => levels[stat] - stock[stat];
  for (;;) {
    const least = Math.min(...LIMIT_STATS.map(raise));
    const next = RAISE_ORDER.filter((stat) => LIMIT_STATS.includes(stat) && !stuck.has(stat)
      && levels[stat] < Math.min(LEVEL_MAX, caps[stat] ?? LEVEL_MAX)
      && raise(stat) - least < MOST_APART).sort((one, two) => raise(one) - raise(two))[0];
    if (!next) return levels;
    const tried = { ...levels, [next]: levels[next] + 1 };
    if (figureOf(carId, tried, ground) <= most && isAllowed(tried)) {
      levels[next]++;
    } else stuck.add(next);
  }
}

/**
 * Whether a build is one of an event's classes, as a test for raisedUnder.
 * @param event the event
 * @param carId the roster id
 * @returns the test
 */
const inClass = (event: StoryEvent, carId: string): IsAllowed => (levels) =>
  isInBracket(event, carId, levels);

// HOW FAR OVER ITS OWN STOCK A CAR MAY BE BUILT, by the rep an event opens at: the middle car is
// raised OVER levels a part to make the target, and no car goes more than MOST levels a part over
// its own stock, so a low rep event never lets a slow car reach the top level and a beginner can
// compete. Straight steps between the rows, to the nearest level, flat below the first row; from
// OPEN_REP the class limits (story/events.ts limitOf) and the top level apply as before. An
// upgraded event's boost is added to both.
const REACH_BY_REP: { rep: number; over: number; most: number }[] = [
  { rep: 100, over: 1, most: 3 }, { rep: 200, over: 2, most: 4 },
  { rep: 400, over: 3, most: 5 }, { rep: 600, over: 4, most: 6 }];
const OPEN_REP = 750;

/**
 * The levels over stock an event's target and a car's limits stand at.
 * @param event the event
 * @returns over (for the target) and most (for each car), or null from OPEN_REP
 */
export function reachOf(event: StoryEvent): { over: number; most: number } | null {
  if (event.rep >= OPEN_REP) return null;
  const rows = REACH_BY_REP, next = rows.findIndex((row) => event.rep <= row.rep);
  const high = rows[next < 0 ? rows.length - 1 : next], low = rows[next - 1] ?? high;
  const span = high.rep - low.rep;
  const along = span > 0 ? Math.min(1, (event.rep - low.rep) / span) : 1;
  const step = (from: number, until: number) => Math.round(from + (until - from) * along)
    + (event.boost ?? 0);
  return { over: step(low.over, high.over), most: step(low.most, high.most) };
}

/**
 * Caps of a car: its own stock plus a number of levels.
 * @param carId the roster id
 * @param over the levels over stock
 * @returns the caps
 */
function capsOver(carId: string, over: number): EventLimit {
  const stock = stockLevels(carId)!;
  return Object.fromEntries(LIMIT_STATS.map((stat) =>
    [stat, Math.min(LEVEL_MAX, stock[stat] + over)])) as EventLimit;
}

// the targets, kept
const TARGETS = new Map<string, number>();
// each pool car's figure at an event's own caps, kept: the target is the middle of them, and they
// may be worked out one at a time before it is asked for (warmTarget)
const FIGURES = new Map<string, number>();

/**
 * The cars of an event's pool that count towards its target.
 * @param event the event
 * @returns their road ids
 */
const targetCarsOf = (event: StoryEvent): string[] =>
  [...new Set(poolOf(event).map(roadIdOf))].filter((carId) => stockLevels(carId));

/**
 * One pool car built up to the event's class limits (the reach of its rep), as a figure.
 * @param event the event (with class limits)
 * @param carId the car's road id
 * @returns the figure (NaN: the car has none)
 */
function targetFigureOf(event: StoryEvent, carId: string): number {
  const key = event.id + '/' + carId, known = FIGURES.get(key);
  if (known !== undefined) return known;
  const caps = limitOf(event)!, ground = groundOf(event), reach = reachOf(event);
  const own = reach ? capsOver(carId, reach.over) : caps;
  const levels = raisedUnder(carId, ground, own, Infinity, inClass(event, carId));
  const figure = levels ? figureOf(carId, levels, ground) : NaN;
  FIGURES.set(key, figure);
  return figure;
}

/**
 * The figure every car of an event may be built up to: the middle car's, built to the event's class
 * limits (story/events.ts limitOf), times TARGET_SLACK.
 * @param event the event
 * @returns the figure (0: the event has no cars to compare)
 */
export function targetOf(event: StoryEvent): number {
  const known = TARGETS.get(event.id);
  if (known !== undefined) return known;
  const figures = limitOf(event) ? targetCarsOf(event).map((carId) => targetFigureOf(event, carId))
    .filter((each) => each > 0).sort((one, two) => one - two) : [];
  const target = (figures[figures.length >> 1] ?? 0) * TARGET_SLACK;
  TARGETS.set(event.id, target);
  return target;
}

/**
 * Works towards an event's target a car at a time, until a time (the same figures targetOf
 * would work out, kept as they are made).
 * @param event the event
 * @param until performance.now() at which to stop
 * @returns true when the target is made
 */
export function warmTarget(event: StoryEvent, until: number): boolean {
  if (limitOf(event)) {
    for (const carId of targetCarsOf(event)) {
      targetFigureOf(event, carId);
      if (performance.now() >= until) return false;
    }
  }
  targetOf(event);
  return true;
}

// the limits, kept
const OWN = new Map<string, EventLimit | null>();

/**
 * One car's limits in an event: the levels that bring it to the event's target figure, evenly, and
 * no further.
 * @param event the event
 * @param carId the car's model
 * @returns the highest level of each stat, or null for an event with no level rule or a car with
 * no stock levels
 */
export function ownLimitOf(event: StoryEvent, carId: string): EventLimit | null {
  const key = event.id + '/' + carId;
  if (OWN.has(key)) return OWN.get(key) ?? null;
  const target = targetOf(event), road = roadIdOf(carId), stock = stockLevels(road);
  let limit: EventLimit | null = null;
  if (target > 0 && stock) {
    // (no car may go past the highest level of the table, nor MOST levels over its own stock)
    const reach = reachOf(event);
    const caps = reach ? capsOver(road, reach.most)
      : Object.fromEntries(LIMIT_STATS.map((stat) => [stat, LEVEL_MAX])) as EventLimit;
    const levels = raisedUnder(road, groundOf(event), caps, target, inClass(event, road)) ?? stock;
    limit = Object.fromEntries(LIMIT_STATS.map((stat) =>
      [stat, Math.max(stock[stat], levels[stat])])) as EventLimit;
  }
  OWN.set(key, limit);
  return limit;
}

// how many levels over the pool's middle car's (summed over the four stats) a car is told apart at
const WORDS_APART = 2;
// the words a card gives a car the limits hold back, and one they let go further
export const QUICK_CAR_WORDS = 'QUICK CAR · FEWER UPGRADES';
export const SLOW_CAR_WORDS = 'SLOWER CAR · MORE UPGRADES';

/**
 * What a card says about how far a car may be upgraded here, against the event's other cars.
 * @param event the event
 * @param carId the car's model
 * @returns QUICK_CAR_WORDS, SLOW_CAR_WORDS, or '' for a car in the middle of its class
 */
export function paceWordsOf(event: StoryEvent, carId: string): string {
  const raiseOf = (model: string): number | null => {
    const stock = stockLevels(model), limit = ownLimitOf(event, model);
    return stock && limit ? LIMIT_STATS.reduce((sum, stat) =>
      sum + (limit[stat] ?? stock[stat]) - stock[stat], 0) : null;
  };
  const own = raiseOf(roadIdOf(carId));
  const raises = [...new Set(poolOf(event).map(roadIdOf))].map(raiseOf)
    .filter((each): each is number => each !== null).sort((one, two) => one - two);
  if (own === null || !raises.length) return '';
  const middle = raises[raises.length >> 1];
  return own <= middle - WORDS_APART ? QUICK_CAR_WORDS
    : own >= middle + WORDS_APART ? SLOW_CAR_WORDS : '';
}
