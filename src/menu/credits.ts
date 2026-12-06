// menu/credits.ts - THE CREDITS SCREEN: SETTINGS > CREDITS (main menu and pause menu) and the main
// menu's CREDITS button. It names who made the game, then whose work the game carries (the list is
// src/creditsdata.ts: map data, traced maps, fonts, sound recordings; CREDITS.md is written from
// the same list).
import { addPane, addElement } from './widgets.ts';
import { addFootRow } from './settings.ts';
import { MENU_COL } from './palette.ts';
import { CREDITS } from '../creditsdata.ts';
import type { Credit } from '../creditsdata.ts';

// what one menu context needs here (menu.ts builds it)
interface Menu { root: HTMLElement; openedAt: number }

// who made the game, the first line under the heading
const MADE_BY = 'G';

// the copyright sign in a plain face: the menu's pixel faces draw it as an @
const COPYRIGHT_HTML = '<span style="font-family:sans-serif">©</span>';

/**
 * A link that opens in a new tab.
 * @param parent where it goes
 * @param text its words
 * @param url where it leads
 * @param color its colour
 */
function addLink(parent: HTMLElement, text: string, url: string, color: string): void {
  const link = addElement(parent, 'a', text) as HTMLAnchorElement;
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener';
  link.style.color = color;
}

/**
 * Adds one credit: the work, then who made it and its licence (a link to the licence text when it
 * has one, else to the source), and a source link beside the licence text.
 * @param panel the pane
 * @param credit the credit
 */
function addCredit(panel: HTMLElement, credit: Credit): void {
  const line = addElement(panel, 'div', '', 'sub') as HTMLElement;
  line.style.cssText = `text-align:left;margin:2px 0 8px;color:${MENU_COL.fg}`;
  addElement(line, 'div', credit.what);
  const byLine = addElement(line, 'div', `${credit.who.replace('©', COPYRIGHT_HTML)} · `);
  byLine.style.color = MENU_COL.dim;
  addLink(byLine, credit.licence, credit.licenceUrl ?? credit.link, MENU_COL.good);
  if (credit.licenceUrl) {
    byLine.appendChild(document.createTextNode(' · '));
    addLink(byLine, 'source', credit.link, MENU_COL.good);
  }
}

/**
 * CREDITS: every group, then BACK (and RESUME in the pause menu).
 * @param menu the menu context
 * @param back reopens the screen it came from
 * @param resume closes the menu back to the session (pause menu only)
 */
export function showCredits(menu: Menu, back: () => void, resume?: () => void): void {
  const panel = addPane(menu, false) as HTMLElement;
  addElement(panel, 'h2', 'CREDITS');
  const maker = addElement(panel, 'div', `RAC3R · MADE BY ${MADE_BY}`, 'sub') as HTMLElement;
  maker.style.cssText = `margin:4px 0 6px;color:${MENU_COL.fg}`;
  for (const group of CREDITS) {
    const heading = addElement(panel, 'div', group.heading, 'sub') as HTMLElement;
    heading.style.cssText = `text-align:left;margin-top:10px;color:${MENU_COL.accent}`;
    for (const credit of group.items) addCredit(panel, credit);
  }
  addFootRow(menu, panel, back, resume);
}
