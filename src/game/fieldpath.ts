// game/fieldpath.ts - THE GROUND UNDER THE STORY FLY OVER THE FIELDS (game/flyfields.ts): the
// trip's straight way as a row of places one strip apart, each with its SHEET (the ground there
// painted flat, a band at a time: render/flyview.ts) ahead of the camera, dropped behind it.
import { withLand } from '../world/countryside.ts';
import type { Land } from '../world/countryside.ts';
import type { FlyView, StripSize } from '../render/flyview.ts';
import type { OverviewJob } from '../render/overviewjob.ts';
import type { Overview } from '../render/types.ts';

// a sheet is this much wider than the screen; those at a level's own view wider, as the camera
// eases there between the moving car and its line
const SHEET_WIDE = 1.2;
export const VIEW_WIDE = 2;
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
}

/** A sheet is done with: its memory is given back now, not when the canvas is collected. */
const letGo = (job: OverviewJob): void => {
  job.pictures[0].overview.c.width = 0;
};

/** A denser sheet round the level's own view: its picture and whether it was drawn. */
interface DenseSheet { job: OverviewJob; mb: number }

/** What a frame needs of the ground: the camera's centre and half the ground it shows, m. */
export interface DenseLook { x: number; y: number; halfWideM: number; halfHighM: number }

// m of the picture's edge a frame's ground must stay clear of (the camera is only predicted)
const DENSE_EDGE_M = 6;

/** @returns how many screens wide the sheet round a world y is */
const sheetWide = (leg: Leg, worldY: number, nearM: number): number =>
  leg.viewY !== null && Math.abs(worldY - leg.viewY) <= nearM ? VIEW_WIDE : SHEET_WIDE;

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
  let dense: DenseSheet | null = null;
  const placeAt = (metres: number) => ({ x: leg.x, y: leg.y0 - way * metres });
  const inLand = (paint: () => void) => {
    if (leg.land) withLand(leg.land, paint);
    else paint();
  };
  /** Links the finished sheets one under the other, for the live frames. */
  const relink = () => {
    chain = null;
    for (const job of sheets.values()) {
      if (!job.isDone) continue;
      const sheet = job.pictures[0].overview;
      sheet.under = chain ?? undefined;
      chain = sheet;
    }
    if (dense?.job.isDone) dense.job.pictures[0].overview.under = chain ?? undefined;
  };
  /** The denser sheet's memory is given back at once. */
  const dropDense = () => {
    if (dense) letGo(dense.job);
    dense = null;
  };
  return {
    placeAt,
    inLand,
    /** @returns the trip's metres at a world y */
    metresAt: (worldY: number) => (leg.y0 - worldY) * way,
    leg: () => leg,
    /**
     * The trip goes on in another world (the sheets are painted anew: theirs was the last one).
     * @param next the world
     */
    enter(next: Leg): void {
      leg = next;
      for (const job of sheets.values()) letGo(job);
      sheets.clear();
      dropDense();
      relink();
    },
    /**
     * Starts the denser sheet (?flysharp): ground painted as finely as the live tiles are at the
     * zoom they take over, for the frames just before them.
     * @param centre its centre, world m
     * @param centre.x x
     * @param centre.y y
     * @param wideM m across
     * @param highM m down
     * @param artPerM art px a metre
     * @param mostMb the memory it may take, MB
     * @returns its memory, MB (0: not started, it would take more than allowed)
     */
    startDense(centre: { x: number; y: number }, wideM: number, highM: number, artPerM: number,
      mostMb: number): number {
      dropDense();
      const mb = Math.ceil(wideM * artPerM) * Math.ceil(highM * artPerM) * 4 / 1e6;
      if (mb > mostMb) return 0;
      dense = { job: view.startSheet(centre, wideM, highM, artPerM), mb };
      return mb;
    },
    /** @returns true when it painted a band of the denser sheet (false: none, or it is whole) */
    paintDense(): boolean {
      if (!dense || dense.job.isDone) return false;
      const began = performance.now(), { job } = dense;
      inLand(() => view.paintSheet(job));
      view.stats.sheetMs += performance.now() - began;
      if (job.isDone) relink();
      return true;
    },
    isDenseWhole: () => !!dense?.job.isDone,
    hasDense: () => !!dense,
    dropDense,
    /**
     * Paints the next band of the sheet of a place.
     * @param index the place: index x a strip's step along the trip
     * @returns the sheet when it is whole, else null
     */
    paint(index: number): Overview | null {
      const began = performance.now();
      let job = sheets.get(index);
      if (job?.isDone) return job.pictures[0].overview;
      if (!job) {
        const place = placeAt(index * size.stepM);
        job = view.startSheet(place, size.wideM * sheetWide(leg, place.y, size.stepM),
          size.highM + SHEET_MORE_M, size.artPerM);
        sheets.set(index, job);
        const { width, height } = job.pictures[0].overview.c;
        view.stats.mostSheetMb = Math.max(sheets.size * width * height * 4 / 1e6,
          view.stats.mostSheetMb);
      }
      const painting = job;
      inLand(() => view.paintSheet(painting));
      view.stats.sheetMs += performance.now() - began;
      if (!job.isDone) return null;
      relink();
      return job.pictures[0].overview;
    },
    isWhole: (index: number) => !!sheets.get(index)?.isDone,
    /**
     * The ground of a live frame.
     * @param look the frame's camera and the ground it shows, when the denser sheet may be used
     * @returns the denser sheet over the finished sheets when it is whole and the frame lies
     * within it, else the finished sheets (null: none)
     */
    ground(look?: DenseLook): Overview | null {
      if (!look) return chain;
      if (!dense?.job.isDone) {
        view.stats.denseMissed++;
        return chain;
      }
      const picture = dense.job.pictures[0].overview;
      const isWithin = look.x - look.halfWideM >= picture.x0 + DENSE_EDGE_M
        && look.x + look.halfWideM <= picture.x1 - DENSE_EDGE_M
        && look.y - look.halfHighM >= picture.y0 + DENSE_EDGE_M
        && look.y + look.halfHighM <= picture.y1 - DENSE_EDGE_M;
      view.stats[isWithin ? 'denseDraws' : 'denseMissed']++;
      return isWithin ? picture : chain;
    },
    /**
     * Drops the sheets well behind a place.
     * @param metres the place, m along the trip
     */
    dropBehind(metres: number): void {
      let isChanged = false;
      for (const [index, job] of sheets) {
        if ((index + 0.5) * size.stepM > metres - size.highM) continue;
        letGo(job);
        sheets.delete(index);
        isChanged = true;
      }
      if (isChanged) relink();
    },
  };
}

export type FieldPath = ReturnType<typeof createFieldPath>;
