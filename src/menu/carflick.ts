// menu/carflick.ts - CHOOSE YOUR CAR IN PLACE (?carflick; owner 12-30: "buttons to side scroll it,
// so it doesn't obstruct the screen"): on a pre-race card the car box steps through your cars
// with a left and a right button in the garage's CAR row style (or a swipe sideways over the
// box), the cars that fit first, the others after, wrapping round. The card is drawn again for the
// car shown, but that car is only SHOWN: it becomes the car at home when you START with it, or
// leave the card on it while it fits (settle). No scene change, no save write while stepping.
import { FIX } from '../core/fixes.ts';
import { addStepRow } from './widgets.ts';
import { MENU_COL } from './palette.ts';
import { homeCar, switchHomeCar } from './storycars.ts';
import { ownedOfModel } from '../story/upgradebuy.ts';
import type { ReasonOf } from './pickcar.ts';
import type { Menu } from '../menu.ts';
import type { OwnedCar, StorySave } from '../story/save.ts';

/** The car box's stepping: where it stands and how to move and settle. */
export interface Flick {
  /** the shown car's place, 1 up, and how many cars */
  index: number;
  total: number;
  /** moves to the next (+1) or the last (-1) car and draws the card again */
  step: (delta: number) => void;
  /** the shown car becomes the car at home when it fits (START and leaving the card) */
  settle: () => void;
}

// the card (a key of its own: event, race, run, track, challenge) and the car it shows now, with
// the order the cars were put in when it was opened
let viewed: { key: string; id: string; home: string; order: string[] } | null = null;

/**
 * The car a card shows: the one stepped to on this card, else the car at home.
 * @param save the save
 * @param key the card's own key
 * @param home the car at home
 * @returns the car
 */
export function carShown(save: StorySave | null, key: string, home: OwnedCar | undefined):
OwnedCar | undefined {
  if (!FIX.carflick) return home;
  // (another card, or another car brought home since: what was stepped to is forgotten)
  if (viewed && (viewed.key !== key || viewed.home !== home?.id)) viewed = null;
  return save?.owned.find((car) => car.id === viewed?.id) ?? home;
}

/**
 * The cars in the order the card steps: the ones that fit first, then the others, each group as
 * owned.
 * @param save the save
 * @param reasonOf why a car cannot go
 * @returns the cars' ids
 */
function orderOf(save: StorySave, reasonOf: ReasonOf): string[] {
  const fit = save.owned.filter((car) => !reasonOf(car));
  return [...fit, ...save.owned.filter((car) => !fit.includes(car))].map((car) => car.id);
}

/**
 * The stepping of a card's car box.
 * @param menu the menu context
 * @param save the save
 * @param car the car shown now
 * @param pick the card's key, the reason a car cannot go, and the card drawn again
 * @returns the stepping
 */
export function flickOf(menu: Menu, save: StorySave, car: OwnedCar,
  pick: { key: string; reasonOf: ReasonOf; again: () => void }): Flick {
  const owned = save.owned.map((each) => each.id).sort().join();
  const model = homeCar(), home = (model ? ownedOfModel(save, model)?.id : undefined) ?? car.id;
  // (the order is kept while the card is stepped, so a press costs one card and no list)
  const isKept = !!viewed && viewed.key === pick.key
    && viewed.order.slice().sort().join() === owned;
  viewed = { key: pick.key, id: car.id, home,
    order: isKept ? viewed!.order : orderOf(save, pick.reasonOf) };
  const order = viewed.order, index = Math.max(0, order.indexOf(car.id));
  return { index: index + 1, total: order.length,
    step: (delta) => {
      viewed = { key: pick.key, order, home,
        id: order[(index + delta + order.length) % order.length] };
      pick.again();
    },
    settle: () => {
      const shown = save.owned.find((each) => each.id === viewed?.id);
      viewed = null;
      if (shown && !pick.reasonOf(shown)) switchHomeCar(menu, shown.carId, shown.id);
    } };
}

// a swipe sideways is at least this many px, and clearly more across than up or down
const SWIPE_PX = 40, SWIPE_RATIO = 1.5;

/**
 * The car box's row: CAR ◀ 3 / 12 ▶ in the garage's own step row, and a swipe over the box does
 * the same (the pane's own up and down scroll is left alone).
 * @param menu the menu context
 * @param box the car's box
 * @param flick the stepping
 */
export function addFlickRow(menu: Menu, box: HTMLElement, flick: Flick): void {
  const value = addStepRow(menu, box, 'CAR', MENU_COL.fg, () => flick.step(-1),
    () => flick.step(1));
  value.textContent = flick.index + ' / ' + flick.total;
  box.style.touchAction = 'pan-y';
  let start: { x: number; y: number } | null = null;
  box.addEventListener('pointerdown', (event) => {
    start = { x: event.clientX, y: event.clientY };
  });
  box.addEventListener('pointerup', (event) => {
    if (!start) return;
    const dx = event.clientX - start.x, dy = event.clientY - start.y;
    start = null;
    if (Math.abs(dx) >= SWIPE_PX && Math.abs(dx) > Math.abs(dy) * SWIPE_RATIO) {
      flick.step(dx < 0 ? 1 : -1);
    }
  });
  box.addEventListener('pointercancel', () => { start = null; });
}
