// menu/loadscreen.ts - THE LOADING SCREEN's picture (the flow is game/loading.ts):
// the track's name and a bar, in the menu's look - its pane (near-black, a 2 px black edge, the
// burnt-brown inner line, the hard shadow), its title face and ember red for the name, the side
// note face for LOADING, and a bar as the setup's (the well colour, the inner line) filled in the
// menu's ember accent; when the work is done the bar turns the press's electric blue and blinks
// twice, as a pressed button does. DOM, as the menu: it is up while the canvas is not drawn, and it
// takes every tap and touch so none reaches the world below.
// THE BOOT BAR (game/bootbar.ts) is the same screen put up by the page itself
// (index.html #bootbar: its look copied there in plain CSS, as the code has not loaded yet), driven
// from here once the code runs: the bar, its blue flash and the fade are this screen's.
import { MENU_FACES, PRESS_BLINK_CSS, PRESS_BLINK_MS } from './pixelstyle.ts';
import { MENU_COL } from './palette.ts';
import { pickLoadTip } from './loadtips.ts';

// ms the screen takes to fade out over the fly-in's first frames
const FADE_MS = 250;
// the bar done: the press's electric blue (pixelstyle.ts ZAP's shades), a light top line and a dark
// bottom one - ZAP's own bevel is for a button's height and reads pale on a 14 px bar
const BAR_DONE = 'linear-gradient(180deg, #8ff2ff 0 2px, #35c4ff 2px calc(100% - 3px), '
  + '#1e8cff calc(100% - 3px) calc(100% - 1px), #0e3aa8 calc(100% - 1px))';
// the screens this sheet drives: the loading screen and the page's boot bar (its look: index.html)
const SCREENS = ':is(#loadscreen, #bootbar)';

const LOOK_CSS = `
#loadscreen { position: fixed; inset: 0; z-index: 25; display: flex; align-items: center;
  justify-content: center; background: #101116; touch-action: none; pointer-events: auto; }
#loadscreen .pane { width: min(440px, calc(100% - 48px)); padding: 16px; display: flex;
  flex-direction: column; gap: 12px; background: rgba(12,11,16,.95); border: 2px solid #000;
  box-shadow: inset 0 0 0 2px #3a2018, 6px 6px 0 rgba(0,0,0,.6); }
#loadscreen .what { font-family: R3Small, monospace; font-size: 18px; color: ${MENU_COL.dim};
  letter-spacing: .02em; }
#loadscreen .name { font-family: R3Title, monospace; font-size: clamp(14px, 4.2vw, 22px);
  line-height: 1.35; letter-spacing: .02em; color: #ff4a1a; overflow-wrap: anywhere;
  text-shadow: 2px 2px 0 #000, 3px 3px 0 #5a2f1c; text-transform: uppercase; }
#loadscreen .tip { font-family: R3Small, monospace; font-size: 16px; line-height: 1.35;
  letter-spacing: .02em; color: ${MENU_COL.fg}; overflow-wrap: anywhere; }
#loadscreen .well { height: 18px; background: ${MENU_COL.well}; border: 2px solid #000;
  box-shadow: inset 0 0 0 2px #3a2018; overflow: hidden; }
#loadscreen .fill { height: 100%; background: ${MENU_COL.accent}; transform-origin: 0 50%;
  transform: scaleX(0); will-change: transform; }
`;

const STATE_CSS = `
${SCREENS} { opacity: 1; transition: opacity ${FADE_MS}ms linear; }
${SCREENS}.fading { opacity: 0; pointer-events: none; }
${SCREENS}.gone { display: none; }
${SCREENS} .fill.done { background: ${BAR_DONE};
  animation: r3blink ${PRESS_BLINK_MS}ms steps(1, end) 1; }
${PRESS_BLINK_CSS}
`;

/** The loading screen's controls. */
export interface LoadScreen {
  show: (name: string) => void;
  progress: (share: number, overMs: number, curve?: string, from?: number) => void;
  flash: () => void;
  hide: () => void;
}

let isStyled = false;

