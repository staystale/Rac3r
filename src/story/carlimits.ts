// story/carlimits.ts - HOW FAR AN OWNED CAR MAY GO IN AN EVENT (?clearlimits): the nearest build
// of the car that fits (levels taken off, never below stock), which of the ten levels of ENGINE
// and BODY are allowed, and how many more levels in a row are. An event has one ENGINE and BODY
// limit, but a part can also make the car another class, so a level can be shut inside the limit,
// and the two stats affect each other. Every answer comes from fitsEvent (story/events.ts); no
// rule is copied here. No DOM: node tests it (tools/carlimitscheck.mjs).
import { LEVEL_MAX, stockLevels } from '../carlevels.ts';
import { roadIdOf } from '../raceversions.ts';
import { fitsEvent, specOf } from './events.ts';
import type { CarLevels } from '../carlevels.ts';
import type { StoryEvent } from './events.ts';

/** The two stats the limits are about. */
export type LimitStat = 'engine' | 'body';
const STATS: LimitStat[] = ['engine', 'body'];

/** A car's standing against an event's level limits. */
export interface CarLimits {
  /** the nearest build that fits: the levels taken off, ENGINE and BODY */
  goal: Record<LimitStat, number>;
  /** which levels (index 0 is level 1) are allowed, the other stat at the nearest build */
  allowed: Record<LimitStat, boolean[]>;
  /** how many more levels in a row, up from the present one, are allowed (0 when over) */
  more: Record<LimitStat, number>;
  /** the stat is above the nearest build: the level to take it down to (else null) */
  take: Record<LimitStat, number | null>;
}

// the answers, kept (the class of a build costs a few ms on a phone)
const KEPT = new Map<string, CarLimits | null>();

/**
 * The nearest build of a car that fits an event, taking levels off only.
 * @param event the event
 * @param carId the car's model
 * @param levels its levels
 * @returns the ENGINE and BODY of the build with fewest levels taken off (ties: more ENGINE), or
 * null when no build from stock up to these levels fits
 */
function nearestBuild(event: StoryEvent, carId: string, levels: CarLevels):
Record<LimitStat, number> | null {
  const stock = stockLevels(roadIdOf(carId));
  if (!stock) return null;
  let best: Record<LimitStat, number> | null = null, bestOff = Infinity;
  for (let engine = levels.engine; engine >= Math.min(stock.engine, levels.engine); engine--) {
    for (let body = levels.body; body >= Math.min(stock.body, levels.body); body--) {
      const off = levels.engine - engine + levels.body - body;
      // (engine runs from the top, so a tie keeps the build already found: the higher ENGINE)
      if (off >= bestOff || !fitsEvent(event, carId, { ...levels, engine, body })) continue;
      best = { engine, body };
      bestOff = off;
    }
  }
  return best;
}

/**
 * How far a car may go in an event.
 * @param event the event
 * @param carId the car's model
 * @param levels its levels
 * @returns the limits, or null for an event with no level rule or a car that cannot fit it with
 * levels taken off (the wrong class altogether)
 */
export function limitsOf(event: StoryEvent, carId: string, levels: CarLevels): CarLimits | null {
  if (!specOf(event) || !event.bands.length) return null;
  const key = event.id + '/' + carId + '/' + Object.values(levels).join('/');
  if (KEPT.has(key)) return KEPT.get(key) ?? null;
  const goal = nearestBuild(event, carId, levels), stock = stockLevels(roadIdOf(carId));
  let limits: CarLimits | null = null;
  if (goal && stock) {
    const allowed = { engine: [] as boolean[], body: [] as boolean[] };
    const more = { engine: 0, body: 0 }, take = { engine: null, body: null } as CarLimits['take'];
    for (const stat of STATS) {
      const other = STATS.find((each) => each !== stat)!;
      for (let level = 1; level <= LEVEL_MAX; level++) {
        // (the levels up to stock are the stock car's own: always inside)
        allowed[stat].push(level <= stock[stat]
          || fitsEvent(event, carId, { ...levels, [stat]: level, [other]: goal[other] }));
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
