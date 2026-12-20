// game/loading.ts - THE LOADING SCREEN: a START (menuflow.ts
// launch) or a RESTART (session.ts doRestart) in a session puts the screen up at once (the track's
// name, a bar: menu/loadscreen.ts), lets a frame paint it, then does the work behind it in stages
// - the level build, the field lined up, the cones stood up, the ground round the grid painted, the
// fly-in's whole-level picture made and sent to the GPU - a stage a task, the bar moving between
// them (and easing on through a long one on the compositor). Then the screen fades, the fly-in
// plays in full, and only when it is over does the sim step: the countdown starts with the player
// in. Race time, the AI and the sim are held while the screen or the fly-in is up (loop.ts). The
// race behind the menu never shows it. Switch off: nothing here runs.
import { FIX } from '../core/fixes.ts';
import { warmReachField } from '../world/reachfield.ts';
import { createLoadScreen } from '../menu/loadscreen.ts';
import { PRESS_BLINK_MS } from '../menu/pixelstyle.ts';
import { lastTipReadMs } from '../menu/loadtips.ts';
import { createBarPace, STAGE_SLACK_MS, STAGE_SLACK_SHARE } from './loadbar.ts';
import type { BarPace } from './loadbar.ts';
import { shared, game } from './state.ts';
import { prerollFraction, prerollLeft, prerollSlice } from './rollpreroll.ts';
import { laidReadyFraction, laidReadyOn, laidReadySlice, resetLaidReady } from './laidready.ts';
import type { LoadScreen } from '../menu/loadscreen.ts';
import type { RenderGame } from '../render/types.ts';

