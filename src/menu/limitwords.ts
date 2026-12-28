// menu/limitwords.ts - THE CARD'S WORDS FOR A CAR OVER AN EVENT'S LIMIT (?clearlimits): the red
// line says which stat is too high and by how much, and under it the car of yours that fits (or,
// when none does, the level to take it down to). The numbers come from story/carlimits.ts.
import { MENU_COL } from './palette.ts';
import { limitsOf } from '../story/carlimits.ts';
import type { CarLimits, LimitStat } from '../story/carlimits.ts';
import { swapFor, takeName } from '../story/eventcar.ts';
import { LIMIT_STATS, fitsEvent } from '../story/events.ts';
import type { StoryEvent } from '../story/events.ts';
import type { OwnedCar } from '../story/save.ts';

// the red line names this many parts over the limit; more are counted, and MORE INFO lists them
const MOST_NAMED = 2;

/** The words under a car line: what is wrong in red, and the line under it. */
export interface LimitNotes {
  red: string;
  tip?: { words: string; colour: string };
}

/**
 * The red line: which parts are too high.
 * @param over the parts over the limit
 * @param car the car
 * @param limits its limits, to say the most each may be (none: not said)
 * @returns the words
 */
function redOf(over: LimitStat[], car: OwnedCar, limits?: CarLimits): string {
  if (over.length > MOST_NAMED) return over.length + ' PARTS TOO HIGH';
  const max = (stat: LimitStat) => (limits ? ', MAX ' + limits.take[stat] : '');
  if (over.length === 1) {
    return over[0].toUpperCase() + ' TOO HIGH: ' + car.levels[over[0]] + max(over[0]);
  }
  return 'TOO HIGH: ' + over.map((stat) => stat.toUpperCase() + ' ' + car.levels[stat]
    + max(stat)).join(limits ? ' · ' : ', ');
}

/**
 * The words for the car picked now when it is shut out of an event.
 * @param event the event
 * @param car the car picked now
 * @param owned the cars in the garage
 * @param today the card's own words for the car ('FITS' when it fits)
 * @returns the red line and the line under it, or null when the car fits or only damage or a
 * missing level rule is the matter
 */
export function limitNotesOf(event: StoryEvent, car: OwnedCar, owned: readonly OwnedCar[],
  today: string): LimitNotes | null {
  if (today === 'FITS' || fitsEvent(event, car.carId, car.levels)) return null;
  if (today !== 'NOT FOR THIS EVENT' && today !== 'TOO FAST FOR THIS ONE'
    && today !== 'NO SUITABLE CAR') return null;
  const other = swapFor(event, car, owned);
  const good = other ? { words: 'YOUR ' + takeName(other) + ' FITS', colour: MENU_COL.good } : null;
  const limits = limitsOf(event, car.carId, car.levels);
  if (!limits) return good ? { red: today, tip: good } : null;
  const over = LIMIT_STATS.filter((stat) => limits.take[stat] !== null);
  if (!over.length) return good ? { red: today, tip: good } : null;
  const down = over.length === 1 ? 'TAKE IT DOWN TO ' + limits.take[over[0]]
    : 'TAKE ' + over.map((stat) => stat.toUpperCase() + ' TO ' + limits.take[stat]).join(', ');
  if (good) return { red: redOf(over, car, limits), tip: good };
  return { red: redOf(over, car), tip: { words: down, colour: MENU_COL.gold } };
}
