// missions/voicehold.ts - WORDS WAIT FOR THE VOICE: the teacher and the examiner finish what they
// are saying before the next direction, but never keep it back for long. Pure: the node checks run
// it (tools/voiceholdcheck.mjs).

// s: the longest that words wait for the clip on air; then they cut in
export const HOLD_MAX_S = 1.3;

/**
 * Do the next words still wait for the clip on air.
 * @param leftS s left of the clip (0: none on air)
 * @param waitedS s they have waited so far
 * @returns true while they wait
 */
export const waitsForClip = (leftS: number, waitedS: number): boolean =>
  leftS > 0 && waitedS < HOLD_MAX_S;
