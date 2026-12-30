// render/repaintshare.ts - HOW MUCH PICTURE-PAINTING A FRAME MAY DO (?homegarage): when the zoom steps,
// every standing car's picture is the wrong size at once. A frame repaints them for about
// REPAINT_MS_PER_FRAME ms and the rest are drawn from their old picture, scaled, until the next
// frame. The totals are kept for the tools (tools/scratch/_n63long.mjs).

// ms of repainting a frame; the gap in ms that makes a call a new frame's
const REPAINT_MS_PER_FRAME = 2, SAME_FRAME_GAP_MS = 8;

/** What has been repainted since the page began: pictures, ms, and drawn old instead. */
export const REPAINT_STATS = { count: 0, ms: 0, stale: 0 };

let lastCallAt = 0, spentMs = 0;

/** @returns whether this frame's share of repaint time is still unspent */
export function mayRepaint(): boolean {
  const now = performance.now();
  if (now - lastCallAt > SAME_FRAME_GAP_MS) spentMs = 0;
  lastCallAt = now;
  if (spentMs < REPAINT_MS_PER_FRAME) return true;
  REPAINT_STATS.stale++;
  return false;
}

/**
 * Notes a picture just painted.
 * @param tookMs what it took
 */
export function noteRepaint(tookMs: number): void {
  spentMs += tookMs;
  lastCallAt = performance.now();
  REPAINT_STATS.count++;
  REPAINT_STATS.ms += tookMs;
}
