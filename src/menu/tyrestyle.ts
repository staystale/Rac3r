// menu/tyrestyle.ts - THE TYRE SCREEN'S LAYOUT STYLE (?tyrescreens): two bands (top: figures,
// bottom: buttons) over the scene, in the menu's own faces and colours (menu/pixelstyle.ts); its
// buttons are the menu's own buttons (menu/widgets.ts addButton), only sized to the bands. Written
// into the page once.

// px: the buttons' least height in the bands (portrait, landscape); the touch rule is 30 px
export const BUTTON_PX = { tall: 42, wide: 34 };
// px: how far in from the left edge the landscape bands keep their words (the phone's notch)
export const NOTCH_PX = 44;

// px: a portrait screen lower than this (a phone browser with its bars showing) gets the tight
// bands, so the scene between them keeps its room
const SHORT_PX = 780;

/**
 * The bands' shape for the screen as it is now.
 * @param isTall portrait
 * @returns the class names
 */
export const shapeOf = (isTall: boolean): string => (!isTall ? 'wide'
  : innerHeight < SHORT_PX ? 'tall short' : 'tall');

/**
 * The free band for the scene: between the bands upright, and right of the top band's column and
 * above the bottom band on its side (?tyresimple).
 * @param top the top band
 * @param bottom the bottom band
 * @returns the band, css px
 */
export function sceneRectOf(top: HTMLElement, bottom: HTMLElement): DOMRect {
  const above = top.getBoundingClientRect(), below = bottom.getBoundingClientRect();
  if (above.width < innerWidth - 1) {
    return new DOMRect(above.right, 0, innerWidth - above.right, Math.max(1, below.top));
  }
  return new DOMRect(0, above.bottom, innerWidth, Math.max(1, below.top - above.bottom));
}

