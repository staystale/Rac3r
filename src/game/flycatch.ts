// game/flycatch.ts - HOW FAR THE STORY FLIGHT MOVES ON IN A FRAME (game/flyfields.ts). ?flyworld: a
// refresh the phone missed is not made up in one double step, which shows as a jerk: the camera
// goes on at its own pace and catches up over the next few frames. Only the camera: the game's
// clock and the race go by the real time. While the browser itself moves the fields there is
// nothing to catch up: they move on through a missed refresh.
import { FIX } from '../core/fixes.ts';
import { noteFrame } from './flyhand.ts';
import { shared } from './state.ts';
import type { Trip } from './flytrip.ts';

/** ?flyworld: a frame this long (the mean of the last ones, ms) is a slow device's. */
export const SLOW_FRAME_MS = 50;
// the share each frame is taken into that mean by
const FRAME_TAKE = 0.15;
// the longest step of the trip's clock, ms; ?flysharp: only a pause (the page hidden) is cut
const FRAME_MAX_MS = 100, PAUSE_MAX_MS = 1000;
// the last steps the usual one is read from (their middle one); a step this many times as long has
// missed a refresh
const STEPS = 9, MISSED = 1.5;
// the share of what is owed that each frame makes up, all of it from so few ms; and the usual steps
// the camera is behind at the most (a long stop is mostly made up at once, as before)
const PAY_SHARE = 0.25, ALL_MS = 0.3, BEHIND_MOST = 3;

let steps: number[] = [], owedMs = 0;

/** @returns true while the trip's own steps put the picture in its place */
const isMovedByUs = ({ phase, lead }: Trip): boolean => phase !== 'ready'
  && (!shared.flyCovers || !!lead);

/** The step to fly for a frame: its own, or a missed refresh made up by degrees. */
function caughtUp(one: Trip, frameMs: number): number {
  if (one.phase === 'ready') steps = [];
  steps.push(frameMs);
  if (steps.length > STEPS) steps.shift();
  if (!isMovedByUs(one)) {
    owedMs = 0;
    return frameMs;
  }
  const usual = [...steps].sort((less, more) => less - more)[steps.length >> 1];
  let step = frameMs;
  if (frameMs > usual * MISSED) {
    owedMs += frameMs - usual;
    step = usual;
  }
  if (!owedMs) return frameMs;
  const paid = Math.max(owedMs < ALL_MS ? owedMs : owedMs * PAY_SHARE,
    owedMs - usual * BEHIND_MOST);
  owedMs -= paid;
  return step + paid;
}

/**
 * A frame's step of the trip's clock.
 * @param one the trip
 * @param passedMs ms since the last frame
 * @returns the ms to fly
 */
export function frameStep(one: Trip, passedMs: number): number {
  const frameMs = Math.min(FIX.flysharp ? PAUSE_MAX_MS : FRAME_MAX_MS, Math.max(0, passedMs));
  one.frameMs += (Math.min(frameMs, SLOW_FRAME_MS * 3) - one.frameMs) * FRAME_TAKE;
  noteFrame(one.hand, frameMs);
  const step = FIX.flyworld ? caughtUp(one, frameMs) : frameMs;
  one.phaseMs += step;
  return step;
}
