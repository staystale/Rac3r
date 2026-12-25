// render/overviewjob.ts - THE OVERVIEW PAINTED A BAND AT A TIME (?flylive): the lift's flat picture
// of a level (and the countryside's coarse one under it) is a whole screenful of ground painted
// in one go: MEASURED on the PC at CPU x4, painted in the first frame of the climb it was a
// 3.3 s frame. A job paints it in bands of BAND_PX rows over the idle frames of the menu race
// (or of the home), so the first lift frame finds it done; a lift that comes before it is done
// finishes the rest at once, as it always did.
import { trackCanvas } from '../core/memorybudget.ts';
import type { Overview } from './types.ts';

// px: the rows of one band (a band is one painter call: ~1/4 of a 1024 px picture's width)
export const BAND_PX = 256;

/** A picture being painted: its canvas, the world rectangle it covers and the rows done. */
interface Pending {
  overview: Overview;
  rect: [number, number, number, number];
  rowsDone: number;
}

/** The overview of a level being painted (the sharp picture, then the countryside's). */
export interface OverviewJob {
  level: unknown;
  layout: number;
  s0: number;
  pictures: Pending[];
  isDone: boolean;
}

/** Paints a world rectangle flat into a fresh canvas of a width in px (render/camera.ts). */
export type PaintBand = (left: number, top: number, right: number, bottom: number,
  widthPx: number) => Overview;

/**
 * The size in px a picture of a world rectangle gets: the width asked for, the height following
 * from the rectangle, or (a tall one) the longest side held to a limit.
 * @param rect [left, top, right, bottom], m
 * @param size the width asked for, px
 * @param maxPx the longest side allowed, px
 * @returns [width, height]
 */
export function overviewPixels(rect: number[], size: number, maxPx: number): [number, number] {
  const tallness = (rect[3] - rect[1]) / (rect[2] - rect[0]);
  const width = size, height = Math.max(1, Math.round(size * tallness));
  if (height > maxPx) return [Math.max(1, Math.round(maxPx / tallness)), maxPx];
  return [width, height];
}

/**
 * Starts a job: the canvases made, nothing painted.
 * @param keys what the picture is for: the level, its layout, the road's start
 * @param keys.level the level
 * @param keys.layout the layout id
 * @param keys.s0 the road's first point, m
 * @param rects the pictures' world rectangles and widths: the sharp one first
 * @param maxPx the longest side a picture may have, px
 * @returns the job
 */
export function startOverviewJob(keys: { level: unknown; layout: number; s0: number },
  rects: { rect: [number, number, number, number]; size: number }[], maxPx: number): OverviewJob {
  const pictures = rects.map(({ rect, size }): Pending => {
    const [width, height] = overviewPixels(rect, size, maxPx);
    const canvas = trackCanvas(document.createElement('canvas'));
    canvas.width = width;
    canvas.height = height;
    return { rect, rowsDone: 0,
      overview: { c: canvas, x0: rect[0], y0: rect[1], x1: rect[2], y1: rect[3] } };
  });
  return { ...keys, pictures, isDone: false };
}

/**
 * Paints the next band of a job.
 * @param job the job
 * @param paint paints a world rectangle into a fresh canvas
 * @param bandPx the rows of a band
 */
export function paintNextBand(job: OverviewJob, paint: PaintBand, bandPx = BAND_PX): void {
  const pending = job.pictures.find((picture) => picture.rowsDone < picture.overview.c.height);
  if (!pending) {
    job.isDone = true;
    return;
  }
  const target = pending.overview.c, [left, top, right, bottom] = pending.rect;
  const rowTo = Math.min(target.height, pending.rowsDone + bandPx);
  const metresPerRow = (bottom - top) / target.height;
  const band = paint(left, top + pending.rowsDone * metresPerRow, right,
    top + rowTo * metresPerRow, target.width);
  target.getContext('2d')!.drawImage(band.c, 0, pending.rowsDone);
  pending.rowsDone = rowTo;
  job.isDone = job.pictures.every((picture) => picture.rowsDone >= picture.overview.c.height);
}

/**
 * The finished job's overview: the sharp picture with the countryside's under it.
 * @param job a finished job
 * @returns the overview
 */
export function overviewOf(job: OverviewJob): Overview {
  const [sharp, ring] = job.pictures;
  if (ring) sharp.overview.under = ring.overview;
  return sharp.overview;
}
