// menu/tysimplestyle.ts - THE SIMPLE TYRE SCREEN'S LAYOUT STYLE (?tyresimple): written into the
// page once, after menu/tyrestyle.ts (the faces, the panel and the button sizes it sets stay).
// Upright: the top band over the scene, the bottom band under it. On its side: the top band is a
// column down the left (the notch's side), the bottom band runs along the foot of the rest, and
// the scene fills what is left. Boxes are the garage's own: near-black, a burnt-brown inner line.
import { NOTCH_PX } from './tyrestyle.ts';

// px: the least a button is tall on this screen (the buttons are tapped again and again)
export const SIMPLE_BUTTON_PX = 44;
// px: the width of the left column on its side (the notch's room comes out of it)
export const SIDE_COLUMN_PX = 380;

const SIMPLE_CSS = `
#menu .tpn.sx.top { padding: max(10px, env(safe-area-inset-top, 0px)) 12px 8px; }
#menu .tpn.sx.bot { gap: 5px; padding: 7px 12px max(9px, env(safe-area-inset-bottom, 0px)); }
#menu .tpn.sxw.top { right: auto; bottom: 0; width: ${SIDE_COLUMN_PX}px; overflow: hidden;
  padding: 8px 10px 8px max(${NOTCH_PX}px, env(safe-area-inset-left, 0px)); display: block; }
#menu .tpn.sxw.bot { left: ${SIDE_COLUMN_PX}px; padding: 7px 12px 9px 10px; }
#menu .tpn.sx .sh { display: flex; justify-content: space-between; align-items: baseline;
  margin-bottom: 5px; }
#menu .tpn.sx .boxes { display: grid; gap: 5px; grid-template-columns: minmax(0, 1fr); }
#menu .tpn.sx .wm { margin-top: 5px; }
#menu .tpn.sx .mny { display: flex; gap: 8px; }
#menu .tpn.sxt .sh { height: 0; margin: 0; }
#menu .tpn.sxt .sh .ttl { display: none; }
#menu .tpn.sxt .mny { position: absolute; top: 100%; right: 10px; margin-top: 6px; z-index: 3;
  background: rgba(12,11,16,.85); padding: 1px 6px; white-space: nowrap; pointer-events: none; }
#menu .tpn.sxt.sheeted .mny { display: none; }
#menu .tpn.sxt .ct, #menu .tpn.sxt .cg { display: none; }
#menu .tpn.sxw .chips { display: none; }
#menu .tpn .chips { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 4px;
  margin-top: 3px; }
#menu .tpn .cp { border-left: 2px solid #3a2018; padding: 0 0 0 5px; min-width: 0; }
#menu .tpn .cp .l { display: block; font: 400 14px/1 R3Small, monospace; color: #b3a39b; }
#menu .tpn .cp b { font: 400 18px/1.1 R3Small, monospace; white-space: nowrap; }
#menu .tpn .cp b.eq { color: #f6eee6; }
#menu .tpn .cp b i { font-style: normal; font-size: 14px; margin-left: 4px; }
#menu .tpn .sn .fw { margin-left: auto; min-width: 0; overflow: hidden; text-overflow: ellipsis;
  white-space: nowrap; font-size: 16px; }
#menu .tpn.sxw .sn { flex-wrap: wrap; }
#menu .tpn.sxw .sn .fw { flex: 1 0 100%; margin-left: 0; }
#menu .tpn .box { background: #17141b; box-shadow: inset 0 0 0 2px #3a2018; padding: 5px 9px 4px; }
#menu .tpn .box { min-width: 0; overflow: hidden; }
#menu .tpn .bh .s { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
#menu .tpn .box.oncar { border-left: 5px solid #ff5a1a; }
#menu .tpn .bh { display: flex; justify-content: space-between; align-items: baseline; gap: 8px;
  font: 400 16px/1.1 R3Small, monospace; color: #b3a39b; white-space: nowrap; }
#menu .tpn .bh .up .s { margin-left: 6px; color: #b3a39b; }
#menu .tpn .sn { display: flex; align-items: center; gap: 8px; margin: 3px 0 2px; font-weight: 700;
  font-size: 17px; line-height: 1.1; }
#menu .tpn .sn .tn { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
#menu .tpn .oncar .sn { font-size: 18px; }
#menu .tpn .sn .s { margin-left: auto; white-space: nowrap; }
#menu .tpn .oncar .for { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
#menu .tpn .ct, #menu .tpn .cr { display: grid; grid-template-columns: 1fr 74px 96px; gap: 6px;
  align-items: baseline; }
#menu .tpn .ct { margin-top: 1px; }
#menu .tpn .ct .c { font: 400 14px/1 R3Small, monospace; color: #b3a39b; text-align: right; }
#menu .tpn .cr { font: 400 18px/1.05 R3Small, monospace; height: 19px; }
#menu .tpn .cr .l { color: #f6eee6; white-space: nowrap; }
#menu .tpn .cr .c { text-align: right; color: #b3a39b; white-space: nowrap; }
#menu .tpn .cr b { text-align: right; font: 400 18px/1.05 R3Small, monospace; white-space: nowrap; }
#menu .tpn .cr b.eq { color: #f6eee6; }
#menu .tpn .cr b i { font-style: normal; font-size: 14px; margin-left: 5px; }
#menu .tpn.sx button { min-height: ${SIMPLE_BUTTON_PX}px; font-size: 13px; padding: 0 6px;
  letter-spacing: .02em; text-align: center; min-width: 0; }
#menu .tpn.sx button .s { display: block; font-size: 15px; line-height: 1; }
#menu .tpn.sx button.on .s { color: #1a0604; }
#menu .tpn.sx .row { display: flex; gap: 6px; flex-wrap: nowrap; }
#menu .tpn.sx .row > * { flex: 1; }
#menu .tpn.sx .row button { white-space: nowrap; }
#menu .tpn.sx .row .arrow { flex: 0 0 48px; font-size: 18px; padding: 0; }
#menu .tpn.sx .views button:not(.arrow) { flex: 1; }
#menu .tpn.sx .views button:nth-child(2) { flex: 1.3; }
#menu .tpn.sx button.main { min-height: 46px; font-size: 16px; }
#menu .tpn.sxw .row.last button.main { flex: 1.5; min-height: ${SIMPLE_BUTTON_PX}px;
  font-size: 15px; }
#menu .tpn.sx .wmrow { display: flex; gap: 6px; align-items: center; }
#menu .tpn.sx .wmrow .wml { flex: 0 0 76px; font: 400 16px/1.05 R3Small, monospace;
  color: #f6eee6; }
#menu .tpn.sx .wmrow .wml .s { color: #b3a39b; font-size: 14px; }
#menu .tpn.sx .wmrow button { flex: 1; line-height: 1.1; }
#menu .tpn.sx .wmrow button.wide { flex: 1 1 100%; }
#menu .tpn.sheet { z-index: 4; overflow: auto; background: rgba(12,11,16,.98); padding: 8px 12px; }
#menu .tpn.sheet[hidden] { display: none; }
#menu .tpn.sheet .cond { display: grid; gap: 6px;
  grid-template-columns: repeat(3, minmax(0, 1fr)); }
#menu .tpn.sheet.sxw .cond { grid-template-columns: repeat(5, minmax(0, 1fr)); }
#menu .tpn.sheet .cond button { border-bottom: 5px solid var(--c, #000); font: 400 16px/1 R3Small,
  monospace; letter-spacing: 0; padding: 0; }
#menu .tpn.sheet .st { margin-top: 6px; }
#menu .tpn.sheet .bars { margin-top: 6px; }
#menu .tpn.sheet .facts { margin-top: 6px; }
`;

let isStyled = false;

/** Puts the simple tyre screen's style into the page once. */
export function ensureSimpleStyle(): void {
  if (isStyled) return;
  isStyled = true;
  const style = document.createElement('style');
  style.textContent = SIMPLE_CSS;
  document.head.appendChild(style);
}
