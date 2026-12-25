// menu/milestonecard.ts - THE MILESTONE POP-UP (?milestones; story/milestones.ts; owner 12-25):
// over the home or an event's card, never while driving: the screen dims, a card thumps in with
// confetti and the upgrade sound (the purchase moment's), says in a line or two what has changed,
// and one button puts it away. Any news of the career can use popCard.
import { addButton, addElement } from './widgets.ts';
import { Run, burst } from './buycelebration.ts';
import { MENU_COL } from './palette.ts';
import { autoSave, storyStore } from '../story/store.ts';
import { takeMilestone } from '../story/milestones.ts';
import { sfx } from '../audiosfx.ts';
import { FIX } from '../core/fixes.ts';
import type { Menu } from '../menu.ts';

// ms: the card's thump in, the dim behind it
const THUMP_MS = 320, DIM_MS = 200;
const CSS = `
#menu .mstone { position: fixed; inset: 0; z-index: 60; pointer-events: auto; display: flex;
  align-items: center; justify-content: center; padding: 16px; background: rgba(0,0,0,.72); }
#menu .mstone > canvas { position: absolute; inset: 0; pointer-events: none; }
/* (the confetti falls behind the card, never over its words) */
#menu .mstone .mcard { position: relative; z-index: 1;
  width: min(420px, 100%); box-sizing: border-box; padding: 20px;
  text-align: center; background: ${MENU_COL.pane}; border: 4px solid ${MENU_COL.title};
  box-shadow: inset 0 0 0 2px ${MENU_COL.edge}, 6px 6px 0 #000; }
#menu .mstone h2 { font-size: 20px; margin: 0 0 14px; }
#menu .mstone .sub { color: ${MENU_COL.fg}; margin: 0 0 8px; }
#menu .mstone button { width: 100%; margin-top: 10px; }
`;
let isStyled = false;

/**
 * Pops a card up over the menu.
 * @param menu the menu context
 * @param title its few big words
 * @param lines one short sentence each
 */
export function popCard(menu: Menu, title: string, lines: string[]): void {
  if (!isStyled) {
    isStyled = true;
    addElement(document.head, 'style', CSS);
  }
  const layer = addElement(menu.root, 'div', '', 'mstone');
  const card = addElement(layer, 'div', '', 'mcard');
  addElement(card, 'h2', title);
  for (const line of lines) addElement(card, 'div', line, 'sub');
  // (the tap that brought you here must not press the button)
  menu.openedAt = performance.now();
  addButton(menu, card, 'LET\'S GO ▶', () => layer.remove(), 'go');
  layer.animate([{ opacity: 0 }, { opacity: 1 }], DIM_MS);
  card.animate([{ transform: 'scale(2.2) rotate(-6deg)', opacity: 0 },
    { transform: 'scale(1) rotate(0deg)', opacity: 1 }],
  { duration: THUMP_MS, easing: 'cubic-bezier(.2,.9,.3,1.2)' });
  burst(new Run(1), layer, { x: innerWidth / 2, y: innerHeight * 0.4 },
    [MENU_COL.title, MENU_COL.gold, MENU_COL.fg]);
  sfx('upgrade');
}

/**
 * Tells a milestone just reached, once.
 * @param menu the menu context, its screen already shown
 */
export function showMilestone(menu: Menu): void {
  const save = storyStore().save;
  if (!FIX.milestones || !save) return;
  const milestone = takeMilestone(save, FIX.repgrid);
  if (!milestone) return;
  autoSave();
  popCard(menu, milestone.title, milestone.lines);
}
