// ui/slowtaps.ts - with ?report=1: the menu buttons whose handler took long, by their label, for
// the phone report's post (a frame row only holds the handler's time: which button it was is here).

// ms: a handler this long is kept
const SLOW_MS = 40;
// the most kept between two posts
const KEEP = 8;
const slow: { label: string; ms: number; at: number }[] = [];

/**
 * Notes a button handler's time, kept when it was slow.
 * @param label the button's HTML label
 * @param took the handler's time
 */
export function noteTapTime(label: string, took: number): void {
  if (took < SLOW_MS || slow.length >= KEEP) return;
  slow.push({ label: label.replace(/<[^>]*>/g, '').trim().slice(0, 40), ms: Math.round(took),
    at: Math.round(performance.now()) });
}

/** @returns the slow taps since the last post (then forgets them) */
export function takeSlowTaps() {
  return slow.splice(0);
}
