// menu/garagerepair.ts - THE GARAGE'S REPAIR (?storycosts; owner 12-22): a car that owes repairs
// is shown DAMAGED with the sum, and only that car has a REPAIR £x button (pay any time). A car
// that owes nothing shows neither.
import { addButton, addElement } from './widgets.ts';
import { pounds } from './storystrip.ts';
import { FIX } from '../core/fixes.ts';
import { autoSave, storyStore } from '../story/store.ts';
import { ownedOfModel } from '../story/upgradebuy.ts';
import { isLocked, repairOwed } from '../story/runcosts.ts';
import { HURT_STATS } from '../story/repairbill.ts';
import type { Menu } from '../menu.ts';

// a part counts as hurt in the words from this share
const HURT_SHOWN = 0.05;

/**
 * The DAMAGED line and REPAIR button of the car being viewed, under the garage's buttons.
 * @param menu the menu context
 * @param panel the garage pane
 * @param carIdOf the model being viewed now
 * @param again shows the garage again (after a repair)
 * @returns shows or hides them for the car viewed
 */
export function addRepairRow(menu: Menu, panel: HTMLElement, carIdOf: () => string,
  again: () => void): () => void {
  const row = addElement(panel, 'div', '', 'row');
  const note = addElement(row, 'div', '', 'sub');
  const button = addButton(menu, row, 'REPAIR', () => {
    const save = storyStore().save, car = save && ownedOfModel(save, carIdOf());
    if (save && car && repairOwed(save, car)) autoSave();
    again();
  }, 'go');
  return () => {
    const save = FIX.storycosts && menu.storyCar ? storyStore().save : null;
    const car = save ? ownedOfModel(save, carIdOf()) : undefined;
    row.style.display = save && isLocked(car) ? '' : 'none';
    if (!save || !car || !isLocked(car)) return;
    const owed = car.owed ?? 0;
    const parts = HURT_STATS.filter((stat) => (car.hurt?.[HURT_STATS.indexOf(stat)] ?? 0)
      >= HURT_SHOWN);
    note.textContent = 'DAMAGED · OWES ' + pounds(owed) + (parts.length ? ' · '
      + parts.join(', ').toUpperCase() : '') + ' · LOCKED UNTIL REPAIRED';
    button.textContent = 'REPAIR ' + pounds(owed);
    button.classList.toggle('is-locked', save.money < owed);
  };
}
