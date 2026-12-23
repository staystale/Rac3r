// menu/carview.ts - THE GARAGE'S CAR PREVIEW with a view switch (TOP / LEFT / RIGHT), one component
// for the paint shop and the sticker editor (owner 12-23: "it needs to turn the car round"): the
// lift with the car on it, seen from above (the car's own sprite), or from its left or right flank
// (render/carsideview.ts), in the livery you are working on - paint, rims and stickers in every
// view. The view chosen stays while you move between the screens.
import { addButton, addElement, drawLift } from './widgets.ts';
import { MENU_COL } from './palette.ts';
import { trackCanvas } from '../core/memorybudget.ts';
import { storyStore } from '../story/store.ts';
import { storyLivery } from '../story/stickerdeals.ts';
import type { Menu } from '../menu.ts';
import type { Livery } from './profile.ts';

/** The views, in the order of their buttons. */
const VIEWS = [['top', 'TOP'], ['left', 'LEFT'], ['right', 'RIGHT']] as const;
type View = typeof VIEWS[number][0];

// the view last chosen (kept for the next screen that shows a car)
let chosen: View = 'top';

/** The preview: draw the car in a livery. */
export interface CarView { show: (livery: Livery) => void }

/**
 * Adds the lift and its view buttons to a screen.
 * @param menu the menu context
 * @param parent where they go
 * @param carId the car
 * @returns the preview: show(livery) draws the car as it is dressed now
 */
export function addCarView(menu: Menu, parent: HTMLElement, carId: string): CarView {
  const lift = trackCanvas(document.createElement('canvas'));
  lift.className = 'lift';
  lift.width = 360;
  lift.height = 150;
  parent.appendChild(lift);
  const row = addElement(parent, 'div', '', 'row');
  let last: Livery = {};
  const buttons = VIEWS.map(([view, label]) => addButton(menu, row, label, () => {
    chosen = view;
    show(last);
  }));
  buttons.forEach((button) => { button.style.cssText = 'flex:1;min-width:0;min-height:36px;'
    + 'padding:4px 2px;font-size:11px;margin:0'; });
  function show(dressed: Livery): void {
    // (Story: only the stickers a deal has given you)
    const livery = menu.storyCar ? storyLivery(dressed, storyStore().save) ?? {} : dressed;
    last = dressed;
    VIEWS.forEach(([view], index) => {
      buttons[index].style.outline = view === chosen ? '3px solid ' + MENU_COL.pick : 'none';
    });
    drawLift(lift, chosen === 'top' ? menu.api.carSprite(carId, livery)
      : menu.api.carSide(carId, livery, chosen));
  }
  return { show };
}
