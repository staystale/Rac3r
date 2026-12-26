// render/cars35profiles.ts - ?cars26=1's SIDE PROFILES, CREST LINES and number-panel spots
// (cars32profiles.ts spreads them in). EST from photographs, the nearest batch car's line scaled
// to the body: [share of the length from the tail, height in the roof line's units].
import type { CarProfile } from './carprofile.ts';
import { FIX } from '../core/fixes.ts';

type Line = [number, number, number, 'shine' | 'soft' | 'shade'];

/** The side profiles by roster id (carprofile2.ts). */
const ALL_PROFILES: Record<string, CarProfile> = {
  'jagwar-etype': { len: 4.453, waist: 0.8, glass: [0.12, 0.5],
    roof: [[0, 0.6], [0.03, 0.8], [0.1, 1.0], [0.22, 1.2], [0.4, 1.22], [0.5, 0.95],
      [0.85, 0.78], [1, 0.55]] },
  'jagwar-xtype': { len: 4.672, waist: 0.92, glass: [0.12, 0.66],
    roof: [[0, 0.88], [0.03, 1.0], [0.14, 1.04], [0.26, 1.3], [0.52, 1.32], [0.68, 1.02],
      [0.95, 0.85], [1, 0.62]] },
  'lotuss-eliss': { len: 3.785, waist: 0.7, glass: [0.45, 0.62],
    roof: [[0, 0.7], [0.04, 0.9], [0.3, 0.92], [0.34, 1.1], [0.6, 0.98], [0.75, 0.8],
      [0.95, 0.62], [1, 0.5]] },
  'lotuss-espree': { len: 4.415, waist: 0.8, glass: [0.2, 0.66],
    roof: [[0, 0.7], [0.03, 0.95], [0.14, 1.0], [0.28, 1.18], [0.46, 1.2], [0.64, 0.92],
      [0.9, 0.7], [1, 0.45]] },
  'aston-db5': { len: 4.57, waist: 0.9, glass: [0.14, 0.6],
    roof: [[0, 0.82], [0.03, 0.95], [0.14, 1.0], [0.24, 1.24], [0.44, 1.26], [0.57, 1.0],
      [0.9, 0.9], [1, 0.7]] },
  'aston-dbs': { len: 4.722, waist: 0.95, glass: [0.13, 0.66],
    roof: [[0, 0.85], [0.03, 1.0], [0.14, 1.1], [0.26, 1.32], [0.5, 1.34], [0.66, 1.05],
      [0.93, 0.92], [1, 0.7]] },
};

/** The crest lines by roster id (carshade.ts; null: the painter shades it). */
const ALL_SHADE: Record<string, Line[] | null> = {
  'jagwar-etype': null, 'jagwar-xtype': null, 'lotuss-eliss': null,
  'lotuss-espree': null, 'aston-db5': null, 'aston-dbs': null,
};

/** Where the race number panel sits by kind (share of the length, side count). */
const ALL_SPOTS: Record<string, number[]> = {
  etype: [0.4, 2], xtype: [0.4, 2], eliss: [0.4, 2], espree: [0.4, 2], db5: [0.4, 2],
  dbs: [0.4, 2],
};

/** The profiles in use (none with ?cars26 off). */
export const CARS35_PROFILES: Record<string, CarProfile> = FIX.cars26 ? ALL_PROFILES : {};
/** The crest lines in use. */
export const CARS35_SHADE: Record<string, Line[] | null> = FIX.cars26 ? ALL_SHADE : {};
/** The number panel spots in use. */
export const CARS35_SPOTS: Record<string, number[]> = FIX.cars26 ? ALL_SPOTS : {};
