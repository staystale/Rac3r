// menu/newribbon.ts - THE NEW RIBBON (?newevents; owner 12-27): a small blue ribbon on the corner of
// an EVENTS row for an event that is unlocked and never opened, "2 NEW" on a type's row. Blue is
// the menu's own (MENU_COL.good), in hard pixel edges. Two looks while the owner picks (?newevents=
// 1 the rosette (C, the pick), 2 the diagonal sash (A)); the unlocked tag, trophy and NO SUITABLE
// CAR mark sit in the row's body and the lower right, clear of the top right corner.
import { addElement } from './widgets.ts';
import { MENU_COL } from './palette.ts';
import { FIX } from '../core/fixes.ts';

// the ribbon's blues: light edge, body, shade; and the dark ink (all from the menu's blue)
const LIGHT = '#bff4ff', SHADE = '#0e3aa8', INK = '#04122c';
const CSS = `
#menu .nribbon { position: absolute; z-index: 2; pointer-events: none; font-family: R3Head, monospace;
  font-weight: 700; letter-spacing: .02em; color: ${INK}; text-shadow: 1px 1px 0 ${LIGHT}; }
/* the row's text wraps clear of the ribbon: the sash's corner, the rosette's width */
#menu button.newrow .tx { padding-right: 46px; }
#menu button.newrow.rosettes .tx { padding-right: 62px; }
/* A: the sash across the top right corner, cut off square by the row's edge */
#menu .nribbon.sash { top: 0; right: 0; width: 70px; height: 70px; overflow: hidden; }
#menu .nribbon.sash span { position: absolute; top: 15px; right: -27px; width: 112px;
  text-align: center; transform: rotate(45deg); font-size: 13px; line-height: 20px;
  background: ${MENU_COL.good}; box-shadow: 0 -2px 0 ${LIGHT}, 0 2px 0 ${SHADE}, 0 4px 0 ${INK}; }
/* C: the rosette, a round badge on the top edge with two tails hanging under it */
#menu .nribbon.rosette { top: -10px; right: 10px; width: 46px; height: 62px; }
#menu .nribbon.rosette i { position: absolute; top: 28px; width: 14px; height: 30px;
  background: ${MENU_COL.good}; box-shadow: inset 0 -3px 0 ${SHADE}; }
#menu .nribbon.rosette i.l { left: 8px; transform: skewX(12deg);
  clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 78%, 0 100%); }
#menu .nribbon.rosette i.r { right: 8px; transform: skewX(-12deg);
  clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 78%, 0 100%); }
#menu .nribbon.rosette b { position: absolute; top: 0; left: 0; width: 46px; height: 46px;
  box-sizing: border-box; display: flex; flex-direction: column; align-items: center;
  justify-content: center; border: 3px solid ${INK}; background: ${MENU_COL.good};
  clip-path: polygon(30% 0, 70% 0, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0 70%, 0 30%);
  box-shadow: inset 0 3px 0 ${LIGHT}, inset 0 -3px 0 ${SHADE}; font-weight: 700; font-size: 11px;
  line-height: 12px; }
#menu .nribbon.rosette b em { font-style: normal; font-size: 15px; line-height: 15px; }
/* while the row blinks its press (ZAP blue) the ribbon turns ember, so it shows on the blue */
#menu button.hit .nribbon.sash span { background: #ff7a2a;
  box-shadow: 0 -2px 0 #ffd0a0, 0 2px 0 #a8121a, 0 4px 0 ${INK}; }
#menu button.hit .nribbon.rosette b, #menu button.hit .nribbon.rosette i { background: #ff7a2a; }
`;
let isStyled = false;

/** ?newevents=2 shows style A, the diagonal sash; ?newevents=1 the rosette (C), the owner's pick. */
export const STYLE_SASH = 2;

/**
 * Puts the NEW ribbon on a row.
 * @param row the row's button
 * @param count how many events are new: 1 says NEW (an event's own row), more say "2 NEW"
 * @param style the look: STYLE_SASH (A), any other the rosette (C; none: the switch's value)
 */
export function addNewRibbon(row: HTMLElement, count = 1, style = FIX.newevents): void {
  if (!isStyled) {
    isStyled = true;
    addElement(document.head, 'style', CSS);
  }
  if (getComputedStyle(row).position === 'static') row.style.position = 'relative';
  const isRosette = style !== STYLE_SASH;
  row.classList.add('newrow');
  if (isRosette) row.classList.add('rosettes');
  const ribbon = addElement(row, 'span', '', 'nribbon ' + (isRosette ? 'rosette' : 'sash'));
  if (!isRosette) {
    addElement(ribbon, 'span', count > 1 ? count + ' NEW' : 'NEW');
    return;
  }
  addElement(ribbon, 'i', '', 'l');
  addElement(ribbon, 'i', '', 'r');
  const badge = addElement(ribbon, 'b', '');
  if (count > 1) addElement(badge, 'em', String(count));
  addElement(badge, 'span', 'NEW');
}
