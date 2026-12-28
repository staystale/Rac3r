// menu/upgradecar.ts - THE CAR ON THE UPGRADE SCREENS: the garage's own lift with the car being
// upgraded on it, in its paint, stickers and damage, wherever the screen was opened from.
import { addElement, drawLift } from './widgets.ts';
import { hurtOfModel, storyDress } from './storycars.ts';
import { trackCanvas } from '../core/memorybudget.ts';
import { isCompactMenu } from './panelrow.ts';
import type { Menu } from '../menu.ts';

// canvas px: the garage's lift; on a screen on its side a low strip as wide as the pane, so the
// parts below stay in view
const LIFT = { width: 360, height: 150 }, LOW_LIFT = { width: 688, height: 84 };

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
  Object.assign(lift, isCompactMenu() ? LOW_LIFT : LIFT);
  const dress = menu.storyCar ? storyDress(menu, carId, ownedId)
    : (menu.profile.livery || {})[carId];
  drawLift(lift, menu.api.carSprite(carId, dress, false, hurtOfModel(menu, carId)));
  addElement(parent, 'div', '').appendChild(lift);
}
