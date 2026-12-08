// render/spriteguard.ts - A BLANK SPRITE GUARD. A phone's browser can drop a canvas's pixels under
// memory pressure; a cached car sprite that went blank would hide the car for as long as the
// cache keeps it. Each cached sprite canvas is read at one pixel (its centre) the first time it
// is drawn, and again every GUARD_EVERY_MS; one that had a pixel there and has none now is
// reported lost, so its owner drops it and paints it again.

/** Rebuilds the guard asked for, shown on the ?dev=1 readout (hud/controls.ts). */
export const SPRITE_GUARD = { rebuilt: 0 };

// ms between two reads of one canvas
const GUARD_EVERY_MS = 2000;
// ms between any two reads at all: one canvas a frame at most, so the cars made together at a
// level's start are not all read in one frame
const GUARD_GAP_MS = 12;

interface Watched { seen: number; at: number }
const WATCHED = new WeakMap<object, Watched>();
let lastReadAt = -Infinity;

/**
 * The alpha of a canvas's centre pixel, 0-255 (0 for a canvas with no size or that cannot be read).
 * @param canvas the canvas
 * @returns the alpha
 */
function centreAlpha(canvas: HTMLCanvasElement): number {
  if (!(canvas.width > 0 && canvas.height > 0)) return 0;
  try {
    const gfx = canvas.getContext('2d');
    if (!gfx) return 0;
    return gfx.getImageData(canvas.width >> 1, canvas.height >> 1, 1, 1).data[3];
  } catch {
    return 255;
  }
}

/**
 * Whether a cached sprite canvas has gone blank: it showed a pixel at its centre when first read
 * and shows none now. Cheap: a clock test, and a one-pixel read at most once a GUARD_EVERY_MS for
 * each canvas and once a GUARD_GAP_MS overall.
 * @param canvas the cached canvas
 * @param nowMs the clock, ms
 * @returns true when it is lost (the caller drops it and paints it again)
 */
export function isSpriteLost(canvas: HTMLCanvasElement, nowMs: number): boolean {
  const watched = WATCHED.get(canvas);
  if (watched && nowMs - watched.at < GUARD_EVERY_MS) return false;
  if (nowMs - lastReadAt < GUARD_GAP_MS) return false;
  lastReadAt = nowMs;
  const alpha = centreAlpha(canvas);
  if (!watched) {
    WATCHED.set(canvas, { seen: alpha, at: nowMs });
    return false;
  }
  watched.at = nowMs;
  if (watched.seen > 0 && alpha === 0) {
    SPRITE_GUARD.rebuilt++;
    return true;
  }
  return false;
}
