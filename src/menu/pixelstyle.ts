// menu/pixelstyle.ts - THE PIXEL MENU STYLE (passed 11-03, after the owner's mockup rounds:
// claude.ai artifact "RAC3R Menu Redesign"). Laid over menu/style.ts's sheet, so every screen
// takes it without its own code changing:
//   LOGO     the owner's own image (assets/logo.jpg, "A DRIVING SANDBOX" under it) on the main menu
//   COLOURS  the logo's: near-black panes, ember red to orange for actions, burnt brown edges,
//            ember for what is locked in, electric blue (the 3) for a press
//   SHADING  no smooth gradients: buttons are PIXEL-ART shaded - a flat middle the words sit on, a
//            light top-left bevel, a dark bottom-right, 2 px checker dither where shades meet, a
//            few highlight pixels
//   TYPE     headers + buttons Silkscreen, titles Press Start 2P, small text and stats VT323
//            (bigger: it reads small); ONE SET OF DIGITS - every face takes Silkscreen's 0-9
//            (unicode-range), so a 4 is always the same 4; every % is Press Start 2P's,
//            the clearest (owner: the small face's % was hard to read)
//   PRESS    a pressed button turns electric blue and blinks twice before it acts (owner 11-03)
// The fonts ship with the game (assets/fonts, SIL Open Font License).

import { MENU_COL } from './palette.ts';

const FONT = 'assets/fonts/';

// ms a press blinks (twice) before it acts: a menu button (widgets.ts), the loading bar when done
export const PRESS_BLINK_MS = 160;
// the press's two blinks
export const PRESS_BLINK_CSS = `@keyframes r3blink { 0% { filter: brightness(1.9); }
  25% { filter: none; } 50% { filter: brightness(1.9); } 75% { filter: none; } }`;

// each family: its own face for everything but 0-9, Silkscreen's digits for 0-9 (the loading
// screen, menu/loadscreen.ts, takes them too: it can show before the menu has)
export const MENU_FACES = `
@font-face { font-family: R3Digits; src: url(${FONT}silkscreen-700.woff2) format("woff2");
  unicode-range: U+0030-0039; font-display: swap; }
@font-face { font-family: R3Small; src: url(${FONT}silkscreen-700.woff2) format("woff2");
  unicode-range: U+0030-0039; size-adjust: 72%; font-display: swap; }
@font-face { font-family: R3Small; src: url(${FONT}vt323.woff2) format("woff2");
  unicode-range: U+0000-0024, U+0026-002F, U+003A-FFFF; font-display: swap; }
@font-face { font-family: R3Head; src: url(${FONT}silkscreen-700.woff2) format("woff2");
  font-weight: 700; unicode-range: U+0000-0024, U+0026-FFFF; font-display: swap; }
@font-face { font-family: R3Head; src: url(${FONT}silkscreen-400.woff2) format("woff2");
  font-weight: 400; unicode-range: U+0000-0024, U+0026-FFFF; font-display: swap; }
@font-face { font-family: R3Title; src: url(${FONT}silkscreen-700.woff2) format("woff2");
  unicode-range: U+0030-0039; font-display: swap; }
@font-face { font-family: R3Title; src: url(${FONT}press-start-2p.woff2) format("woff2");
  unicode-range: U+0000-0024, U+0026-002F, U+003A-FFFF; font-display: swap; }
/* every % is Press Start 2P's (declared last, so it wins U+0025 over the faces above) */
@font-face { font-family: R3Small; src: url(${FONT}press-start-2p.woff2) format("woff2");
  unicode-range: U+0025; size-adjust: 62%; font-weight: 100 900; font-display: swap; }
@font-face { font-family: R3Head; src: url(${FONT}press-start-2p.woff2) format("woff2");
  unicode-range: U+0025; size-adjust: 80%; font-weight: 100 900; font-display: swap; }
`;

