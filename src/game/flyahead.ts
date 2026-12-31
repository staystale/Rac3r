// game/flyahead.ts - THE STORY FLY'S FIRST FIELDS PAINTED WHILE THE HOME IDLES (?flyworld): the
// land just past a level's floor is the same whenever the fly starts, so its sheets
// (game/fieldpath.ts) and its shading are made a piece at a time in what is left of the home's
// frames. A fly that starts too soon, or from a place they do not reach, paints its own as it
// always did.
import { FY0, FY1 } from '../world/bounds.ts';
import { landNow } from '../world/countryside.ts';
import type { Land } from '../world/countryside.ts';
import { LEVEL } from '../world/state.ts';
import { dropFarShade, readyFarShade } from '../render/farshade.ts';
import { noteWork } from '../render/flyview.ts';
import type { StripSize } from '../render/flyview.ts';
import type { OverviewJob } from '../render/overviewjob.ts';
import { sheetHigh, SHEET_WIDE } from './fieldpath.ts';
import { CLEAR_M } from './flyjoin.ts';
import { shared } from './state.ts';

// sheets painted ahead past the floor: as many as the strips the fields first cover the screen
// with; and the most there are with those over the floor that a climb from here shows
const PAST_FLOOR = [0, 1, 2], SHEETS = 6;
// ms of a frame left over for its picture to be finished in, the least and the most ms we work in
// one, and ms of a piece
const SPARE_MS = 6, LEAST_MS = 2, MOST_MS = 6, PIECE_MS = 2;
// the game's own ms a frame under which there is room for more than a piece
const LIGHT_MS = 5;
// m of ground past the view shaded on the GPU (its grids wrap at 512 m)
const PAST_VIEW_M = 200;
// ms the home must have run since the level came up
const SETTLE_MS = 2000;

/** Which fields are wanted: past which edge, at which sizes, on which line. */
export interface AheadPlan {
  way: number;
  size: StripSize;
  /** the camera's line, world x */
  lineX: number;
}

interface Ahead extends AheadPlan {
  level: unknown;
  land: Land | null;
  /** by their number: 0 starts at the floor's edge, those before it lie on the floor */
  jobs: Map<number, OverviewJob>;
  isShaded: boolean;
  /** pieces painted so far: the climb's ground and the sheets take turns */
  turns: number;
}

let ahead: Ahead | null = null, isWaiting = false;
// what the home shows, and since when: nothing is painted while its zoom still moves
let levelSeen: unknown = null, artPerMSeen = 0, seenAt = 0;

/** The canvases' memory is given back now. */
const letGo = (jobs: Iterable<OverviewJob>): void => {
  for (const { pictures } of jobs) pictures[0].overview.c.width = 0;
};

/** What was painted ahead is not wanted any more. */
export function dropAhead(): void {
  if (!ahead) return;
  letGo(ahead.jobs.values());
  dropFarShade();
  ahead = null;
}

/** @returns the world y of the floor's edge a fly goes out over */
const edgeY = ({ way }: AheadPlan): number => (way > 0 ? FY0 - CLEAR_M : FY1 + CLEAR_M);

/** @returns the world y of the middle of a sheet: number 0 starts at the floor's edge */
const sheetY = (plan: AheadPlan, index: number): number =>
  edgeY(plan) - plan.way * (index + 0.5) * plan.size.stepM;

/** Starts what a plan needs. */
function begin(plan: AheadPlan): Ahead {
  return { ...plan, level: LEVEL, land: landNow(), jobs: new Map(), isShaded: false, turns: 0 };
}

/** @returns the numbers of the sheets a fly from here would show first, the soonest first */
function wantedNow(plan: AheadPlan): Set<number> {
  const past = plan.way * (edgeY(plan) - shared.renderer.cam.y) / plan.size.stepM;
  const here = Math.floor(past);
  return new Set([here, here + 1, here - 1, ...PAST_FLOOR]);
}

/** @returns the next sheet to paint on (a new one takes the place of one not wanted), or null */
function nextSheet(one: Ahead): { index: number; job: OverviewJob } | null {
  const wanted = wantedNow(one), { size, jobs } = one;
  for (const index of wanted) {
    let job = jobs.get(index);
    if (job?.isDone) continue;
    if (!job) {
      const old = jobs.size < SHEETS ? undefined : [...jobs.keys()].find((had) => !wanted.has(had));
      if (old !== undefined) {
        letGo([jobs.get(old)!]);
        jobs.delete(old);
      }
      job = shared.renderer.flyView.startSheet({ x: one.lineX, y: sheetY(one, index) },
        size.wideM * SHEET_WIDE, sheetHigh(size), size.artPerM);
      jobs.set(index, job);
    }
    return { index, job };
  }
  return null;
}

