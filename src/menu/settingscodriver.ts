// menu/settingscodriver.ts - THE CO-DRIVER SCREEN (?codriver=1; owner 12-21: the settings live in
// SETTINGS and the in-race PAUSE menu only): MUTE on or off, and the call TIMING (EARLY / NORMAL /
// LATE: how long before its corner a call is read), and with ?codriverreact a VOLUME slider with
// the MUTE beside it (the sound screen's own control). One screen, opened from SETTINGS (main
// menu and pause menu) and from the pause menu; remembered on the device (core/codriver.ts).
import { addPane, addButton, addElement } from './widgets.ts';
import { addFootRow, addSlider } from './settings.ts';
import { CALL_TIMINGS, CODRIVER, LEAD_S, setCoDriverMuted, setCoDriverTiming,
  setCoDriverVolume } from '../core/codriver.ts';
import { FIX } from '../core/fixes.ts';
import { MENU_COL } from './palette.ts';
import type { CallTiming } from '../core/codriver.ts';

// what one menu context needs here (menu.ts builds it)
interface Menu { root: HTMLElement; openedAt: number }

/**
 * A button's look: bright while it is the chosen one.
 * @param button the button
 * @param isChosen true when it is the setting now
 */
function markChoice(button: HTMLElement, isChosen: boolean): void {
  // (small buttons that share the row: the screen must fit a landscape phone with its BACK)
  button.style.cssText = 'flex:1;min-width:0;min-height:44px;padding:0 4px;font-size:11px;';
  button.style.opacity = isChosen ? '1' : '0.55';
  button.style.color = isChosen ? MENU_COL.accent : '';
}

/**
 * The voice row: ?codriverreact gives the VOLUME slider with its MUTE; else VOICE ON / MUTED.
 * @param menu the menu context
 * @param panel the pane
 */
function addVoiceRow(menu: Menu, panel: HTMLElement): void {
  if (FIX.codriverreact) {
    addSlider(menu, panel, { name: 'VOLUME', step: 5, read: () => CODRIVER.volume,
      write: setCoDriverVolume,
      mute: { isOn: () => CODRIVER.muted, toggle: () => setCoDriverMuted(!CODRIVER.muted) } });
    return;
  }
  const voiceRow = addElement(panel, 'div', '', 'row') as HTMLElement;
  const choices: [string, boolean][] = [['VOICE ON', false], ['MUTED', true]];
  const voiceButtons = choices.map(([label, muted]) => addButton(menu, voiceRow, label, () => {
    setCoDriverMuted(muted);
    voiceButtons.forEach((button, i) => markChoice(button, choices[i][1] === CODRIVER.muted));
  }));
  voiceButtons.forEach((button, i) => markChoice(button, choices[i][1] === CODRIVER.muted));
}

/**
 * CO-DRIVER: the voice (volume and MUTE) and the call timing.
 * @param menu the menu context
 * @param back reopens SETTINGS or the pause menu
 * @param resume closes the menu back to the session (pause menu only)
 */
export function showCoDriver(menu: Menu, back: () => void, resume?: () => void): void {
  const panel = addPane(menu, false) as HTMLElement;
  addElement(panel, 'h2', 'CO-DRIVER');
  addVoiceRow(menu, panel);
  addElement(panel, 'div', `CALL TIMING: ${LEAD_S.EARLY} / ${LEAD_S.NORMAL} / ${LEAD_S.LATE} s `
    + 'before the corner', 'sub');
  const timingRow = addElement(panel, 'div', '', 'row') as HTMLElement;
  const timingButtons = CALL_TIMINGS.map((timing: CallTiming) => addButton(menu, timingRow,
    timing, () => {
      setCoDriverTiming(timing);
      showTiming();
    }));
  const showTiming = () => timingButtons.forEach((button, i) => markChoice(button,
    CALL_TIMINGS[i] === CODRIVER.timing));
  showTiming();
  addFootRow(menu, panel, back, resume);
}
