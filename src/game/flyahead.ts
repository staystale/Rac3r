// game/flyahead.ts - THE STORY FLY'S FIRST FIELDS PAINTED WHILE THE MENU IDLES (?flyworld): the
// land just past a level's floor is the same whenever the fly starts, so its sheets
// (game/fieldpath.ts) and its shading are made a piece at a time in what is left of the menu's
// frames. A fly that starts too soon, or from a place they do not reach, paints its own as it
// always did.
import { FY0, FY1, FX0, FX1 } from '../world/bounds.ts';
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

// sheets painted ahead: as many as the strips the fields first cover the screen with
const SHEETS = 3;
// MB they may take together (they and the first strips stay under what the strips alone take later)
const MOST_MB = 16;
// ms of a frame that must be left over for a piece to be painted in it, and ms of a piece
const IDLE_MS = 8, PIECE_MS = 2;
// m of ground past the view shaded on the GPU (its grids wrap at 512 m)
const PAST_VIEW_M = 200;
// ms the menu must have run since the level came up
const SETTLE_MS = 2000;

/** Which fields are wanted: past which edge, how wide the camera may stand, at which sizes. */
export interface AheadPlan {
  way: number;
  size: StripSize;
  /** the camera's line when it is known, else null: anywhere over the floor */
  lineX: number | null;
}

interface Ahead extends AheadPlan {
  level: unknown;
  land: Land | null;
  /** the sheets' middle and width, m */
  middleX: number;
  wideM: number;
  jobs: OverviewJob[];
  isShaded: boolean;
}

let ahead: Ahead | null = null, isWaiting = false;
// what the menu shows, and since when: nothing is painted while its zoom still moves
let levelSeen: unknown = null, artPerMSeen = 0, seenAt = 0;

/** The canvases' memory is given back now. */
const letGo = (jobs: OverviewJob[]): void => {
  for (const { pictures } of jobs) pictures[0].overview.c.width = 0;
};

/** What was painted ahead is not wanted any more. */
export function dropAhead(): void {
  if (!ahead) return;
  letGo(ahead.jobs);
  dropFarShade();
  ahead = null;
}

/** @returns the world y of the middle of a sheet: number 0 starts at the floor's edge */
const sheetY = ({ way, size }: AheadPlan, index: number): number =>
  (way > 0 ? FY0 - CLEAR_M : FY1 + CLEAR_M) - way * (index + 0.5) * size.stepM;

/** Starts what a plan needs. */
function begin(plan: AheadPlan): Ahead {
  const { size, lineX } = plan, own = size.wideM * SHEET_WIDE;
  const most = MOST_MB * 1e6 / 4 / SHEETS / (size.stepM * size.artPerM) / size.artPerM;
  const wideM = lineX === null ? Math.max(own, Math.min(most, FX1 - FX0 + own)) : own;
  const middleX = lineX ?? (FX0 + FX1) / 2;
  const jobs = Array.from({ length: SHEETS }, (none, index) => shared.renderer.flyView.startSheet(
    { x: middleX, y: sheetY(plan, index) }, wideM, sheetHigh(size), size.artPerM));
  return { ...plan, level: LEVEL, land: landNow(), middleX, wideM, jobs, isShaded: false };
}

/** @returns true when what is there serves a plan */
const serves = (one: Ahead, plan: AheadPlan): boolean => one.level === LEVEL
  && one.land === landNow() && one.way === plan.way && one.size.artPerM === plan.size.artPerM
  && one.size.stepM === plan.size.stepM && one.size.wideM === plan.size.wideM
  && (plan.lineX === null) === (one.lineX === null);

/** Makes the shading and the water of the ground the climb will show. */
function warmClimb({ way, size, lineX }: AheadPlan): void {
  const { cam, flyView } = shared.renderer, middleX = lineX ?? cam.x;
  const half = size.highM / 2, far = half + PAST_VIEW_M;
  flyView.warmLand({ x0: middleX - size.wideM / 2, x1: middleX + size.wideM / 2,
    y0: cam.y - (way > 0 ? far : half), y1: cam.y + (way > 0 ? half : far) });
}

/** Paints the next piece: the sheets, their shading, then the ground the climb will show. */
function paintPiece(one: Ahead): void {
  if (one.isShaded) {
    warmClimb(one);
    return;
  }
  const job = one.jobs.find(({ isDone }) => !isDone);
  if (job) {
    shared.renderer.flyView.paintSheet(job, 'ahead');
    return;
  }
  const half = one.wideM / 2, edges = [sheetY(one, -0.5), sheetY(one, SHEETS - 0.5)];
  one.isShaded = readyFarShade({ x0: one.middleX - half, x1: one.middleX + half,
    y0: Math.min(...edges), y1: Math.max(...edges) }, performance.now() + PIECE_MS);
}

const { port1: bell, port2: waiting } = new MessageChannel();
waiting.onmessage = () => {
  isWaiting = false;
  if (!ahead || shared.flyStep || !shared.renderer.flyView.canPaint()) return;
  const began = performance.now();
  paintPiece(ahead);
  noteWork('ahead', began);
};

/**
 * One frame of the menu is drawn: a piece is painted before the next one, if there is time.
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
  if (workMs > frameMs - IDLE_MS) return;
  if (!ahead) {
    ahead = begin(plan);
    return;
  }
  isWaiting = true;
  bell.postMessage(0);
}

/**
 * A fly starts: what was painted ahead for it.
 * @param plan the fly's way, sizes and line
 * @returns the line a hair aside, so that the sheets' px lie on the screen's, and the sheets that
 *   are whole (the first starts at the floor's edge); null: none serve
 */
export function takeAhead(plan: AheadPlan & { lineX: number }):
  { lineX: number; jobs: (OverviewJob | null)[] } | null {
  const one = ahead;
  if (!one) return null;
  const { size, lineX } = plan, aside = Math.abs(lineX - one.middleX);
  if (!serves({ ...one, lineX }, plan) || aside > (one.wideM - size.wideM) / 2) {
    dropAhead();
    return null;
  }
  ahead = null;
  letGo(one.jobs.filter(({ isDone }) => !isDone));
  const pixels = Math.round((lineX - one.middleX) * size.artPerM);
  return { lineX: one.middleX + pixels / size.artPerM,
    jobs: one.jobs.map((job) => (job.isDone ? job : null)) };
}
