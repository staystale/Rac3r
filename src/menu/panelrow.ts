// menu/panelrow.ts - THE ICON ROWS of the pit-stop look (the owner's mockup, owner-art/pitstop):
// one boxed row per item - its pixel icon on the left, its name in the header face, its lines and
// a bar - with the row's own control under it, or (a short, landscape screen: COMPACT) the row on
// one line with its control to the right; the bars; the action pair under the rows (CONFIRM & GO
// over CANCEL, side by side when compact). The PIT STOP menu (menu/pitmenu.ts) and the test
// garage's UPGRADES (menu/upgrades.ts) are built from these.
import { addButton, addElement } from './widgets.ts';
import { MENU_COL } from './palette.ts';
import type { Menu } from '../menu.ts';

// px: the icons as drawn (their files are twice that), a meter bar's width and height
const ICON_PX = 48, BAR_W = 120, BAR_H = 8;
// a screen this short or shorter (a landscape phone) gets the COMPACT menu - each row on
// one line (its icon, name, value and bar, then its control), the action pair side by side,
// so all of it fits without scrolling (MEASURED at 844x390: the full pit menu ran ~1.5 screens);
// its icon and the control column's width
const COMPACT_MAX_H = 500, COMPACT_ICON_PX = 30, COMPACT_CONTROL_W = 300;
// px: the gap between a pip bar's pips, a pip's height
const PIP_GAP = 2, PIP_H = 8;

/**
 * Whether a menu opens compact (a short screen).
 * @returns compact
 */
export const isCompactMenu = () => innerHeight <= COMPACT_MAX_H;

/**
 * One row: the icon and the name, the text column under the name (the caller adds its lines and
 * bar there), and the row's own control box.
 * @param panel the pane
 * @param iconSrc the icon's file (a 96 x 96 PNG, drawn at half), or null: an empty slot of its size
 * (the panels stay aligned until its art arrives)
 * @param name the name (HTML)
 * @param compact the row on one line with its control to the right (default: a short screen)
 * @returns the text column and the control box
 */
export function addIconRow(panel: HTMLElement, iconSrc: string | null, name: string,
  compact = isCompactMenu()): { box: HTMLElement; text: HTMLElement; control: HTMLElement } {
  const box = addElement(panel, 'div', '', 'picker');
  // (compact: the row on one line, its control to the right)
  if (compact) box.style.cssText = 'flex-direction:row;align-items:center;margin:0;padding:4px 8px';
  const line = addElement(box, 'div', '', 'prow');
  if (compact) line.style.flex = '1';
  const iconPx = compact ? COMPACT_ICON_PX : ICON_PX;
  if (iconSrc) {
    const icon = document.createElement('img');
    icon.src = iconSrc;
    icon.width = icon.height = iconPx;
    icon.style.cssText = 'flex:none;image-rendering:auto';
    line.appendChild(icon);
  } else {
    addElement(line, 'div', '').style.cssText = `flex:none;width:${iconPx}px;height:${iconPx}px`;
  }
  const text = addElement(line, 'div', '');
  text.style.cssText = 'flex:1;display:flex;flex-direction:column;gap:4px';
  addElement(text, 'div', name).style.fontSize = '13px';
  const control = addElement(box, 'div', '', 'prow');
  if (compact) control.style.cssText = `flex:none;width:${COMPACT_CONTROL_W}px`;
  return { box, text, control };
}

/**
 * A meter bar: its track, filled to a share in the accent colour.
 * @param parent where it goes
 * @param share 0..1
 */
export function addMeterBar(parent: HTMLElement, share: number) {
  const bar = addElement(parent, 'div', '');
  bar.style.cssText = `width:${BAR_W}px;height:${BAR_H}px;background:${MENU_COL.well};`
    + 'border:2px solid #000';
  const fill = addElement(bar, 'div', '');
  fill.style.cssText = `height:100%;width:${Math.round(share * 100)}%;background:`
    + MENU_COL.accent;
}

/** One pip of a segmented bar: its colour, and whether it is the car's stock level (marked). */
export interface Pip { colour: string; isStock?: boolean }

/**
 * A SEGMENTED bar (the pit mockup's fuel bar): one pip a step, each its own colour, in a
 * black-edged track; the stock pip marked by a dim line under it (the agreed garage's mark).
 * @param parent where it goes (its content is replaced)
 * @param pips each pip, in order
 */
export function paintPipBar(parent: HTMLElement, pips: Pip[]) {
  const cells = pips.map((pip) => `<div style="flex:1;height:${PIP_H}px;background:`
    + `${pip.colour}${pip.isStock ? `;box-shadow:inset 0 -3px 0 ${MENU_COL.dim}` : ''}">`
    + '</div>').join('');
  parent.innerHTML = `<div style="display:flex;gap:${PIP_GAP}px;padding:2px;background:#000;`
    + `width:100%;max-width:${2 * BAR_W}px">${cells}</div>`;
}

/**
 * The action pair under the rows: the big ember button over the plain one, or (compact) side by
 * side.
 * @param menu the menu context
 * @param panel the pane
 * @param goLabel the ember button's label (HTML)
 * @param onGo its action
 * @param backLabel the plain button's label (HTML)
 * @param onBack its action
 * @returns the two buttons
 */
export function addActionPair(menu: Menu, panel: HTMLElement, goLabel: string, onGo: () => void,
  backLabel: string, onBack: () => void): { goButton: HTMLElement; backButton: HTMLElement } {
  const compact = isCompactMenu(), row = compact ? addElement(panel, 'div', '') : panel;
  if (compact) row.style.cssText = 'display:flex;gap:8px';
  const goButton = addButton(menu, row, goLabel, onGo, 'go');
  const backButton = addButton(menu, row, backLabel, onBack);
  if (compact) goButton.style.flex = backButton.style.flex = '1';
  return { goButton, backButton };
}
