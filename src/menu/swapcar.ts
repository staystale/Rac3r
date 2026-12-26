// menu/swapcar.ts - THE WRONG CAR FOR AN EVENT, SWAPPED WHERE YOU STAND: a question over the card
// that names the car of yours that suits; saying yes makes it the one at home (as picking it in
// the garage does) and the card is drawn again, ready to start.
import { ROSTER } from '../cars.ts';
import { popQuestion } from './milestonecard.ts';
import { switchHomeCar } from './storycars.ts';
import type { Menu } from '../menu.ts';
import type { OwnedCar } from '../story/save.ts';

/** @returns an owned car's name in capitals */
export const carNameOf = (car: OwnedCar): string =>
  (ROSTER.find((each) => each.id === car.carId)?.name ?? car.carId).toUpperCase();

/**
 * Asks whether to take another of your cars, and takes it.
 * @param menu the menu context
 * @param from the car picked now
 * @param other the car that suits
 * @param after draws the card again once it is swapped
 */
export function askSwapCar(menu: Menu, from: OwnedCar | undefined, other: OwnedCar,
  after: () => void): void {
  popQuestion(menu, 'WRONG CAR', [(from ? 'YOUR ' + carNameOf(from) + ' CAN\'T RUN IN THIS ONE.'
    : 'NO CAR PICKED.'), 'YOUR ' + carNameOf(other) + ' CAN.'],
  { safe: 'TAKE IT ▶', risky: 'LEAVE IT', onSafe: () => {
    switchHomeCar(menu, other.carId, other.id);
    after();
  }, onRisky: () => undefined });
}
