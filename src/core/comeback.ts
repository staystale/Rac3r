// core/comeback.ts - WHAT THE PAGE LOST WHILE IT WAS AWAY. A phone's browser may drop the canvases
// of a page in the background (the owner's iPhone, mid-race): their pixels go blank and their
// contexts go back to a fresh one's state (no transform: the HUD at two thirds, the art buffer
// sliding against the GPU ground). Nothing tells the page: a context's own state, read from
// script, may still say what it was. So the PIXELS are asked:
// - as the page is hidden, every picture that is not made again by itself is KEPT (its pixels, in
//   the blocks that hold any, and its context's state), smallest first, up to KEEP_MOST_MB;
// - as it is seen again one pixel of each is read back (all through one small canvas, one read):
//   one that had a pixel there and has none now was wiped, and is put back as it was, in place, so
//   whatever holds it goes on with it;
// - the ground tiles and surface textures (most of the memory) are not kept but painted again:
//   they are looked at through one 8 x 8 thumbnail each, and one wiped drops them all
//   (onPicturesLost).
// Two small sentinel canvases (one of each kind the browser makes) tell a loss that comes a moment
// after the return. With nothing lost, nothing is written to any canvas.
// A canvas without transparency (the fly's strips) comes back BLACK, not see-through: there a
// pixel that is not black is the one looked at.
import { trackedCanvases } from './memorybudget.ts';

// MB of pixels kept while the page is hidden, at most (they are let go soon after the return)
// (a race: 13 MB; the Story home 31; the fly's strips 70 at 844 x 390, dpr 3)
const KEEP_MOST_MB = 96;
// px: the side of the blocks a picture is read in (an empty block is not kept)
const BLOCK_PX = 256;
// px: the side of a repainted picture's thumbnail, and thumbnails or probes in a row
const THUMB_PX = 8, PER_ROW = 64;
const SENTINEL_PX = 4;
const BYTES_MB = 1048576;

type Ctx2d = CanvasRenderingContext2D;
// the state a context may have been given once, when its canvas was made
const STATE_KEYS = ['lineCap', 'lineJoin', 'lineWidth', 'miterLimit', 'strokeStyle', 'fillStyle',
  'globalAlpha', 'globalCompositeOperation', 'imageSmoothingEnabled', 'imageSmoothingQuality',
  'font', 'textAlign', 'textBaseline'] as const;

/** A picture kept while the page is hidden. */
interface Kept {
  ref: WeakRef<HTMLCanvasElement>;
  width: number;
  height: number;
  blocks: { x: number; y: number; image: ImageData }[];
  /** a pixel that shows, px */
  probe: { x: number; y: number };
  isOpaque: boolean;
  state: unknown[];
  transform: DOMMatrix;
}

// drawn afresh every frame: never kept, only given a fresh state after a loss
const REDRAWN = new Set<HTMLCanvasElement>();
// painted again by their owners after a loss (onPicturesLost)
const REPAINTED = new WeakSet<object>();
const droppers: (() => void)[] = [];

let kept: Kept[] = [];
let thumbed: WeakRef<HTMLCanvasElement>[] = [];
let sentinels: Ctx2d[] = [];

/** What the last leaving and return did (tools/comebackcheck.mjs, window.__game.comeback). */
export const COMEBACK_STATS = { kept: 0, keptMb: 0, notKeptMb: 0, keepMs: 0, lost: 0, tilesLost: 0,
  restored: 0, backMs: 0, returns: 0, repaints: 0, late: 0 };

/**
 * Marks a canvas that is drawn afresh every frame.
 * @param canvas the canvas
 * @returns the same canvas
 */
export function noteRedrawn(canvas: HTMLCanvasElement): HTMLCanvasElement {
  REDRAWN.add(canvas);
  return canvas;
}

/**
 * Marks a canvas whose owner paints it again after a loss (it is looked at, not kept).
 * @param canvas the canvas
 * @returns the same canvas
 */
export function noteRepainted<T extends HTMLCanvasElement>(canvas: T): T {
  REPAINTED.add(canvas);
  return canvas;
}

/**
 * Registers what drops a cache of pictures so that they are painted again.
 * @param drop drops them
 */
export function onPicturesLost(drop: () => void): void { droppers.push(drop); }

/** Drops every registered cache: the pictures are painted again when next drawn. */
export function dropLostPictures(): void {
  for (const drop of droppers) drop();
}

