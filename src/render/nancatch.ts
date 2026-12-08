// render/nancatch.ts - WHO HANDS OUT A PLACE THAT IS NOT A NUMBER (sim rule 5). A water puff was
// seen born with x, y, vx and vy all NaN; the draw now survives it (render/framesafe.ts,
// world/wear.ts groundAt), but something upstream gave it. The water's entry points check what
// they are given and what they make, and keep what they find here (at most NAN_KEEP, the first
// ones): the thing, its numbers and where it was made. The ?dev=1 readout shows how many.

/** What was caught: what, where in the code, and the numbers. */
export interface NanFind { what: string; at: string; numbers: Record<string, unknown> }

const NAN_KEEP = 8;
/** The first NAN_KEEP finds. */
export const NAN_FINDS: NanFind[] = [];
/** How many were found in all. */
export const NAN_COUNT = { n: 0 };

/**
 * Keeps a find.
 * @param what what was wrong
 * @param numbers the numbers of the thing
 */
export function noteNan(what: string, numbers: Record<string, unknown>) {
  NAN_COUNT.n++;
  if (NAN_FINDS.length >= NAN_KEEP) return;
  const frames = (new Error().stack || '').split('\n').slice(2, 7);
  const clean = (line: string) => line.replace(new RegExp("^.*/src/"), "").trim();
  NAN_FINDS.push({ what, numbers, at: frames.map(clean).join(' < ') });
}

/**
 * Whether numbers are all finite.
 * @param values the numbers
 * @returns true when none is NaN or infinite
 */
export const allFinite = (...values: number[]) => Number.isFinite(values.reduce((sum, value) =>
  sum + value, 0));
