// missions/lenttyre.ts - A LENT CAR'S TYRES: a mission's lent car wears the set its data names,
// whether or not the shop would sell it for the car (the ARDS test's WRZ on Semi-Slicks, its 911 on
// GT3 Slicks). Buying, the rack and what rivals fit keep the fit rule (cars.ts tyreFits).
import { TYRES, applyTyre } from '../cars.ts';
import type { Spec } from '../cars.ts';

/**
 * Fits a lent car its set: as any car's, then the set itself where the fit rule refused it.
 * @param spec the lent car's spec, changed in place
 * @param tyreId the set (none or unknown: the stock set)
 * @returns the spec
 */
export function lendTyre(spec: Spec, tyreId: string): Spec {
  applyTyre(spec, tyreId);
  const tyre = TYRES.find((each) => each.id === tyreId);
  if (!tyre || tyre.id === 'pre-spun' || spec.tyre) return spec;
  spec.tyre = tyre;
  // (its own heat window; one it does not state stays the car's)
  if (tyre.opt) spec.tyreOpt = tyre.opt;
  if (tyre.peak) spec.tyrePeak = tyre.peak;
  if (tyre.cold) spec.tyreColdGrip = tyre.cold;
  return spec;
}
