// game/bootbar.ts - THE BOOT BAR: the loading screen at the page's first
// load. The page puts it up before the code has loaded (index.html #bootbar: the pane, LOADING, the
// game's name, the bar) and eases the bar toward the code's share over the time the code took on
// this device the last time (or a guess), on the compositor, so it moves while the code downloads
// and while main.ts builds the world and the menu. When main.ts is done this takes the screen
// over (menu/loadscreen.ts takeBootScreen) and eases on through the rest of the menu's wait -
// its first frame drawn, then the fonts its text asked for - then the bar fills, flashes blue (two
// blinks) and, with the tap gate (the default), is replaced by ONE TAP TO START button and fades
// into the menu after the tap (game/tapstart.ts); without it the bar fades into the menu as the
// loading screen does (loading.ts flashThenHide). The logo
// and the track thumbnails are not waited for (the menu never has: MEASURED, holding for them made
// the menu later - tools/scratch/_bootbar.mjs, TODO.md). The menu race behind it runs as it would
// without it. Both stages' times are kept for the next load's pacing.
import { takeBootScreen } from '../menu/loadscreen.ts';
import { artReady } from '../menu/artcache.ts';
import { CREEP_SHARE, flashThenHide } from './loading.ts';
import { shared } from './state.ts';
import { askForTap } from './tapstart.ts';

// where the stages' times are kept between loads (index.html reads it before the code runs)
const STORE_KEY = 'rac3r.bootbar';
// ms the menu may take to be ready before the bar ends anyway: a font that never comes must not
// leave the screen up
const READY_MAX_MS = 8000;
// the code's share of the bar, and ms the menu's wait is thought to take, when the page set none
const CODE_SHARE_FALLBACK = 0.8;
const READY_FALLBACK_MS = 600;

// frames of the race behind the menu run under the loading bar before the tap gate holds it
// (measured: the first frame after the tap was a 2.3-2.8 s task at CPU x4 without them), and the
// ms the bar waits for them at the most
const WARM_FRAMES = 40, WARM_MAX_MS = 6000;

/**
 * Resolves once the warm-up frames have run (or WARM_MAX_MS, or the cap).
 * @param cap the ready cap
 * @returns the promise
 */
function warmed(cap: Promise<unknown>): Promise<unknown> {
  if (!shared.tapGate) return Promise.resolve();
  const done = new Promise<void>((resolve) => {
    const began = performance.now();
    const check = () => {
      if (shared.tapWarmFrames <= 0 || performance.now() - began > WARM_MAX_MS) resolve();
      else setTimeout(check, 50);
    };
    check();
  });
  return Promise.race([done, cap.then(() => undefined)]);
}

/**
 * Resolves after the next frame has been drawn (a task after it).
 * @returns the promise
 */
function nextFrameDrawn(): Promise<void> {
  return new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)));
}

/**
 * The menu ready: its first frame drawn, then the fonts its text asked for in it loaded (a font
 * that fails counts as done).
 * @returns resolves when ready
 */
function menuReady(): Promise<unknown> {
  return nextFrameDrawn().then(() => document.fonts.ready).catch(() => undefined);
}

/**
 * Keeps the two stages' times for the next load's pacing (nothing if storage is refused).
 * @param codeMs ms from the page opening to the code's work done
 * @param readyMs ms the menu then took to be ready
 */
function keepTimes(codeMs: number, readyMs: number): void {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({ codeMs: Math.round(codeMs),
      readyMs: Math.round(readyMs) }));
  } catch {
    // (paced by the guesses next time)
  }
}

/**
 * The code has run (main.ts, the menu shown or the boot tap up): the page's boot bar eases on
 * through the menu's wait, then fills, flashes and fades. Nothing when the page put no bar up.
 * @param hasMenu false with no menu (?menu=0, the test tools): the bar ends at once, over the boot
 *   tap
 */
export function endBootBar(hasMenu: boolean): void {
  const screen = takeBootScreen();
  if (!screen) return;
  const root = document.getElementById('bootbar')!;
  const codeMs = performance.now();
  const codeShare = Number(root.dataset.share) || CODE_SHARE_FALLBACK;
  const readyGuessMs = Number(root.dataset.readyMs) || READY_FALLBACK_MS;
  screen.progress(codeShare + (1 - codeShare) * CREEP_SHARE, readyGuessMs);
  const cap = new Promise((resolve) => setTimeout(resolve, READY_MAX_MS));
  // (the owner's design 12-07: the first load done, the screen asks for ONE tap before the menu and
  // its race start - the sound's first gesture, with nothing else running: a tap that lags was
  // the first button of the menu doing the audio's start-up on top of the race)
  if (hasMenu && shared.settings.tapGate !== '0') {
    shared.tapGate = true;
    shared.tapWarmFrames = WARM_FRAMES;
  }
  // (?picload: the hand-made pictures are read before the bar ends - menu/artcache.ts)
  const menuAndArt = Promise.all([hasMenu ? menuReady() : Promise.resolve(), artReady()]);
  Promise.race([menuAndArt, cap]).then(() => warmed(cap))
    .then(() => {
      if (hasMenu) keepTimes(codeMs, performance.now() - codeMs);
      // (with the gate the page itself asks for the tap: the menu's button in the bar's place,
      // then the page fades over the menu - game/tapstart.ts)
      if (shared.tapGate) {
        askForTap(screen, root);
        return;
      }
      flashThenHide(screen, 0, () => true, () => undefined);
    });
}
