// ai/cornerpace.ts - ?cornerpace (owner 12-28: "what's quick and what looks better"): from SEMI-PRO
// up a career driver plans corners and braking nearer its car's own limit, rising by rank to
// EXPERT. The car's grip and power stay as they are: only how near its limit the driver plans.
// (Cutting the Thruston chicane by a wheel was built and measured slower: see the NOTES.)
import { FIX } from '../core/fixes.ts';
import { debugValue } from '../core/debug.ts';
import { WEATHER } from '../world/weather.ts';
import { isLoose } from './lineLimits.ts';
import type { Level } from '../world/types.ts';
import type { Traits } from './types.ts';

// the place on the career climb (story/careerramp.ts: 0 floor .. 1 the chosen difficulty .. 2 the
// next one) where SEMI-PRO starts (story/ranks.ts RIVAL_RANKS), and where EXPERT sits
const FROM_ALONG = 0.85, TOP_ALONG = 1.85;
// the share of the gain a driver at SEMI-PRO already has, the rest coming on up to EXPERT
const FIRST_SHARE = 0.25;
// the speed plan's corner and braking grip x (1 + this) at EXPERT, the car's own tyres unchanged
export const CORNER_GAIN = 0.2;
// wet ground above this wetness, and a level with loose ground, keep today's plan
const WET_ABOVE = 0.15;

/**
 * How much of the rank's gain a driver on this place of the climb has.
 * @param along the dials' place on the climb (0 floor .. 1 the chosen difficulty .. 2 the next)
 * @returns 0 (ROOKIE, AMATEUR: none) .. 1 (EXPERT)
 */
export function rankShare(along: number | undefined): number {
  if (!FIX.cornerpace || along === undefined || along < FROM_ALONG) return 0;
  return FIRST_SHARE + (1 - FIRST_SHARE) * Math.min(1, (along - FROM_ALONG)
    / (TOP_ALONG - FROM_ALONG));
}

/**
 * The traits a rank's share adds: the corner gain (rounded: the plans are cached per value).
 * @param along the dials' place on the climb
 * @returns the traits to add (none below SEMI-PRO)
 */
export function rankTraits(along: number | undefined): Partial<Traits> {
  const share = rankShare(along);
  const gain = (debugValue('CP_GAIN') as number | undefined) ?? CORNER_GAIN;
  return share > 0 ? { cornerGain: Math.round((1 + gain * share) * 100) / 100 } : {};
}

/**
 * The driver's traits with the corner gain folded into its pace multiplier, where the gain counts:
 * a circuit on dry ground with no loose sector (a wet or loose road keeps today's plan).
 * @param level the level
 * @param traits the driver's traits
 * @returns the traits to drive on
 */
export function foldedTraits(level: Level, traits: Traits): Traits {
  if (!traits.cornerGain || level.endless || !level.subtrack || WEATHER.wetness > WET_ABOVE
    || level.subtrack.sectors.some((sector) => isLoose(sector.surface?.id))) return traits;
  return { ...traits, paceK: Math.round((traits.paceK ?? 1) * traits.cornerGain * 100) / 100 };
}

