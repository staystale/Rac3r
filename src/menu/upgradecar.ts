// menu/upgradecar.ts - THE CAR ON THE UPGRADE SCREENS: the garage's own lift with the car being
// upgraded on it, in its paint, stickers and damage, wherever the screen was opened from.
import { addElement, drawLift } from './widgets.ts';
import { hurtOfModel, storyDress } from './storycars.ts';
import { trackCanvas } from '../core/memorybudget.ts';
import { isCompactMenu } from './panelrow.ts';
import type { Menu } from '../menu.ts';

// canvas px: the garage's lift, and a lower one where the buttons must stay in view
const LIFT_WIDTH = 360, LIFT_HEIGHT = 150, LOW_HEIGHT = 96;

/**
 * Adds the lift with the car on it.
 * @param menu the menu context
 * @param parent where it goes
 * @param carId the car's model
 * @param ownedId the owned car's own id (none: the one of that model in use)
 */
export function addUpgradeCar(menu: Menu, parent: HTMLElement, carId: string,
  ownedId?: string): void {
  const lift = trackCanvas(document.createElement('canvas'));
  lift.className = 'lift';
  lift.width = LIFT_WIDTH;
  lift.height = isCompactMenu() ? LOW_HEIGHT : LIFT_HEIGHT;
  const dress = menu.storyCar ? storyDress(menu, carId, ownedId)
    : (menu.profile.livery || {})[carId];
  drawLift(lift, menu.api.carSprite(carId, dress, false, hurtOfModel(menu, carId)));
  addElement(parent, 'div', '').appendChild(lift);
}
