// story/suitsevent.ts - DOES A CAR FIT AN EVENT YOU HAVE OPEN? (?buycars): the advert card counts
// and names the open events the car, at the levels the advert shows, can enter (open: the rep is
// there and the licence is the driving one, or one you hold - the first car is bought before the
// test).
// Data only, no DOM: it reads the events table (story/events.ts) and nothing else, so no
// second rule of entry exists.
import { EVENTS, fitsEvent } from './events.ts';
import { balanceRep } from './repfloor.ts';
import type { CarLevels } from '../carlevels.ts';
import type { StoryEvent } from './events.ts';

/**
 * Every open event a car suits: open to the player (licence and rep) and the car fits its bracket
 * and limits at these levels; the event that opens at the highest rep first.
 * @param carId the car's model
 * @param levels its levels
 * @param licences the licences held
 * @param rep the player's rep
 * @returns the events (none: no open event takes the car)
 */
export function openEventsFor(carId: string, levels: CarLevels, licences: readonly string[],
  rep: number): StoryEvent[] {
  const found = EVENTS.filter((event) => !event.coming && balanceRep(rep) >= event.rep
    && (event.licence === 'driving' || licences.includes(event.licence))
    && fitsEvent(event, carId, levels));
  return found.sort((first, second) => second.rep - first.rep);
}
