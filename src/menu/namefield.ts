// menu/namefield.ts - THE PLAYER'S NAME on the SETTINGS screen (?names): a field and SAVE; the
// name is checked (namefilter.ts), kept in the profile and shown on the results row. An empty
// field saved goes back to YOU. A turned-down name says so, never which word.
import { addButton, addElement } from './widgets.ts';
import { saveProfile } from './profile.ts';
import { checkName, NAME_MAX, NAME_WHY_TEXT } from '../namefilter.ts';
import type { MenuCtx } from './widgets.ts';
import type { Profile } from './profile.ts';

/**
 * Adds the name field, its SAVE and the line under it.
 * @param menu the menu context
 * @param panel the SETTINGS pane
 * @param profile the profile the name is kept in
 */
export function addNameField(menu: MenuCtx, panel: HTMLElement, profile: Profile): void {
  addElement(panel, 'div', 'YOUR NAME \u00b7 shown on the results', 'sub').style.textAlign = 'left';
  const row = addElement(panel, 'div', '', 'row');
  row.style.flexWrap = 'nowrap';
  const input = document.createElement('input');
  input.className = 'namein';
  input.type = 'text';
  input.maxLength = NAME_MAX;
  input.placeholder = 'YOU';
  input.value = profile.name || '';
  input.setAttribute('autocomplete', 'off');
  input.setAttribute('autocapitalize', 'off');
  input.spellcheck = false;
  row.appendChild(input);
  const note = addElement(panel, 'div', '1-' + NAME_MAX + ' letters, numbers or spaces', 'sub');
  note.style.textAlign = 'left';
  const save = () => {
    const verdict = checkName(input.value);
    const cleared = !verdict.ok && verdict.why === 'empty';
    input.classList.toggle('bad', !verdict.ok && !cleared);
    note.className = verdict.ok || cleared ? 'msg ok' : 'msg';
    if (verdict.ok || cleared) {
      profile.name = verdict.ok ? verdict.name : undefined;
      saveProfile(profile);
      note.textContent = 'SAVED \u00b7 ' + (verdict.ok ? verdict.name : 'YOU');
    } else note.textContent = NAME_WHY_TEXT[verdict.why];
  };
  addButton(menu, row, 'SAVE', save, 'go').style.flex = 'none';
  input.addEventListener('keydown', (evt) => { if (evt.key === 'Enter') save(); });
}
