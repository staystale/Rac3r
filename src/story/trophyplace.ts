// story/trophyplace.ts - WHICH TROPHIES YOU CAN HAVE, in the order of the career (?trophyset): the
// shelves' order and names (the cabinet, the trophy room and ACCOLADES all read them) and your
// best place in an event. Pure functions on the save; no DOM.
import { FIX } from '../core/fixes.ts';
import { EVENTS } from './events.ts';
import type { StoryEvent } from './events.ts';
import { finishesOf, recordOf } from './eventrun.ts';
import type { StorySave } from './save.ts';

/** One shelf of the cabinet: a kind of event and its name. */
export interface ShelfKind { kind: StoryEvent['kind']; name: string }

// the shelves, in the order of the career, by event kind
export const SHELF_KINDS: ShelfKind[] = [
  { kind: 'grass', name: 'GRASS TRACK' }, { kind: 'stock', name: 'STOCK CARS' },
  { kind: 'hill', name: 'HILL CLIMBS' },
  { kind: 'rally', name: 'RALLIES' }, { kind: 'rx', name: 'RALLYCROSS' },
  { kind: 'folk', name: 'FOLK RACE' }, { kind: 'circuit', name: 'CIRCUIT RACING' }];

/**
 * The events that can have a trophy: fixed events with a race result (not track days, not the
 * ones still listed as coming), in the shelves' order.
 * @returns the events
 */
export function trophyEvents(): StoryEvent[] {
  return SHELF_KINDS.flatMap((shelf) => EVENTS.filter((event) => !event.coming
    && event.kind === shelf.kind));
}

/**
 * Whether a finish is on the podium.
 * @param place the finish, 1-based (0 = none)
 * @returns true for 1st, 2nd and 3rd
 */
export const isPodium = (place: number): boolean => place >= 1 && place <= 3;

/**
 * The place that earns a trophy, the ONE test the cabinet, the room and ACCOLADES share: with
 * ?topthree only a podium finish earns one (a 4th or lower, or none, earns nothing); without it
 * any finish does, as before.
 * @param place your best finish, 1-based (0 = none)
 * @returns the place that is lit and counted, 0 = no trophy
 */
export function earnedPlace(place: number): number {
  if (FIX.topthree) return isPodium(place) ? place : 0;
  return place > 0 ? place : 0;
}

/**
 * Your best finish in an event.
 * @param save the Story save
 * @param event the event
 * @returns the place, 1-based (0 = none yet)
 */
export function bestPlaceOf(save: StorySave, event: StoryEvent): number {
  const record = recordOf(save, event.id);
  return record ? finishesOf(record, event).top : 0;
}
