// menu/cardupgrade.ts - THE UPGRADE SCREEN OF A CARD (?onerun, ?onecard): the car's stat sections,
// each opening the stat's own upgrade screen, BACK landing on the card it came from (never the
// garage or the home). The between-rounds card and every pre-race card open it.
import { addButton, addElement } from './widgets.ts';
import { addStatSections } from './statsections.ts';
import { showUpgrades } from './upgrades.ts';
import { addUpgradeCar } from './upgradecar.ts';
import { pane } from './storyscreens.ts';
import { ROSTER } from '../cars.ts';
import type { Menu } from '../menu.ts';
import type { OwnedCar } from '../story/save.ts';

/**
 * The car's upgrade screen for a card.
 * @param menu the menu context
 * @param car the car you drive
 * @param again the card, drawn again (its bars and tick are worked out afresh)
 * @param back the BACK button's words
 */
export function showSeriesUpgrade(menu: Menu, car: OwnedCar, again: () => void,
  back = '◀ BACK TO THE SERIES'): void {
  const panel = pane(menu, true), row = ROSTER.find((each) => each.id === car.carId);
  addElement(panel, 'h2', 'UPGRADE');
  addElement(panel, 'div', (row ? row.name.toUpperCase() : car.carId.toUpperCase())
    + ' · PARTS COST MONEY', 'sub');
  addUpgradeCar(menu, panel, car.carId, car.id);
  const box = addElement(panel, 'div', '', 'garage widepick upgr');
  const stats = addElement(box, 'div', '');
  const paint = () => addStatSections(menu, stats, car.carId, {
    open: (stat) => showUpgrades(menu, car.carId, () => showSeriesUpgrade(menu, car, again, back),
      stat),
    repaint: () => {
      if (stats.isConnected) paint();
    } });
  paint();
  addButton(menu, panel, back, again);
}
