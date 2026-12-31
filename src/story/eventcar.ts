// story/eventcar.ts - WHICH OF YOUR CARS AN EVENT TAKES (?storyevents): the ones that suit it, the
// one to take instead of the car at home, and the words when only damage stands in the way. A car
// that owes repairs never races; ?damagelook: it keeps an event shut only when no whole car of
// yours suits it. No DOM: node tests it (tools/eventcarcheck.mjs).
import { FIX } from '../core/fixes.ts';
import { ROSTER } from '../cars.ts';
import { carReasonOf, isLocked } from './runcosts.ts';
import { fitsEvent, lockReasonOf } from './events.ts';
import { warmTarget } from './ownlimits.ts';
import { gateRepOf } from './eventladder.ts';
import { specAt } from '../seriesspec.ts';
import type { StoryEvent } from './events.ts';
import type { OwnedCar, StorySave } from './save.ts';
import type { EventRecord } from './eventsave.ts';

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
export function suitableCars(event: StoryEvent, owned: readonly OwnedCar[]): OwnedCar[] {
  const fitting = owned.filter((car) => suits(event, car));
  // (?clearlimits: the strongest first, by kW per tonne; the sort is stable)
  return FIX.clearlimits ? fitting.sort((one, two) => powerOf(two) - powerOf(one)) : fitting;
}

// the pause between two events' warming, ms (a frame or two to draw in between)
const WARM_GAP_MS = 40;
// the time one slice of the warm-up may take, ms of the real clock (a phone's x4 is the same ms
// of a slower one)
const WARM_SLICE_MS = 1;
// the wait before it looks again while the screen is not free, ms
const WARM_WAIT_MS = 100;
// the wait before the first one, ms
const WARM_FIRST_MS = 200;

/** Where the warm-up is: the event, the car in it, and whether the event's target is made. */
interface WarmAt { event: number; car: number; isTargeted: boolean }

/**
 * One slice of the warm-up: the event's target a pool car at a time, then each of your cars in it,
 * until the time is up.
 * @param state where it is (moved on)
 * @param events the events
 * @param owned the cars in the garage
 */
function warmSlice(state: WarmAt, events: readonly StoryEvent[], owned: readonly OwnedCar[]):
  void {
  const until = performance.now() + WARM_SLICE_MS, event = events[state.event];
  if (!state.isTargeted) state.isTargeted = !event.bands.length || warmTarget(event, until);
  while (state.isTargeted && state.car < owned.length && performance.now() < until) {
    suits(event, owned[state.car++]);
  }
  if (state.isTargeted && state.car >= owned.length) {
    Object.assign(state, { event: state.event + 1, car: 0, isTargeted: false });
  }
}

/**
 * Works out which cars suit each event in slices of about a millisecond while the home stands, so
 * the limits are kept (story/ownlimits.ts) before EVENTS is opened: the first open of EVENTS did
 * all of it. It only fills those caches; what a screen shows is the same, and a tap on EVENTS
 * before it is done finds what is made and does the rest as before.
 * @param events the events
 * @param save the save (none: nothing is warmed)
 * @param isShown whether the home is still on screen (it stops when not)
 * @param isReady whether the screen is free for it (it waits while not: the camera flying in)
 */
export function warmEventCars(events: readonly StoryEvent[], save: StorySave | null | undefined,
  isShown: () => boolean, isReady: () => boolean = () => true): void {
  const owned = save?.owned ?? [], state: WarmAt = { event: 0, car: 0, isTargeted: false };
  const step = () => {
    if (!isShown() || state.event >= events.length) return;
    if (!isReady()) {
      setTimeout(step, WARM_WAIT_MS);
      return;
    }
    warmSlice(state, events, owned);
    setTimeout(step, WARM_GAP_MS);
  };
  setTimeout(step, WARM_FIRST_MS);
}

/** @returns a car's kW per tonne at its levels (0 when it has no figure) */
const powerOf = (car: OwnedCar): number => specAt(car.carId, car.levels)?.kwPerTonne ?? 0;

// the longest TAKE YOUR button words that stay on one line on a phone, characters
const TAKE_FITS = 22;

/**
 * The car a season is locked to: once a round has counted the season is run in the car it was
 * started in (?onecard), whichever car is at home now.
 * @param save the save
 * @param record the season's record
 * @returns the owned car, or none while the season is not under way (or the car has gone)
 */
export function lockedCarOf(save: StorySave, record: EventRecord | undefined):
OwnedCar | undefined {
  if (!record || !record.carUid || !record.places.length) return undefined;
  return save.owned.find((car) => car.id === record.carUid);
}

/**
 * A car's name for a button or line: the whole name when "TAKE YOUR name ▶" stays short, else
 * without the make.
 * @param car the car
 * @returns the words
 */
export function takeName(car: OwnedCar): string {
  const full = carNameOf(car);
  return ('TAKE YOUR ' + full + ' ▶').length <= TAKE_FITS ? full
    : full.split(' ').slice(1).join(' ') || full;
}

/**
 * The car of yours to take instead when the one picked now cannot go: it does not suit the event,
 * or (?damagelook) it owes repairs.
 * @param event the event
 * @param car the car picked now
 * @param owned the cars in the garage
 * @returns the first that suits and owes nothing (?clearlimits: the strongest); none: the
 * picked one can go, or none can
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
