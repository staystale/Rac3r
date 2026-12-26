// menu.mjs - puts the game's REAL menu sheets (src/menu/style.ts + pixelstyle.ts) on a mock page.
import { CSS } from '/src/menu/style.ts';
import { MENU_PIXEL_CSS } from '/src/menu/pixelstyle.ts';

/** Adds the sheets, the page's own small extras, and an empty #menu.hub; returns the menu. */
export function startMenu(extraCss) {
  const style = document.createElement('style');
  style.textContent = CSS + MENU_PIXEL_CSS + 'html,body{margin:0;height:100%;background:#2a3a22;'
    + 'overflow:hidden}body{background:linear-gradient(#35502a,#243a1e)}' + extraCss;
  document.head.appendChild(style);
  const menu = document.createElement('div');
  menu.id = 'menu'; menu.className = 'hub';
  document.body.appendChild(menu);
  return menu;
}
export const el = (parent, tag, html = '', cls = '') => {
  const node = document.createElement(tag); node.innerHTML = html;
  if (cls) node.className = cls; parent.appendChild(node); return node;
};
