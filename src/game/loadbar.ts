// game/loadbar.ts - THE LOADING BAR'S PACE (?loadall; the flow is game/loading.ts). The bar runs
// in straight lines (the screen's transform transitions, on the compositor) and mostly in ONE: the
// bar's whole length over the time the load is expected to take - the work's estimate, or the
// tip's reading time if longer, or what the counted work says it will really take if later - so
// its speed is what it would be if the work went to plan. A new line starts from where the bar is
// (never back) only when that speed would change by a fifth, or a stage ends. A line is two
// slopes: that speed up to where the current stage should end, then a crawl, so a task that runs
// over its estimate never leaves the bar still. At the end it fills what is left at about the same
// speed, over what is left of the screen's hold.

// the bar's top while work remains
export const BAR_CAP = 0.985;
// the slowest and fastest the bar goes, as multiples of the speed over the whole expected time
const MIN_SPEED = 0.3, MAX_SPEED = 3;
// the crawl after the place the stage should have ended at, as a multiple of that speed (slow,
// not still)
const CRAWL_SPEED = 0.1;
// the slack added to a stage's estimate before the bar slows to the crawl: share of it, and ms
export const STAGE_SLACK_SHARE = 0.25, STAGE_SLACK_MS = 100;
// ms of work counted before its pace is believed to say the work is late, and the most the
// estimate is stretched by
const BELIEVE_MS = 400, MAX_LATE = 4;
// a new line is only started when the wanted speed differs from the running one by this share
const RETARGET_SHARE = 0.2;
// the end: how much faster than the speed the bar may fill what is left, and the most ms that
// takes
const FILL_SPEEDUP = 3, FILL_MAX_MS = 600;
// a transition to the same place as the running one is no new transition (the browser keeps the
// old one, its duration and all): each line ends this much (of the bar) off the last
const LINE_STEP = 0.00005;

/** The bar's pace. */
export interface BarPace {
  /** The work's place now: moves the bar's line if it is far from it. */
  update: (nowMs: number, workShare: number, stageEndAtMs: number) => void;
  /** Where the bar is now, 0..1. */
  position: (nowMs: number) => number;
  /** The work is done: fills the rest; returns the ms that takes. */
  finish: (nowMs: number, holdLeftMs: number) => number;
}

/** The running line: a speed to kneeAt, then the crawl, to endPos. */
interface Line {
  startAt: number; startPos: number; speed: number; kneeAt: number; kneePos: number;
  crawl: number; endPos: number; stageEndAt: number;
}

/**
 * Where a line has the bar at a time.
 * @param line the line
 * @param nowMs the time
 * @returns 0..1
 */
function linePosition(line: Line, nowMs: number): number {
  if (nowMs <= line.kneeAt) return line.startPos + line.speed * Math.max(0, nowMs - line.startAt);
  return Math.min(line.endPos, line.kneePos + line.crawl * (nowMs - line.kneeAt));
}

/**
 * Makes the pace of one load.
 * @param startAtMs the time the load began (the clock the updates use)
 * @param workMs the work's estimate in ms
 * @param floorMs the least ms the whole load is to take (the screen's hold)
 * @param minFillMs the least ms the last fill takes
 * @param apply starts a transition to a place over ms with a timing curve (the screen's
 *   progress)
 * @returns the pace
 */
export function createBarPace(startAtMs: number, workMs: number, floorMs: number,
  minFillMs: number, apply: (target: number, overMs: number, curve: string) => void): BarPace {
  const totalMs = Math.max(workMs, floorMs);
  const steady = 1 / totalMs;
  let line: Line | null = null;
  let lines = 0;
  const position = (nowMs: number) => (line ? linePosition(line, nowMs) : 0);
  const speedNow = (nowMs: number) => (!line ? 0 : nowMs <= line.kneeAt ? line.speed : line.crawl);
  // the speed that has the bar at the cap when the load is expected to end
  const wantedSpeed = (nowMs: number, here: number, share: number) => {
    const elapsed = nowMs - startAtMs, counted = share * workMs;
    const isLate = counted > BELIEVE_MS && elapsed > counted;
    const late = isLate ? Math.min(MAX_LATE, elapsed / counted) : 1;
    const endsAt = Math.max(totalMs, elapsed + late * (1 - share) * workMs);
    return Math.max(MIN_SPEED * steady, Math.min(MAX_SPEED * steady,
      (BAR_CAP - here) / Math.max(200, endsAt - elapsed)));
  };
  const start = (nowMs: number, from: number, speed: number, stageEndAt: number) => {
    const endPos = BAR_CAP - (lines++ % 100) * LINE_STEP;
    const crawl = CRAWL_SPEED * steady;
    const kneeAt = Math.max(nowMs, stageEndAt);
    const reach = from + speed * (kneeAt - nowMs);
    // (a stage that should end after the bar is at the cap: one straight line to it)
    const kneePos = Math.min(endPos, reach);
    line = { startAt: nowMs, startPos: from, speed, kneeAt, kneePos, crawl, endPos, stageEndAt };
    const steadyMs = (kneePos - from) / speed;
    const crawlMs = (endPos - kneePos) / crawl;
    const across = endPos - from;
    const kneeShare = across > 0 ? (kneePos - from) / across : 1;
    const timeShare = steadyMs / Math.max(1, steadyMs + crawlMs);
    // (the two slopes as one timing curve: the share of the way done at the share of the time)
    apply(endPos, steadyMs + crawlMs, kneeShare >= 1 || timeShare <= 0 ? 'linear'
      : `linear(0, ${kneeShare.toFixed(4)} ${(timeShare * 100).toFixed(2)}%, 1)`);
  };
  return {
    position,
    update(nowMs, workShare, stageEndAtMs) {
      const here = position(nowMs);
      if (here >= BAR_CAP - 0.001) return;
      const next = wantedSpeed(nowMs, here, workShare);
      const running = speedNow(nowMs);
      if (!line || stageEndAtMs !== line.stageEndAt
        || Math.abs(next - running) > RETARGET_SHARE * running) {
        start(nowMs, here, next, stageEndAtMs);
      }
    },
    finish(nowMs, holdLeftMs) {
      const here = position(nowMs);
      // (the rest at the pace of the whole load if the screen's hold lasts that long, else faster)
      const atSteady = (1 - here) * totalMs;
      const fillMs = Math.max(minFillMs, Math.min(holdLeftMs, atSteady),
        Math.min(FILL_MAX_MS, atSteady / FILL_SPEEDUP));
      apply(1, fillMs, 'linear');
      return fillMs;
    },
  };
}
