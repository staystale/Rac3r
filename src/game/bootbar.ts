// game/bootbar.ts - THE BOOT BAR: the loading screen at the page's first
// load. The page puts it up before the code has loaded (index.html #bootbar: the pane, LOADING, the
// game's name, the bar) and moves it by the bundle's bytes. The start is six stages (STAGES), each
// with its share of the bar from the ms it took on this device the last time (or a guess): main.ts
// marks each one as it enters it (bootStage) and the bar eases, on the compositor, toward the end
// of the stage it is in, slower and slower, then a slow creep for as long as the stage runs, so
// it keeps moving through the work however long it takes; a stage that ends brings the bar to
// its end share at once, a stage
// the bar passed through quickly never sends it back. The last stage, the menu's wait - its first
// frame drawn, then the fonts its text asked for, the warm-up frames counted - ends at the full
// bar, which flashes blue (two blinks) and, with the tap gate (the default), is replaced by ONE
// TAP TO START button and fades into the menu after the tap (game/tapstart.ts); without it the
// bar fades into the menu as the
// loading screen does (loading.ts flashThenHide). The logo
// and the track thumbnails are not waited for (the menu never has: MEASURED, holding for them made
// the menu later - tools/scratch/_bootbar.mjs, TODO.md). The menu race behind it runs as it would
// without it. Both stages' times are kept for the next load's pacing.
import { takeBootScreen } from '../menu/loadscreen.ts';
import { artReady } from '../menu/artcache.ts';
import { flashThenHide } from './loading.ts';
import { shared } from './state.ts';
import { askForTap } from './tapstart.ts';
import type { LoadScreen } from '../menu/loadscreen.ts';

// where the stages' times are kept between loads (index.html reads it before the code runs)
const STORE_KEY = 'rac3r.bootbar';
// ms the menu may take to be ready before the bar ends anyway: a font that never comes must not
// leave the screen up
const READY_MAX_MS = 8000;
// the start's stages in order (the page enters the first two; main.ts marks the rest): the bundle's
// download, its evaluation, the world and renderer, the menu's making, the menu level and its
// field (enterMenu), the menu's wait
export const STAGES = ['download', 'evaluate', 'world', 'menu', 'level', 'ready'] as const;
export type BootStage = typeof STAGES[number];
// a stage's bar goes most of the way (EASE_REACH of the travel) in the ms the stage took last time
// (at least STAGE_MIN_MS). A stage that runs longer shows the bar closing on its end: a share of
// what is left each second (TAIL_CLOSE_PER_SECOND). Through all of it the bar moves at
// TAIL_FLOOR_PIXELS_PER_SECOND at the least until it is within TAIL_END_ZONE of the stage's
// width of the end, then closes the share of what is left each second alone: it keeps moving and
// never reaches the end before the stage's mark. The curve covers TAIL_MS after the expected
// time, sampled every TAIL_STEP_MS.
const STAGE_MIN_MS = 1500;
const EASE_REACH = 0.7;
const TAIL_CLOSE_PER_SECOND = 0.25;
const TAIL_FLOOR_PIXELS_PER_SECOND = 3;
const TAIL_END_ZONE = 0.003;
const TAIL_MS = 60000;
const TAIL_STEP_MS = 500;
// the share of a stage's own width the bar stops short of its end (the end is the stage's mark)
const STAGE_SHORT = 0.03;
// the share of the stage's expected time in which the bar catches up when it is behind the
// stage's start
const CATCH_UP_TIME = 0.1;

// frames of the race behind the menu run under the loading bar before the tap gate holds it
// (measured: the first frame after the tap was a 2.3-2.8 s task at CPU x4 without them), and the
// ms the bar waits for them at the most
const WARM_FRAMES = 40, WARM_MAX_MS = 6000;
// the share of the bar the warm-up frames' count must be ahead of the bar to start its ease again
const WARM_STEP = 0.02;

/** The boot bar as the page left it, taken over by the code (null until the first mark). */
interface BootBar {
  screen: LoadScreen;
  root: HTMLElement;
  fill: HTMLElement;
  cum: number[];   // each stage's end, as a share of the bar
  ms: number[];   // ms each stage took the last time
  entered: number[];   // performance.now() each stage was entered, by stage
}
let bar: BootBar | null = null;

/**
 * The bar taken over once (nothing when the page put none up: the test tools).
 * @returns the bar, or null
 */
