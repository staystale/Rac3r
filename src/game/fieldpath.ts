// game/fieldpath.ts - THE GROUND UNDER THE STORY FLY OVER THE FIELDS (game/flyfields.ts): the
// trip's straight way as a row of places one strip apart, each with its SHEET (the ground there
// painted flat, a band at a time: render/flyview.ts) ahead of the camera, dropped behind it.
import { withLand } from '../world/countryside.ts';
import { FIX } from '../core/fixes.ts';
import { noteWork } from '../render/flyview.ts';
import { createDenseSheet } from './flydense.ts';
import type { Land } from '../world/countryside.ts';
import type { FlyView, StripSize } from '../render/flyview.ts';
import type { OverviewJob } from '../render/overviewjob.ts';
import type { Overview } from '../render/types.ts';
import type { DenseLook } from './flydense.ts';

// a sheet is this much wider than the screen; those at a level's own view wider, as the camera
// eases there between the moving car and its line
export const SHEET_WIDE = 1.2;
export const VIEW_WIDE = FIX.flyworld ? 1.6 : 2;
// m more than a screen a sheet is high (neighbours lie over each other: no line between them)
const SHEET_MORE_M = 8;

/** The world the trip is in now: its line (x), the y of its start, and the land painted there. */
export interface Leg {
  x: number;
  /** world y at the trip's 0 m: a place s metres on is at y0 - way x s */
  y0: number;
  /** the land painted, or null: the level's own */
  land: Land | null;
  /** world y of the level's own view the camera leaves or comes down on (null: none here) */
  viewY: number | null;
  /** ?flyworld, a trip north: no frame shows a sheet's ground south of this world y */
  southY?: number;
}

/** A sheet is done with: its memory is given back now, not when the canvas is collected. */
const letGo = (job: OverviewJob): void => {
  job.pictures[0].overview.c.width = 0;
};

/**
 * Links the finished sheets one under the other, for the live frames.
 * @param sheets the sheets
 * @returns the top one (null: none is finished)
 */
function linkSheets(sheets: Map<number, OverviewJob>): Overview | null {
  let chain: Overview | null = null;
  for (const job of sheets.values()) {
    if (!job.isDone) continue;
    const sheet = job.pictures[0].overview;
    sheet.under = chain ?? undefined;
    chain = sheet;
  }
  return chain;
}

/** @returns the memory a sheet's picture takes, MB */
const megabytesOf = (job: OverviewJob): number => {
  const { width, height } = job.pictures[0].overview.c;
  return width * height * 4 / 1e6;
};

/** Lets go of the sheets up to a place, in steps along the trip; true when there were some. */
function takeBehind(sheets: Map<number, OverviewJob>, place: number): boolean {
  const behind = [...sheets].filter(([index]) => index <= place);
  for (const [index, job] of behind) {
    letGo(job);
    sheets.delete(index);
  }
  return behind.length > 0;
}

/** Notes the memory the sheets take now, if it is the most so far (the tools). */
function noteMemory({ stats }: FlyView, sheets: Map<number, OverviewJob>): void {
  const now = [...sheets.values()].reduce((sum, job) => sum + megabytesOf(job), 0);
  stats.mostSheetMb = Math.max(now, stats.mostSheetMb);
}

/** @returns how many screens wide the sheet round a world y is */
const sheetWide = (leg: Leg, worldY: number, nearM: number): number =>
  leg.viewY !== null && Math.abs(worldY - leg.viewY) <= nearM ? VIEW_WIDE : SHEET_WIDE;

/**
 * ?flywarm: the pictures to have on the GPU before the live camera draws them.
 * @param sheets the sheets
 * @param denser the denser sheet's canvas when it is whole, else null
 * @param isDenseIn true to include the denser sheet
 * @returns the whole sheets' canvases, the denser one last
 */
function warmList(sheets: Map<number, OverviewJob>, denser: HTMLCanvasElement | null,
  isDenseIn: boolean): HTMLCanvasElement[] {
  const list = [...sheets.values()].filter((job) => job.isDone)
    .map((job) => job.pictures[0].overview.c);
  return isDenseIn && denser ? [...list, denser] : list;
}

/**
 * A sheet's height. ?flyworld: a sheet is clear where the fields show, so no two may lie over each
 * other: they meet a hundredth of an art px short.
 * @param size the strips' sizes
 * @returns m
 */
