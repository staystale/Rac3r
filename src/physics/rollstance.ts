// physics/rollstance.ts - A CAR'S STANCE FOR THE ROLLOVER: the one place the rollover reads its
// centre of gravity's height, its track and how hard the car is to tip (physics/tip.ts, roll.ts).
// ?rollsense: the SUSPENSION levels lower the car and widen it (carchassis.ts stanceMods, set on
// the spec by levelspec.ts), a road car is 10 % harder to tip, and a car whose roster height is
// not the real car's reads the real one. Handling, drawing and wheel places keep spec.cg /
// trackWidth: only the rollover reads this. Off, every car reads its spec as it always did.
import { FIX } from '../core/fixes.ts';

/** What the rollover reads of a car's spec. */
export interface StanceSpec {
  id?: string; trackWidth?: number; cg?: number; cgH?: number; tipGive?: number;
  cgScale?: number; trackAdd?: number;
}

/** A car's rollover stance: its centre of gravity's height and track, m, and its hardness. */
export interface Stance { high: number; track: number; hard: number }

// the real cars' figures where the roster's differ (id: centre of gravity m, track m)
// Volvo V70 R (2004): height 1.448 m (published); EST: centre of gravity 0.38 x height = 0.55 m,
// the roster's 850 T5-R's, a front track of 1.56 m (the V70 XC is 1.61 front, 1.55 rear)
const REAL_STANCE: Record<string, { cg: number; track: number }> = {
  'estate-4x4': { cg: 0.55, track: 1.56 },
};
// a road car is this much harder to tip (1 = as before); a lorry or bus (a centre of gravity of
// LORRY_CG m or more) and a trailer (tipGive) keep theirs
const ROAD_HARDER = 1.1, LORRY_CG = 1;
// the roster's fallbacks, m
const FALLBACK_CG = 0.52, FALLBACK_TRACK = 1.5;

/**
 * A car's rollover stance.
 * @param spec the car's spec
 * @returns its centre of gravity's height, track and hardness
 */
export function stanceOf(spec: StanceSpec): Stance {
  const own = spec.cg || spec.cgH || FALLBACK_CG, track = spec.trackWidth || FALLBACK_TRACK;
  if (!FIX.rollsense || spec.tipGive !== undefined) return { high: own, track, hard: 1 };
  const real = REAL_STANCE[String(spec.id).split('#')[0]];
  const high = (real ? real.cg : own) * (spec.cgScale ?? 1);
  return { high, track: (real ? real.track : track) + (spec.trackAdd || 0),
    hard: own < LORRY_CG ? ROAD_HARDER : 1 };
}

/**
 * Whether a car is a road car for the driver's feel of the lean (the 10 % harder to tip, the plan
 * cap and the ease): not a trailer, not a lorry or bus.
 * @param spec the car's spec
 * @returns true with ?rollsense on a road car
 */
export const isRoadCar = (spec: StanceSpec): boolean => stanceOf(spec).hard > 1;
