// menu/garagerepair.ts - THE GARAGE'S REPAIR (?storycosts; owner 12-22): a car that owes repairs
// is shown DAMAGED with the sum, and only that car has a REPAIR £x button (pay any time). A car
// that owes nothing shows neither.
import { addButton, addElement, lockButton } from './widgets.ts';
import { pounds } from './storystrip.ts';
import { FIX } from '../core/fixes.ts';
import { autoSave, storyStore } from '../story/store.ts';
import { ownedOfModel } from '../story/upgradebuy.ts';
import { isLocked, repairOwed } from '../story/runcosts.ts';
import { HURT_STATS } from '../story/repairbill.ts';
import { setShort } from './shortbutton.ts';
import { standHomeCars } from './storycars.ts';
import type { Menu } from '../menu.ts';

// a part counts as hurt in the words from this share
const HURT_SHOWN = 0.05;

/**
 * A REPAIR button's state: one you cannot pay is greyed, or (?damagelook) keeps its glow and says
 * how much is missing when pressed.
 * @param button the button, its own label on it
 * @param missing pounds missing (0 or less: it can be paid)
 */
export function markRepair(button: HTMLButtonElement, missing: number): void {
  if (FIX.damagelook) setShort(button, missing > 0 ? pounds(missing) + ' SHORT' : '');
  else lockButton(button, missing > 0);
}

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
    if (save && car && repairOwed(save, car)) {
      autoSave();
      if (FIX.damagelook) standHomeCars(menu);
    }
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
    markRepair(button, owed - save.money);
  };
}
