// menu/tapbutton.ts - THE TAP TO START BUTTON OF THE LOADING PAGE (?tapstart2; game/tapstart.ts):
// the menu's own button (its look, its press blink and its confirm sound), put in the boot bar's
// place. Its style is the menu's: the rules of the two sheets that are about a bare menu button
// (#menu button, .go, :active, .hit) copied here for #bootbar .tapbtn, so a change to the menu's
// buttons shows here without a second copy to keep.
import { CSS } from './style.ts';
import { MENU_PIXEL_CSS } from './pixelstyle.ts';
import { addButton } from './widgets.ts';
import type { MenuCtx } from './widgets.ts';

// the selectors copied: all of a rule's, or none
const BARE_BUTTON = /^#menu button(\.go|\.hit|:active)?$/;

/**
 * The menu sheets' rules for a bare button, for the loading page's button.
 * @returns the style text
 */
export function tapButtonCss(): string {
  const out: string[] = [];
  for (const rule of (CSS + MENU_PIXEL_CSS).matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const picks = rule[1].split(',').map((sel) => sel.trim());
    if (picks.every((sel) => BARE_BUTTON.test(sel))) {
      const names = picks.map((sel) => sel.replace('#menu button', '#bootbar .tapbtn'));
      out.push(`${names.join(', ')} {${rule[2]}}`);
    }
  }
  // (the button takes the place of the bar, 18 px tall: its extra height is laid out over the
  // pane's padding both sides, so nothing on the page moves - menu/pixelstyle.ts: 48 px, 40 px in
  // a landscape phone)
  return out.join('\n') + `
#bootbar .tapslot { display: flex; flex-direction: column; height: 18px; }
#bootbar .tapbtn { margin: -15px 0; letter-spacing: .02em; }
@media (max-height: 500px) { #bootbar .tapbtn { min-height: 40px; margin: -11px 0;
  padding-block: 8px; } }
`;
}

/**
 * Puts the button into a parent: the menu's button, its press and its sound.
 * @param menu the menu context
 * @param parent where it goes
 * @param onTap what it does, after the press blink
 * @returns the button
 */
export function addTapButton(menu: MenuCtx, parent: HTMLElement, onTap: () => void):
  HTMLButtonElement {
  // (no ghost-click wait: this is the tap the page has been waiting for)
  menu.openedAt = 0;
  return addButton(menu, parent, 'TAP TO START', onTap, 'go tapbtn');
}
