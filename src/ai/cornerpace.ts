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

// THE GAIN BY RANK: the speed plan's corner and braking grip x (1 + gain), at the dials' place on
// the career climb (story/careerramp.ts: 0 floor .. 1 the chosen difficulty .. 2 the next) where
// SEMI-PRO (0.85), PRO (1), VETERAN (1.45) and EXPERT (1.85) begin (story/ranks.ts RIVAL_RANKS),
// straight between them; none below SEMI-PRO. EXPERT's is the most that held on the road in the
// laps alone (MEASURED, 0.1 to 0.5 on four circuits: past 0.4 the lap time stopped falling and
// time past the edge came back). The car's own tyres and power are untouched.
const GAIN_BY_ALONG: [number, number][] = [[0.85, 0.05], [1, 0.07], [1.45, 0.18], [1.85, 0.4]];
// wet ground above this wetness, and a level with loose ground, keep today's plan
const WET_ABOVE = 0.15;

/**
 * The traits a rank adds: the corner gain (rounded: the plans are cached per value).
 * @param along the dials' place on the climb
 * @returns the traits to add (none below SEMI-PRO, or with the switch off)
 */
export function rankTraits(along: number | undefined): Partial<Traits> {
  if (!FIX.cornerpace || along === undefined || along < GAIN_BY_ALONG[0][0]) return {};
  const last = GAIN_BY_ALONG.length - 1;
  let gain = GAIN_BY_ALONG[last][1];
  for (let i = 1; i <= last; i++) {
    const [from, low] = GAIN_BY_ALONG[i - 1], [upto, high] = GAIN_BY_ALONG[i];
    if (along <= upto) { gain = low + (high - low) * (along - from) / (upto - from); break; }
  }
  const scale = (debugValue('CP_SCALE') as number | undefined) ?? 1;
  return { cornerGain: Math.round((1 + gain * scale) * 100) / 100 };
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

