// story/carstlebest.ts - THE BEST LAP ON YOUR CASTLE TRACK (?carstle): one field in the save, the
// fastest clean whole lap and the car that did it; nothing else comes of a free lap (no money, no
// rep, no wear, no damage kept). Pure: no DOM; node tests it (tools/storysavecheck.mjs).
import type { StorySave } from './save.ts';

/** The best lap kept: seconds (to a hundredth) and the car's model id. */
export interface CarstleBest { timeS: number; carId: string }

// s: a lap shorter than this cannot be a lap of these tracks; longer than this is not kept
export const BEST_MIN_S = 10, BEST_MAX_S = 600;

/**
 * Notes a clean lap: it becomes the best when there is none or it is faster. Only the owner of the
 * Carstle keeps one, on the track that was locked in.
 * @param save the save, changed in place
 * @param levelId the level the lap was driven on
 * @param timeS the lap's time, seconds
 * @param carId the car's model id
 * @returns true when it is the new best (the save changed)
 */
export function noteCarstleLap(save: StorySave, levelId: string, timeS: number,
  carId: string): boolean {
  if (save.home !== 'carstle' || levelId !== 'storyhub-carstle-' + save.carstleTrack + '-track') {
    return false;
  }
  if (!(timeS >= BEST_MIN_S && timeS <= BEST_MAX_S) || !carId) return false;
  const rounded = Math.round(timeS * 100) / 100;
  if (save.carstleBest && save.carstleBest.timeS <= rounded) return false;
  save.carstleBest = { timeS: rounded, carId };
  return true;
}

/**
 * The best lap from anything (a saved record or a pasted code): kept only when it is whole.
 * @param value the field's value
 * @returns the record, or undefined
 */
export function toCarstleBest(value: unknown): CarstleBest | undefined {
  const data = value as Partial<CarstleBest> | null;
  if (!data || typeof data !== 'object') return undefined;
  const { timeS, carId } = data;
  if (typeof timeS !== 'number' || !(timeS >= BEST_MIN_S && timeS <= BEST_MAX_S)) return undefined;
  if (typeof carId !== 'string' || !/^[a-z0-9-]{1,40}$/.test(carId)) return undefined;
  return { timeS: Math.round(timeS * 100) / 100, carId };
}
