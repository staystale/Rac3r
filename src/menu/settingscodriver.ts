// menu/settingscodriver.ts - THE CO-DRIVER SCREEN (?codriver=1; owner 12-21: the settings live in
// SETTINGS and the in-race PAUSE menu only): MUTE on or off, and the call TIMING (EARLY / NORMAL /
// LATE: how long before its corner a call is read). One screen, opened from SETTINGS (main menu and
// pause menu) and from the pause menu; remembered on the device (core/codriver.ts).
import { addPane, addButton, addElement } from './widgets.ts';
import { addFootRow } from './settings.ts';
import { CALL_TIMINGS, CODRIVER, LEAD_S, setCoDriverMuted,
  setCoDriverTiming } from '../core/codriver.ts';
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
  button.style.opacity = isChosen ? '1' : '0.55';
  button.style.color = isChosen ? MENU_COL.accent : '';
}

/**
 * CO-DRIVER: MUTE and the call timing.
 * @param menu the menu context
 * @param back reopens SETTINGS or the pause menu
 * @param resume closes the menu back to the session (pause menu only)
 */
export function showCoDriver(menu: Menu, back: () => void, resume?: () => void): void {
  const panel = addPane(menu, false) as HTMLElement;
  addElement(panel, 'h2', 'CO-DRIVER');
  addElement(panel, 'div', 'pace notes on rally stages: a voice reads each corner', 'sub');
  const voiceRow = addElement(panel, 'div', '', 'row') as HTMLElement;
  const choices: [string, boolean][] = [['VOICE ON', false], ['MUTED', true]];
  const voiceButtons = choices.map(([label, muted]) => addButton(menu, voiceRow, label, () => {
    setCoDriverMuted(muted);
    voiceButtons.forEach((button, i) => markChoice(button, choices[i][1] === CODRIVER.muted));
  }));
  voiceButtons.forEach((button, i) => markChoice(button, choices[i][1] === CODRIVER.muted));
  addElement(panel, 'div', 'CALL TIMING', 'sub');
  const timingRow = addElement(panel, 'div', '', 'row') as HTMLElement;
  const timingButtons = CALL_TIMINGS.map((timing: CallTiming) => addButton(menu, timingRow,
    timing, () => {
      setCoDriverTiming(timing);
      showTiming();
    }));
  const showTiming = () => timingButtons.forEach((button, i) => markChoice(button,
    CALL_TIMINGS[i] === CODRIVER.timing));
  showTiming();
  addElement(panel, 'div', `EARLY reads ${LEAD_S.EARLY} s before the corner, NORMAL `
    + `${LEAD_S.NORMAL} s, LATE ${LEAD_S.LATE} s (at your speed).`, 'sub');
  addFootRow(menu, panel, back, resume);
}
