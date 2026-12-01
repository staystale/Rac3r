// menu/paintlock.ts - THE PAINT LOCK (?paintlock, owner 12-01: "something you have to upgrade to,
// but only a few times"): the garage's PAINT opens only for a car at QUALITY 5+ and BODY 3+, read
// from its current levels (the ones TRY set too), so it unlocks the moment they are reached - in
// TEST mode as in Story. Below them PAINT is greyed with what it needs. No banner.
import { FIX } from '../core/fixes.ts';
import { levelsOf, type CarLevels } from '../carlevels.ts';

// the least QUALITY and BODY PAINT needs (owner's ranges: QUALITY 4-5, BODY 3-4)
export const PAINT_MIN_QUALITY = 5;
export const PAINT_MIN_BODY = 3;

/**
 * What PAINT still needs on a car at its levels, or null when it is open (the switch off, or a
 * car with no levels).
 * @param carId the roster id
 * @param saved its saved levels (profile.levels), none for its stock
 * @returns the reason ('NEEDS QUALITY 5 · BODY 3'), or null
 */
export function paintLockReason(carId: string, saved?: Partial<CarLevels> | null): string | null {
  if (!FIX.paintlock) return null;
  const levels = levelsOf(carId, saved);
  if (!levels) return null;
  const needs: string[] = [];
  if (levels.quality < PAINT_MIN_QUALITY) needs.push(`QUALITY ${PAINT_MIN_QUALITY}`);
  if (levels.body < PAINT_MIN_BODY) needs.push(`BODY ${PAINT_MIN_BODY}`);
  return needs.length ? 'NEEDS ' + needs.join(' · ') : null;
}
