// game/flyreport.ts - A STORY FLIGHT IN THE PHONE'S REPORT (?report=1; ui/report.ts): the posts of
// frames start again with every race, so a flight's frames were hardly ever in one. Each flight is
// added up here phase by phase as it is flown and sent as one small post of its own when it has
// landed, then its frames, a short row each (ROW_FIELDS), in posts of ROWS_A_POST: where the land
// lay on the screen in each, so that a jump can be told from a missed refresh.
import { LEVEL } from '../world/state.ts';
import { FLY_PHASE_NAMES } from '../render/flyview.ts';
import { shared } from './state.ts';

/** What one phase of a flight comes to (gaps between frames and our work, ms; steps, css px). */
interface PhaseSums {
  frames: number; ms: number; longest: number; over25: number; over34: number; over50: number;
  /** our work in the longest frame: its own, and the pieces painted between it and the last */
  frameWork: number; pieceWork: number;
  /** the furthest a frame's movement was from the mean speed of the frames beside it */
  uneven: number;
}
/** A frame's movement on the screen: css px and ms. */
interface Moved { x: number; y: number; ms: number; phase: string }
/** Where the land lay in a frame: the world place in the screen's middle, css px a metre, what
 * showed it (0 the live game, 1 the fields over it, 2 the fields with the live game under them),
 * the trip's metres. */
interface Shown { x: number; y: number; ppm: number; by: number; metres: number }

// a flight's rows, column by column: ms since the frame before, ms of game time it moved on, how
// late it began, our own work in it, ms from its end to the page's next task, ms of the fly's
// pieces of work and of the level's change before the next frame, the phase (FLY_PHASE_NAMES),
// what showed the land, the world place in the middle of the screen (the fields: 0 and metres
// along the trip less their lead, north up), css px a metre, the trip's metres, the fields' lead over
// the live game (css px), GPU uploads
const ROW_FIELDS = ['gap', 'step', 'late', 'work', 'after', 'pieces', 'change', 'phase', 'by', 'x',
  'y', 'ppm', 'metres', 'lead', 'uploads'];
// (some 20 kB a post)
const ROWS_A_POST = 300, ROWS_MOST = 3000;

let from = '', phases: Record<string, PhaseSums> | null = null;
let rows: number[][] = [], lastPhase = '', lastFrameWork = 0, lastPieces = 0;
let before: Moved | null = null, middle: Moved | null = null, last: Shown | null = null;
// this frame: its row's first numbers, where it showed the land, when its work and the task after
// it ended; and the sums its row counts from
let opening: number[] = [], shown: Shown | null = null, endedAt = 0, afterMs = 0;
let lastUploads = 0, lastChange = 0, changeMs = 0;

const round = (value: number) => Math.round(value * 10) / 10;
const thousandth = (value: number) => Math.round(value * 1000) / 1000;
const { port1: bell, port2: answer } = new MessageChannel();
answer.onmessage = () => {
  afterMs = performance.now() - endedAt;
};

/**
 * Runs the change of the level under the fields, its time noted, with the timers it sets for just
 * after it (the field's cars).
 * @param change the change
 */
export function timeLevelChange(change: () => void): void {
  const began = performance.now();
  change();
  if (shared.reporter) setTimeout(() => {
    changeMs += performance.now() - began;
  }, 0);
}

/** Compares the middle one of three frames with the speed of the two beside it. */
function noteStep(sums: Record<string, PhaseSums>, next: Moved): void {
  if (before && middle && before.ms > 0 && middle.ms > 0 && next.ms > 0) {
    // (both neighbours' way over both their times: a frame a few ms after a late one has a speed
    // of its own that says nothing)
    const own = sums[middle.phase], share = middle.ms / (before.ms + next.ms), one = before;
    const off = (axis: 'x' | 'y') => middle![axis] - (one[axis] + next[axis]) * share;
    if (own) own.uneven = Math.max(own.uneven, Math.hypot(off('x'), off('y')));
  }
  before = middle;
  middle = next;
}

