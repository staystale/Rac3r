// menu/settingssound.ts - THE ONE SOUND SCREEN (owner 12-05 "we could have a sound setting in the
// menu"; 12-06 "the pause menu for mute and the main menu sound settings are the same menu"): the
// master volume with its MUTE and the CAR, WORLD and MENU group volumes (audiogroups.ts), each
// with its own MUTE. Opened from SETTINGS (main menu and pause menu) and from the pause menu's
// SOUND button. It reads and writes the audio's own values (localStorage rac3r.vol / rac3r.mute
// and rac3r.vol.<group>), live, so a change anywhere shows everywhere; the HUD's VOL button and the
// M key change the same master.
import { addPane, addElement } from './widgets.ts';
import { addSlider, addFootRow } from './settings.ts';
import { getSoundApi } from '../audiogroups.ts';
import type { GroupId } from '../audiogroups.ts';

// what one menu context needs here (menu.ts builds it)
interface Menu { root: HTMLElement; openedAt: number }

// the groups as the screen names them (CAR: engine, tyres, the road; WORLD: sirens, other cars,
// weather; MENU: the menus - no help lines, the landscape phone has no room for them)
const GROUPS: [GroupId, string][] = [['car', 'CAR'], ['world', 'WORLD'], ['menu', 'MENU']];

/**
 * SOUND: MASTER, CAR, WORLD and MENU, each a 0-100 % slider with a MUTE.
 * @param menu the menu context
 * @param back reopens SETTINGS
 * @param resume closes the menu back to the session (pause menu only)
 */
export function showSound(menu: Menu, back: () => void, resume?: () => void): void {
  const panel = addPane(menu, false) as HTMLElement;
  addElement(panel, 'h2', 'SOUND');
  const api = getSoundApi();
  if (!api) { addFootRow(menu, panel, back, resume); return; }
  addSlider(menu, panel, { name: 'MASTER', step: 5, read: () => api.volume,
    write: (value) => api.setVolume(value),
    mute: { isOn: () => api.muted, toggle: () => api.toggleMute() } });
  for (const [group, name] of GROUPS) {
    addSlider(menu, panel, { name, step: 5, read: () => api.groupVolume(group),
      write: (value) => api.setGroupVolume(group, value),
      mute: { isOn: () => api.groupMuted(group), toggle: () => api.toggleGroupMute(group) } });
  }
  addFootRow(menu, panel, back, resume);
}
