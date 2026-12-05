// enginefamily.ts - WHICH ENGINE SOUND A CAR GETS (?newsound): its family of the baked sounds
// (audiosamples.ts, tools/soundbake.mjs), from its fuel and cylinders. One table, here. A car with
// no family (an electric car, a six, a twelve, a three: the families come later) keeps today's
// live engine voice (audio.ts). tools/soundfamilycheck.mjs walks the whole roster.
import { engineKindOf, engineLitresOf } from './carlevels.ts';

/** The families baked so far. */
export type FamilyId = 'i4' | 'v8' | 'diesel';

// cylinders of the cars whose spec has no cyl: the live voice's own list (audio.ts: the muscle
// car 8, the track car 6) and the NASCAR's V8; any other car without cyl is taken for a four, as
// the live voice does
const CYL_FALLBACK: Record<string, number> = { 'muscle-rwd': 8, 'naffcar': 8, 'track-rwd': 6 };

/**
 * A car's sound family.
 * @param carId the roster id (an AI's "id#n" too)
 * @param cyl the spec's cylinders (absent: a four)
 * @returns the family, or null for today's sound
 */
export function familyOfCar(carId: string, cyl?: number): FamilyId | null {
  const base = String(carId).split('#')[0];
  const kind = engineKindOf(base);
  if (kind === 'ev') return null;
  if (kind === 'diesel') return 'diesel';
  const cylinders = cyl ?? CYL_FALLBACK[base] ?? 4;
  if (cylinders === 8) return 'v8';
  return cylinders === 4 ? 'i4' : null;
}

/**
 * A car's displacement for its sound's low shelf.
 * @param carId the roster id
 * @returns litres, 0 when unknown
 */
export function litresOfCar(carId: string): number {
  return engineLitresOf(String(carId).split('#')[0]);
}

// THE MEATIER VERSION STARTS at this ENGINE upgrade level (owner 12-05: a standard inline-4 hatch
// gets the meaty engine, a tuned one (level 6) the meatier; V8s and vans start meaty and go
// meatier when upgraded "above 7 or 8" - 8 until the owner says: a one-number change)
export const MEATIER_FROM_LEVEL: Record<FamilyId, number> = { i4: 6, v8: 8, diesel: 8 };

/**
 * The baked variant a car's engine level plays: M (R2 meaty) below the family's threshold, X (R2
 * meatier) from it. No level known: M.
 * @param family the sound family
 * @param engineLevel the car's ENGINE level 1-10, or undefined
 * @returns 'M' or 'X'
 */
export function variantFor(family: FamilyId, engineLevel: number | undefined): 'M' | 'X' {
  return engineLevel !== undefined && engineLevel >= MEATIER_FROM_LEVEL[family] ? 'X' : 'M';
}
