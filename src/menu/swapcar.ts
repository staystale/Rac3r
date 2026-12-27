// menu/swapcar.ts - THE WRONG CAR FOR AN EVENT, SWAPPED WHERE YOU STAND: a question over the card
// that names the car of yours that suits; saying yes makes it the one at home (as picking it in
// the garage does) and the card is drawn again, ready to start.
import { popQuestion } from './milestonecard.ts';
import { FIX } from '../core/fixes.ts';
import { switchHomeCar } from './storycars.ts';
import { carNameOf } from '../story/eventcar.ts';
import { isLocked } from '../story/runcosts.ts';
import type { Menu } from '../menu.ts';
import type { OwnedCar } from '../story/save.ts';

/**
 * Asks whether to take another of your cars, and takes it.
 * @param menu the menu context
 * @param from the car picked now
 * @param other the car that suits
 * @param after draws the card again once it is swapped
 */
export function askSwapCar(menu: Menu, from: OwnedCar | undefined, other: OwnedCar,
  after: () => void): void {
  const isHurt = FIX.damagelook && isLocked(from);
  const why = !from ? 'NO CAR PICKED.' : 'YOUR ' + carNameOf(from)
    + (isHurt ? ' IS DAMAGED.' : ' CAN\'T RUN IN THIS ONE.');
  popQuestion(menu, isHurt ? 'CAR DAMAGED' : 'WRONG CAR',
    [why, 'YOUR ' + carNameOf(other) + (isHurt ? ' CAN RUN.' : ' CAN.')],
  { safe: 'TAKE IT ▶', risky: 'LEAVE IT', onSafe: () => {
    switchHomeCar(menu, other.carId, other.id);
    after();
  }, onRisky: () => undefined });
}