/**
 * The first pixel of an image that shows, an opaque one if there is any.
 * @param image the image
 * @param isOpaque of a canvas without transparency: a pixel that is not black
 * @returns its index, or -1 for an empty image
 */
function shownPixel(image: ImageData, isOpaque: boolean): number {
  const pixels = new Uint32Array(image.data.buffer);
  if (isOpaque) return pixels.findIndex((pixel) => (pixel & 0xffffff) !== 0);
  let faint = -1;
  for (let i = 0; i < pixels.length; i++) {
    const alpha = pixels[i] >>> 24;
    if (alpha === 255) return i;
    if (alpha > 0 && faint < 0) faint = i;
  }
  return faint;
}

/**
 * Keeps a picture: its blocks that hold any pixel, and its context's state.
 * @param canvas the canvas
 * @param ctx its context
 * @returns the kept picture, or null for an empty one
 */
function keepPicture(canvas: HTMLCanvasElement, ctx: Ctx2d): Kept | null {
  const { width, height } = canvas, blocks: Kept['blocks'] = [];
  const isOpaque = ctx.getContextAttributes().alpha === false;
  let probe: Kept['probe'] | null = null;
  for (let y = 0; y < height; y += BLOCK_PX) {
    for (let x = 0; x < width; x += BLOCK_PX) {
      const image = ctx.getImageData(x, y, Math.min(BLOCK_PX, width - x),
        Math.min(BLOCK_PX, height - y));
      const shown = shownPixel(image, isOpaque);
      if (shown < 0) continue;
      blocks.push({ x, y, image });
      probe ??= { x: x + shown % image.width, y: y + Math.floor(shown / image.width) };
    }
  }
  if (!probe) return null;
  return { ref: new WeakRef(canvas), width, height, blocks, probe, isOpaque,
    state: STATE_KEYS.map((key) => ctx[key]), transform: ctx.getTransform() };
}

/**
 * A fresh small canvas to read through.
 * @param height px
 * @param isCpu for pictures held by the CPU (the tiles), else by the GPU
 * @returns its context
 */
function readingCanvas(height: number, isCpu: boolean): Ctx2d | null {
  const canvas = document.createElement('canvas');
  canvas.width = PER_ROW * (isCpu ? THUMB_PX : 1);
  canvas.height = Math.max(1, height);
  return canvas.getContext('2d', isCpu ? { willReadFrequently: true } : undefined);
}

/**
 * Which of the repainted pictures show anything, by a thumbnail each.
 * @param refs the pictures
 * @returns true for each that does
 */
function thumbsShow(refs: WeakRef<HTMLCanvasElement>[]): boolean[] {
  const ctx = readingCanvas(Math.ceil(refs.length / PER_ROW) * THUMB_PX, true);
  if (!ctx || !refs.length) return refs.map(() => false);
  refs.forEach((ref, index) => {
    const canvas = ref.deref();
    if (canvas && canvas.width && canvas.height) ctx.drawImage(canvas, (index % PER_ROW) * THUMB_PX,
      Math.floor(index / PER_ROW) * THUMB_PX, THUMB_PX, THUMB_PX);
  });
  const { data, width } = ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height);
  return refs.map((_ref, index) => {
    const left = (index % PER_ROW) * THUMB_PX, top = Math.floor(index / PER_ROW) * THUMB_PX;
    for (let row = top; row < top + THUMB_PX; row++) {
      for (let col = left; col < left + THUMB_PX; col++) {
        if (data[(row * width + col) * 4 + 3] > 0) return true;
      }
    }
    return false;
  });
}

/** Paints the two sentinels: a canvas of the GPU's kind and one of the CPU's. */
function setSentinels(): void {
  if (!sentinels.length) {
    for (const isCpu of [false, true]) {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = SENTINEL_PX;
      const ctx = canvas.getContext('2d', isCpu ? { willReadFrequently: true } : undefined);
      if (ctx) sentinels.push(ctx);
    }
  }
  for (const ctx of sentinels) {
    // (the whole canvas made again: a dead one is not painted on)
    ctx.canvas.width = SENTINEL_PX;
    ctx.fillStyle = '#ff00ff';
    ctx.fillRect(0, 0, SENTINEL_PX, SENTINEL_PX);
  }
}

/**
 * Whether the canvases were wiped since the sentinels were last painted.
 * @returns true when either sentinel is blank
 */
