// menu/pitmenu.ts - THE PIT STOP MENU (?pitstops; owner 11-22: our normal menu style, no mock-up
// banner, only the title PIT STOP a bit bigger; one row each with the owner's icon cut with its
// glow (assets/pit), a bar and a value; then CONFIRM & GO and CANCEL). TYRES keeps the agreed
// choice - keep them, the same again fresh, wets, slicks, the car's other tyres - not the mock-up's
// single REPLACE; REPAIR all or nothing; REFUEL comes with fuel (where a race needs it). FREE in
// test mode.
// The race runs on while it is open (game/pitstop.ts holds the car).
import { addPane, addButton, addElement } from './widgets.ts';
import { hideMenu } from '../menu.ts';
import { MENU_COL } from './palette.ts';
import { FIX } from '../core/fixes.ts';
import type { Menu } from '../menu.ts';

/** What the stop shows: tyre wear and damage (0..1), the tyre on, the tyres that fit. */
export interface PitView { wear: number; damage: number; current: string;
  tyres: { id: string; name: string }[]; fuel?: number | null }

/** What was chosen: a tyre to fit (null: keep them) and a repair or not. */
export interface PitPick { tyre: string | null; repair: boolean; fuel?: 'none' | 'end' | 'full' }

// ?fuel: the REFUEL choices (owner 11-22), in order
const REFUELS: ['none' | 'end' | 'full', string][] = [['none', 'NONE'], ['end', 'TO THE END'],
  ['full', 'FULL']];

// px: the icons as drawn (their files are twice that), the bars' width and height
const ICON_PX = 48, BAR_W = 120, BAR_H = 8;
// ?pitfit: a screen this short or shorter (a landscape phone) gets the COMPACT menu - each row on
// one line (its icon, name, value and bar, then its control), CONFIRM & GO and CANCEL side by side,
// so all of it fits without scrolling (MEASURED at 844x390: the full menu ran ~1.5 screens); its
// icon, the control column's width, the title's size
const COMPACT_MAX_H = 500, COMPACT_ICON_PX = 30, COMPACT_CONTROL_W = 300, COMPACT_TITLE_PX = 16;

/**
 * Whether the menu opens compact (?pitfit, a short screen).
 * @returns compact
 */
const isCompact = () => FIX.pitfit && innerHeight <= COMPACT_MAX_H;

/**
 * The tyre choices in the agreed order: keep them, the same again (fresh), wets, slicks, the rest.
 * @param view the stop's view
 * @returns [id or null, label]
 */
function tyreChoices(view: PitView): [string | null, string][] {
  const same = view.tyres.find((tyre) => tyre.id === view.current);
  const wet = view.tyres.find((tyre) => /wet/i.test(tyre.name) && tyre.id !== view.current);
  const slick = view.tyres.find((tyre) => /slick/i.test(tyre.name) && tyre.id !== view.current);
  const listed = new Set([same?.id, wet?.id, slick?.id]);
  return [[null, 'KEEP THESE'], [view.current, 'SAME AGAIN' + (same ? ' (' + same.name + ')' : '')],
    ...(wet ? [[wet.id, 'WETS (' + wet.name + ')'] as [string, string]] : []),
    ...(slick ? [[slick.id, 'SLICKS (' + slick.name + ')'] as [string, string]] : []),
    ...view.tyres.filter((tyre) => !listed.has(tyre.id))
      .map((tyre) => [tyre.id, tyre.name.toUpperCase()] as [string, string])];
}

/**
 * One row: the icon, the name and its value, a bar, and the row's own control under them.
 * @param panel the pane
 * @param row the icon's file, the name, the value (0..1) and its label
 * @param row.icon the icon's file (assets/pit)
 * @param row.name the name
 * @param row.value 0..1
 * @param row.label the value's label
 * @returns the row's control box
 */
