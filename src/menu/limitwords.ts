// menu/limitwords.ts - THE CARD'S WORDS FOR A CAR OVER AN EVENT'S LIMIT (?clearlimits): the red
// line says which stat is too high and by how much, and under it the car of yours that fits (or,
// when none does, the level to take it down to). The numbers come from story/carlimits.ts.
import { MENU_COL } from './palette.ts';
import { limitsOf } from '../story/carlimits.ts';
import type { LimitStat } from '../story/carlimits.ts';
import { swapFor, takeName } from '../story/eventcar.ts';
import { fitsEvent } from '../story/events.ts';
import type { StoryEvent } from '../story/events.ts';
import type { OwnedCar } from '../story/save.ts';

/** The words under a car line: what is wrong in red, and the line under it. */
export interface LimitNotes {
  red: string;
  tip?: { words: string; colour: string };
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
  const over = (['engine', 'body'] as LimitStat[]).filter((stat) => limits.take[stat] !== null);
  if (!over.length) return good ? { red: today, tip: good } : null;
  const one = (stat: LimitStat) => stat.toUpperCase() + ' ' + car.levels[stat];
  const max = (stat: LimitStat) => ', MAX ' + limits.take[stat];
  const down = over.length === 1 ? 'TAKE IT DOWN TO ' + limits.take[over[0]]
    : 'TAKE ENGINE TO ' + limits.take.engine + ', BODY TO ' + limits.take.body;
  if (good) {
    return { red: over.length === 1 ? over[0].toUpperCase() + ' TOO HIGH: '
      + car.levels[over[0]] + max(over[0])
      : 'TOO HIGH: ' + over.map((stat) => one(stat) + max(stat)).join(' · '), tip: good };
  }
  return { red: over.length === 1 ? over[0].toUpperCase() + ' TOO HIGH: ' + car.levels[over[0]]
    : 'TOO HIGH: ' + over.map(one).join(', '), tip: { words: down, colour: MENU_COL.gold } };
}
