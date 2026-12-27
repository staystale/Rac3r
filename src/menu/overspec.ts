// menu/overspec.ts - THE OVER-SPEC QUESTION (?onerun; owner 12-25): while a championship is under
// way, a part that would take the car out of the event's bracket (bought, fitted or taken off)
// asks first, in the game's jokey tone: DON'T DO IT (the main button) or DO IT ANYWAY. Doing it
// anyway greys START ROUND on the series card (TOO FAST FOR THIS ONE NOW) until the part is sold
// back (half price, as the garage does today) or the series is bailed out.
import { FIX } from '../core/fixes.ts';
import { storyStore } from '../story/store.ts';
import { fitsEvent, lockReasonOf } from '../story/events.ts';
import { gateRepOf } from '../story/eventladder.ts';
import { lastCardEvent, isWaved, limitsOf, markWaved } from '../story/carlimits.ts';
import { suitableCars, takeName } from '../story/eventcar.ts';
import { isLocked } from '../story/runcosts.ts';
import type { StoryEvent } from '../story/events.ts';
import type { OwnedCar, StorySave } from '../story/save.ts';
import { activeSeries } from '../story/eventbail.ts';
import { ownedOfModel } from '../story/upgradebuy.ts';
import { popQuestion } from './milestonecard.ts';
import type { CarLevels } from '../carlevels.ts';
import type { Menu } from '../menu.ts';

/**
 * Runs a part change, after the question when it would take the car out of the championship under
 * way (?clearlimits: or out of the event whose card was opened last). Anything else (no series,
 * another car, a car already out of the bracket) goes straight on. The series under way wins:
 * one question for one part.
 * @param menu the menu context
 * @param carId the car model the part is for
 * @param next the car's levels with the change made
 * @param proceed makes the change
 */
export function askIfOverSpec(menu: Menu, carId: string, next: CarLevels,
  proceed: () => void): void {
  const save = FIX.onerun ? storyStore().save : null;
  const series = save ? activeSeries(save) : null;
  const car = save ? ownedOfModel(save, carId) : undefined;
  if (!save || !car) {
    proceed();
    return;
  }
  if (series && fitsEvent(series.event, car.carId, car.levels)
    && !fitsEvent(series.event, car.carId, next)) {
    popQuestion(menu, 'HANG ON', ['THAT TAKES YOU OUT OF THIS CHAMPIONSHIP.',
      'YOU SURE? THAT\'S A BIT DUMB.',
      'NO MORE ROUNDS UNTIL YOU TAKE IT BACK OFF (HALF PRICE) OR BAIL OUT.',
      ...stillFits(series.event, car, owned(save))],
    { safe: 'DON\'T DO IT', risky: 'DO IT ANYWAY', onRisky: proceed });
    return;
  }
  const event = FIX.clearlimits && !series ? lastCardEvent() : null;
  if (!event || !isAskedAbout(save, event, car, next)) {
    proceed();
    return;
  }
  popQuestion(menu, 'HANG ON', [overWords(event, car, next), ...stillFits(event, car, owned(save))],
    { safe: 'DON\'T DO IT', risky: 'DO IT ANYWAY', onRisky: () => {
      markWaved(event);
      proceed();
    } });
}

/** @returns the cars in the save's garage */
const owned = (save: StorySave): readonly OwnedCar[] => save.owned;

/**
 * Whether the last event card opened asks about this change: the event is open to the player, it
 * was not waved through already, and the car fits it now but would not after the change.
 * @param save the save
 * @param event the event
 * @param car the car
 * @param next the car's levels with the change made
 * @returns true when it asks
 */
function isAskedAbout(save: StorySave, event: StoryEvent, car: OwnedCar, next: CarLevels): boolean {
  return !isWaved(event) && !lockReasonOf(event, save.licences, gateRepOf(save))
    && fitsEvent(event, car.carId, car.levels) && !fitsEvent(event, car.carId, next);
}

/**
 * The warning's first line: which stat goes too far and the most it may be.
 * @param event the event
 * @param car the car
 * @param next the car's levels with the change made
 * @returns e.g. "ENGINE 6 IS TOO FAST FOR BUMPER TO BUMPER. ITS MAX IS 5."
 */
function overWords(event: StoryEvent, car: OwnedCar, next: CarLevels): string {
  const limits = limitsOf(event, car.carId, next);
  const stat = (['engine', 'body'] as const).find((each) => limits?.take[each] != null
    && next[each] !== car.levels[each]);
  const name = event.name.toUpperCase();
  return stat ? stat.toUpperCase() + ' ' + next[stat] + ' IS TOO FAST FOR ' + name
    + '. ITS MAX IS ' + limits!.take[stat] + '.' : 'THAT TAKES YOU OUT OF ' + name + '.';
}

/**
 * The line saying another car of yours still fits (?clearlimits).
 * @param event the event
 * @param car the car being changed
 * @param cars the garage
 * @returns one line, or none
 */
function stillFits(event: StoryEvent, car: OwnedCar, cars: readonly OwnedCar[]): string[] {
  if (!FIX.clearlimits) return [];
  const other = suitableCars(event, cars).find((each) => each.id !== car.id && !isLocked(each));
  return other ? ['YOUR ' + takeName(other) + ' STILL FITS.'] : [];
}
