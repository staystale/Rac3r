// menu/settings.ts - THE SETTINGS SCREEN (owner 11-02: "can you set me up both behind an in game
// switch in the settings menu ... maybe this can be the first thing that goes in"; TODO G: sound,
// difficulty and the rest join it later). Opened from the main menu and the pause menu; each
// setting is remembered on the device. STEERING: the two stick settings of core/steerfeel.ts.
import { addPane, addButton, addElement } from './widgets.ts';
import { sfx } from '../audiosfx.ts';
import { STEER_FEEL, setSteerFeel, stickReach, curveSteer } from '../core/steerfeel.ts';
import { MENU_COL } from './palette.ts';
import { showAccolades } from './accolades.ts';
import { showSound } from './settingssound.ts';
import { showCredits } from './credits.ts';
import { showCoDriver } from './settingscodriver.ts';
import { FIX } from '../core/fixes.ts';
import { getSoundApi } from '../audiogroups.ts';
import { addNameField } from './namefield.ts';
import { addRaceNumberRow } from './racenumrow.ts';
import type { Profile } from './profile.ts';

// what one menu context needs here (menu.ts builds it)
interface Menu { root: HTMLElement; openedAt: number; profile?: Profile }
const STICK_PX = 38, LOCK_DEG = 32, SHOW_V = 120 / 3.6;
type FeelKey = keyof typeof STEER_FEEL;

/**
 * The line under the sliders: what the stick does at 120 km/h with the settings now.
 * @returns the text
 */
function previewText(): string {
  const reach = stickReach(STICK_PX, SHOW_V);
  const halfDeg = curveSteer(0.5 * STICK_PX / reach) * LOCK_DEG;
  return `At 120 km/h: full lock takes ${Math.round(reach)} px of thumb (${Math.round(stickReach(
    STICK_PX, 0))} at rest); `
    + `${STICK_PX / 2} px gives ${halfDeg.toFixed(1)}° of the ${LOCK_DEG}°`;
}

/** One slider's settings: its value 0..1, how to set it, how to show it, and an optional MUTE. */
export interface SliderSpec {
  name: string; read: () => number; write: (value: number) => void;
  step?: number;   // percent a notch (default 10)
  label?: (pct: number) => string;   // the label text (default: name and the %, OFF at 0)
  help?: string;   // the line under it
  onChange?: () => void;   // called after a change (the preview)
  mute?: { isOn: () => boolean; toggle: () => void };   // a MUTE button at the row's end
}

/**
 * One setting: its name and value, a 0-100 % slider (and a MUTE if it has one), and a line on
 * what it does. The steering settings and the sound volumes share it.
 * @param menu the menu context (the MUTE button's)
 * @param panel the pane
 * @param spec the slider
 * @returns the slider element
 */
export function addSlider(menu: Menu, panel: HTMLElement, spec: SliderSpec): HTMLInputElement {
  const row = addElement(panel, 'div', '', 'row') as HTMLElement;
  row.style.alignItems = 'center';
  // (one line even with a MUTE: the label gives way)
  if (spec.mute) row.style.flexWrap = 'nowrap';
  const label = addElement(row, 'div', '') as HTMLElement;
  const labelPx = spec.mute ? 92 : 132, fontPx = spec.mute ? 11 : 12;
  label.style.cssText = `width:${labelPx}px;font-size:${fontPx}px;flex:none`;
  const slider = document.createElement('input');
  slider.type = 'range';
  slider.min = '0';
  slider.max = '100';
  slider.step = String(spec.step ?? 10);
  slider.value = String(Math.round(spec.read() * 100));
  // (44 px with a MUTE: the sound screen is used again and again, CLAUDE.md section 5)
  slider.style.cssText = `flex:1;min-width:0;min-height:${spec.mute ? 44 : 34}px;accent-color:`
    + MENU_COL.accent;
  row.appendChild(slider);
  const show = () => {
    const pct = Math.round(spec.read() * 100);
    label.textContent = spec.label ? spec.label(pct) : `${spec.name} ${pct ? pct + '%' : 'OFF'}`;
  };
  // (a slider ticks once when it is let go, not on every step it passes)
  slider.addEventListener('change', () => sfx('menu-tap'));
  slider.addEventListener('input', () => {
    spec.write(Number(slider.value) / 100);
    show();
    if (spec.onChange) spec.onChange();
  });
  show();
  if (spec.mute) {
    const mute = spec.mute;
    const button = addButton(menu, row, '', () => {
      mute.toggle();
      markMute(button, mute.isOn());
    });
    markMute(button, mute.isOn());
  }
  if (spec.help) {
    (addElement(panel, 'div', spec.help, 'sub') as HTMLElement).style.textAlign = 'left';
  }
  return slider;
}

/**
 * A MUTE button's look: its word, and dimmed while the sound is muted.
 * @param button the button
 * @param isMuted whether it is muted now
 */
