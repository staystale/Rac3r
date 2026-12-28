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
// the pane's top right corner, beside the title: for a screen whose buttons just fit
const CORNER_LIFT = { width: 180, height: 60 };
const CORNER_CSS = `position:absolute;top:10px;right:14px;width:${CORNER_LIFT.width}px`;

/**
 * Adds the lift with the car on it.
 * @param menu the menu context
 * @param parent where it goes
 * @param carId the car's model
 * @param ownedId the owned car's own id (none: the one of that model in use)
 * @param isInCorner on a screen on its side: beside the title, taking no height
 */
export function addUpgradeCar(menu: Menu, parent: HTMLElement, carId: string,
  ownedId?: string, isInCorner = false): void {
  const lift = trackCanvas(document.createElement('canvas'));
  lift.className = 'lift';
  const isCorner = isInCorner && isCompactMenu();
  Object.assign(lift, isCorner ? CORNER_LIFT : isCompactMenu() ? LOW_LIFT : LIFT);
  const dress = menu.storyCar ? storyDress(menu, carId, ownedId)
    : (menu.profile.livery || {})[carId];
  drawLift(lift, menu.api.carSprite(carId, dress, false, hurtOfModel(menu, carId)));
  const box = addElement(parent, 'div', '');
  box.appendChild(lift);
  if (!isCorner) return;
  parent.style.position = 'relative';
  box.style.cssText = CORNER_CSS;
}
