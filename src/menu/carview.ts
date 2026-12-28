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
import { hurtOfModel } from './storycars.ts';
import type { Menu } from '../menu.ts';
import type { Livery } from './profile.ts';

/** The views, in the order of their buttons. */
const VIEWS = [['top', 'TOP'], ['left', 'LEFT'], ['right', 'RIGHT']] as const;
type View = typeof VIEWS[number][0];

// the view last chosen (kept for the next screen that shows a car)
let chosen: View = 'top';

// the two-column body of the paint shop and the sticker editor: side by side on a wide screen so
// everything fits without scrolling; on a tall screen the columns dissolve into one stack, each
// item in its own order (o3: after the choices, o4: last)
const TWO_COLUMNS_CSS = `
@media (orientation: landscape) {
  #menu .twocol { display: flex; gap: 12px; align-items: flex-start; }
  #menu .twocol > div { flex: 1 1 0; min-width: 0; }
  #menu .stksub { display: none; }
  #menu .twocol .o4 button, #menu .twocol .o3 button { flex: 1 1 0; min-width: 0; margin: 0; }
  #menu .stk .o4 button { min-height: 38px; padding: 4px 2px; font-size: 11px;
    white-space: nowrap; }
}
@media (orientation: portrait) {
  #menu .twocol { display: flex; flex-direction: column; gap: 8px; }
  #menu .twocol > div { display: contents; }
  #menu .twocol > .colA > * { order: 1; }
  #menu .twocol > .colB > * { order: 2; }
  #menu .twocol .o4 > :last-child { flex-basis: 100%; }
  #menu .twocol .o3 { order: 3; }
  #menu .twocol .o4 { order: 4; }
}`;
let isStyled = false;

/**
 * A two-column body (the paint shop, the sticker editor): the left column, the right column.
 * @param panel the pane
 * @returns the body and its two columns
 */
export function addTwoColumns(panel: HTMLElement): { body: HTMLElement; left: HTMLElement;
  right: HTMLElement } {
  if (!isStyled) {
    isStyled = true;
    document.head.appendChild(Object.assign(document.createElement('style'),
      { textContent: TWO_COLUMNS_CSS }));
  }
  const body = addElement(panel, 'div', '', 'twocol');
  return { body, left: addElement(body, 'div', '', 'colA'),
    right: addElement(body, 'div', '', 'colB') };
}

/** The preview: draw the car in a livery. */
export interface CarView { show: (livery: Livery, preview?: string[]) => void }

/**
 * Adds the lift and its view buttons to a screen.
 * @param menu the menu context
 * @param parent where they go
 * @param carId the car
 * @returns the preview: show(livery) draws the car as it is dressed now
 */
export function addCarView(menu: Menu, parent: HTMLElement, carId: string): CarView {
  const box = addElement(parent, 'div', '');
  const lift = trackCanvas(document.createElement('canvas'));
  lift.className = 'lift';
  lift.width = 360;
  lift.height = 150;
  box.appendChild(lift);
  const row = addElement(box, 'div', '', 'row');
  let last: Livery = {};
  const buttons = VIEWS.map(([view, label]) => addButton(menu, row, label, () => {
    chosen = view;
    show(last);
  }));
  buttons.forEach((button) => { button.style.cssText = 'flex:1;min-width:0;min-height:36px;'
    + 'padding:4px 2px;font-size:11px;margin:0'; });
  function show(dressed: Livery, preview: string[] = []): void {
    // (Story: only the stickers a deal has given you)
    const livery = menu.storyCar ? storyLivery(dressed, storyStore().save, preview) ?? {} : dressed;
    last = dressed;
    VIEWS.forEach(([view], index) => {
      buttons[index].style.outline = view === chosen ? '3px solid ' + MENU_COL.pick : 'none';
    });
    const hurt = hurtOfModel(menu, carId);
    drawLift(lift, chosen === 'top' ? menu.api.carSprite(carId, livery, false, hurt)
      : menu.api.carSide(carId, livery, chosen, hurt));
  }
  return { show };
}
