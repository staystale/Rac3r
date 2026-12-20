// game/loadbar.ts - THE LOADING BAR'S PACE (?loadall; the flow is game/loading.ts). The bar runs
// in straight lines (the screen's transform transitions, on the compositor) at ONE steady speed
// - the whole estimate (or the tip's reading time, if longer) across the bar - and is nudged
// only when the work counted so far says it is well ahead or behind: a new line starts from where
// the bar is, so it never goes back, never restarts on every count, and a line set before a long
// task keeps moving through it. At the end it fills what is left at about the same speed.

// the bar's top while work remains
export const BAR_CAP = 0.985;
// ms ahead the work is looked at when the speed is corrected: the bar aims to meet the work's
// expected place this far on
const CORRECT_MS = 1000;
// the slowest and fastest the bar goes, as multiples of the steady speed (never a stop: it is
// slowed, not held, while it is ahead of the work)
const MIN_SPEED = 0.3, MAX_SPEED = 3;
// a new line is only started when the wanted speed differs from the running one by this share
const RETARGET_SHARE = 0.2;
// the end: how much faster than the steady speed the bar may fill what is left, and the most ms
// that takes
const FILL_SPEEDUP = 3, FILL_MAX_MS = 600;

/** The bar's pace. */
export interface BarPace {
  /** The work's place now: moves the bar's line if it is far from it. */
  update: (nowMs: number, workShare: number) => void;
  /** Where the bar is now, 0..1. */
  position: (nowMs: number) => number;
  /** The work is done: fills the rest; returns the ms that takes. */
  finish: (nowMs: number, holdLeftMs: number) => number;
}

/**
 * Makes the pace of one load.
 * @param totalMs the ms the bar spans at its steady speed: the work's estimate, or the screen's
 *   least time if longer
 * @param workMs the work's estimate in ms (the work's share of the bar is workMs / totalMs)
 * @param minFillMs the least ms the last fill takes
 * @param apply starts a straight line to a place over ms (the screen's progress)
 * @returns the pace
 */
export function createBarPace(totalMs: number, workMs: number, minFillMs: number,
  apply: (target: number, overMs: number) => void): BarPace {
  const steady = 1 / totalMs;
  // the line now running: from startPos at startAt, speed per ms, to BAR_CAP
  let startAt = 0, startPos = 0, speed = 0;
  const position = (nowMs: number) =>
    speed ? Math.min(BAR_CAP, startPos + speed * (nowMs - startAt)) : 0;
  const start = (nowMs: number, from: number, newSpeed: number) => {
    startAt = nowMs;
    startPos = from;
    speed = newSpeed;
    apply(BAR_CAP, (BAR_CAP - from) / newSpeed);
  };
  return {
    position,
    update(nowMs, workShare) {
      const here = position(nowMs);
      if (here >= BAR_CAP) return;
      // (where the work says the bar is, then the speed that meets it CORRECT_MS on)
      const wanted = (workShare * workMs / totalMs + steady * CORRECT_MS - here) / CORRECT_MS;
      const next = Math.max(MIN_SPEED * steady, Math.min(MAX_SPEED * steady, wanted));
      if (!speed || Math.abs(next - speed) > RETARGET_SHARE * speed) start(nowMs, here, next);
    },
    finish(nowMs, holdLeftMs) {
      const here = position(nowMs);
      // (the rest at the steady speed if the screen's hold lasts that long, else faster)
      const atSteady = (1 - here) * totalMs;
      const fillMs = Math.max(minFillMs, Math.min(holdLeftMs, atSteady),
        Math.min(FILL_MAX_MS, atSteady / FILL_SPEEDUP));
      apply(1, fillMs);
      return fillMs;
    },
  };
}
