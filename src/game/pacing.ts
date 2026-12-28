// FRAME PACING. Safari reports frame times rounded to whole
// milliseconds (MEASURED on the owner's iPhone, ?report=1: 17 ms x3217, 16 ms x1866, 18 ms x266,
// pairs like 24 + 10, while the display ran a steady 16.68 ms). Moving the world by those numbers
// moved it unevenly while the frames were shown evenly: the camera follows the car, so the ground
// shook by up to ~2 px a frame.
// Here a frame advances game time by a WHOLE number of display refreshes: the refresh interval is
// learned from the frames, the rounding is carried over (never shown), and a frame that really
// missed a refresh still counts as two.


// a gap this long (ms) is a pause or a background tab, not a frame: resync, do not pace it
const RESYNC_MS = 250;
// how fast the learned refresh interval follows the frames (per frame)
const LEARN_RATE = 0.02;
// a timestamp this close (ms) to a whole number of refreshes is already even: it is used as it
// is, so a precise clock (desktop browsers, the deterministic tools) gives exactly the old times
const EXACT_MS = 0.05;

// ?evenpace: a screen that is not holding its rate (a phone showing at 19-21 ms a frame) is not on
// the refresh grid at all: the grid pacer then lurches (a step of one, two or a half refreshes).
// The pacer watches the last WINDOW frames: while their sum is a whole number of refreshes it is
// today's pacer untouched; when it is not (and the frames average over OVER_MS) it moves the game
// clock by the mean of the recent frames, paying the difference to the real clock back a little
// each frame. Quick to go over, slow to come back, a lone stall is shown as it is.
const WINDOW = 16;           // frames watched
const OFF_GRID = 0.2;        // a window sum this far (in refreshes) from whole: off the grid
const ON_GRID = 0.07;        // and this near: back on it
const OVER_MS = 18.5;        // the mean frame (ms) the off-grid mode needs to start
const ENTER_FRAMES = 3;      // frames in a row off the grid before the free mode starts
const LEAVE_FRAMES = 40;     // frames in a row on it before it ends
const MEAN_FRAMES = 6;       // the recent frames whose mean is the free step
const PAY_BACK = 0.1;        // the share of the lag to the real clock paid back each frame
const STALL_MS = 35;         // a frame this long on its own is shown as it is
const REACH = 0.4;           // the free step stays within this share of the mean either way

/** The free mode's state: the frames watched, and the game's own clock. */
interface Even { recent: number[]; few: number[]; mode: 'grid' | 'free'; into: number; out: number;
  clock: number }

/**
 * One frame of the free mode: the mean of the recent frames, pulled to the real clock.
 * @param even the state
 * @param now this frame's timestamp, ms
 * @param raw the frame, ms
 * @returns ms of game time
 */
function freeStep(even: Even, now: number, raw: number): number {
  if (raw >= STALL_MS) {
    even.clock += raw;
    return raw;
  }
  // (a window of nothing but long frames has no mean to follow: they are shown as they are)
  if (!even.few.length) {
    even.clock += raw;
    return raw;
  }
  const mean = even.few.reduce((total, one) => total + one, 0) / even.few.length;
  const wanted = mean + PAY_BACK * (now - even.clock - mean);
  const step = Math.max((1 - REACH) * mean, Math.min((1 + REACH) * mean, wanted));
  even.clock += step;
  // (a long way behind the real clock - a long stall: take it up at once; a game clock AHEAD of
  // the real one is paid back by smaller steps, never by a step below zero)
  if (now - even.clock > 2000 / 60) {
    const jump = now - even.clock;
    even.clock = now;
    return step + jump;
  }
  return Math.max(0, step);
}

/**
 * Watches a frame and moves between the two modes.
 * @param even the state
 * @param raw the frame, ms
 * @param interval the learned refresh, ms
 * @param shown the grid pacer's clock (the free mode starts from it)
 * @returns the grid clock to go on with when the mode goes back to the grid, else null
 */
function watchGrid(even: Even, raw: number, interval: number, shown: number): number | null {
  even.recent.push(raw);
  if (even.recent.length > WINDOW) even.recent.shift();
  if (raw < STALL_MS) {
    even.few.push(raw);
    if (even.few.length > MEAN_FRAMES) even.few.shift();
  }
  if (even.recent.length === WINDOW) {
    const sum = even.recent.reduce((total, one) => total + one, 0);
    const units = sum / interval, away = Math.abs(units - Math.round(units));
    const isOver = sum / WINDOW >= OVER_MS;
    if (away > OFF_GRID && isOver) { even.into++; even.out = 0; }
    else if (away < ON_GRID) { even.out++; even.into = 0; }
    else even.into = even.out = 0;
  }
  if (even.mode === 'grid' && even.into >= ENTER_FRAMES) {
    even.mode = 'free';
    even.clock = shown;
    even.into = 0;
  } else if (even.mode === 'free' && even.out >= LEAVE_FRAMES) {
    even.mode = 'grid';
    even.out = 0;
    return even.clock;
  }
  return null;
}

/**
 * Creates the frame pacer.
 * @param isEven ?evenpace: the grid pacer that gives way to the real frame time off the grid
 * @returns step(now, last): the ms of game time this frame
 */
export function createFramePacer(isEven = false) {
  let interval = 1000 / 60;            // the display refresh, ms (learned)
  let shown: number | null = null;     // the time of the last refresh paced, ms
  const even: Even = { recent: [], few: [], mode: 'grid', into: 0, out: 0, clock: 0 };
  return {
    /**
     * The ms of game time for this frame: whole display refreshes since the last one.
     * @param now this frame's requestAnimationFrame timestamp, ms
     * @param last the previous frame's timestamp, ms
     * @returns ms of game time
     */
    step(now: number, last: number) {
      const raw = now - last;
      // (a frame stamped before the last one - the first frame can be, main.ts
      // taking its time after the frame began - has no game time, never a negative one: the menu
      // race's driver took it as a step back in time, steered NaN and stopped its car for good)
      if (shown === null || raw <= 0 || raw > RESYNC_MS) {
        shown = now;
        even.recent.length = even.few.length = even.into = even.out = 0;
        even.mode = 'grid';
        return Math.max(0, raw);
      }
      // learn from frames that look like one refresh (a missed refresh would pull it up)
      if (raw > interval * 0.5 && raw < interval * 1.5) interval += (raw - interval) * LEARN_RATE;
      const before = shown;
      if (isEven) {
        const back = watchGrid(even, raw, interval, shown);
        if (back !== null) shown = back;
        if (even.mode === 'free') {
          shown = even.clock;
          const step = freeStep(even, now, raw);
          shown = even.clock;
          return step;
        }
      }
      const refreshes = Math.max(1, Math.round((now - shown) / interval));
      shown += refreshes * interval;
      // already even, or drifted more than a refresh from the real clock: the real time
      const offBy = Math.abs(now - shown);
      if (offBy < EXACT_MS || offBy > interval) shown = now;
      // the paced time can sit ahead of the real one: never a step below zero
      return Math.max(0, shown - before);
    },
    /** the learned refresh interval, ms (for the tools) */
    get interval() { return interval; },
    /** 'free' while ?evenpace has the game clock off the refresh grid, else 'grid' (the report) */
    get mode() { return even.mode; },
  };
}
