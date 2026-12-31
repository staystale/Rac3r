// menu/pickcar.ts - CHOOSE YOUR CAR (?onecard): before a one-off race or the first round of a
// championship you may pick which of your cars goes. CHANGE CAR on a card's car box opens the
// list: the cars that fit first with the tick, the others below, dim, with their reason; a pick is
// the car at home (the garage's own pick, switchHomeCar) and the card is drawn again.
import { addButton, addElement } from './widgets.ts';
import { addSymbol } from './symbols.ts';
import { rowButton, pane } from './storyscreens.ts';
import { carCanvas } from './clearcards.ts';
import { switchHomeCar } from './storycars.ts';
import { carNameOf } from '../story/eventcar.ts';
import { flickOf } from './carflick.ts';
import type { Flick } from './carflick.ts';
import { FIX } from '../core/fixes.ts';
import type { Menu } from '../menu.ts';
import type { OwnedCar, StorySave } from '../story/save.ts';

// the car's length in a list row, px
const CAR_ROW_PX = 64;

/**
 * The CHANGE CAR button of a card's car box; with ?carflick no button but the stepping (flick),
 * and isLit says another car of yours fits.
 */
export interface ChangeCar { words: string; isLit: boolean; run: () => void; flick?: Flick }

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
    // (the car's own picture, as the card has it)
    button.style.cssText += ';display:flex;align-items:center;gap:12px';
    button.insertBefore(carCanvas(menu, car, CAR_ROW_PX), button.firstChild);
    (button.querySelector('.tx') as HTMLElement).style.flex = '1';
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
  pick: { reasonOf: ReasonOf; again: () => void; key?: string }): ChangeCar | undefined {
  if (save.owned.length < 2) return undefined;
  const other = car && pick.reasonOf(car) ? save.owned.find((each) => each !== car
    && !pick.reasonOf(each)) : undefined;
  const key = pick.key;
  if (FIX.carflick && key && car) {
    return { words: '', isLit: !!other, run: () => undefined,
      flick: flickOf(menu, save, car, { key, reasonOf: pick.reasonOf, again: pick.again }) };
  }
  // (the START button and the red line say which car fits: nothing said twice)
  return { words: 'CHANGE CAR', isLit: !!other,
    run: () => showPickCar(menu, save, pick.reasonOf, pick.again) };
}
