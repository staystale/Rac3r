// story/suitsevent.ts - DOES A CAR SUIT AN EVENT YOU HAVE OPEN? (?buycars): the advert card names
// the best open event the car, at the levels the advert shows, can enter. Data only, no DOM: it
// reads the events table (story/events.ts) and nothing else, so no second rule of entry exists.
import { EVENTS, fitsEvent, lockReasonOf } from './events.ts';
import type { CarLevels } from '../carlevels.ts';
import type { StoryEvent } from './events.ts';

/**
 * The open event a car suits: open to the player (licence and rep) and the car fits its bracket
 * and limits at these levels; the event that opens at the highest rep when several do.
 * @param carId the car's model
 * @param levels its levels
 * @param licences the licences held
 * @param rep the player's rep
 * @returns the event, or null when none of the open events takes the car
 */
export function openEventFor(carId: string, levels: CarLevels, licences: readonly string[],
  rep: number): StoryEvent | null {
  let best: StoryEvent | null = null;
  for (const event of EVENTS) {
    if (lockReasonOf(event, licences, rep) || !fitsEvent(event, carId, levels)) continue;
    if (!best || event.rep > best.rep) best = event;
  }
  return best;
}
