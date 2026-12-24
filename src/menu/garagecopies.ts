// menu/garagecopies.ts - TWO CARS OF ONE MODEL in the Story garage: the picker lists models, so a
// model you own more than once gets a button that brings the next of them forward. Everything in
// the garage (parts, tyres, paint, repair) and the next race then use that car.
import { addButton, addElement } from './widgets.ts';
import { showCopy } from './storycars.ts';
import { storyStore } from '../story/store.ts';
import { ownedOfModel } from '../story/upgradebuy.ts';
import type { Menu } from '../menu.ts';

/**
 * The button that steps through your cars of the model being viewed.
 * @param menu the menu context
 * @param panel the garage pane
 * @param carIdOf the model being viewed now
 * @param again shows the garage again
 * @returns shows or hides it for the model viewed
 */
export function addCopyRow(menu: Menu, panel: HTMLElement, carIdOf: () => string,
  again: () => void): () => void {
  const row = addElement(panel, 'div', '', 'row');
  const copies = () => {
    const save = menu.storyCar ? storyStore().save : null;
    const cars = save ? save.owned.filter((car) => car.carId === carIdOf()) : [];
    return { cars, at: save ? cars.indexOf(ownedOfModel(save, carIdOf())!) : 0 };
  };
  const button = addButton(menu, row, '', () => {
    const { cars, at } = copies();
    showCopy(menu, cars[(at + 1) % cars.length]);
    again();
  });
  return () => {
    const { cars, at } = copies();
    row.style.display = cars.length > 1 ? '' : 'none';
    button.textContent = `YOU OWN ${cars.length} OF THESE · THIS IS ${at + 1} · NEXT ▶`;
  };
}
