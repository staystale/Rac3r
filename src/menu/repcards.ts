// menu/repcards.ts - THE THREE SCREENS OF A REP BELOW ZERO (?repfloor; owner 12-26; the rules are
// story/repfloor.ts): the REP BELOW ZERO and LAST CHANCE cards over the home once the results are
// accepted, never while driving, and CAREER OVER in the home's place: a new career, or the main
// menu (STORY opens on it again). Few words, nothing said twice.
import { addButton, addElement, addPane } from './widgets.ts';
import { openCard } from './milestonecard.ts';
import { MENU_COL } from './palette.ts';
import { isCompactMenu } from './panelrow.ts';
import { ticketsHeldNow } from './ticketlist.ts';
import { FIX } from '../core/fixes.ts';
import { takeRepWarning } from '../story/repfloor.ts';
import { bestPlaceOf, trophyEvents } from '../story/trophyplace.ts';
import { TICKETS_KEPT } from '../story/tickets.ts';
import { autoSave, storyStore } from '../story/store.ts';
import type { RepWarning } from '../story/repfloor.ts';
import type { StorySave } from '../story/save.ts';
import type { Menu } from '../menu.ts';

const WORDS: Record<RepWarning, { title: string; line: string; button: string }> = {
  below: { title: 'REP BELOW ZERO', line: 'AT -10 YOUR CAREER IS OVER.',
    button: 'FAIR ENOUGH ▶' },
  last: { title: 'LAST CHANCE', line: 'LOSE ONE MORE AND IT\'S OVER. DRIVE LIKE YOUR NAN IS IN '
    + 'THE BACK. WITH SOUP.', button: 'NO PRESSURE ▶' },
};

/**
 * Shows the warning waiting, once.
 * @param menu the menu context, its screen already shown
 */
export function showRepWarning(menu: Menu): void {
  const save = FIX.repfloor ? storyStore().save : null, warning = save && takeRepWarning(save);
  if (!save || !warning) return;
  autoSave();
  const words = WORDS[warning], { layer, card } = openCard(menu, words.title, []);
  addElement(card, 'div', String(save.rep)).style.cssText = 'font-size:56px;line-height:64px;'
    + 'margin:0 0 12px;color:' + MENU_COL.bad;
  addElement(card, 'div', words.line, 'sub');
  addButton(menu, card, words.button, () => layer.remove(), 'go');
}

/**
 * The career's best finish in words.
 * @param places the best place in each event, 0 = none
 * @returns e.g. "P1 IN 2 EVENTS"
 */
function bestWords(places: number[]): string {
  const held = places.filter((place) => place > 0), best = Math.min(...held);
  if (!held.length) return 'NONE';
  const times = held.filter((place) => place === best).length;
  return 'P' + best + ' IN ' + times + (times === 1 ? ' EVENT' : ' EVENTS');
}

/**
 * What the career came to: trophies, the best result, the tickets kept.
 * @param save the save
 * @returns the rows, each its name, value and colour
 */
function careerRows(save: StorySave): [string, string, string][] {
  const places = trophyEvents().map((event) => bestPlaceOf(save, event));
  const trophies = places.filter((place) => place >= 1 && place <= 3).length;
  const count = ticketsHeldNow().length;
  return [['TROPHIES', trophies + ' OF ' + places.length, MENU_COL.gold],
    ['BEST RESULT', bestWords(places), MENU_COL.gold],
    // (only the last ones are kept, so a full list means "at least")
    ...(FIX.ticketlog ? [['POLICE TICKETS', count + (count >= TICKETS_KEPT ? '+' : ''),
      count ? MENU_COL.bad : MENU_COL.fg] as [string, string, string]] : [])];
}

/**
 * CAREER OVER, in place of the home: a new career, or out to the main menu.
 * @param menu the menu context
 * @param startAgain starts the new career
 * @param out leaves Story for the main menu
 */
export function showCareerOver(menu: Menu, startAgain: () => void, out: () => void): void {
  const save = storyStore().save!, panel = addPane(menu, false), isShort = isCompactMenu();
  menu.root.classList.remove('hub');
  panel.style.width = 'min(420px, calc(100% - 24px))';
  panel.style.margin = 'auto';
  if (isShort) panel.style.cssText += ';gap:6px;padding:10px';
  addElement(panel, 'h2', 'CAREER OVER').style.cssText = 'font-size:26px;color:' + MENU_COL.title;
  addElement(panel, 'div', 'EVEN THE BURGER VAN WON\'T SERVE YOU NOW.', 'sub').style.color
    = MENU_COL.fg;
  const rows = addElement(panel, 'div', '');
  for (const [name, value, colour] of careerRows(save)) {
    const row = addElement(rows, 'div', '');
    row.style.cssText = 'display:flex;justify-content:space-between;gap:12px;'
      + 'padding:' + (isShort ? 7 : 12) + 'px 0;font-size:14px;border-bottom:2px solid '
      + MENU_COL.edge;
    addElement(row, 'span', name).style.color = MENU_COL.dim;
    addElement(row, 'span', value).style.color = colour;
  }
  addElement(panel, 'div', 'YOU KEEP YOUR LICENCES.', 'sub').style.margin = isShort ? '4px 0'
    : '12px 0 4px';
  addButton(menu, panel, 'START AGAIN ▶', startAgain, 'go');
  addButton(menu, panel, '◀ MAIN MENU', out);
}