function addPitRow(panel: HTMLElement, row: { icon: string; name: string; value: number;
  label: string }): HTMLElement {
  const box = addElement(panel, 'div', '', 'picker'), compact = isCompact();
  // (compact: the row on one line, its control to the right)
  if (compact) box.style.cssText = 'flex-direction:row;align-items:center;margin:0;padding:4px 8px';
  const line = addElement(box, 'div', '', 'prow');
  if (compact) line.style.flex = '1';
  const icon = document.createElement('img');
  icon.src = 'assets/pit/' + row.icon + '.png';
  icon.width = icon.height = compact ? COMPACT_ICON_PX : ICON_PX;
  icon.style.cssText = 'flex:none;image-rendering:auto';
  line.appendChild(icon);
  const text = addElement(line, 'div', '');
  text.style.cssText = 'flex:1;display:flex;flex-direction:column;gap:4px';
  addElement(text, 'div', row.name + ' &middot; FREE').style.fontSize = '13px';
  addElement(text, 'div', row.label + ': ' + Math.round(row.value * 100) + '%', 'sub');
  const bar = addElement(text, 'div', '');
  bar.style.cssText = `width:${BAR_W}px;height:${BAR_H}px;background:${MENU_COL.well};`
    + 'border:2px solid #000';
  const fill = addElement(bar, 'div', '');
  fill.style.cssText = `height:100%;width:${Math.round(row.value * 100)}%;background:`
    + MENU_COL.accent;
  const control = addElement(box, 'div', '', 'prow');
  if (compact) control.style.cssText = `flex:none;width:${COMPACT_CONTROL_W}px`;
  return control;
}

/**
 * CONFIRM & GO and CANCEL: one under the other, or (compact) side by side.
 * @param menu the menu context
 * @param panel the pane
 * @param confirm CONFIRM & GO's action
 * @param cancel CANCEL's action
 */
function addPitButtons(menu: Menu, panel: HTMLElement, confirm: () => void, cancel: () => void) {
  const compact = isCompact(), row = compact ? addElement(panel, 'div', '') : panel;
  if (compact) row.style.cssText = 'display:flex;gap:8px';
  const goButton = addButton(menu, row, 'CONFIRM &amp; GO ▶', confirm, 'go');
  const cancelButton = addButton(menu, row, '◀ CANCEL', cancel);
  if (compact) goButton.style.flex = cancelButton.style.flex = '1';
}

/**
 * ?fuel: the REFUEL row (only where the race needs refuelling): the fuel left and a ticker over
 * NONE / TO THE END / FULL.
 * @param menu the menu context
 * @param panel the pane
 * @param view the stop's view
 * @returns the pick so far (NONE without the row)
 */
function addRefuelRow(menu: Menu, panel: HTMLElement, view: PitView) {
  if (view.fuel == null) return { pick: () => 'none' as const };
  const row = addPitRow(panel, { icon: 'fuel', name: 'REFUEL', value: view.fuel, label: 'FUEL' });
  let index = 0;
  const step = (shift: number) => {
    index = (index + shift + REFUELS.length) % REFUELS.length;
    name.textContent = REFUELS[index][1];
  };
  addButton(menu, row, '◀', () => step(-1));
  const name = addElement(row, 'div', REFUELS[0][1], 'val');
  addButton(menu, row, '▶', () => step(1));
  return { pick: () => REFUELS[index][0] };
}

/**
 * Opens the PIT STOP menu over the race (it runs on); done gets the pick, or null for CANCEL.
 * @param menu the menu context
 * @param view the stop's view
 * @param done called once with the pick
 */
export function showPitMenu(menu: Menu, view: PitView, done: (pick: PitPick | null) => void) {
  menu.root.className = '';
  const compact = isCompact(), panel = addPane(menu, compact);
  const title = addElement(panel, 'h2', 'PIT STOP');
  title.style.fontSize = compact ? COMPACT_TITLE_PX + 'px' : '22px';
  if (compact) panel.style.cssText += ';gap:6px;padding:10px';
  const choices = tyreChoices(view);
  let pick = 0, fix = false;
  const tyreRow = addPitRow(panel, { icon: 'tyre', name: 'TYRES', value: view.wear,
    label: 'WEAR' });
  addButton(menu, tyreRow, '◀', () => { pick = (pick + choices.length - 1) % choices.length;
    paint(); });
  const tyreName = addElement(tyreRow, 'div', '', 'val');
  addButton(menu, tyreRow, '▶', () => { pick = (pick + 1) % choices.length; paint(); });
  const refuel = addRefuelRow(menu, panel, view);
  const fixRow = addPitRow(panel, { icon: 'repair', name: 'REPAIR', value: view.damage,
    label: 'DAMAGE' });
  const fixButton = addButton(menu, fixRow, 'REPAIR', () => { fix = !fix; paint(); });
  fixButton.style.flex = '1';
  const paint = () => {
    tyreName.textContent = choices[pick][1];
    fixButton.textContent = fix ? 'REPAIR: ALL' : 'REPAIR: NONE';
    fixButton.classList.toggle('on', fix);
  };
  paint();
  addPitButtons(menu, panel, () => {
    hideMenu(menu);
    done({ tyre: choices[pick][0], repair: fix, fuel: refuel.pick() });
  }, () => {
    hideMenu(menu);
    done(null);
  });
}
