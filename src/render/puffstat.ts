// render/puffstat.ts - WHERE DO PUFFS STOP BEING DRAWN? Counts, for the phone report (ui/report.ts,
// tools/phonereport.mjs) and tools/puffcount.mjs, every way a puff leaves the screen: removed from
// a pool by cause (and how many of those were still drawn above POP_ALPHA: a vanish the eye sees),
// skipped as off the screen, and frames in which the puff stage was not reached (an earlier throw
// in the effects stage) or a guarded stage threw. Counters only: a few number writes on events.

/** A puff's drawn opacity above which its going is seen as a pop. */
export const POP_ALPHA = 0.05;

/** The ways a puff leaves a pool. */
export type PuffCause = 'ended' | 'notNumber' | 'offscreenRoom' | 'faintestCut' | 'retireCut'
 ;
const CAUSES: PuffCause[] = ['ended', 'notNumber', 'offscreenRoom', 'faintestCut', 'retireCut'];

/** What a puff is, for the count of those seen going. */
interface PuffKind { ring?: boolean; water?: boolean; age: number; life: number; span?: number;
  out?: boolean; x: number; y: number; vx: number; vy: number; r0: number; grow: number }

/** Counts of one cause: all removals, and those drawn above POP_ALPHA. */
interface CauseCount { all: number; seen: number }

const REMOVED: Record<PuffCause, CauseCount> = {
  ended: { all: 0, seen: 0 }, notNumber: { all: 0, seen: 0 }, offscreenRoom: { all: 0, seen: 0 },
  faintestCut: { all: 0, seen: 0 }, retireCut: { all: 0, seen: 0 },
};
const COUNT = { frames: 0, skippedFrames: 0, skippedWithPuffs: 0, overSkipped: 0,
  overSkippedWithPuffs: 0, negativeDt: 0, minDtMs: 0, drawn: 0, offscreen: 0,
  fades: 0, peakPool: 0, stageThrows: 0 };
const THROWS: Record<string, number> = {};
const SEEN_KINDS: Record<string, number> = {};
// per pool (0 under the cars, 1 over them): the pass is expected, and the pool's size at its last
const PENDING = [false, false], LAST_POOL = [0, 0];
// the latest puff seen going, by cause
const LAST_SEEN: Record<string, string> = {};
let lastThrow = '';

/**
 * Notes a puff leaving a pool.
 * @param cause how it left
 * @param alpha its drawn opacity as of the last frame
 */
export function notePuffRemoved(cause: PuffCause, alpha: number, puff?: PuffKind) {
  const count = REMOVED[cause];
  count.all++;
  if (alpha <= POP_ALPHA) return;
  count.seen++;
  if (!puff) return;
  const kind = puff.ring ? 'ring' : puff.water ? 'water' : 'smoke';
  SEEN_KINDS[kind] = (SEEN_KINDS[kind] ?? 0) + 1;
  LAST_SEEN[cause] = `${kind} alpha ${alpha.toFixed(2)} age ${puff.age.toFixed(3)} life ${
    puff.life.toFixed(3)} span ${(puff.span ?? 0).toFixed(3)} out ${!!puff.out} x ${puff.x} y ${
    puff.y} vx ${puff.vx} vy ${puff.vy} r0 ${puff.r0} grow ${puff.grow}`;
}

/** Notes a puff let go by a fade (it stays drawn, fading out). */
export function notePuffFade() {
  COUNT.fades++;
}

/**
 * Notes puffs skipped as off the screen, and the pool's size, at the end of a pass.
 * @param drawn puffs drawn
 * @param offscreen puffs not drawn (off the screen)
 * @param pool the pool's size
 * @param over 1 for the pool drawn over the cars, else 0
 */
export function notePuffPass(drawn: number, offscreen: number, pool: number, over: number) {
  COUNT.drawn += drawn;
  COUNT.offscreen += offscreen;
  LAST_POOL[over] = pool;
  if (pool > COUNT.peakPool) COUNT.peakPool = pool;
}

/** Starts the effects stage of a frame; the last frame's puff pass not reached is counted. */
export function beginPuffFrame() {
  COUNT.frames++;
  if (PENDING[0]) {
    COUNT.skippedFrames++;
    if (LAST_POOL[0] > 0) COUNT.skippedWithPuffs++;
  }
  if (PENDING[1]) {
    COUNT.overSkipped++;
    if (LAST_POOL[1] > 0) COUNT.overSkippedWithPuffs++;
  }
  PENDING[0] = true;
  PENDING[1] = true;
}

/**
 * Notes a frame's time as the puffs got it: a negative one (a frame stamped before the last) is
 * counted, with the most negative, ms.
 * @param frameDt the frame's wall time, s
 */
export function noteFrameDt(frameDt: number) {
  if (!(frameDt < 0)) return;
  COUNT.negativeDt++;
  if (frameDt * 1000 < COUNT.minDtMs) COUNT.minDtMs = frameDt * 1000;
}

/**
 * Notes that the puff pass of this frame ran.
 * @param over 1 for the pool drawn over the cars, else 0
 */
export function markPuffPass(over: number) {
  PENDING[over] = false;
}

/**
 * Notes a guarded stage that threw.
 * @param stage the stage's number in the frame (0 world, 1 effects, 2 cars, 3 blit)
 * @param message what it threw
 */
export function noteStageThrow(stage: number, message: string) {
  COUNT.stageThrows++;
  THROWS[stage] = (THROWS[stage] ?? 0) + 1;
  lastThrow = `${stage}: ${message}`.slice(0, 160);
}

/**
 * What the post carries, and a new count.
 * @returns the numbers
 */
export function takePuffStats() {
  const removed: Record<string, CauseCount> = {};
  for (const cause of CAUSES) {
    removed[cause] = { ...REMOVED[cause] };
    REMOVED[cause].all = 0;
    REMOVED[cause].seen = 0;
  }
  const stats = { ...COUNT, throwsByStage: { ...THROWS }, lastThrow, removed,
    seenKinds: { ...SEEN_KINDS }, lastSeen: { ...LAST_SEEN } };
  for (const key of Object.keys(COUNT) as (keyof typeof COUNT)[]) COUNT[key] = 0;
  for (const key of Object.keys(THROWS)) delete THROWS[key];
  return stats;
}

/**
 * The counts so far without resetting them (for tools).
 * @returns the numbers
 */
export function peekPuffStats() {
  return { ...COUNT, throwsByStage: { ...THROWS }, lastThrow, seenKinds: { ...SEEN_KINDS },
    lastSeen: { ...LAST_SEEN },
    removed: JSON.parse(JSON.stringify(REMOVED)) as Record<PuffCause, CauseCount> };
}
