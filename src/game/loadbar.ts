// game/loadbar.ts - THE LOADING BAR'S PACE (?loadall; the flow is game/loading.ts). The bar runs
// in straight lines (the screen's transform transitions, on the compositor) at ONE steady speed
// - the whole estimate (or the tip's reading time, if longer) across the bar - and is nudged
// only when the work counted so far says it is well ahead or behind: a new line starts from where
// the bar is, so it never goes back and a line set before a long task keeps moving through it.
// A line is two slopes: the steady one up to where the current stage should end, then a slow
// crawl, so a task that runs longer than its estimate never leaves the bar still. At the end it
// fills what is left at about the same speed.

// the bar's top while work remains
export const BAR_CAP = 0.985;
// ms ahead the work is looked at when the speed is corrected: the bar aims to meet the work's
// expected place this far on
const CORRECT_MS = 1000;
// the slowest and fastest the bar goes, as multiples of the steady speed
const MIN_SPEED = 0.3, MAX_SPEED = 3;
// the crawl after the place the stage should have ended at, as a multiple of the steady speed
// (slow, not still), and the bar's share added to that place as slack for a stage a little late
const CRAWL_SPEED = 0.1, KNEE_SLACK = 0.03;
// a new line is only started when the wanted speed differs from the running one by this share
const RETARGET_SHARE = 0.2;
// the end: how much faster than the steady speed the bar may fill what is left, and the most ms
// that takes
const FILL_SPEEDUP = 3, FILL_MAX_MS = 600;
// a transition to the same place as the running one is no new transition (the browser keeps the
// old one, its duration and all): each line ends this much (of the bar) off the last
const LINE_STEP = 0.00005;

/** The bar's pace. */
export interface BarPace {
  /** The work's place now: moves the bar's line if it is far from it. */
  update: (nowMs: number, workShare: number, stageEndShare: number) => void;
  /** Where the bar is now, 0..1. */
  position: (nowMs: number) => number;
  /** The work is done: fills the rest; returns the ms that takes. */
  finish: (nowMs: number, holdLeftMs: number) => number;
}

/** The running line: steady speed to kneePos, then the crawl, to the cap. */
interface Line {
  startAt: number; startPos: number; speed: number; kneePos: number; endPos: number;
  crawl: number;   // bar per ms after the knee
  stageEnd: number;   // the stage the knee was set for
}

/**
 * Where a line has the bar at a time.
 * @param line the line
 * @param nowMs the time
 * @returns 0..1
 */
function linePosition(line: Line, nowMs: number): number {
  const elapsed = Math.max(0, nowMs - line.startAt);
  const steadyMs = (line.kneePos - line.startPos) / line.speed;
  if (elapsed <= steadyMs) return line.startPos + line.speed * elapsed;
  return Math.min(line.endPos,
    line.kneePos + line.crawl * (elapsed - steadyMs));
}

/**
 * Makes the pace of one load.
 * @param totalMs the ms the bar spans at its steady speed: the work's estimate, or the screen's
 *   least time if longer
 * @param workMs the work's estimate in ms (the work's share of the bar is workMs / totalMs)
 * @param minFillMs the least ms the last fill takes
 * @param apply starts a transition to a place over ms with a timing curve (the screen's
 *   progress)
 * @returns the pace
 */
export function createBarPace(totalMs: number, workMs: number, minFillMs: number,
  apply: (target: number, overMs: number, curve: string) => void): BarPace {
  const steady = 1 / totalMs;
  let line: Line | null = null;
  let lines = 0;
  const position = (nowMs: number) => (line ? linePosition(line, nowMs) : 0);
  const start = (nowMs: number, from: number, speed: number, stageEnd: number) => {
    const endPos = BAR_CAP - (lines++ % 100) * LINE_STEP;
    const kneePos = Math.min(endPos, Math.max(from, stageEnd * workMs / totalMs + KNEE_SLACK));
    const crawl = CRAWL_SPEED * steady;
    line = { startAt: nowMs, startPos: from, speed, kneePos, endPos, crawl, stageEnd };
    const steadyMs = (kneePos - from) / speed;
    const crawlMs = (endPos - kneePos) / crawl;
    const across = endPos - from;
    // (the two slopes as one timing curve: the share of the way done at the share of the time)
    const knee = across > 0 ? (kneePos - from) / across : 1;
    const kneeTime = steadyMs + crawlMs > 0 ? steadyMs / (steadyMs + crawlMs) : 1;
    apply(endPos, steadyMs + crawlMs, knee >= 1 || kneeTime <= 0 ? 'linear'
      : `linear(0, ${knee.toFixed(4)} ${(kneeTime * 100).toFixed(2)}%, 1)`);
  };
  return {
    position,
    update(nowMs, workShare, stageEndShare) {
      const here = position(nowMs);
      if (here >= BAR_CAP - 0.001) return;
      // (where the work says the bar is, then the speed that meets it CORRECT_MS on)
      const wanted = (workShare * workMs / totalMs + steady * CORRECT_MS - here) / CORRECT_MS;
      const next = Math.max(MIN_SPEED * steady, Math.min(MAX_SPEED * steady, wanted));
      const speed = line ? line.speed : 0;
      if (!line || stageEndShare !== line.stageEnd
        || Math.abs(next - speed) > RETARGET_SHARE * speed) {
        start(nowMs, here, next, stageEndShare);
      }
    },
    finish(nowMs, holdLeftMs) {
      const here = position(nowMs);
      // (the rest at the steady speed if the screen's hold lasts that long, else faster)
      const atSteady = (1 - here) * totalMs;
      const fillMs = Math.max(minFillMs, Math.min(holdLeftMs, atSteady),
        Math.min(FILL_MAX_MS, atSteady / FILL_SPEEDUP));
      apply(1, fillMs, 'linear');
      return fillMs;
    },
  };
}
