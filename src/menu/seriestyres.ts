// menu/seriestyres.ts - CHANGE TYRES FROM A SERIES CARD: the tyre rack for the car in the home
// scene, BACK landing on the card it came from. Used between rounds (menu/betweenrounds.ts) and,
// with ?clearcards, before round 1 (menu/eventcard.ts).
import { showTyreScreen } from './tyrescreen.ts';
import type { Menu } from '../menu.ts';
import type { OwnedCar } from '../story/save.ts';

/**
 * CHANGE TYRES: the tyre rack for this car in the home scene, BACK landing on the series card.
 * @param menu the menu context
 * @param car the car you drive
 * @param again the series card
 */
export function showSeriesTyres(menu: Menu, car: OwnedCar, again: () => void): void {
  const hub = menu.api.hub!;
  hub.zoomIn(() => showTyreScreen(menu, { mode: 'rack', carId: car.carId, back: () => {
    hub.zoomOut();
    again();
  } }));
}
