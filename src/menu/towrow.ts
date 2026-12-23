// menu/towrow.ts - THE TEST GARAGE's TOWING ROW (?towing): what the car pulls on a ball - NONE or
// a body (physics/towbodies.ts) - and the advice line under it (towlimits.ts): how far the body is
// over or under this car's limit. Advice only: the game lets any body hitch to any car.
import { FIX } from '../core/fixes.ts';
import { isTractorId } from '../physics/trailer.ts';
import { TOW_BODIES, towBodyOf } from '../physics/towbodies.ts';
import { towAdvice } from '../towlimits.ts';
import { saveProfile } from './profile.ts';
import { MENU_COL } from './palette.ts';
import { addButton, addElement } from './widgets.ts';
import type { Menu } from '../menu.ts';

/**
 * Adds the TOWING row to the Test garage's panel.
 * @param menu the menu context
 * @param panel the garage panel
 * @param carIdOf the model being viewed now
 * @returns shows or hides the row for the car viewed (and rewrites its words)
 */
export function addTowRow(menu: Menu, panel: HTMLElement, carIdOf: () => string): () => void {
  const row = addElement(panel, 'div', '', 'row');
  const choices = [{ id: '', name: 'NONE' },
    ...TOW_BODIES.map((body) => ({ id: body.id, name: body.name }))];
  const towing = () => (menu.profile.towing ||= {});
  const pickedOf = (carId: string) => choices.findIndex((choice) => choice.id === towing()[carId]);
  const advice = addElement(panel, 'div', '', 'sub');
  const button = addButton(menu, row, '', () => {
    const carId = carIdOf(), next = choices[(Math.max(0, pickedOf(carId)) + 1) % choices.length];
    if (next.id) towing()[carId] = next.id;
    else delete towing()[carId];
    saveProfile(menu.profile);
    show();
  });
  const show = () => {
    const carId = carIdOf(), isShown = FIX.towing && !menu.storyCar && !isTractorId(carId);
    row.style.display = isShown ? '' : 'none';
    advice.style.display = isShown ? '' : 'none';
    if (!isShown) return;
    const body = towBodyOf(towing()[carId] ?? '');
    button.textContent = 'TOWING · ' + (body ? body.name : 'NONE');
    const said = body ? towAdvice(carId, body) : null;
    advice.textContent = said ? said.words : 'NOTHING HITCHED';
    advice.style.color = said && said.status !== 'ok' ? MENU_COL.bad : MENU_COL.dim;
  };
  show();
  return show;
}
