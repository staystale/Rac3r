// render/cars36profiles.ts - ?cars27=1's SIDE PROFILES, CREST LINES and number-panel spots
// (cars32profiles.ts spreads them in beside cars35profiles.ts's). EST from photographs, the
// nearest batch car's line scaled to the body: [share of the length from the tail, height in the
// roof line's units]. Empty with the switch off.
import type { CarProfile } from './carprofile.ts';
import { FIX } from '../core/fixes.ts';

type Line = [number, number, number, 'shine' | 'soft' | 'shade'];

const ALL_PROFILES: Record<string, CarProfile> = {
  'freeari-f40': { len: 4.43, waist: 0.72, glass: [0.3, 0.64],
    roof: [[0, 0.95], [0.04, 1.0], [0.28, 1.04], [0.38, 1.12], [0.5, 1.14], [0.62, 0.9],
      [0.85, 0.66], [1, 0.45]] },
  'macaren-f1': { len: 4.287, waist: 0.75, glass: [0.28, 0.66],
    roof: [[0, 0.7], [0.05, 0.9], [0.24, 1.1], [0.42, 1.3], [0.5, 1.28], [0.66, 0.96],
      [0.9, 0.7], [1, 0.5]] },
  'nissun-gtarr34': { len: 4.6, waist: 0.95, glass: [0.12, 0.66],
    roof: [[0, 0.95], [0.03, 1.1], [0.12, 1.18], [0.24, 1.42], [0.5, 1.44], [0.66, 1.06],
      [0.95, 0.92], [1, 0.7]] },
  'lamburghini-countash': { len: 4.14, waist: 0.68, glass: [0.36, 0.62],
    roof: [[0, 0.85], [0.05, 0.95], [0.3, 1.0], [0.4, 1.1], [0.52, 1.1], [0.68, 0.82],
      [0.9, 0.62], [1, 0.45]] },
  'porch-930': { len: 4.291, waist: 0.9, glass: [0.1, 0.62],
    roof: [[0, 0.8], [0.03, 1.0], [0.1, 1.12], [0.22, 1.28], [0.42, 1.3], [0.58, 1.0],
      [0.9, 0.9], [1, 0.72]] },
};

const ALL_SHADE: Record<string, Line[] | null> = {
  'freeari-f40': null, 'macaren-f1': null, 'nissun-gtarr34': null,
  'lamburghini-countash': null, 'porch-930': null,
};

const ALL_SPOTS: Record<string, number[]> = {
  f40: [0.4, 2], f1road: [0.4, 2], gtr34: [0.4, 2], countash: [0.4, 2], p930: [0.4, 2],
};

/** The profiles in use (none with ?cars27 off). */
export const CARS36_PROFILES: Record<string, CarProfile> = FIX.cars27 ? ALL_PROFILES : {};
/** The crest lines in use. */
export const CARS36_SHADE: Record<string, Line[] | null> = FIX.cars27 ? ALL_SHADE : {};
/** The number panel spots in use. */
export const CARS36_SPOTS: Record<string, number[]> = FIX.cars27 ? ALL_SPOTS : {};