export const areSentinelsLost = (): boolean =>
  sentinels.some((ctx) => ctx.getImageData(1, 1, 1, 1).data[3] === 0);

/** The page is hidden: the pictures are kept, and the repainted ones looked at. */
export function keepPictures(): void {
  const began = performance.now();
  forgetPictures();
  setSentinels();
  const all = new Set<unknown>([...trackedCanvases(), ...document.querySelectorAll('canvas')]);
  const canvases = [...all].filter((each): each is HTMLCanvasElement =>
    each instanceof HTMLCanvasElement && each.width * each.height > 0 && !REDRAWN.has(each));
  const looked = canvases.filter((canvas) => REPAINTED.has(canvas))
    .map((canvas) => new WeakRef(canvas));
  const isShown = thumbsShow(looked);
  thumbed = looked.filter((_ref, index) => isShown[index]);
  let bytes = 0, left = 0;
  const toKeep = canvases.filter((canvas) => !REPAINTED.has(canvas))
    .sort((one, other) => one.width * one.height - other.width * other.height);
  for (const canvas of toKeep) {
    if (bytes > KEEP_MOST_MB * BYTES_MB) {
      left += canvas.width * canvas.height * 4;
      continue;
    }
    // (no 2D context: the GPU ground)
    const ctx = canvas.getContext('2d'), picture = ctx && keepPicture(canvas, ctx);
    if (!picture) continue;
    kept.push(picture);
    for (const block of picture.blocks) bytes += block.image.data.length;
  }
  Object.assign(COMEBACK_STATS, { kept: kept.length, keptMb: bytes / BYTES_MB,
    notKeptMb: left / BYTES_MB, keepMs: performance.now() - began });
}

/** The kept pixels are let go. */
export function forgetPictures(): void {
  kept = [];
  thumbed = [];
}

/**
 * Whether a kept picture's canvas still has the size it had (else its owner made it anew).
 * @param picture the kept picture
 * @returns its canvas, or null
 */
function canvasOf(picture: Kept): HTMLCanvasElement | null {
  const canvas = picture.ref.deref();
  return canvas && canvas.width === picture.width && canvas.height === picture.height
    ? canvas : null;
}

/**
 * The kept pictures that are blank where they showed a pixel.
 * @returns the wiped ones
 */
function wipedPictures(): Kept[] {
  const ctx = readingCanvas(Math.ceil(kept.length / PER_ROW), false);
  if (!ctx || !kept.length) return [];
  ctx.imageSmoothingEnabled = false;
  kept.forEach((picture, index) => {
    const canvas = canvasOf(picture);
    if (canvas) ctx.drawImage(canvas, picture.probe.x, picture.probe.y, 1, 1, index % PER_ROW,
      Math.floor(index / PER_ROW), 1, 1);
  });
  const { data } = ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height);
  return kept.filter((picture, index) => {
    const [red, green, blue, alpha] = data.subarray(index * 4, index * 4 + 4);
    return (!alpha || (picture.isOpaque && !(red + green + blue))) && canvasOf(picture);
  });
}

/**
 * Puts a wiped picture back as it was kept, in place.
 * @param picture the kept picture
 */
function putBack(picture: Kept): void {
  const canvas = canvasOf(picture), ctx = canvas && canvas.getContext('2d');
  if (!canvas || !ctx) return;
  // (setting the size makes a new store and a fresh state, whatever script still reads of the old)
  canvas.width = picture.width;
  for (const { x, y, image } of picture.blocks) ctx.putImageData(image, x, y);
  STATE_KEYS.forEach((key, index) => {
    (ctx as unknown as Record<string, unknown>)[key] = picture.state[index];
  });
  ctx.setTransform(picture.transform);
}

/**
 * The page is seen again (or a loss was noticed since): the wiped pictures are put back.
 * @returns true when anything was lost (the caller then has the rest painted again)
 */
export function restorePictures(): boolean {
  const wiped = wipedPictures(), isShown = thumbsShow(thumbed);
  const tilesLost = thumbed.filter((ref, index) => !isShown[index] && ref.deref()).length;
  const isLost = wiped.length > 0 || tilesLost > 0 || areSentinelsLost();
  Object.assign(COMEBACK_STATS, { lost: wiped.length, tilesLost, restored: wiped.length });
  if (!isLost) return false;
  wiped.forEach(putBack);
  for (const canvas of REDRAWN) canvas.width = Number(canvas.width);
  setSentinels();
  return true;
}