function markMute(button: HTMLElement, isMuted: boolean): void {
  button.textContent = isMuted ? 'MUTED' : 'MUTE';
  button.style.cssText = 'flex:none;min-width:64px;min-height:44px;padding:0 4px;font-size:11px;'
    + (isMuted ? 'opacity:1;color:' + MENU_COL.bad : 'opacity:0.7');
}

/**
 * One steering setting (the stick's): its name and value, a slider, and what it does.
 * @param menu the menu context
 * @param panel the pane
 * @param key the setting
 * @param name its name
 * @param help what it does
 * @param onChange called after a change (the preview)
 */
function addFeelSlider(menu: Menu, panel: HTMLElement, key: FeelKey, name: string, help: string,
  onChange: () => void): void {
  addSlider(menu, panel, { name, help, onChange, read: () => STEER_FEEL[key],
    write: (value) => setSteerFeel(key, value) });
}

/**
 * The row of RESUME (pause menu only) and BACK at the foot of a settings screen.
 * @param menu the menu context
 * @param panel the pane
 * @param back reopens the screen before
 * @param resume closes the menu back to the session
 */
export function addFootRow(menu: Menu, panel: HTMLElement, back: () => void,
  resume?: () => void): void {
  const row = addElement(panel, 'div', '', 'row') as HTMLElement;
  if (resume) addButton(menu, row, 'RESUME ▶', resume, 'go');
  addButton(menu, row, 'BACK', back);
}

/**
 * Your name and your race number: one SAVE under the number row saves them together and the
 * number's taps only change what is shown until then.
 * @param menu the menu context
 * @param panel the pane
 * @param profile the profile they are kept in
 */
function addIdentity(menu: Menu, panel: HTMLElement, profile: Profile): void {
  const field = addNameField(menu, panel, profile, false);
  field.alsoSave(addRaceNumberRow(menu, panel, profile, true));
  addButton(menu, panel, 'SAVE', field.save, 'go');
}

/**
 * SETTINGS: one button per group (owner 11-02: the steering in a sub-menu "called steering
 * controls"). BACK returns where it was opened from.
 * @param menu the menu context
 * @param back reopens the screen it came from
 * @param resume closes the menu back to the session (pause menu only)
 */
export function showSettings(menu: Menu, back: () => void, resume?: () => void): void {
  const panel = addPane(menu, false) as HTMLElement;
  addElement(panel, 'h2', 'SETTINGS');
  if (menu.profile) addIdentity(menu, panel, menu.profile);
  addButton(menu, panel, 'STEERING CONTROLS ›',
    () => showSteering(menu, () => showSettings(menu, back, resume), resume));
  // the volumes: the one SOUND screen, also reached from the pause menu (menu/settingssound.ts)
  if (getSoundApi()) {
    addButton(menu, panel, 'SOUND ›',
      () => showSound(menu, () => showSettings(menu, back, resume), resume));
  }
  // (?codriver=1: the pace notes' voice - mute and call timing)
  if (FIX.codriver) {
    addButton(menu, panel, 'CO-DRIVER ›',
      () => showCoDriver(menu, () => showSettings(menu, back, resume), resume));
  }
  // (the Story's trophies and the test mode's fastest laps - menu/accolades.ts)
  addButton(menu, panel, 'ACCOLADES ›',
    () => showAccolades(menu, () => showSettings(menu, back, resume), resume));
  // (everything the game uses that is someone else's: src/creditsdata.ts)
  addButton(menu, panel, 'CREDITS ›',
    () => showCredits(menu, () => showSettings(menu, back, resume), resume));
  addFootRow(menu, panel, back, resume);
}

/**
 * STEERING CONTROLS: the two touch-stick settings of core/steerfeel.ts and what they do now.
 * @param menu the menu context
 * @param back reopens SETTINGS
 * @param resume closes the menu back to the session (pause menu only)
 */
function showSteering(menu: Menu, back: () => void, resume?: () => void): void {
  const panel = addPane(menu, false) as HTMLElement;
  addElement(panel, 'h2', 'STEERING CONTROLS');
  addElement(panel, 'div', 'the touch stick', 'sub');
  let preview: HTMLElement | null = null;
  const update = () => { if (preview) preview.textContent = previewText(); };
  addFeelSlider(menu, panel, 'curve', 'STEER CURVE', 'Small thumb moves steer gently, the end of '
    + 'the stick is still full lock. The same at every speed.', update);
  addFeelSlider(menu, panel, 'throw', 'STEER AT SPEED', 'The faster you go, the further you push '
    + 'for full lock (up to twice as far at 120 km/h). Full lock is always there.', update);
  // (the stick's size, the old one the least)
  addFeelSlider(menu, panel, 'size', 'STICK SIZE', 'A bigger stick: more thumb '
    + 'for full lock, finer steering (up to twice the size). OFF is the smallest.', update);
  preview = addElement(panel, 'div', '', 'sub') as HTMLElement;
  preview.style.cssText = 'text-align:left;color:' + MENU_COL.accent;
  update();
  addFootRow(menu, panel, back, resume);
}
