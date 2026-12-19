// game/loading.ts - THE LOADING SCREEN: a START (menuflow.ts
// launch) or a RESTART (session.ts doRestart) in a session puts the screen up at once (the track's
// name, a bar: menu/loadscreen.ts), lets a frame paint it, then does the work behind it in stages
// - the level build, the field lined up, the cones stood up, the ground round the grid painted, the
// fly-in's whole-level picture made and sent to the GPU - a stage a task, the bar moving between
// them (and easing on through a long one on the compositor). Then the screen fades, the fly-in
// plays in full, and only when it is over does the sim step: the countdown starts with the player
// in. Race time, the AI and the sim are held while the screen or the fly-in is up (loop.ts). The
// race behind the menu never shows it. Switch off: nothing here runs.
import { createLoadScreen } from '../menu/loadscreen.ts';
import { PRESS_BLINK_MS } from '../menu/pixelstyle.ts';
import { shared, game } from './state.ts';
import { prerollLeft, prerollSlice } from './rollpreroll.ts';
import { laidReadyOn, laidReadySlice, resetLaidReady } from './laidready.ts';
import type { LoadScreen } from '../menu/loadscreen.ts';
import type { RenderGame } from '../render/types.ts';

/** One piece of the work behind the screen. */
export interface LoadStage {
  key: string;   // what kind of work (its time is kept to pace the bar the next time)
  weight: number;   // its share of the bar
  work: () => void;
  more?: () => boolean;   // true: run it again (a slice at a time) before the next stage
}

// ms the screen stays up at the least: a level that loads in a frame or two flashed it up and away
// like a fault; this long it reads as a loading screen
const MIN_SCREEN_MS = 300;
// ms the bar takes to fill its last share when the work is done (then it flashes blue)
export const FILL_LAST_MS = 120;
// ms a stage is thought to take before it has been timed (the bar's ease through it)
const FIRST_GUESS_MS = 1500;
// the share of its stage the bar eases to while the stage runs (the rest when it ends)
export const CREEP_SHARE = 0.9;
// ground tiles painted a task (each ~2 ms on the laptop, ~7 ms at CPU x4). MEASURED on Spa at x4
// (tools/scratch/_startload.mjs): 6 a task, the field to the screen's end 2.45 s for 0.9 s of
// tiles; 12 a task, 2.07 s - a frame between tasks costs as much as the painting
const TILES_A_SLICE = 12;
// the fly-in's tiles uploaded a task (a 384 px tile with its mipmaps, ~1-2 ms)
const UPLOADS_A_SLICE = 16;

type Phase = 'screen' | 'fly' | null;
// (flyReady: the fly-in started; planned: its tiles planned; groundLeft: some still to paint;
// uploadLeft: some still to upload)
const state = { phase: null as Phase, generation: 0, shownAt: 0, fieldsQueued: 0,
  groundLeft: false, flyReady: false, planned: false, uploadLeft: false, laidLeft: true };
// ms each kind of stage took the last time (a session's restarts pace the bar by the first)
const stageMs = new Map<string, number>();
let screen: LoadScreen | null = null;

/**
 * Whether a start or restart goes behind the loading screen: in a session.
 * @returns true to load behind the screen
 */
export function loadScreenOn(): boolean {
  return !shared.settings.noLoadScreen && shared.started && shared.mode === 'session';
}

/**
 * Whether the work behind the screen is under way (the fly-in waits for it).
 * @returns true while the screen is up
 */
export function loadingNow(): boolean {
  return state.phase === 'screen';
}

/**
 * Whether the race is held: the screen or the fly-in after it is up. Ends the hold once the
 * fly-in is over (or the session left for the menu). Called once a frame, before the sim steps.
 * @returns true while the sim, race time and AI must not run
 */
export function holdRace(): boolean {
  if (state.phase === 'fly' && (!shared.renderer.flying || shared.mode !== 'session'))
    state.phase = null;
  return state.phase !== null;
}

/** A field line-up queued (session.ts startField runs in a task of its own). */
export function noteFieldQueued(): void {
  state.fieldsQueued++;
}

/** A queued field line-up done. */
export function noteFieldDone(): void {
  state.fieldsQueued = Math.max(0, state.fieldsQueued - 1);
}

/**
 * The stages every load ends with: the fly-in started once the field is lined up (its path ends
 * on the car) - its whole-level picture painted and uploaded - then every tile it will show -
 * planned on its path at the real screen, each at its zoom's density - painted, then uploaded, a
 * slice a task; so the bar ends with all of it on the GPU (painting only the hand-over view round
 * the car left a PC 562 tiles and 305 uploads in the first frame after the bar, then 4 a frame for
 * 1.2 s).
 * @returns the stages
 */
