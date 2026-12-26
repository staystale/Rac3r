// menu/paintbuy.ts - THE PAINT SHOP'S BUY BUTTON IN STORY: one button with the price of what is
// picked, greyed while nothing is changed or the money is short, in the tyre shop's words. The
// prices are story/paintprice.ts.
import { buyPaint, paintPrice } from '../story/paintprice.ts';
import { autoSave } from '../story/store.ts';
import { sfx } from '../audiosfx.ts';
import { addButton, lockButton } from './widgets.ts';
import { pounds } from './storystrip.ts';
import type { Menu } from '../menu.ts';
import type { OwnedCar, OwnedPaint, StorySave } from '../story/save.ts';

/** What the button needs: whose car, the colours on it, the colours picked and what comes after. */
export interface PaintBuy {
  save: StorySave;
  car: OwnedCar;
  from: OwnedPaint;
  picked: OwnedPaint;
  isRims: boolean;
  done: () => void;
}

/**
 * Adds the BUY button.
 * @param menu the menu context
 * @param row where it goes
 * @param shop the car and its colours (picked is read live)
 * @returns call it after each pick: it sets the button's price and lock
 */
export function addPaintBuy(menu: Menu, row: HTMLElement, shop: PaintBuy): () => void {
  const { save, car, from, picked } = shop;
  const button = addButton(menu, row, '', () => {
    if (buyPaint(save, car, from, picked, shop.isRims ? 'Rims' : 'Respray') === null) return;
    autoSave();
    sfx('upgrade');
    shop.done();
  }, 'go');
  return () => {
    const price = paintPrice(car.carId, from, picked);
    const isShort = price > save.money;
    button.textContent = !price ? 'ON THE CAR ✓'
      : isShort ? pounds(price) + ' · TOO DEAR' : 'BUY ' + pounds(price) + ' ▶';
    lockButton(button, !price || isShort);
  };
}
