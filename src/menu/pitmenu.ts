// menu/pitmenu.ts - THE PIT STOP MENU (?pitstops; owner 11-22: our normal menu style, no mock-up
// banner, only the title PIT STOP a bit bigger; one row each with the owner's icon cut with its
// glow (assets/pit), a bar and a value; then CONFIRM & GO and CANCEL). TYRES keeps the agreed
// choice - keep them, the same again fresh, wets, slicks, the car's other tyres - not the mock-up's
// single REPLACE; REPAIR all or nothing; REFUEL comes with fuel (where a race needs it). FREE in
// test mode.
// The race runs on while it is open (game/pitstop.ts holds the car).
import { addPane, addButton, addElement } from './widgets.ts';
import { hideMenu } from '../menu.ts';
import { FIX } from '../core/fixes.ts';
import { addActionPair, addIconRow, addMeterBar, isCompactMenu } from './panelrow.ts';
import type { Menu } from '../menu.ts';

/** What the stop shows: tyre wear and damage (0..1), the tyre on, the tyres that fit. */
export interface PitView { wear: number; damage: number; current: string;
  tyres: { id: string; name: string }[]; fuel?: number | null }

/** What was chosen: a tyre to fit (null: keep them) and a repair or not. */
export interface PitPick { tyre: string | null; repair: boolean; fuel?: 'none' | 'end' | 'full' }

// the REFUEL choices (owner 11-22), in order
const REFUELS: ['none' | 'end' | 'full', string][] = [['none', 'NONE'], ['end', 'TO THE END'],
  ['full', 'FULL']];

// px: the title's size on a short (compact) screen
const COMPACT_TITLE_PX = 16;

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
  const { text, control } = addIconRow(panel, 'assets/pit/' + row.icon + '.png',
    row.name + ' &middot; FREE');
  addElement(text, 'div', row.label + ': ' + Math.round(row.value * 100) + '%', 'sub');
  addMeterBar(text, row.value);
  return control;
}

/**
 * The REFUEL row (only where the race needs refuelling): the fuel left and a ticker over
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
 * ?pitsall: a portrait phone's panel keeps every line and button inside it, as the other menus'
 * rows do (flex 1, min-width 0): the choice names and the buttons shrink and wrap their words
 * rather than push past the panel's edge or be cut.
 * @param panel the pane
 */
function fitPortrait(panel: HTMLElement): void {
  panel.style.overflowX = 'hidden';
  for (const node of panel.querySelectorAll<HTMLElement>('.val, button, .prow')) {
    node.style.minWidth = '0';
    node.style.overflowWrap = 'anywhere';
  }
  for (const arrow of panel.querySelectorAll<HTMLElement>('.picker .prow > button')) {
    if (arrow.textContent && arrow.textContent.length === 1) arrow.style.minWidth = '40px';
  }
  for (const choice of panel.querySelectorAll<HTMLElement>('.picker .val')) {
    choice.style.fontSize = '12px';
  }
}

/**
 * Opens the PIT STOP menu over the race (it runs on); done gets the pick, or null for CANCEL.
 * @param menu the menu context
 * @param view the stop's view
 * @param done called once with the pick
 */
export function showPitMenu(menu: Menu, view: PitView, done: (pick: PitPick | null) => void) {
  menu.root.className = '';
  const compact = isCompactMenu(), panel = addPane(menu, compact);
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
  addActionPair(menu, panel, 'CONFIRM &amp; GO ▶', () => {
    hideMenu(menu);
    done({ tyre: choices[pick][0], repair: fix, fuel: refuel.pick() });
  }, '◀ CANCEL', () => {
    hideMenu(menu);
    done(null);
  });
  if (FIX.pitsall && !compact) fitPortrait(panel);
}
