// story/carlimits.ts - HOW FAR AN OWNED CAR MAY GO IN AN EVENT (?clearlimits): the nearest build
// of the car that fits (levels taken off, never below stock), which of the ten levels of ENGINE
// and BODY (?statlimits: and SUSPENSION and DRIVETRAIN) are allowed, and how many more levels in a
// row are. An event has one limit per stat, but a part can also make the car another class, so a
// level can be shut inside the limit, and the stats affect each other. Every answer comes from
// fitsEvent (story/events.ts); no rule is copied here. No DOM: node tests it
// (tools/carlimitscheck.mjs, tools/statlimitscheck.mjs).
import { LEVEL_MAX, stockLevels } from '../carlevels.ts';
import { buildKeysOf, raceVersionOf, roadIdOf } from '../raceversions.ts';
import { LIMIT_STATS, carLimitOf, fitsEvent, isBeforeFit, isFolkLimited, specOf }
  from './events.ts';
import { FIX } from '../core/fixes.ts';
import type { CarLevels } from '../carlevels.ts';
import type { LimitStat, StoryEvent } from './events.ts';

export type { LimitStat } from './events.ts';
// where a race version keeps its DRIVETRAIN level (raceversions.ts levels)
const DRIVETRAIN_AT = 3;

/** A car's standing against an event's level limits. */
export interface CarLimits {
  /** the nearest build that fits: each stat at its level or below */
  goal: Record<LimitStat, number>;
  /** which levels (index 0 is level 1) are allowed, the other stats at the nearest build */
  allowed: Record<LimitStat, boolean[]>;
  /** how many more levels in a row, up from the present one, are allowed (0 when over) */
  more: Record<LimitStat, number>;
  /** the stat is above the nearest build: the level to take it down to (else null) */
  take: Record<LimitStat, number | null>;
}

// the answers, kept (the class of a build costs a few ms on a phone)
const KEPT = new Map<string, CarLimits | null>();

/**
 * The DRIVETRAIN levels worth trying for a car, highest first: the highest allowed, and under each
 * of its race versions' own (from there a car may have the race car's driven wheels, and be of
 * another class).
 * @param carId the car's model
 * @param top the highest allowed
 * @param least the lowest it may go to
 * @returns the levels
 */
const drivetrainsOf = (carId: string, top: number, least: number): number[] => [top,
  ...(FIX.statlimits ? buildKeysOf(roadIdOf(carId)) : [])
    .map((key) => (raceVersionOf(key)?.levels[DRIVETRAIN_AT] ?? 0) - 1)
    .filter((level) => level < top && level >= least)];

/**
 * The nearest build of a car that fits an event, taking levels off only. What is over the event's
 * own limits comes off first; only the rest is searched, for a car a part has put in another class.
 * @param event the event
 * @param carId the car's model
 * @param levels its levels
 * @returns the build with fewest levels taken off (ties: more ENGINE), or null when no build from
 * stock up to these levels fits
 */
function nearestBuild(event: StoryEvent, carId: string, levels: CarLevels):
CarLevels | null {
  const stock = stockLevels(roadIdOf(carId));
  const limit = FIX.statlimits ? carLimitOf(event, carId) : null;
  if (!stock) return null;
  const top = (stat: LimitStat) => Math.min(levels[stat], limit?.[stat] ?? LEVEL_MAX);
  const least = (stat: LimitStat) => Math.min(levels[stat], stock[stat]);
  const from = { ...levels, suspension: top('suspension') };
  // (a car over the limit as it is built can never fit)
  if (from.suspension < least('suspension') || top('drivetrain') < least('drivetrain')) return null;
  let best: CarLevels | null = null, bestOff = Infinity;
  for (const drivetrain of drivetrainsOf(carId, top('drivetrain'), least('drivetrain'))) {
    for (let engine = top('engine'); engine >= least('engine'); engine--) {
      for (let body = top('body'); body >= least('body'); body--) {
        const off = levels.engine - engine + levels.body - body + levels.drivetrain - drivetrain;
        // (engine runs from the top, so a tie keeps the build already found: the higher ENGINE)
        const build = { ...from, engine, body, drivetrain };
        if (off >= bestOff || !fitsEvent(event, carId, build)) continue;
        best = build;
        bestOff = off;
      }
    }
  }
  return best;
}

/**
 * Whether an event limits levels for a car: a level rule or a folk race's two limits, and classes.
 * @param event the event
 * @returns true when it does
 */
const hasLevelRule = (event: StoryEvent): boolean => !!(specOf(event) || isFolkLimited(event))
  && event.bands.length > 0;

/**
 * How far a car may go in an event.
 * @param event the event
 * @param carId the car's model
 * @param levels its levels
 * @returns the limits, or null for an event with no level rule or a car that cannot fit it with
 * levels taken off (the wrong class altogether)
 */
export function limitsOf(event: StoryEvent, carId: string, levels: CarLevels): CarLimits | null {
  if (!hasLevelRule(event)) return null;
  // (the limits are in the key: a season from before ?statlimits has its own until it is over)
  const key = [event.id, carId, ...Object.values(levels),
    ...(FIX.statlimits ? Object.values(carLimitOf(event, carId) ?? {}) : []),
    isBeforeFit(event) ? 'old' : ''].join('/');
  if (KEPT.has(key)) return KEPT.get(key) ?? null;
  const goal = nearestBuild(event, carId, levels), stock = stockLevels(roadIdOf(carId));
  let limits: CarLimits | null = null;
  if (goal && stock) {
    const each = <Value>(make: () => Value): Record<LimitStat, Value> => ({ engine: make(),
      body: make(), suspension: make(), drivetrain: make() });
    const allowed = each((): boolean[] => []), more = each(() => 0);
    const take: CarLimits['take'] = each(() => null);
    for (const stat of LIMIT_STATS) {
      for (let level = 1; level <= LEVEL_MAX; level++) {
        // (the levels up to stock are the stock car's own: always inside)
        allowed[stat].push(level <= stock[stat]
          || fitsEvent(event, carId, { ...goal, [stat]: level }));
      }
      if (levels[stat] > goal[stat]) take[stat] = goal[stat];
      else {
        while (levels[stat] + more[stat] < LEVEL_MAX && allowed[stat][levels[stat] + more[stat]]) {
          more[stat]++;
        }
      }
    }
    limits = { goal, allowed, more, take };
  }
  KEPT.set(key, limits);
  return limits;
}

// the last event card opened in this page session, and the events whose warning was answered
// DO IT ANYWAY (kept in memory only: no save field)
let openedEvent: StoryEvent | null = null;
const WAVED = new Set<string>();

/**
 * Remembers the event whose card was opened last.
 * @param event the event
 */
export function noteCardOpened(event: StoryEvent): void {
  openedEvent = event;
}

/** @returns the event whose card was opened last in this session, or null */
export const lastCardEvent = (): StoryEvent | null => openedEvent;

/**
 * Remembers that the player chose DO IT ANYWAY for an event, so it is not asked again.
 * @param event the event
 */
export function markWaved(event: StoryEvent): void {
  WAVED.add(event.id);
}

/** @returns whether DO IT ANYWAY was chosen for the event this session */
export const isWaved = (event: StoryEvent): boolean => WAVED.has(event.id);
