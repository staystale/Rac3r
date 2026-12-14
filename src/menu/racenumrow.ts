// menu/racenumrow.ts - YOUR RACE NUMBER on the SETTINGS screen (?racenum): one driver number 1-99,
// kept in the profile (raceNum) and worn on the car at organised events (game/racenumber.ts).
// NONE until picked; every tap saves.
import { addButton, addElement } from './widgets.ts';
import { saveProfile } from './profile.ts';
import type { MenuCtx } from './widgets.ts';
import type { Profile } from './profile.ts';

const NUM_MAX = 99;

/**
 * Adds the race number row: -10, -, the number, +, +10.
 * @param menu the menu context
 * @param panel the SETTINGS pane
 * @param profile the profile the number is kept in
 */
export function addRaceNumberRow(menu: MenuCtx, panel: HTMLElement, profile: Profile): void {
  addElement(panel, 'div', 'YOUR RACE NUMBER \u00b7 on your car', 'sub')
    .style.textAlign = 'left';
  const row = addElement(panel, 'div', '', 'row');
  row.style.flexWrap = 'nowrap';
  const label = document.createElement('div');
  const show = () => {
    label.textContent = profile.raceNum ? '#' + profile.raceNum : 'NONE';
  };
  const step = (change: number) => () => {
    const next = Math.max(0, Math.min(NUM_MAX, (profile.raceNum || 0) + change));
    profile.raceNum = next || undefined;
    saveProfile(profile);
    show();
  };
  const small = (text: string, change: number) => {
    const button = addButton(menu, row, text, step(change));
    button.style.padding = '8px 10px';
    button.style.minWidth = '0';
    button.style.flex = 'none';
  };
  small('\u221210', -10);
  small('\u2212', -1);
  label.style.cssText = 'flex:1;display:flex;align-items:center;justify-content:center;\
font-size:15px';
  row.appendChild(label);
  small('+', 1);
  small('+10', 10);
  show();
}