const TYRE_CSS = `
#menu .tfloor { position: fixed; left: 0; top: 0; z-index: 0; pointer-events: auto;
  image-rendering: pixelated; }
#menu .tflash { position: fixed; left: 0; top: 0; z-index: 2; pointer-events: none;
  image-rendering: pixelated; }
#menu .tflash[hidden] { display: none; }
#menu .tpn { position: fixed; left: 0; right: 0; z-index: 3; box-sizing: border-box;
  background: rgba(12,11,16,.95); border: 2px solid #000; box-shadow: inset 0 0 0 2px #3a2018;
  pointer-events: auto; font-family: R3Head, monospace; text-transform: none; }
#menu .tpn.top { top: 0; padding: max(10px, env(safe-area-inset-top, 0px)) 12px 10px; }
#menu .tpn.bot { bottom: 0; padding: 9px 12px max(12px, env(safe-area-inset-bottom, 0px));
  display: grid; gap: 8px; }
#menu .tpn.wide.top { padding: 8px 14px 7px max(${NOTCH_PX}px, env(safe-area-inset-left, 0px));
  display: grid; grid-template-columns: 216px 1fr 172px; gap: 16px; }
#menu .tpn.wide.bot { padding: 7px 14px 9px max(${NOTCH_PX}px, env(safe-area-inset-left, 0px));
  gap: 7px; }
#menu .tpn .s { font: 400 18px/1.05 R3Small, monospace; color: #b3a39b; letter-spacing: .02em; }
#menu .tpn .hd { display: flex; justify-content: space-between; gap: 8px; align-items: baseline; }
#menu .tpn .ttl { font: 400 11px R3Title, monospace; color: #ff4a1a; text-shadow: 2px 2px 0 #000; }
#menu .tpn .gold { color: #ffd23a; }
#menu .tpn .hd .for { flex: 1; }
#menu .tpn .nm { display: flex; align-items: center; gap: 8px; margin: 8px 0 3px; font-weight: 700;
  font-size: 18px; line-height: 1.1; }
#menu .tpn .br { font-size: 12px; padding: 3px 6px; color: #0c0b10; white-space: nowrap; }
#menu .tpn .for { color: #4fd8ff; }
#menu .tpn .oncar .set { white-space: nowrap; }
#menu .tpn .bars { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 14px; }
#menu .tpn .bar { display: grid; grid-template-columns: 1fr auto; gap: 1px 4px;
  align-items: baseline; }
#menu .tpn .bar .l, #menu .tpn .bar .v { font: 400 18px/1 R3Small, monospace; color: #f6eee6; }
#menu .tpn .bar.best .l { color: #4fd8ff; }
#menu .tpn .trk { grid-column: 1 / 3; height: 9px; background: #241c23; border: 1px solid #000;
  position: relative; }
#menu .tpn .trk i { position: absolute; left: 0; top: 0; bottom: 0; }
#menu .tpn .trk b { position: absolute; top: -3px; bottom: -3px; width: 3px; margin-left: -1px;
  background: #f6eee6; outline: 1px solid #000; }
#menu .tpn .fx { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin-top: 9px; }
#menu .tpn .fx div { border-left: 2px solid #3a2018; padding-left: 6px; }
#menu .tpn .fx .s { display: block; font-size: 16px; }
#menu .tpn .fx b { font-size: 12px; display: block; line-height: 1.3; }
#menu .tpn .up { color: #4fd8ff; } #menu .tpn .dn { color: #ff6a5a; }
#menu .tpn .eq { color: #b3a39b; }
#menu .tpn.wide .nm { margin: 6px 0 2px; font-size: 12px; white-space: nowrap; gap: 6px; }
#menu .tpn.wide .br { font-size: 10px; }
#menu .tpn.wide .ttl { font-size: 8px; white-space: nowrap; }
#menu .tpn.wide .hd .s { font-size: 16px; white-space: nowrap; }
#menu .tpn.wide .hd { gap: 0 6px; flex-wrap: wrap; }
#menu .tpn.wide .hd .ttl { flex: 1; }
#menu .tpn.wide .hd .for { order: 3; flex: 1 0 100%; white-space: normal; font-size: 15px; }
#menu .tpn.wide .bars { grid-template-columns: 1fr 1fr 1fr; gap: 3px 14px; align-content: center; }
#menu .tpn.wide .fx { grid-template-columns: 1fr; gap: 2px; margin: 0; align-content: center; }
#menu .tpn.wide .fx div { display: flex; justify-content: space-between; gap: 6px;
  align-items: baseline; }
#menu .tpn button { text-align: center; font-size: 13px; min-height: ${BUTTON_PX.tall}px;
  padding: 0 6px; min-width: 0;
  letter-spacing: .02em; }
#menu .tpn.wide button { font-size: 12px; min-height: ${BUTTON_PX.wide}px; padding: 0 4px; }
#menu .tpn button.go { font-size: 15px; }
#menu .tpn.wide button.go { font-size: 13px; }
#menu .tpn .row { display: flex; gap: 8px; flex-wrap: nowrap; }
#menu .tpn .row > * { flex: 1; }
#menu .tpn .row button { white-space: nowrap; }
#menu .tpn .tabs button { font-size: 10px; padding: 0 2px; }
#menu .tpn.wide .row { gap: 6px; align-items: center; }
#menu .tpn .cond { display: grid; grid-template-columns: repeat(9, minmax(0, 1fr)); gap: 4px; }
#menu .tpn.tall .cond { grid-template-columns: repeat(5, minmax(0, 1fr)); }
#menu .tpn.tall .cond > :first-child { grid-column: span 2; }
#menu .tpn .cond button { padding: 0; font: 400 15px/1 R3Small, monospace; letter-spacing: 0;
  border-bottom: 5px solid var(--c, #000); }
#menu .tpn.wide .cond button { font-size: 15px; }
#menu .tpn .st { display: flex; align-items: center; gap: 6px; background: #17141b;
  box-shadow: inset 0 0 0 2px #3a2018; padding: 3px; }
#menu .tpn .st button { flex: 0 0 48px; font-size: 18px; }
#menu .tpn .st > div { flex: 1; text-align: center; min-width: 0; font-size: 14px;
  line-height: 1.15; }
#menu .tpn.wide .st { gap: 2px; }
#menu .tpn.wide .st button { flex: 0 0 36px; }
#menu .tpn.wide .st > div { font-size: 11px; overflow: hidden; white-space: nowrap; }
#menu .tpn .st .s { font-size: 16px; }
/* a short portrait screen: three columns of bars, one-line steppers, lower buttons */
#menu .tpn.short.top { padding: max(7px, env(safe-area-inset-top, 0px)) 12px 7px; }
#menu .tpn.short .nm { margin: 5px 0 1px; font-size: 16px; }
#menu .tpn.short .note { display: none; }
#menu .tpn.short .bars { grid-template-columns: 1fr 1fr 1fr; gap: 2px 12px; }
#menu .tpn.short .bar .l, #menu .tpn.short .bar .v { font-size: 16px; }
#menu .tpn.short .trk { height: 8px; }
#menu .tpn.short .fx { margin-top: 6px; }
#menu .tpn.short.bot { gap: 5px; padding: 7px 12px max(8px, env(safe-area-inset-bottom, 0px)); }
#menu .tpn.short button { min-height: 33px; }
#menu .tpn.short .cond button { min-height: 31px; border-bottom-width: 4px; }
#menu .tpn.short .st { padding: 2px; }
#menu .tpn.short .st br { display: none; }
#menu .tpn.short .st > div { font-size: 13px; white-space: nowrap; }
#menu .tpn.short .st .s { margin-right: 8px; }
/* a tap zone over a car or a stack shows NOTHING: not at rest, not while pressed (the menu
   button's blue press face is for buttons) */
#menu .htap.tytap { min-height: 0; -webkit-tap-highlight-color: transparent; }
#menu .htap.tytap:hover, #menu .htap.tytap:focus, #menu .htap.tytap:active,
#menu .htap.tytap.hit { background: transparent; box-shadow: none; animation: none;
  filter: none; outline: none; }
/* only the keyboard sees where the focus is: a thin white outline */
#menu .htap.tytap:focus-visible { outline: 1px solid #fff; }
`;

let isStyled = false;

/** Puts the tyre screen's style into the page once. */
export function ensureTyreStyle(): void {
  if (isStyled) return;
  isStyled = true;
  const style = document.createElement('style');
  style.textContent = TYRE_CSS;
  document.head.appendChild(style);
}
