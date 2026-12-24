// menu/paintlock.ts - THE PAINT LOCK (owner 12-01: "something you have to upgrade to,
// but only a few times"): the garage's PAINT opens only for a car at QUALITY 5+ and BODY 3+, read
// from its current levels (the ones TRY set too), so it unlocks the moment they are reached - in
// TEST mode as in Story. Below them PAINT is greyed with what it needs. No banner. RIMS the same,
// lower (owner 12-02: "locked but easier to unlock"). A livery painted before a downgrade stays.
import { levelsOf, type CarLevels } from '../carlevels.ts';
import { FIX } from '../core/fixes.ts';

// the least QUALITY and BODY PAINT needs (owner's ranges: QUALITY 4-5, BODY 3-4)
export const PAINT_MIN_QUALITY = 5;
// (?customlock: BODY 4 - nearly every car starts at BODY 3, so one body upgrade opens it)
export const PAINT_MIN_BODY = FIX.customlock ? 4 : 3;
// the least QUALITY and BODY RIMS need (lower than PAINT's)
export const RIMS_MIN_QUALITY = 3;
export const RIMS_MIN_BODY = 2;

/**
 * What PAINT (or RIMS) still needs on a car at its levels, or null when it is open (the switch
 * off, or a car with no levels).
 * @param carId the roster id
 * @param saved its saved levels (profile.levels), none for its stock
 * @param isRims the RIMS lock (lower) instead of PAINT's
 * @returns the reason ('NEEDS QUALITY 5 · BODY 3'), or null
 */
export function paintLockReason(carId: string, saved?: Partial<CarLevels> | null,
  isRims = false): string | null {
  const levels = levelsOf(carId, saved);
  if (!levels) return null;
  const minQuality = isRims ? RIMS_MIN_QUALITY : PAINT_MIN_QUALITY;
  const minBody = isRims ? RIMS_MIN_BODY : PAINT_MIN_BODY;
  const needs: string[] = [];
  if (levels.quality < minQuality) needs.push(`QUALITY ${minQuality}`);
  if (levels.body < minBody) needs.push(`BODY ${minBody}`);
  return needs.length ? 'NEEDS ' + needs.join(' · ') : null;
}
