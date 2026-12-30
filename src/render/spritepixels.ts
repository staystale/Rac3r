// render/spritepixels.ts: a sprite's pixels to work on (a dent, a crumple, a lost part), read back
// from its canvas ONCE and copied after. A read back (getImageData) waits for all the drawing
// queued before it: in a 20-car pile-up the cars were re-dented several times a frame and the
// reads were ~22 % of the frame (tools/scratch/_benchprof.mjs). A sprite canvas is never painted
// again once it is built (a new look is a new canvas), so its pixels stay what was read.
import { trackCanvas } from '../core/memorybudget.ts';

// the pixels a copy of each sprite canvas read back as
const READ = new WeakMap<HTMLCanvasElement, ImageData>();
// sprites made and not read yet, read one a frame (readNextSprite): a crash dents a whole field
// in a quarter second, and their first reads all landed in its frames
const WAITING: HTMLCanvasElement[] = [];
// what the reads were (the tools read it): queued reads made, on-demand reads (a dent that found
// its sprite unread, a stall), the time of each kind (ms), and the labels of the on-demand ones
export const READ_STATS = { queued: 0, queuedMs: 0, demand: 0, demandMs: 0,
  demandLabels: [] as string[] };
const LABELS = new WeakMap<HTMLCanvasElement, string>();

/**
 * Read a sprite back now: drawn onto a fresh canvas and read there, kept.
 * @param source the sprite's canvas (never painted again)
 * @returns its pixels
 */
function readSprite(source: HTMLCanvasElement): ImageData {
  const copy = trackCanvas(document.createElement('canvas'));
  copy.width = source.width;
  copy.height = source.height;
  const copyCtx = copy.getContext('2d')!;
  copyCtx.drawImage(source, 0, 0);
  const read = copyCtx.getImageData(0, 0, copy.width, copy.height);
  READ.set(source, read);
  return read;
}

/**
 * A sprite just built that may be dented later: read it on a quiet frame (readNextSprite).
 * @param source the sprite's canvas (never painted again)
 * @param label what it is, for the read statistics
 */
export function readSoon(source: HTMLCanvasElement, label = '') {
  if (label) LABELS.set(source, label);
  if (!READ.has(source)) WAITING.push(source);
}

/**
 * Read the oldest sprite waiting, if any (the game loop calls it once a frame).
 * @returns true when one was read
 */
export function readNextSprite(): boolean {
  while (WAITING.length) {
    const source = WAITING.shift()!;
    if (READ.has(source)) continue;
    const began = performance.now();
    readSprite(source);
    READ_STATS.queued++;
    READ_STATS.queuedMs += performance.now() - began;
    return true;
  }
  return false;
}

/**
 * A sprite just made by putting pixels (nothing drawn on it after): keep what reading it back
 * will give, so it is never read back (a dented car's sprite is made again at each step of its
 * damage; then the parts it lost are taken off it). Only when every pixel is opaque or clear:
 * those are stored exactly (a clear one reads back as transparent black); a partly clear one is
 * left to be read.
 * @param canvas the sprite's canvas, as put
 * @param img the pixels put on it
 */
export function notePutPixels(canvas: HTMLCanvasElement, img: ImageData) {
  const data = img.data, read = new Uint8ClampedArray(data.length);
  for (let i = 0; i < data.length; i += 4) {
    const alpha = data[i + 3];
    if (alpha === 0) continue;
    if (alpha !== 255) return;
    read[i] = data[i]; read[i + 1] = data[i + 1]; read[i + 2] = data[i + 2]; read[i + 3] = 255;
  }
  READ.set(canvas, new ImageData(read, img.width, img.height));
}

/**
 * A sprite's pixels to read, not change (read back once, kept).
 * @param source the sprite's canvas (never painted again)
 * @returns its pixels
 */
export function spritePixels(source: HTMLCanvasElement): ImageData {
  return READ.get(source) || readOnDemand(source);
}

/**
 * A sprite read because something needed its pixels now (counted: it is a stall).
 * @param source the sprite's canvas
 * @returns its pixels
 */
function readOnDemand(source: HTMLCanvasElement): ImageData {
  const began = performance.now();
  const read = readSprite(source);
  READ_STATS.demand++;
  READ_STATS.demandMs += performance.now() - began;
  if (READ_STATS.demandLabels.length < 20) READ_STATS.demandLabels.push(LABELS.get(source) ?? '?');
  return read;
}

/** A fresh canvas the size of a sprite, its context, and the sprite's pixels to change and put. */
export interface SpriteWork {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  img: ImageData;
}

/**
 * A fresh canvas the size of a sprite and a copy of the sprite's pixels - what drawing the sprite
 * onto the canvas and reading it back gives - to change and put back with putImageData (the whole
 * canvas).
 * @param source the sprite's canvas (never painted again)
 * @returns the canvas, its context and the pixels
 */
export function spriteToWork(source: HTMLCanvasElement): SpriteWork {
  const canvas = trackCanvas(document.createElement('canvas'));
  canvas.width = source.width;
  canvas.height = source.height;
  const ctx = canvas.getContext('2d')!, read = READ.get(source) || readOnDemand(source);
  return { canvas, ctx, img: new ImageData(new Uint8ClampedArray(read.data), read.width,
    read.height) };
}