export function readyStages(): LoadStage[] {
  return [
    // (a rolling start's formation run ahead under the cover - game/rollpreroll.ts)
    { key: 'preroll', weight: 0.2, work: () => {
      if (state.fieldsQueued === 0) prerollSlice();
    }, more: () => state.fieldsQueued > 0 || prerollLeft() },
    { key: 'picture', weight: 0.08, work: () => {
      if (state.fieldsQueued > 0 || state.flyReady) return;
      shared.renderer.readyFlyIn(game as unknown as RenderGame);
      state.flyReady = true;
    }, more: () => !state.flyReady },
    // (?tracks on a stage: the laid tracks' tiles made and their ruts worn in - game/laidready.ts)
    // (decided as it runs: the level is the new one only by then)
    { key: 'laid', weight: 0.12, work: () => {
      state.laidLeft = laidReadyOn() && laidReadySlice();
    }, more: () => state.laidLeft },
    { key: 'ground', weight: 0.2, work: () => {
      if (!state.planned) shared.renderer.planStartGround(game.car);
      state.planned = true;
      state.groundLeft = shared.renderer.paintPlanned(TILES_A_SLICE);
    }, more: () => state.groundLeft },
    { key: 'upload', weight: 0.06, work: () => {
      state.uploadLeft = shared.renderer.uploadPlanned(UPLOADS_A_SLICE);
    }, more: () => state.uploadLeft },
  ];
}

/**
 * Puts the screen up and runs the stages behind it, one task each after a painted frame, then
 * hands over to the fly-in. A new load replaces one under way.
 * @param name the track's name
 * @param stages the work, in order
 */
export function runLoading(name: string, stages: LoadStage[]): void {
  const generation = ++state.generation;
  state.phase = 'screen';
  state.shownAt = performance.now();
  state.groundLeft = true;
  state.flyReady = state.planned = state.uploadLeft = false;
  state.laidLeft = true;
  resetLaidReady();
  screen ??= createLoadScreen();
  screen.show(name);
  // a pedal or the stick held into the screen is let go
  shared.input.releaseAll();
  const total = stages.reduce((sum, stage) => sum + stage.weight, 0) || 1;
  let index = 0, done = 0, stageStart = 0;
  const current = () => generation === state.generation;
  const step = () => {
    if (!current()) return;
    const stage = stages[index];
    stage.work();
    if (stage.more && stage.more()) {
      nextFrame();
      return;
    }
    stageMs.set(stage.key, performance.now() - stageStart);
    done += stage.weight;
    index++;
    stageStart = 0;
    if (index < stages.length) nextFrame();
    else finishLoading(generation);
  };
  // the bar's next mark set before the frame paints; the work after it has
  const nextFrame = () => requestAnimationFrame(() => {
    if (!current()) return;
    const stage = stages[index];
    if (!stageStart) {
      stageStart = performance.now();
      screen!.progress((done + stage.weight * CREEP_SHARE) / total,
        stageMs.get(stage.key) ?? FIRST_GUESS_MS * stage.weight);
    }
    setTimeout(step, 0);
  });
  nextFrame();
}

/**
 * The work done: the bar full, the screen held to its least time, then flashed and hidden
 * (flashThenHide); the race stays held until the fly-in is over (holdRace).
 * @param generation the load this is
 */
function finishLoading(generation: number): void {
  if (generation !== state.generation) return;
  const holdMs = MIN_SCREEN_MS - (performance.now() - state.shownAt);
  flashThenHide(screen!, holdMs, () => generation === state.generation, () => {
    state.phase = 'fly';
  });
}

/**
 * Ends a screen: its bar filled (over FILL_LAST_MS), held holdMs at the least, flashed blue (as a
 * pressed button: two blinks), then faded; the loading screen over the fly-in's start, the boot bar
 * (game/bootbar.ts) into the menu.
 * @param target the screen
 * @param holdMs ms the full bar holds before its flash, FILL_LAST_MS at the least
 * @param isCurrent false once another load has replaced this one (nothing more is done)
 * @param onHide run as the screen starts to fade
 */
export function flashThenHide(target: LoadScreen, holdMs: number, isCurrent: () => boolean,
  onHide: () => void): void {
  target.progress(1, FILL_LAST_MS);
  setTimeout(() => {
    if (!isCurrent()) return;
    target.flash();
    setTimeout(() => {
      if (!isCurrent()) return;
      onHide();
      target.hide();
    }, PRESS_BLINK_MS);
  }, Math.max(FILL_LAST_MS, holdMs));
}