/** @returns true when what is there serves a plan */
const serves = (one: Ahead, plan: AheadPlan): boolean => one.level === LEVEL
  && one.land === landNow() && one.way === plan.way && one.size.artPerM === plan.size.artPerM
  && one.size.stepM === plan.size.stepM && one.size.wideM === plan.size.wideM;

/** Makes the shading and the water of the ground the climb will show: true when all is there. */
function warmClimb({ way, size, lineX }: AheadPlan): boolean {
  const { cam, flyView } = shared.renderer;
  const half = size.highM / 2, far = half + PAST_VIEW_M;
  return flyView.warmLand({ x0: lineX - size.wideM / 2, x1: lineX + size.wideM / 2,
    y0: cam.y - (way > 0 ? far : half), y1: cam.y + (way > 0 ? half : far) });
}

/**
 * Paints the next piece: the floor's sheets here, then the ground the climb will show (shaded where
 * the camera is by now) in turn with the other sheets and their shading.
 * @returns false when there was nothing to do
 */
function paintPiece(one: Ahead): boolean {
  const next = nextSheet(one);
  if (!next || next.index >= 0) {
    if ((one.isShaded || one.turns++ % 2) && !warmClimb(one)) return true;
    if (one.isShaded) return false;
  }
  if (next) {
    shared.renderer.flyView.paintSheet(next.job, 'ahead');
    return true;
  }
  const half = one.size.wideM * SHEET_WIDE / 2;
  const edges = [sheetY(one, -0.5), sheetY(one, PAST_FLOOR.length - 0.5)];
  one.isShaded = readyFarShade({ x0: one.lineX - half, x1: one.lineX + half,
    y0: Math.min(...edges), y1: Math.max(...edges) }, performance.now() + PIECE_MS);
  return true;
}

const { port1: bell, port2: waiting } = new MessageChannel();
waiting.onmessage = ({ data: budgetMs }: MessageEvent<number>) => {
  isWaiting = false;
  if (!ahead || shared.flyStep || !shared.renderer.flyView.canPaint()) return;
  const began = performance.now();
  // (another piece only where the longest so far would still fit)
  let isMore = true, longest = 0;
  while (isMore && performance.now() - began + longest < budgetMs) {
    const from = performance.now();
    isMore = paintPiece(ahead);
    longest = Math.max(longest, performance.now() - from);
  }
  noteWork('ahead', began);
};

/**
 * One frame of the home is drawn: a piece is painted before the next one, if there is time.
 * @param plan what the fly from here would need
 * @param frameMs ms from the last frame to this one
 * @param workMs ms of it the game's own work took
 */
export function stepAhead(plan: AheadPlan, frameMs: number, workMs: number): void {
  if (levelSeen !== LEVEL || artPerMSeen !== plan.size.artPerM) {
    levelSeen = LEVEL;
    artPerMSeen = plan.size.artPerM;
    seenAt = performance.now();
  }
  if (isWaiting || shared.flyStep || performance.now() - seenAt < SETTLE_MS) return;
  if (ahead && !serves(ahead, plan)) dropAhead();
  const spareMs = Math.min(workMs < LIGHT_MS ? MOST_MS : PIECE_MS, frameMs - workMs - SPARE_MS);
  if (spareMs < LEAST_MS) return;
  if (!ahead) {
    ahead = begin(plan);
    return;
  }
  isWaiting = true;
  bell.postMessage(spareMs);
}

/**
 * A fly starts: what was painted ahead for it.
 * @param plan the fly's way, sizes and line
 * @returns the line a hair aside, so that the sheets' px lie on the screen's, and the sheets that
 *   are whole by their number (0 starts at the floor's edge); null: none serve
 */
export function takeAhead(plan: AheadPlan):
  { lineX: number; jobs: Map<number, OverviewJob> } | null {
  const one = ahead;
  if (!one) return null;
  const { size, lineX } = plan, aside = Math.abs(lineX - one.lineX);
  if (!serves(one, plan) || aside > size.wideM * (SHEET_WIDE - 1) / 2) {
    dropAhead();
    return null;
  }
  ahead = null;
  for (const [index, job] of one.jobs) {
    if (job.isDone) continue;
    letGo([job]);
    one.jobs.delete(index);
  }
  const pixels = Math.round((lineX - one.lineX) * size.artPerM);
  return { lineX: one.lineX + pixels / size.artPerM, jobs: one.jobs };
}