function takenBar(): BootBar | null {
  if (bar) return bar;
  const screen = takeBootScreen();
  const root = document.getElementById('bootbar');
  if (!screen || !root) return null;
  bar = { screen, root, fill: root.querySelector('.fill') as HTMLElement,
    cum: JSON.parse(root.dataset.cum || '[]'), ms: JSON.parse(root.dataset.ms || '[]'),
    entered: [] };
  return bar;
}

/**
 * Where the bar is drawn now, 0..1 (a transition in flight read as it stands).
 * @param fill the bar's fill
 * @returns the share
 */
function shownShare(fill: HTMLElement): number {
  return new DOMMatrix(getComputedStyle(fill).transform).a;
}

/** What the curve of a stage's ease is made from. */
interface StageEase {
  behind: number;   // the share of the travel that is the bar's catching up, 0..1
  expectedMs: number;   // ms the stage is expected to take
  travel: number;   // the bar's share still to go to the stage's end
  floorSpeed: number;   // the share a second the bar moves at the least while far from the end
  endZone: number;   // the share left at the end that the floor stops at
}

/**
 * The share of the travel the bar has made ms into the ease: the catch-up, then the way to
 * EASE_REACH by the expected time, then a share of what is left each second; never less than the
 * floor's line, and past it the share of what is left of the end zone each second.
 * @param ease the ease
 * @param atMs ms into the ease
 * @returns the share of the travel made, 0..1
 */
function madeAt(ease: StageEase, atMs: number): number {
  const lead = Math.max(0.05, Math.min(EASE_REACH - 0.1, ease.behind));
  const half = (lead + EASE_REACH) / 2;
  const into = atMs / ease.expectedMs;
  const between = (low: number, high: number, start: number, finish: number) =>
    low + (high - low) * (into - start) / (finish - start);
  let planned = between(0, lead, 0, CATCH_UP_TIME);
  if (into >= 1) {
    planned = EASE_REACH + (1 - EASE_REACH)
      * (1 - (1 - TAIL_CLOSE_PER_SECOND) ** ((atMs - ease.expectedMs) / 1000));
  } else if (into >= 0.5) planned = between(half, EASE_REACH, 0.5, 1);
  else if (into >= CATCH_UP_TIME) planned = between(lead, half, CATCH_UP_TIME, 0.5);
  const seconds = atMs / 1000;
  const floorEnds = Math.max(0, (ease.travel - ease.endZone) / ease.floorSpeed);
  const floor = seconds <= floorEnds ? ease.floorSpeed * seconds / ease.travel
    : 1 - ease.endZone * (1 - TAIL_CLOSE_PER_SECOND) ** (seconds - floorEnds) / ease.travel;
  return Math.max(planned, floor);
}

/**
 * The curve of a stage's ease as a CSS timing function, sampled every TAIL_STEP_MS.
 * @param ease the ease
 * @returns the curve
 */
function stageCurve(ease: StageEase): string {
  const totalMs = ease.expectedMs + TAIL_MS;
  const times = [ease.expectedMs * CATCH_UP_TIME, ease.expectedMs * 0.5, ease.expectedMs];
  for (let atMs = 0; atMs <= totalMs; atMs += TAIL_STEP_MS) times.push(atMs);
  const stops = times.sort((one, two) => one - two).filter((atMs) => atMs <= totalMs)
    .map((atMs) => `${madeAt(ease, atMs).toFixed(5)} ${(atMs / totalMs * 100).toFixed(2)}%`);
  return `linear(${stops.join(', ')})`;
}

// ms after which the page is let on though no frame has been drawn (a page in the background)
const FRAME_WAIT_MAX_MS = 150;

/**
 * Resolves once a frame has been drawn, or FRAME_WAIT_MAX_MS: a style change made by a script that
 * then runs for seconds reaches the compositor only when a frame is drawn, so the start waits for
 * one after it moves the bar.
 * @returns the promise
 */
function frameDrawn(): Promise<unknown> {
  return Promise.race([nextFrameDrawn(),
    new Promise((resolve) => setTimeout(resolve, FRAME_WAIT_MAX_MS))]);
}

/**
 * The start has entered a stage: the bar is brought to the stage's start if it is behind, and
 * eases on toward the stage's end for as long as the stage takes. Resolves once the bar has been
 * drawn so (at once with no bar: the test tools).
 * @param stage the stage entered
 * @returns the promise
 */
