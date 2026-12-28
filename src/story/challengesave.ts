// story/challengesave.ts - WHAT THE SAVE KEEPS OF THE CHALLENGES (?challenges): per challenge the
// best place, whether it was won, and the game day of the last win (the rematch comes back the
// next day). An additive field: an old save has none, and anything that is not a record is dropped
// when a save or a pasted code is read.
const ID_SHAPE = /^chal-[a-z0-9-]{1,40}$/;
// the most challenges a save keeps (8 types x 6 ranks, with room)
export const CHALLENGES_KEPT = 60;
const PLACE_MAX = 99, DAY_MAX = 99999999;

/** One challenge's record. */
export interface ChallengeRecord { best: number; won: boolean; day: number }

/**
 * A whole number in range from anything.
 * @param value the parsed value
 * @param top the largest kept
 * @returns the number (0 when it is not one)
 */
const whole = (value: unknown, top: number): number => (Number.isInteger(value)
  && (value as number) >= 0 ? Math.min(top, value as number) : 0);

/**
 * The challenge records from anything.
 * @param value the parsed field
 * @returns the records by id, or undefined when there are none
 */
export function toChallenges(value: unknown): Record<string, ChallengeRecord> | undefined {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return undefined;
  const out: Record<string, ChallengeRecord> = {};
  for (const [key, each] of Object.entries(value as Record<string, unknown>)) {
    if (Object.keys(out).length >= CHALLENGES_KEPT) break;
    if (!ID_SHAPE.test(key) || !each || typeof each !== 'object') continue;
    const data = each as Record<string, unknown>;
    out[key] = { best: whole(data.best, PLACE_MAX), won: data.won === true,
      day: whole(data.day, DAY_MAX) };
  }
  return Object.keys(out).length ? out : undefined;
}