export function sheetHigh(size: StripSize): number {
  return FIX.flyworld ? size.stepM - 0.01 / size.artPerM : size.highM + SHEET_MORE_M;
}

/**
 * ?flyworld: a sheet that reaches past the ground any frame shows ends there (its px where they
 * would lie anyway).
 * @param centre the whole sheet's middle
 * @param highM its height, m
 * @param artPerM art px a metre
 * @param southY the world y no frame shows ground past
 * @returns the middle and the height left, of one row at least
 */
function cutSouth(centre: { x: number; y: number }, highM: number, artPerM: number,
  southY: number): { centre: { x: number; y: number }; highM: number } {
  const rows = Math.ceil(highM * artPerM), top = centre.y - rows / artPerM / 2;
  const left = Math.max(1, Math.ceil((southY - top) * artPerM));
  if (left >= rows) return { centre, highM };
  // (half a px less: the sheet's own rounding up comes to the same rows)
  return { centre: { x: centre.x, y: top + left / artPerM / 2 }, highM: (left - 0.5) / artPerM };
}

/**
 * The row of sheets.
 * @param view the renderer's fly calls
 * @param size the strips' sizes
 * @param way +1 the trip flies north (y falls), -1 south
 * @returns its calls
 */
export function createFieldPath(view: FlyView, size: StripSize, way: number) {
  const sheets = new Map<number, OverviewJob>();
  let leg: Leg = { x: 0, y0: 0, land: null, viewY: null }, chain: Overview | null = null;
  const dense = createDenseSheet(view, (paint) => inLand(paint), letGo);
  const placeAt = (metres: number) => ({ x: leg.x, y: leg.y0 - way * metres });
  const inLand = (paint: () => void) => {
    if (leg.land) withLand(leg.land, paint);
    else paint();
  };
  const relink = () => {
    chain = linkSheets(sheets);
  };
  return {
    placeAt,
    inLand,
    /** @returns the trip's metres at a world y */
    metresAt: (worldY: number) => (leg.y0 - worldY) * way,
    leg: () => leg,
    dense,
    /**
     * The trip goes on in another world (the sheets are painted anew: theirs was the last one).
     * @param next the world
     */
    enter(next: Leg): void {
      leg = next;
      for (const job of sheets.values()) letGo(job);
      sheets.clear();
      dense.drop();
      relink();
    },
    /**
     * Paints the next band of the sheet of a place.
     * @param index the place: index x a strip's step along the trip
     * @param isLive true between live frames: a thinner band
     * @returns the sheet when it is whole, else null
     */
    paint(index: number, isLive = false): Overview | null {
      const began = performance.now();
      let job = sheets.get(index);
      if (job?.isDone) return job.pictures[0].overview;
      if (!job) {
        const place = placeAt(index * size.stepM), wide = sheetWide(leg, place.y, size.stepM);
        const cut = cutSouth(place, sheetHigh(size), size.artPerM, leg.southY ?? Infinity);
        job = view.startSheet(cut.centre, size.wideM * wide, cut.highM, size.artPerM);
        sheets.set(index, job);
        noteMemory(view, sheets);
      }
      const painting = job;
      inLand(() => view.paintSheet(painting, isLive ? 'live' : 'covered'));
      noteWork('sheet', began);
      if (!job.isDone) return null;
      relink();
      return job.pictures[0].overview;
    },
    /** Takes a whole sheet of the same height painted elsewhere (game/flyahead.ts) for a place. */
    adopt(index: number, job: OverviewJob): void {
      if (index < 0) return void letGo(job);   // (behind the trip's start: nothing shows it)
      sheets.set(index, job);
      noteMemory(view, sheets);
      relink();
    },
    warmPictures: (isDenseIn: boolean) => warmList(sheets, dense.canvas(), isDenseIn),
    /** @returns the finished sheets, linked */
    whole: (): Overview | null => chain,
    isWhole: (index: number) => !!sheets.get(index)?.isDone,
    /**
     * The ground of a live frame.
     * @param look the camera and ground shown, when the denser sheet may serve
     * @returns that sheet over the finished ones when it serves, else the finished sheets
     */
    ground: (look?: DenseLook): Overview | null => dense.pick(look, chain),
    /**
     * Drops the sheets well behind a place.
     * @param metres the place, m along the trip
     */
    dropBehind(metres: number): void {
      if (takeBehind(sheets, (metres - size.highM) / size.stepM - 0.5)) relink();
    },
  };
}

export type FieldPath = ReturnType<typeof createFieldPath>;
