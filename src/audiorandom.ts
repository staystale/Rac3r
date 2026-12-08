// audiorandom.ts - THE ONE RANDOM NUMBER OF THE SOUNDS. Math.random is the sim's stream (a test
// seeds it so a run replays): a sound that drew from it - a bed's start offset - moved every later
// draw by when a sound happened to start, so a seed did not replay the same and a muted phone
// played a different game. Every sound's random choice (which recording, its pitch and level, where
// a loop starts) comes from this generator, which nothing but sound reads.
import { lcg } from './core/random.ts';

/**
 * A random number 0..1 for a sound's own choices.
 * @returns the number
 */
export const audioRandom: () => number = lcg(20240607);
