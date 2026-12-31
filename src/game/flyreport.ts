// game/flyreport.ts - A STORY FLIGHT IN THE PHONE'S REPORT (?report=1; ui/report.ts): the posts of
// frames start again with every race, so a flight's frames were hardly ever in one. Each flight is
// added up here phase by phase as it is flown - a few sums a frame, nothing kept a frame - and sent
// as one small post of its own when it has landed.
import { LEVEL } from '../world/state.ts';
import { shared } from './state.ts';

/** What one phase of a flight comes to (gaps between frames and our work, ms; steps, css px). */
interface PhaseSums {
  frames: number; ms: number; longest: number; over25: number; over34: number; over50: number;
  /** our work in the longest frame: its own, and the pieces painted between it and the last */
  frameWork: number; pieceWork: number;
  /** the furthest a frame's movement was from the mean speed of the frames beside it */
  uneven: number;
}
/** A frame's movement on the screen: its px and ms. */
interface Moved { px: number; ms: number; phase: string }

let from = '', phases: Record<string, PhaseSums> | null = null;
let lastMetres = 0, lastPieces = 0, lastFrameWork = 0, lastPhase = '';
let before: Moved | null = null, middle: Moved | null = null;

const round = (value: number) => Math.round(value * 10) / 10;

/** Compares the middle one of three frames with the speed of the two beside it. */
function noteStep(sums: Record<string, PhaseSums>, next: Moved): void {
  if (before && middle && before.ms > 0 && middle.ms > 0 && next.ms > 0) {
    const mean = (before.px / before.ms + next.px / next.ms) / 2;
    const own = sums[middle.phase];
    if (own) own.uneven = Math.max(own.uneven, Math.abs(middle.px - mean * middle.ms));
  }
  before = middle;
  middle = next;
}

/** The flight is over: one post of it, its numbers rounded. */
function send(sums: Record<string, PhaseSums>): void {
  const rows = Object.fromEntries(Object.entries(sums).map(([phase, one]) => [phase,
    Object.fromEntries(Object.entries(one).map(([key, value]) => [key, round(value)]))]));
  shared.reporter?.flight({ from, to: LEVEL.id, phases: rows });
  phases = before = middle = null;
}

/**
 * A frame begins (with the report on): the flight's sums so far, or its post when it has landed.
 * @param gapMs ms since the last frame
 */
export function noteFlyReport(gapMs: number): void {
  const { stats } = shared.renderer.flyView, { phase } = stats, began = performance.now();
  if (!phase) {
    if (phases) send(phases);
    return;
  }
  if (!phases) {
    phases = {};
    from = LEVEL.id;
    lastPhase = '';
    lastMetres = stats.metres;
  }
  const own = phases[phase] ??= { frames: 0, ms: 0, longest: 0, over25: 0, over34: 0, over50: 0,
    frameWork: 0, pieceWork: 0, uneven: 0 };
  // (the first frame of a flight began before it)
  if (lastPhase) {
    own.frames++;
    own.ms += gapMs;
    own.over25 += +(gapMs > 25);
    own.over34 += +(gapMs > 34);
    own.over50 += +(gapMs > 51);
    if (gapMs > own.longest) {
      Object.assign(own, { longest: gapMs, frameWork: lastFrameWork,
        pieceWork: stats.pieceMs - lastPieces });
    }
    // (a new phase may count its metres from another place: its first step says nothing)
    if (phase === lastPhase) {
      noteStep(phases, { px: (stats.metres - lastMetres) * stats.shownPpm, ms: gapMs, phase });
    }
  }
  lastPhase = phase;
  lastMetres = stats.metres;
  lastPieces = stats.pieceMs;
  // (told once this frame's work is over)
  queueMicrotask(() => {
    lastFrameWork = performance.now() - began;
  });
}