/** One piece of the work behind the screen. */
export interface LoadStage {
  key: string;   // what kind of work (its time is kept to pace the bar the next time)
  weight: number;   // its share of the bar
  work: () => void;
  more?: () => boolean;   // true: run it again (a slice at a time) before the next stage
  // ?loadall: the share of the stage's own work done, 0..1, counted (not timed); a stage with
  // none is eased through over the ms it took last time
  fraction?: () => number;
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
// ?loadall: ms a stage is thought to take the first time (the bar's shares and ease before it has
// been timed): MEASURED, see ENGINE.md LOADING ALL
const STAGE_MS_GUESS: Record<string, number> = {
  leave: 50, build: 1100, settle: 50, launch: 70, restart: 300, field: 1250, preroll: 400,
  picture: 800, laid: 40, warm: 150, ground: 520, upload: 70, firstframe: 300,
};
// ?loadall: ms each stage took the last times a track was loaded (kept in the browser, so the first
// load of a session knows too); "track|stage" -> ms
const TIMES_KEY = 'rac3r.loadms';
// ms above which a kept time is not believed (no stage takes a minute)
const MAX_KEPT_MS = 60000;
const timings = new Map<string, number>();
let timingsRead = false;
// the track being loaded (its name keys the timings)
let loadName = '';
// a frame drawn behind the screen (loop.ts hands it over; ?loadall)
let warmFrame: (() => void) | null = null;

/**
 * Hands over the frame draw (game/loop.ts registers it at load: this file does not import it).
 * @param draw draws one frame with no time passing
 */
export function registerWarmFrame(draw: () => void): void {
  warmFrame = draw;
}
let screen: LoadScreen | null = null;

/**
 * ms a stage is thought to take: what it took last time, else the measured first-time guess
 * (?loadall).
 * @param stage the stage
 * @returns ms
 */
function stageEstimate(stage: LoadStage): number {
  return timings.get(loadName + '|' + stage.key) ?? STAGE_MS_GUESS[stage.key]
    ?? FIRST_GUESS_MS * stage.weight;
}

/** ?loadall: reads the kept timings once. */
function readTimings(): void {
  if (timingsRead) return;
  timingsRead = true;
  try {
    const kept = JSON.parse(localStorage.getItem(TIMES_KEY) || '{}') as Record<string, number>;
    // (only plain numbers in a sane range: the browser's storage can hold anything)
    for (const [key, took] of Object.entries(kept))
      if (typeof took === 'number' && took > 0 && took < MAX_KEPT_MS) timings.set(key, took);
  } catch {
    // (no storage or a bad entry: the first-time guesses)
  }
}

/** ?loadall: keeps the timings (the newest 300). */
function keepTimings(): void {
  try {
    const entries = [...timings].slice(-300);
    localStorage.setItem(TIMES_KEY, JSON.stringify(Object.fromEntries(entries)));
  } catch {
    // (storage full or off: the guesses next time)
  }
}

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
  if (FIX.loadall) return readyStagesAll();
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
 * ?loadall: the stages every load ends with, the field and the pre-roll apart (the bar counts the
 * pre-roll), the laid tracks ready for the whole fly-in, what the race's first step builds built
 * (the walls' reach field), the ground counted tile by tile, and one
 * frame drawn behind the screen (what the first frame builds on first use).
 * @returns the stages
 */
function readyStagesAll(): LoadStage[] {
  const left = () => shared.renderer.plannedLeft();
  return [
    { key: 'field', weight: 0.1, work: () => undefined, more: () => state.fieldsQueued > 0 },
    { key: 'preroll', weight: 0.1, work: () => prerollSlice(), more: prerollLeft,
      fraction: prerollFraction },
    { key: 'picture', weight: 0.08, work: () => {
      if (state.flyReady) return;
      shared.renderer.readyFlyIn(game as unknown as RenderGame);
      state.flyReady = true;
    }, more: () => !state.flyReady },
    { key: 'laid', weight: 0.12, work: () => {
      state.laidLeft = laidReadyOn() && laidReadySlice();
    }, more: () => state.laidLeft, fraction: laidReadyFraction },
    { key: 'warm', weight: 0.05, work: warmReachField },
    { key: 'ground', weight: 0.2, work: () => {
      if (!state.planned) shared.renderer.planStartGround(game.car);
      state.planned = true;
      state.groundLeft = shared.renderer.paintPlanned(TILES_A_SLICE);
    }, more: () => state.groundLeft, fraction: () => {
      const plan = left();
      return state.planned && plan.total ? 1 - plan.unpainted / plan.total : 0;
    } },
    { key: 'upload', weight: 0.06, work: () => {
      state.uploadLeft = shared.renderer.uploadPlanned(UPLOADS_A_SLICE);
    }, more: () => state.uploadLeft, fraction: () => {
      const plan = left();
      return state.planned && plan.total ? 1 - plan.unuploaded / plan.total : 0;
    } },
    { key: 'firstframe', weight: 0.03, work: () => warmFrame?.() },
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
  loadName = name;
  if (FIX.loadall) readTimings();
  // each stage's share of the bar: its weight (?loadall: the ms it is thought to take)
  const shares = stages.map((stage) => (FIX.loadall ? stageEstimate(stage) : stage.weight));
  const total = shares.reduce((sum, share) => sum + share, 0) || 1;
  // ?loadall: the bar's pace, over the work's estimate or the tip's reading time, if longer
  const floorMs = Math.max(MIN_SCREEN_MS, lastTipReadMs());
  const pace = FIX.loadall ? createBarPace(state.shownAt, total, floorMs, FILL_LAST_MS,
    (target, overMs, curve, from) => screen!.progress(target, overMs, curve, from)) : null;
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
    if (FIX.loadall) {
      // (re-set, so the newest are last)
      timings.delete(name + '|' + stage.key);
      timings.set(name + '|' + stage.key, Math.round(performance.now() - stageStart));
    }
    done += shares[index];
    index++;
    stageStart = 0;
    if (index < stages.length) nextFrame();
    else {
      if (FIX.loadall) keepTimings();
      finishLoading(generation, pace);
    }
  };
  // ?loadall: where the work is, 0..1 of its estimate (counted; a stage with no count: the time
  // gone of its estimate, to CREEP_SHARE)
  const workShare = (stage: LoadStage, now: number) => {
    const part = stage.fraction ? Math.max(0, Math.min(0.999, stage.fraction()))
      : Math.min(CREEP_SHARE, (now - stageStart) / Math.max(1, stageEstimate(stage)));
    return (done + shares[index] * part) / total;
  };
  // the bar's next mark set before the frame paints; the work after it has
  const nextFrame = () => requestAnimationFrame(() => {
    if (!current()) return;
    const stage = stages[index];
    if (FIX.loadall) {
      if (!stageStart) {
        stageStart = performance.now();
        // (the tools read each stage's start)
        performance.mark('load:' + stage.key);
      }
      const now = performance.now();
      pace!.update(now, workShare(stage, now), stageStart
        + stageEstimate(stage) * (1 + STAGE_SLACK_SHARE) + STAGE_SLACK_MS);
    } else if (!stageStart) {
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
 * @param pace ?loadall: the bar's pace (it fills the rest itself, at its speed)
 */
function finishLoading(generation: number, pace: BarPace | null): void {
  if (generation !== state.generation) return;
  // (?loadall: up long enough to read the tip)
  const leastMs = FIX.loadall ? Math.max(MIN_SCREEN_MS, lastTipReadMs()) : MIN_SCREEN_MS;
  const holdMs = leastMs - (performance.now() - state.shownAt);
  const fillMs = pace ? pace.finish(performance.now(), holdMs) : undefined;
  flashThenHide(screen!, holdMs, () => generation === state.generation, () => {
    state.phase = 'fly';
  }, fillMs);
}

/**
 * Ends a screen: its bar filled (over FILL_LAST_MS), held holdMs at the least, flashed blue (as a
 * pressed button: two blinks), then faded; the loading screen over the fly-in's start, the boot bar
 * (game/bootbar.ts) into the menu.
 * @param target the screen
 * @param holdMs ms the full bar holds before its flash, FILL_LAST_MS at the least
 * @param isCurrent false once another load has replaced this one (nothing more is done)
 * @param onHide run as the screen starts to fade
 * @param fillMs ?loadall: the bar is already filling over this many ms (a straight line): it is
 *   not set again, and the hold is that long at the least
 */
export function flashThenHide(target: LoadScreen, holdMs: number, isCurrent: () => boolean,
  onHide: () => void, fillMs?: number): void {
  if (fillMs === undefined) target.progress(1, FILL_LAST_MS);
  setTimeout(() => {
    if (!isCurrent()) return;
    target.flash();
    setTimeout(() => {
      if (!isCurrent()) return;
      onHide();
      target.hide();
    }, PRESS_BLINK_MS);
  }, Math.max(fillMs ?? FILL_LAST_MS, holdMs));
}
