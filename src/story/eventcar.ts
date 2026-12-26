// story/eventcar.ts - WHICH OF YOUR CARS AN EVENT TAKES (?storyevents): the ones that suit it, the
// one to take instead of the car at home, and the words when only damage stands in the way. A car
// that owes repairs never races; ?damagelook: it keeps an event shut only when no whole car of
// yours suits it. No DOM: node tests it (tools/eventcarcheck.mjs).
import { FIX } from '../core/fixes.ts';
import { ROSTER } from '../cars.ts';
import { carReasonOf, isLocked } from './runcosts.ts';
import { fitsEvent, lockReasonOf } from './events.ts';
import { gateRepOf } from './eventladder.ts';
import type { StoryEvent } from './events.ts';
import type { OwnedCar, StorySave } from './save.ts';

/** @returns an owned car's name in capitals */
export const carNameOf = (car: OwnedCar): string =>
  (ROSTER.find((each) => each.id === car.carId)?.name ?? car.carId).toUpperCase();

/** @returns whether a car suits an event (any car does when it has no bracket) */
const suits = (event: StoryEvent, car: OwnedCar): boolean =>
  !event.bands.length || fitsEvent(event, car.carId, car.levels);

/**
 * The cars that suit an event.
 * @param event the event
 * @param owned the cars in the garage
 * @returns the ones in its bracket (every car when it has none)
 */
export const suitableCars = (event: StoryEvent, owned: readonly OwnedCar[]): OwnedCar[] =>
  owned.filter((car) => suits(event, car));

/**
 * The car of yours to take instead when the one picked now cannot go: it does not suit the event,
 * or (?damagelook) it owes repairs.
 * @param event the event
 * @param car the car picked now
 * @param owned the cars in the garage
 * @returns the first that suits and owes nothing (none: the picked one can go, or none can)
 */
export function swapFor(event: StoryEvent, car: OwnedCar | undefined, owned: readonly OwnedCar[]):
OwnedCar | undefined {
  if (car && suits(event, car) && !(FIX.damagelook && isLocked(car))) return undefined;
  return suitableCars(event, owned).find((each) => !isLocked(each));
}

/**
 * Why no car of yours can go to an event you hold the licence and the rep for. ?damagelook: only
 * when every car that suits it is damaged (with none that suits, the event says NO SUITABLE CAR).
 * @param event the event
 * @param car the car picked now
 * @param owned the cars in the garage
 * @returns the words, or ''
 */
export function garageReasonOf(event: StoryEvent, car: OwnedCar | undefined,
  owned: readonly OwnedCar[]): string {
  if (!FIX.damagelook || !car) return carReasonOf(car);
  const suited = suitableCars(event, owned);
  if (!suited.length || suited.some((each) => !isLocked(each))) return '';
  return 'YOUR ' + carNameOf(suited.includes(car) ? car : suited[0]) + ' IS DAMAGED. REPAIR IT'
    + (owned.length > 1 ? ' OR PICK ANOTHER.' : '.');
}

/**
 * Why an event is shut: the licence, then the rep, then no car at all, then the damage (one
 * reason, the same order as every other card; a car that does not fit is not a reason: the event
 * stays open and says so).
 * @param event the event
 * @param save the save
 * @param car the car picked now
 * @returns the reason, or ''
 */
export const shutReasonOf = (event: StoryEvent, save: StorySave | null | undefined,
  car: OwnedCar | undefined): string =>
  lockReasonOf(event, save?.licences ?? [], gateRepOf(save))
    || garageReasonOf(event, car, save?.owned ?? []);

/**
 * Why a type of event is shut: every one of its events is. ?damagelook: also when none of them can
 * be entered with a whole car of yours and a repair would open one (its other events, for cars you
 * do not have, do not keep it open).
 * @param events the type's events, the one that opens first at the top
 * @param save the save
 * @param car the car picked now
 * @returns the reason, or ''
 */
export function groupReasonOf(events: readonly StoryEvent[], save: StorySave | null | undefined,
  car: OwnedCar | undefined): string {
  const reasons = events.map((each) => shutReasonOf(each, save, car));
  const isShut = reasons.every((why) => why);
  if (!FIX.damagelook) return isShut ? reasons[0] : '';
  const owned = save?.owned ?? [];
  if (events.some((each, index) => !reasons[index] && suitableCars(each, owned).length)) return '';
  const hurt = reasons.findIndex((why, index) => why
    && !lockReasonOf(events[index], save?.licences ?? [], gateRepOf(save)));
  return hurt >= 0 ? reasons[hurt] : isShut ? reasons[0] : '';
}
