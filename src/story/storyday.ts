// story/storyday.ts - THE STORY DAY: the one clock everything in Story that refreshes by the day
// reads (SPUM's part-worn stock now; the highway run versions, insurance and sponsor offers later).
// A day is the player's LOCAL day on the real clock: it turns at their midnight. No DOM.

const DAY_MS = 86400000, MS_PER_MINUTE = 60000;

/** The Story day: its number and a seed that stays the same all day. */
export interface StoryDay { day: number; seed: number }

/**
 * The Story day now: the whole local days since 1 Jan 1970, and a 32-bit seed mixed from it
 * (equal seeds are never wanted on neighbouring days, so it is hashed, not the day itself).
 * @param nowMs the time, ms since 1970 (default: the clock now)
 * @returns the day and its seed
 */
export function storyDay(nowMs: number = Date.now()): StoryDay {
  const localMs = nowMs - new Date(nowMs).getTimezoneOffset() * MS_PER_MINUTE;
  const day = Math.floor(localMs / DAY_MS);
  let seed = Math.imul(day + 1, 0x9e3779b1) >>> 0;
  seed = Math.imul(seed ^ (seed >>> 15), 0x85ebca6b) >>> 0;
  seed = Math.imul(seed ^ (seed >>> 13), 0xc2b2ae35) >>> 0;
  return { day, seed: (seed ^ (seed >>> 16)) >>> 0 };
}