export async function bootStage(stage: BootStage): Promise<void> {
  const boot = takenBar();
  if (!boot) return;
  const index = STAGES.indexOf(stage);
  boot.entered[index] = performance.now();
  if (easeStage(boot, index, boot.cum[index - 1] ?? 0)) await frameDrawn();
}

/**
 * Starts a stage's ease: the bar is brought to where the stage is known to have reached if it is
 * behind, and closes on the stage's end from there. One long ease, not many short ones: a short
 * one that ends while the page is busy would leave the bar standing.
 * @param boot the bar
 * @param index the stage's place in STAGES
 * @param reached the share the stage is known to have reached (its start at first)
 * @returns whether the bar was set moving
 */
function easeStage(boot: BootBar, index: number, reached: number): boolean {
  const stageFrom = boot.cum[index - 1] ?? 0;
  const end = boot.cum[index] - (boot.cum[index] - stageFrom) * STAGE_SHORT;
  const now = shownShare(boot.fill);
  if (end <= now) return false;
  const expectedMs = Math.max(STAGE_MIN_MS, boot.ms[index]);
  const curve = stageCurve({ behind: (reached - now) / (end - now), expectedMs, travel: end - now,
    floorSpeed: TAIL_FLOOR_PIXELS_PER_SECOND / Math.max(1, boot.fill.parentElement!.clientWidth),
    endZone: TAIL_END_ZONE * (boot.cum[index] - stageFrom) });
  boot.screen.progress(end, expectedMs + TAIL_MS, curve);
  return true;
}

/**
 * Resolves once the warm-up frames have run (or WARM_MAX_MS, or the cap); the bar follows the
 * frames left.
 * @param cap the ready cap
 * @param boot the bar
 * @returns the promise
 */
function warmed(cap: Promise<unknown>, boot: BootBar): Promise<unknown> {
  if (!shared.tapGate) return Promise.resolve();
  const done = new Promise<void>((resolve) => {
    const began = performance.now();
    const ready = STAGES.indexOf('ready');
    const check = () => {
      const counted = 1 - Math.max(0, shared.tapWarmFrames) / WARM_FRAMES;
      const reached = boot.cum[ready - 1] + (1 - boot.cum[ready - 1]) * (1 - STAGE_SHORT) * counted;
      // (the frames counted ahead of the bar by a visible step: the ease starts again from there)
      if (reached > shownShare(boot.fill) + WARM_STEP) easeStage(boot, ready, reached);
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
 * Keeps each stage's ms for the next load's shares (nothing if storage is refused).
 * @param boot the bar
 * @param endMs performance.now() at the end of the last stage
 */
function keepTimes(boot: BootBar, endMs: number): void {
  const starts = [0, Number(boot.root.dataset.dlMs) || 0,
    ...boot.entered.slice(2), endMs];
  const stages = starts.slice(0, STAGES.length)
    .map((began, index) => Math.round(starts[index + 1] - began));
  if (!stages.every((took) => took > 0)) return;
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({ ms: stages }));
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
  void bootStage('ready');
  const boot = takenBar();
  if (!boot) return;
  const { screen, root } = boot;
  const cap = new Promise((resolve) => setTimeout(resolve, READY_MAX_MS));
  // (the owner's design 12-07: the first load done, the screen asks for ONE tap before the menu and
  // its race start - the sound's first gesture, with nothing else running: a tap that lags was
  // the first button of the menu doing the audio's start-up on top of the race)
  if (hasMenu && shared.settings.tapGate !== '0') {
    shared.tapGate = true;
    shared.tapWarmFrames = WARM_FRAMES;
  }
  // (the hand-made pictures are read before the bar ends - menu/artcache.ts)
  const menuAndArt = Promise.all([hasMenu ? menuReady() : Promise.resolve(), artReady()]);
  Promise.race([menuAndArt, cap]).then(() => warmed(cap, boot))
    .then(() => {
      if (hasMenu) keepTimes(boot, performance.now());
      // (with the gate the page itself asks for the tap: the menu's button in the bar's place,
      // then the page fades over the menu - game/tapstart.ts)
      if (shared.tapGate) {
        askForTap(screen, root);
        return;
      }
      flashThenHide(screen, 0, () => true, () => undefined);
    });
}
