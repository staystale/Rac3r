// ai/cornerpace.ts - ?cornerpace (owner 12-28: "subtly cutting some corners should be allowed for
// semi-pros and above", "what's quick and what looks better"): from SEMI-PRO up a career driver
// plans corners and braking nearer its car's own limit, rising by rank to EXPERT, and may cut a
// few listed corners by a wheel's width. The car's grip and power stay as they are: only how
// near its limit the driver plans.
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
// m: half the car's width, where a line's centre sits when a wheel is on the edge
const CAR_HALF_M = 0.9;

/** A listed corner a driver may cut: the level, the metres along, the inside side, m a wheel may
 * go past the road's edge. */
export interface CutCorner { level: string[]; from: number; to: number; side: 'left' | 'right';
  over: number }

// THE CUT LIST: only corners on the owner's laps where it was quicker and looked right (tools/
// scratch/_n37kerbs.mjs): Thruston's chicane inside, a wheel of grass (0.7 m at most). Not Brands'
// 3rd (1.5 m past the kerb) and not its 5th: a catch fence stands behind that kerb and a field
// of rivals spun there more with the cut (MEASURED, 6 seeds, 12 -> 45 incidents)
export const CUT_CORNERS: CutCorner[] = [
  { level: ['thruston'], from: 1708, to: 1740, side: 'left', over: 0.7 },
];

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
 * The traits a rank's share adds: the corner gain (rounded: the plans are cached per value) and
 * whether it may cut the listed corners.
 * @param along the dials' place on the climb
 * @returns the traits to add (none below SEMI-PRO)
 */
export function rankTraits(along: number | undefined): Partial<Traits> {
  const share = rankShare(along);
  const gain = (debugValue('CP_GAIN') as number | undefined) ?? CORNER_GAIN;
  return share > 0 ? { cornerGain: Math.round((1 + gain * share) * 100) / 100, cuts: true }
    : {};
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

/**
 * The corners of this level a driver may cut.
 * @param level the level
 * @param traits the driver's traits
 * @returns the list (empty: none)
 */
export function cutsOf(level: Level, traits: Pick<Traits, 'cuts'>): CutCorner[] {
  if (!FIX.cornerpace || !traits.cuts || !level.id || debugValue('CP_NOCUT')) return [];
  return CUT_CORNERS.filter((cut) => cut.level.includes(level.id));
}

/**
 * Lets the line's limit on a cut corner's inside go to the edge, a wheel's `over` past it.
 * @param cuts the corners (cutsOf)
 * @param centre the road's points
 * @param halfWidth m
 * @param low the lower limits, per point (changed)
 * @param high the upper limits, per point (changed)
 */
export function cutLimits(cuts: CutCorner[], centre: { dist: number }[], halfWidth: number,
  low: Float64Array, high: Float64Array) {
  for (const cut of cuts) {
    const reach = halfWidth + ((debugValue('CP_OVER') as number | undefined) ?? cut.over)
      - CAR_HALF_M;
    for (let i = 0; i < centre.length; i++) {
      if (centre[i].dist < cut.from || centre[i].dist > cut.to) continue;
      if (cut.side === 'left') high[i] = Math.max(high[i], reach);
      else low[i] = Math.min(low[i], -reach);
    }
  }
}

/**
 * The line eased toward a cut corner's inside, a half sine in and out over the listed stretch, so
 * that its middle puts a wheel `over` past the edge (the limit alone leaves the line where the
 * corner's own solution puts it, 0.3 m from where it was: MEASURED).
 * @param cuts the corners (cutsOf)
 * @param centre the road's points
 * @param halfWidth m
 * @param off the line's offset from the centre, per point (changed)
 */
export function pullLine(cuts: CutCorner[], centre: { dist: number }[], halfWidth: number,
  off: Float64Array) {
  for (const cut of cuts) {
    const target = (cut.side === 'left' ? 1 : -1) * (halfWidth + cut.over - CAR_HALF_M);
    for (let i = 0; i < centre.length; i++) {
      const along = (centre[i].dist - cut.from) / (cut.to - cut.from);
      if (along <= 0 || along >= 1) continue;
      const share = Math.sin(Math.PI * along) ** 2;
      const inside = (target - off[i]) * (cut.side === 'left' ? 1 : -1) > 0;
      if (inside) off[i] += (target - off[i]) * share;
    }
  }
}
