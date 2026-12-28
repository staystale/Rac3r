// menu/whstyle.ts - THE WAREHOUSE'S STYLE (?tyrewarehouse): what the tyre screen's own style
// (menu/tyrestyle.ts) does not have - the scrolling floor box, the stacks' and brand names' places,
// the car button in the head, the eight class buttons in one row, the question. Written into the
// page once.

const WAREHOUSE_CSS = `
#menu .whbox { position: fixed; left: 0; right: 0; z-index: 1; pointer-events: auto;
  overflow-y: auto; overflow-x: hidden; overscroll-behavior: contain;
  background: #2c2a31; scrollbar-width: none;
  -webkit-overflow-scrolling: touch; touch-action: pan-y; }
#menu .whbox::-webkit-scrollbar { display: none; }
#menu .whcontent { position: relative; }
#menu .whtile { position: absolute; left: 0; image-rendering: pixelated; pointer-events: none; }
#menu .whpick { position: absolute; pointer-events: none; }
#menu .whpick[hidden] { display: none; }
#menu .whstk { position: absolute; padding: 0; min-height: 0; border: 0; background: none;
  box-shadow: none; -webkit-tap-highlight-color: transparent; cursor: pointer; }
#menu .whstk:active, #menu .whstk:hover { background: none; box-shadow: none; filter: none;
  animation: none; }
#menu .whstk:focus-visible { outline: 1px solid #fff; }
#menu .whtape { position: absolute; font: 400 14px/15px R3Small, monospace; color: #0c0b10;
  white-space: nowrap; overflow: hidden; pointer-events: none; letter-spacing: 0;
  padding-left: 2px; box-sizing: border-box; }
#menu .whtape.fade { opacity: .35; }
#menu .whoncar { position: absolute; font: 400 13px/1 R3Small, monospace; color: #4fd8ff;
  text-align: center; pointer-events: none; background: rgba(12,11,16,.85); }
#menu .whsold { position: absolute; font: 400 14px/1 R3Small, monospace; color: #ff6a5a;
  text-align: center; pointer-events: none; }
#menu .tpn .hd button.car { min-height: 30px; font: 400 15px/1 R3Small, monospace;
  padding: 0 8px; flex: 0 1 auto; white-space: nowrap; }
#menu .tpn .hd button.car[disabled] { opacity: 1; }
#menu .tpn.bot { grid-template-columns: minmax(0, 1fr); }
#menu .tpn .row > * { min-width: 0; }
#menu .tpn .cond.wh { grid-template-columns: repeat(8, minmax(0, 1fr)); }
#menu .tpn.tall .cond.wh > :first-child { grid-column: auto; }
#menu .tpn .cond.wh button { font-size: 13px; }
#menu .tpn .st button { flex: 0 0 38px; }
#menu .tpn .st > div { font-size: 13px; white-space: nowrap; overflow: hidden; }
#menu .tpn .row > .usedbtn { flex: 0 0 100px; font-size: 11px; padding: 0 2px; }
#menu .tpn.wide .row > .usedbtn { flex: 0 0 108px; }
#menu .tpn .row > .carbtn { flex: 0 0 128px; font-size: 10px; padding: 0 2px; white-space: nowrap;
  overflow: hidden; }
#menu .tpn .row > .carbtn[disabled] { opacity: 1; }
#menu .whask { position: fixed; inset: 0; z-index: 6; pointer-events: auto; display: flex;
  align-items: center; justify-content: center; background: rgba(0,0,0,.6); padding: 0 16px; }
#menu .whask .box { background: rgba(12,11,16,.98); border: 2px solid #000;
  box-shadow: inset 0 0 0 2px #3a2018; padding: 14px; max-width: 360px; width: 100%;
  display: grid; gap: 12px; }
#menu .whask .words { font: 400 18px/1.2 R3Small, monospace; color: #f6eee6; }
#menu .whask .words b { color: #ffd23a; font-weight: 400; }
`;

let isStyled = false;

/** Puts the warehouse's style into the page once. */
export function ensureWarehouseStyle(): void {
  if (isStyled) return;
  isStyled = true;
  const style = document.createElement('style');
  style.textContent = WAREHOUSE_CSS;
  document.head.appendChild(style);
}
