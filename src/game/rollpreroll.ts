// game/rollpreroll.ts - THE ROLLING START RUN AHEAD UNDER THE LOADING COVER (owner
// 12-08: "the very beginning of it is aggressive and jerks trailers off of trucks ... 10-15
// seconds of nothing happening ... start that event before we show it ... load straight in, the
// vehicle's rolling, no aggressive jerks, up to speed, and then 3, 2, 1, go almost immediately").
// A rolling start's formation builds up on a fixed curve from standstill (game/rollgrid.ts) for
// ~8 s before the reds (MEASURED, tools/scratch/_rollprobe.mjs: 7.97 s on the ovals, 7.4 s on the
// highway) while the fly-in's 1.95 s held the sim. Here that time is stepped under the loading
// cover, by the sim's own fixed step (game/loop.ts stepWorld: the cab, its trailer on the pin, the
// wheels, the AI, all as in a frame) a slice a task, until the clock is FLY_IN_S + REDS_GAP s short
// of the reds; the sim then keeps running through the fly-in (game/loop.ts), so the camera flies
// onto a car already rolling at the pace, in formation, and the 3-2-1 starts as it lands.
import { FLY_IN_S } from '../render/camera.ts';
import { warmReachField } from '../world/reachfield.ts';
import { loadingNow } from './loading.ts';
import { START_STEP } from './order.ts';
import { game } from './state.ts';
import type { CarInput } from '../vehicle.ts';

// s between the fly-in's end and the first red (the reds' 3-2-1 start almost at once)
const REDS_GAP = 0.2;
// ms of sim steps a slice runs before it gives the frame back (the cover's stage is a task)
const SLICE_MS = 8;
// the input of a pre-roll: nothing pressed (a rolling start's cars are placed, not driven)
const NO_INPUT: CarInput = { steer: 0, throttle: 0, brake: 0, handbrake: 0, reverse: 0 };

let worldStep: ((inp: CarInput) => boolean) | null = null;
let hitchStep: (() => void) | null = null;

/**
 * Hands over the sim's own step and the player's hitching, which a frame does before its steps
 * (game/loop.ts registers them at load, so this file needs no import of the loop).
 * @param step stepWorld
 * @param hitch hitches the player's trailer, or lines it up again after a reset (game/sim.ts)
 */
export function registerWorldStep(step: (inp: CarInput) => boolean, hitch?: () => void): void {
  worldStep = step;
  if (hitch) hitchStep = hitch;
}

/**
 * ?flyworld: one step of the sim with the race out of sight (the Story fly's fields cover it), so
 * what a race's first step builds once - the walls' reach field, the drivers' speed plans - is not
 * built in the first frame it is seen in.
 */
export function stepUnseen(): void {
  if (!worldStep) return;
  warmReachField();
  hitchStep?.();
  worldStep(NO_INPUT);
}

/**
 * The start clock a pre-roll runs to, s: the reds' time (the green less the 3 reds) less the
 * fly-in and the gap.
 * @returns s on the start's clock, or 0 when the start is not a rolling one
 */
export function prerollTarget(): number {
  const start = game.start;
  if (!start.on || !start.rolling || !Number.isFinite(start.tGreen)) return 0;
  return Math.max(0, start.tGreen - 3 * START_STEP - REDS_GAP - FLY_IN_S);
}

/**
 * Whether a held race still steps the sim: a rolling start run ahead under the cover keeps
 * rolling through the fly-in, up to the reds.
 * @returns true to step the sim in the fly-in
 */
export function rollsOnThroughFlyIn(): boolean {
  return !!game.start.prerolled && !loadingNow();
}

/**
 * Whether a pre-roll has steps left to run.
 * @returns true until the start clock has reached its target
 */
export function prerollLeft(): boolean {
  const start = game.start;
  return !start.prerolled && start.t < prerollTarget();
}

/**
 * The share of the pre-roll run, for the loading bar.
 * @returns 0..1 (1 when there is none to run)
 */
export function prerollFraction(): number {
  const target = prerollTarget();
  return target > 0 ? Math.max(0, Math.min(1, game.start.t / target)) : 1;
}

/**
 * One slice of the pre-roll: sim steps until SLICE_MS has gone or the target is reached; the
 * start marks itself pre-rolled at the end (the fly-in then lets the sim run - game/loop.ts).
 */
export function prerollSlice(): void {
  const start = game.start;
  if (start.prerolled || !worldStep) return;
  const target = prerollTarget();
  const until = performance.now() + SLICE_MS;
  let isOk = true;
  while (isOk && start.t < target) {
    hitchStep?.();
    isOk = worldStep(NO_INPUT);
    if (performance.now() > until) break;
  }
  if (!isOk || start.t >= target) start.prerolled = target > 0;
}