/** Adds the screens' style sheet to the page, once (the faces, the look, the states). */
function addScreenStyle(): void {
  if (isStyled) return;
  isStyled = true;
  const style = document.createElement('style');
  style.textContent = MENU_FACES + LOOK_CSS + STATE_CSS;
  document.head.appendChild(style);
}

/**
 * Stops a tap or touch on the screen reaching anything under it (the world, the boot tap).
 * @param event the event
 */
function swallow(event: Event): void {
  // (the TAP TO START button on the boot screen takes its own touch, or its click
  // would never come; it still reaches nothing under the screen)
  const target = event.target as Element | null;
  if (target?.closest?.('.tapbtn')) {
    event.stopPropagation();
    return;
  }
  event.preventDefault();
  event.stopPropagation();
}

/**
 * The controls of a screen's element (the pane, the name, the bar inside it); every tap and touch
 * on it is swallowed from now on.
 * @param root the screen
 * @returns show, progress, flash and hide
 */
function controlScreen(root: HTMLElement): LoadScreen {
  for (const kind of ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'click'])
    root.addEventListener(kind, swallow, { passive: false });
  const nameEl = root.querySelector('.name') as HTMLElement;
  const fill = root.querySelector('.fill') as HTMLElement;
  const tipEl = root.querySelector('.tip') as HTMLElement | null;
  let fadeTimer = 0;
  return {
    show(name: string) {
      clearTimeout(fadeTimer);
      nameEl.textContent = name;
      if (tipEl) tipEl.textContent = pickLoadTip();
      fill.className = 'fill';
      fill.style.transition = 'none';
      fill.style.transform = 'scaleX(0)';
      root.className = '';
      // (the empty bar laid out now, so the first progress eases from it)
      void fill.offsetWidth;
    },
    // the bar eases to share (0..1) over overMs on the compositor, so it moves while a long
    // piece of work holds the page (?loadall: straight lines, a timing curve of its own)
    progress(share: number, overMs: number, curve = 'ease-out', from?: number) {
      if (from !== undefined) {
        // (the line's start set here, not read from a transition still running: after a long task
        // the page's own value of it was behind the screen's, and the bar stepped back)
        fill.style.transition = 'none';
        fill.style.transform = `scaleX(${Math.max(0, Math.min(1, from))})`;
        void fill.offsetWidth;
      }
      // (a piecewise linear() curve needs a newer browser: a plain straight line without it)
      const usable = !curve.startsWith('linear(')
        || CSS.supports('transition-timing-function', curve) ? curve : 'linear';
      fill.style.transition = `transform ${Math.max(0, Math.round(overMs))}ms ${usable}`;
      fill.style.transform = `scaleX(${Math.max(0, Math.min(1, share))})`;
    },
    // the bar full and done: the press's blue and its two blinks (PRESS_BLINK_MS)
    flash() {
      fill.style.transition = 'none';
      fill.style.transform = 'scaleX(1)';
      fill.className = 'fill done';
    },
    hide() {
      root.className = 'fading';
      fadeTimer = window.setTimeout(() => { root.className = 'gone'; }, FADE_MS);
    },
  };
}

/**
 * Builds the screen once (hidden): its style, the pane, the name and the bar.
 * @returns show (at once, the bar empty), progress, flash (the bar done: blue, two blinks) and
 *   hide (a short fade)
 */
export function createLoadScreen(): LoadScreen {
  addScreenStyle();
  const root = document.createElement('div');
  root.id = 'loadscreen';
  root.className = 'gone';
  root.innerHTML = '<div class="pane"><div class="what">LOADING</div><div class="name"></div>'
    + '<div class="well"><div class="fill"></div></div>'
    + '<div class="tip"></div></div>';
  document.body.appendChild(root);
  return controlScreen(root);
}

/**
 * The page's boot bar (index.html #bootbar, up since the first paint), driven as
 * this screen from here on; its bar left where the page set it.
 * @returns its controls (show is not for it), or null when the page put none up
 */
export function takeBootScreen(): LoadScreen | null {
  const root = document.getElementById('bootbar');
  if (!root) return null;
  addScreenStyle();
  return controlScreen(root);
}