// PIXEL-ART SHADES (hard bands + checker dither, no blending)
const CHECK = (col: string) => `conic-gradient(${col} 25%, transparent 0 50%, ${col} 0 75%, \
transparent 0)`;
const HOT = `linear-gradient(#ffe2b8, #ffe2b8) left 6px top 4px / 8px 2px no-repeat,
  linear-gradient(#ffe2b8, #ffe2b8) left 18px top 4px / 2px 2px no-repeat,
  linear-gradient(#ffc890, #ffc890) left 4px top 6px / 2px 4px no-repeat,
  ${CHECK('#ff8a3a')} left 0 top 8px / 4px 4px repeat-x,
  ${CHECK('#c8141c')} left 2px bottom 8px / 4px 4px repeat-x,
  linear-gradient(180deg, #ffb070 0 2px, #ff8a3a 2px 8px, #ff5a1a 8px calc(100% - 8px),
    #c8141c calc(100% - 8px) calc(100% - 2px), #7a0d16 calc(100% - 2px))`;
// the PRESS fill: electric blue, pixel-shaded (a pressed menu button)
const ZAP = `linear-gradient(#ffffff, #ffffff) left 4px top 3px / 6px 2px no-repeat,
  linear-gradient(#e0fdff, #e0fdff) left 3px top 5px / 2px 3px no-repeat,
  ${CHECK('#8ff2ff')} left 0 top 6px / 4px 4px repeat-x,
  ${CHECK('#1250d8')} left 2px bottom 6px / 4px 4px repeat-x,
  linear-gradient(180deg, #e0fdff 0 2px, #8ff2ff 2px 6px, #35c4ff 6px calc(100% - 6px),
    #1e8cff calc(100% - 6px) calc(100% - 2px), #0e3aa8 calc(100% - 2px))`;
const DULL = `linear-gradient(180deg, #3a2a2c 0 2px, #2c2128 2px calc(100% - 4px), \
#1a1418 calc(100% - 4px))`;

