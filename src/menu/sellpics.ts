// menu/sellpics.ts - THE CAR'S OWN PICTURE IN EACH SELL ROW (?sellpics; owner 12-30: "good if it
// showed the car next to the price in each button"): the same picture the CHANGE CAR rows had
// (clearcards.ts carCanvas: your paint, stickers and damage) at the left of the row. A row keeps
// its room from the start, and the pictures are made a few a frame, so a list of sixty cars opens
// at once and fills in.
import { carCanvas } from './clearcards.ts';
import type { Menu } from '../menu.ts';
import type { OwnedCar } from '../story/save.ts';

// the picture's length in a row, px; its room is a little more than a car is tall
const PICTURE_PX = 64, ROOM_HEIGHT_PX = 32;
// how many pictures are made in one frame
const PER_FRAME = 3;

/**
 * Gives a row a place for its car's picture, and puts the picture in a few frames later.
 * @param menu the menu context
 * @param button the row
 * @param car the car
 * @param queue the pictures still to make (shared by the list)
 */
export function reservePicture(menu: Menu, button: HTMLButtonElement, car: OwnedCar,
  queue: (() => void)[]): void {
  button.style.cssText += ';display:flex;align-items:center;gap:12px';
  const room = document.createElement('div');
  room.style.cssText = `flex:none;width:${PICTURE_PX}px;height:${ROOM_HEIGHT_PX}px;`
    + 'display:flex;align-items:center;justify-content:center';
  button.insertBefore(room, button.firstChild);
  (button.querySelector('.tx') as HTMLElement).style.cssText += ';flex:1;min-width:0';
  queue.push(() => room.appendChild(carCanvas(menu, car, PICTURE_PX)));
}

/**
 * Makes the queued pictures, a few a frame, while the list is on the page.
 * @param list the list's own element (it leaves the page when another screen is drawn)
 * @param queue the pictures to make
 */
export function fillPictures(list: HTMLElement, queue: (() => void)[]): void {
  const frame = () => {
    if (!list.isConnected) return;
    for (let made = 0; made < PER_FRAME && queue.length; made++) queue.shift()!();
    if (queue.length) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
