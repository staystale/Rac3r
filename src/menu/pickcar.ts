// menu/pickcar.ts - CHOOSE YOUR CAR (?onecard; owner 12-28): before a one-off race or the first round
// of a championship you may pick which of your cars goes. CHANGE CAR on a card's car box opens the
// list: the cars that fit first with the tick, the others below, dim, with their reason; a pick is
// the car at home (the garage's own pick, switchHomeCar) and the card is drawn again.
import { addButton, addElement } from './widgets.ts';
import { addSymbol } from './symbols.ts';
import { rowButton, pane } from './storyscreens.ts';
import { switchHomeCar } from './storycars.ts';
import { carNameOf, takeName } from '../story/eventcar.ts';
import type { Menu } from '../menu.ts';
import type { OwnedCar, StorySave } from '../story/save.ts';

/** The CHANGE CAR button of a card's car box. */
export interface ChangeCar { words: string; isLit: boolean; run: () => void }

/** Why a car cannot go in this race ('' = it can). */
export type ReasonOf = (car: OwnedCar) => string;

/**
 * The list of your cars for a card.
 * @param menu the menu context
 * @param save the save
 * @param reasonOf why a car cannot go in this race
 * @param again draws the card again
 */
export function showPickCar(menu: Menu, save: StorySave, reasonOf: ReasonOf, again: () => void):
void {
  const panel = pane(menu, true);
  addElement(panel, 'h2', 'CHOOSE YOUR CAR');
  addElement(panel, 'div', 'THE CARS THAT FIT ARE FIRST', 'sub');
  const rows = save.owned.map((car) => ({ car, why: reasonOf(car) }));
  for (const { car, why } of [...rows.filter((each) => !each.why),
    ...rows.filter((each) => each.why)]) {
    const button = rowButton(menu, panel, carNameOf(car), why || 'FITS', () => {
      switchHomeCar(menu, car.carId, car.id);
      again();
    }, 'cat go');
    if (why) button.style.opacity = '0.55';
    addSymbol(button, why ? 'cross' : 'tick', 2);
  }
  addButton(menu, panel, '◀ BACK', again);
}

/**
 * A card's CHANGE CAR button: only when you own more than one car; lit and plain about it when
 * the car on the card does not fit and another of yours does.
 * @param menu the menu context
 * @param save the save
 * @param car the car on the card
 * @param pick the reason a car cannot go, and the card drawn again
 * @returns the button's description, or none
 */
export function changeCarOf(menu: Menu, save: StorySave, car: OwnedCar | undefined,
  pick: { reasonOf: ReasonOf; again: () => void }): ChangeCar | undefined {
  if (save.owned.length < 2) return undefined;
  const other = car && pick.reasonOf(car) ? save.owned.find((each) => each !== car
    && !pick.reasonOf(each)) : undefined;
  return { words: other ? 'CHANGE CAR · ' + takeName(other) + ' FITS' : 'CHANGE CAR',
    isLit: !!other, run: () => showPickCar(menu, save, pick.reasonOf, pick.again) };
}