/** @returns where this frame showed the land */
function shownNow(): Shown {
  const { cam, flyView: { stats } } = shared.renderer, isUp = stats.isCovered || stats.handUp;
  const { metres } = stats;
  if (!isUp) return { x: cam.x, y: cam.y, ppm: stats.shownPpm, by: 0, metres };
  // (without their lead, which makes up for the frame a canvas is later on the glass than the
  // browser's own animation: MEASURED in pictures of the screen, no step where it comes in)
  const place = metres - (stats.isCovered ? stats.handOffsetPx / stats.ppm : 0);
  return { x: 0, y: -stats.way * place, ppm: stats.ppm, by: stats.isCovered ? 1 : 2, metres };
}

/** The flight is over: the post of its sums, then those of its rows. */
function send(sums: Record<string, PhaseSums>): void {
  const whole = Object.fromEntries(Object.entries(sums).map(([phase, one]) => [phase,
    Object.fromEntries(Object.entries(one).map(([key, value]) => [key, round(value)]))]));
  shared.reporter?.flight({ from, to: LEVEL.id, phases: whole });
  for (let first = 0; first < rows.length; first += ROWS_A_POST) {
    shared.reporter?.flight({ from, to: LEVEL.id, first, of: rows.length, fields: ROW_FIELDS,
      rows: rows.slice(first, first + ROWS_A_POST) }, 'flightrows');
  }
  rows = [];
  phases = before = middle = last = shown = null;
}

/** The frame before this one is whole: its row, and its movement on the screen. */
function closeFrame(sums: Record<string, PhaseSums>): void {
  if (!shown) return;
  const { stats } = shared.renderer.flyView, uploads = shared.renderer.gpuCounts?.uploads ?? 0;
  const [, stepMs] = opening;
  if (rows.length < ROWS_MOST) {
    rows.push([...opening, lastFrameWork, afterMs, stats.pieceMs - lastPieces,
      changeMs - lastChange].map(round).concat(FLY_PHASE_NAMES.indexOf(lastPhase), shown.by,
      ...[shown.x, shown.y, shown.ppm, shown.metres].map(thousandth),
      round(stats.handOffsetPx), uploads - lastUploads));
  }
  lastUploads = uploads;
  // (the live game and the fields measure the land from different places: a step from one to the
  // other says nothing here, the rows' reader compares them)
  if (last && last.by === shown.by) {
    noteStep(sums, { x: (last.x - shown.x) * shown.ppm, y: (last.y - shown.y) * shown.ppm,
      ms: stepMs, phase: lastPhase });
  } else before = middle = null;
  last = shown;
}

/** Counts a gap between two frames for a phase. */
function countGap(sums: Record<string, PhaseSums>, phase: string, gapMs: number): void {
  const own = sums[phase] ??= { frames: 0, ms: 0, longest: 0, over25: 0, over34: 0, over50: 0,
    frameWork: 0, pieceWork: 0, uneven: 0 };
  // (the first frame of a flight began before it)
  if (!lastPhase) return;
  own.frames++;
  own.ms += gapMs;
  own.over25 += +(gapMs > 25);
  own.over34 += +(gapMs > 34);
  own.over50 += +(gapMs > 51);
  if (gapMs <= own.longest) return;
  const pieceWork = shared.renderer.flyView.stats.pieceMs - lastPieces;
  Object.assign(own, { longest: gapMs, frameWork: lastFrameWork, pieceWork });
}

/**
 * A frame begins (with the report on): the flight's sums so far, or its posts when it has landed.
 * @param gapMs ms since the last frame
 * @param stepMs ms of game time this frame moves on
 * @param now the frame's own time, ms
 */
export function noteFlyReport(gapMs: number, stepMs: number, now: number): void {
  const { stats } = shared.renderer.flyView, { phase } = stats, began = performance.now();
  if (phases) closeFrame(phases);
  if (!phase) {
    if (phases) send(phases);
    return;
  }
  if (!phases) {
    phases = {};
    from = LEVEL.id;
    lastPhase = '';
    lastUploads = shared.renderer.gpuCounts?.uploads ?? 0;
  }
  countGap(phases, phase, gapMs);
  lastPieces = stats.pieceMs;
  lastChange = changeMs;
  opening = [gapMs, stepMs, began - now];
  // (told once this frame's work is over; a strip painted later moves the camera)
  queueMicrotask(() => {
    endedAt = performance.now();
    lastFrameWork = endedAt - began;
    lastPhase = stats.phase || phase;
    shown = shownNow();
    afterMs = 0;
    bell.postMessage(0);
  });
}
