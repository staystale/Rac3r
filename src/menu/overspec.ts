// menu/overspec.ts - THE OVER-SPEC QUESTION (?onerun; owner 12-25): while a championship is under
// way, a part that would take the car out of the event's bracket (bought, fitted or taken off)
// asks first, in the game's jokey tone: DON'T DO IT (the main button) or DO IT ANYWAY. Doing it
// anyway greys START ROUND on the series card (TOO FAST FOR THIS ONE NOW) until the part is sold
// back (half price, as the garage does today) or the series is bailed out.
import { FIX } from '../core/fixes.ts';
import { storyStore } from '../story/store.ts';
import { fitsEvent } from '../story/events.ts';
import { activeSeries } from '../story/eventbail.ts';
import { ownedOfModel } from '../story/upgradebuy.ts';
import { popQuestion } from './milestonecard.ts';
import type { CarLevels } from '../carlevels.ts';
import type { Menu } from '../menu.ts';

/**
 * Runs a part change, after the question when it would take the car out of the championship under
 * way. Anything else (no series, another car, a car already out of the bracket) goes straight on.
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
  if (!series || !car || !fitsEvent(series.event, car.carId, car.levels)
    || fitsEvent(series.event, car.carId, next)) {
    proceed();
    return;
  }
  popQuestion(menu, 'HANG ON', ['THAT TAKES YOU OUT OF THIS CHAMPIONSHIP.',
    'YOU SURE? THAT\'S A BIT DUMB.',
    'NO MORE ROUNDS UNTIL YOU TAKE IT BACK OFF (HALF PRICE) OR BAIL OUT.'],
  { safe: 'DON\'T DO IT', risky: 'DO IT ANYWAY', onRisky: proceed });
}