export const MENU_PIXEL_CSS = MENU_FACES + `
#menu { font-family: R3Head, ui-monospace, monospace; letter-spacing: .03em; color: #f6eee6; }
#menu .pane { background: rgba(12,11,16,.95); box-shadow: inset 0 0 0 2px #3a2018,
  6px 6px 0 rgba(0,0,0,.6); }
#menu h1 { font-family: R3Title, monospace; font-weight: 400; font-size: 22px;
  letter-spacing: .02em;
  color: #ff4a1a; text-shadow: 2px 2px 0 #000, 3px 3px 0 #5a2f1c; }
#menu h2 { font-family: R3Title, monospace; font-weight: 400; font-size: 15px;
  letter-spacing: .02em;
  line-height: 1.35; color: #ff4a1a; text-shadow: 2px 2px 0 #000; }
#menu .sub, #menu .k, #menu .card .k, #menu .cat .k, #menu .picker .val.car span,
#menu .test .ln { font-family: R3Small, monospace; font-weight: 400; font-size: 18px;
  letter-spacing: .02em; text-transform: none; opacity: 1; color: #b3a39b; }
#menu button { font-family: R3Head, monospace; font-weight: 700; font-size: 16px; color: #f6eee6;
  background: ${DULL}; box-shadow: inset 2px 0 0 #3a2a2c, inset -2px 0 0 #120e12, 4px 4px 0 #000;
  min-height: 48px; }
#menu button:active { box-shadow: inset 2px 0 0 #3a2a2c, inset -2px 0 0 #120e12, 2px 2px 0 #000; }
#menu button.go { background: ${HOT}; color: #1a0604; text-shadow: 1px 1px 0 #ffb070;
  box-shadow: inset 2px 0 0 #ff9a50, inset -2px 0 0 #a8121a, 4px 4px 0 #000; }
/* LOCKED IN (picked, chosen, toggled on): the ember look, like an action (owner 11-03); blue is
   only the press */
#menu button.on { background: ${HOT}; color: #1a0604; text-shadow: 1px 1px 0 #ffb070;
  box-shadow: inset 2px 0 0 #ff9a50, inset -2px 0 0 #a8121a, 4px 4px 0 #000; }
#menu .tag { font-family: R3Small, monospace; font-weight: 400; font-size: 16px; color: #ff3a2a; }
#menu .picker, #menu .test { background: #17141b; box-shadow: inset 0 0 0 2px #3a2018; }
#menu .picker .val { font-size: 14px; } #menu .picker .val.car { font-size: 17px; }
#menu .card .nm, #menu .cat .nm { font-size: 15px; }
#menu .grid .sect { grid-column: 1 / -1; font-family: R3Head, monospace; font-weight: 700;
  font-size: 15px; color: #ff7a2a; border-bottom: 2px solid #3a2018; padding: 8px 0 4px; }
#menu .cat .n { color: #ff7a2a; } #menu .cat.on .n { color: #1a0604; }
#menu .stats { font-family: R3Small, monospace; font-weight: 400; font-size: 20px; gap: 2px 12px;
  align-items: baseline; }
#menu .stats span { color: #b3a39b; }
#menu .stats b { font-family: R3Head, monospace; font-weight: 700; font-size: 14px; color: #fff; }
#menu .res, #menu .podium > div { font-family: R3Small, monospace; font-weight: 400;
  font-size: 18px; }
#menu .res .me { color: #4fd8ff; }
#menu .res .me.beat { background: #4fd8ff; color: #0c0b10; }
#menu .res .pen { color: #ff3a2a; }
#menu .res .adv { color: #ffc23a; }
#menu .podium .step { background: ${DULL}; color: #ff7a2a; font-family: R3Head, monospace; }
#menu .cat.passed .nm, #menu .cat.passed .k { color: #4fd8ff; }
/* orange rows (offer lists, the EVENTS rows): the second line in the button's own dark ink;
   a locked row keeps its grey */
#menu .cat.pick .k, #menu .cat.go:not(.is-locked) .k {
  color: ${MENU_COL.button.hot.ink}; opacity: 1; }
#menu .cat.pick .k, #menu .cat.go .k { white-space: pre-line; }
#menu .cat.go .tx .tag { display: block; margin: 0; font-size: 14px; }
/* Story's greyed-out rows and START: really grey, the reason bright enough to read */
#menu.hub button.go.is-locked, #menu.hub button.go.is-locked:active { opacity: 1;
  background: ${DULL}; color: #8a7d78; text-shadow: none;
  box-shadow: inset 2px 0 0 #3a2a2c, inset -2px 0 0 #120e12, 4px 4px 0 #000; }
#menu.hub button.go.is-locked .k { color: #8a7d78; }
#menu.hub button.go.is-locked .tag { color: ${MENU_COL.gold}; }
#menu .cat.go:not(.is-locked) .tx .tag { color: ${MENU_COL.button.hot.ink}; }
#menu .cat.pick .k { font-size: 14px; }
/* the rep an event opens at (menu/rowmark.ts): bottom right; gold until you have it */
#menu .cat .repmark { position: absolute; right: 12px; bottom: 14px;
  font: 400 14px/1 R3Small, monospace; color: inherit; text-shadow: none; }
#menu .cat .repside::after { content: ''; display: inline-block; width: 78px; height: 22px;
  vertical-align: top; }
/* (a low row is tall enough for the NEW ribbon over the mark) */
#menu .cat.reprow.newrow { min-height: 104px; }
#menu .cat.is-locked .repmark { bottom: 9px; }
#menu .cat .repmark.short { color: ${MENU_COL.gold}; }
/* the orange face's dark lower edge takes the bottom of a tall row: room for the last line */
#menu .cat.pick:not(.big) { padding-bottom: 16px; }
#menu .cat.pick .tx .tag { display: block; margin: 0; font-size: 14px;
  color: ${MENU_COL.button.hot.ink}; }
#menu .test .nm { color: #4fd8ff; } #menu .test .ln b { color: #ff7a2a; font-size: 15px; }
#menu .lift { background: #17141b; }
#menu .logo { display: block; width: 100%; max-width: 420px; height: auto; margin: 0 auto;
  image-rendering: auto; }
/* THE MAIN MENU: the logo in a box up top, the buttons in a box at the bottom, the demo race
   (the camera's car at the screen's middle) clear between them */
#menu .pane.mainmenu { background: none; box-shadow: none; border: 0; padding: 0;
  width: min(440px, calc(100% - 24px)); height: calc(100% - 24px); max-height: none;
  justify-content: space-between; overflow: visible; pointer-events: none; }
#menu .mainmenu .logobox, #menu .mainmenu .btns { pointer-events: auto;
  background: rgba(12,11,16,.95);
  border: 2px solid #000; box-shadow: inset 0 0 0 2px #3a2018, 6px 6px 0 rgba(0,0,0,.6); }
#menu .mainmenu .logobox { padding: 6px; background: #101116; }
#menu .mainmenu .btns { display: flex; flex-direction: column; gap: 10px; padding: 12px; }
/* landscape phones: every pane a finger's width in from the left edge (owner: "a bit close to the
   screen notch"), or the notch's own safe area if that is wider */
@media (max-height: 500px) and (orientation: landscape) {
  #menu { padding-left: max(44px, env(safe-area-inset-left, 0px));
    padding-right: env(safe-area-inset-right, 0px); }
}
/* landscape: the menu down the left side, clear of the camera's car at the middle */
@media (max-height: 500px) {
  #menu .pane.mainmenu { width: min(320px, 40vw); }
  /* one column, as in portrait (owner): a smaller logo and shorter buttons to fit the height */
  #menu .mainmenu .logo { max-height: 26vh; width: auto; }
  #menu .mainmenu .btns { gap: 6px; padding: 8px; }
  #menu .mainmenu .btns button { min-height: 40px; padding-block: 8px; }
}
#menu .tagline { display: none; }
#menu .selcar { font-size: 17px; color: #f6eee6; margin-top: -6px; }   /* setup: your car */
/* a picked (ember) card or row: its side line dark on the ember, not grey */
#menu button.on .k, #menu button.on .sub { color: #3a1006; }
/* PRESSED: electric blue at once, two blinks, then the button acts (widgets.ts addButton) */
#menu button:active, #menu button.hit { background: ${ZAP}; color: #031230; text-shadow: none;
  box-shadow: inset 2px 0 0 #9ff6ff, inset -2px 0 0 #1250d8, 2px 2px 0 #000; }
/* CHOSEN (the upgrade screen's level being looked at): the electric blue of the 3 */
#menu button.sel { background: ${ZAP}; color: #031230; text-shadow: none;
  box-shadow: inset 2px 0 0 #9ff6ff, inset -2px 0 0 #1250d8, 0 0 0 2px #35c4ff; }
#menu button.hit { animation: r3blink ${PRESS_BLINK_MS}ms steps(1, end) 1; }
${PRESS_BLINK_CSS}
/* a greyed-out button kept pressable (widgets.ts lockButton): the press shows
   nothing, as a :disabled one never did - its resting face back over the :active blue */
#menu button.is-locked:active { background: ${DULL}; color: #f6eee6; text-shadow: none;
  box-shadow: inset 2px 0 0 #3a2a2c, inset -2px 0 0 #120e12, 4px 4px 0 #000; }
#menu button.on.is-locked:active, #menu button.is-short:active { background: ${HOT}; color: #1a0604;
  text-shadow: 1px 1px 0 #ffb070;
  box-shadow: inset 2px 0 0 #ff9a50, inset -2px 0 0 #a8121a, 4px 4px 0 #000; }
/* REPAIR you are short for (menu/shortbutton.ts): it glows as ever, a press flickers it dark */
#menu button.is-short.is-dark, #menu button.is-short.is-dark:active { background: ${DULL};
  color: #ff3a2a; text-shadow: none;
  box-shadow: inset 2px 0 0 #3a2a2c, inset -2px 0 0 #120e12, 4px 4px 0 #000; }
/* the player's name field (menu/namefield.ts, ?names) and its line: red when turned down */
#menu .namein { flex: 1; min-width: 0; box-sizing: border-box; min-height: 44px; padding: 0 10px;
  font: 700 16px R3Head, monospace; letter-spacing: .06em; text-transform: uppercase;
  color: #f6eee6; background: #17141b; border: 2px solid #000; box-shadow: inset 0 0 0 2px #3a2018;
  outline: none; }
#menu .namein:focus { box-shadow: inset 0 0 0 2px #ff7a2a; }
#menu .namein.bad { box-shadow: inset 0 0 0 2px #ff3a2a; }
#menu .msg { font-family: R3Small, monospace; font-weight: 400; font-size: 18px;
  text-align: left; color: #ff3a2a; }
#menu .msg.ok { color: #4fd8ff; }
/* the old sheet spaced its letters wide; the pixel faces are wide already */
#menu button, #menu .cat .nm, #menu .card .nm, #menu .picker .val, #menu .picker .cap,
#menu .stats b, #menu .podium .step { letter-spacing: .02em; }
`;
