// menu/newribbon.ts - THE NEW RIBBON (?newevents): a small blue ribbon laid diagonally across the
// top right corner of an EVENTS row for an event unlocked and never opened, "2 NEW" on a type's
// row. Blue is the menu's own (MENU_COL.good), in hard pixel edges; the locked tag, trophy and NO
// SUITABLE CAR mark sit in the row's body and the lower right, clear of the corner.
import { addElement } from './widgets.ts';
import { MENU_COL } from './palette.ts';

// the ribbon's blues: light edge, body, shade; and the dark ink (all from the menu's blue)
const LIGHT = '#bff4ff', SHADE = '#0e3aa8', INK = '#04122c';
// px: a row under this height takes the smaller ribbon, so the band ends inside the row
const SHORT_ROW_PX = 72;
const CSS = `
#menu .nribbon { position: absolute; z-index: 2; pointer-events: none; top: 0; right: 0;
  width: 70px; height: 70px; overflow: hidden; font-family: R3Head, monospace;
  font-weight: 700; letter-spacing: .02em; color: ${INK}; text-shadow: 1px 1px 0 ${LIGHT}; }
/* the row's text wraps clear of the ribbon */
#menu button.newrow .tx { padding-right: 46px; }
#menu .nribbon span { position: absolute; top: 15px; right: -27px; width: 112px;
  text-align: center; transform: rotate(45deg); font-size: 13px; line-height: 20px;
  background: ${MENU_COL.good}; box-shadow: 0 -2px 0 ${LIGHT}, 0 2px 0 ${SHADE}, 0 4px 0 ${INK}; }
#menu .nribbon.short { width: 52px; height: 52px; }
#menu .nribbon.short span { top: 10px; right: -30px; width: 96px; font-size: 10px;
  line-height: 15px; letter-spacing: 0;
  box-shadow: 0 -2px 0 ${LIGHT}, 0 2px 0 ${SHADE}, 0 3px 0 ${INK}; }
/* while the row blinks its press (ZAP blue) the ribbon turns ember, so it shows on the blue */
#menu button.hit .nribbon span { background: #ff7a2a;
  box-shadow: 0 -2px 0 #ffd0a0, 0 2px 0 #a8121a, 0 4px 0 ${INK}; }
`;
let isStyled = false;

/**
 * Puts the NEW ribbon on a row.
 * @param row the row's button, in the page
 * @param count how many events are new: 1 says NEW (an event's own row), more say "2 NEW"
 */
export function addNewRibbon(row: HTMLElement, count = 1): void {
  if (!isStyled) {
    isStyled = true;
    addElement(document.head, 'style', CSS);
  }
  if (getComputedStyle(row).position === 'static') row.style.position = 'relative';
  row.classList.add('newrow');
  const isShort = row.offsetHeight > 0 && row.offsetHeight < SHORT_ROW_PX;
  const ribbon = addElement(row, 'span', '', 'nribbon' + (isShort ? ' short' : ''));
  addElement(ribbon, 'span', count > 1 ? count + ' NEW' : 'NEW');
}
