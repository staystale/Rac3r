// render/cars17profiles.ts - CAR BATCH 17's SIDE PROFILES and CREST LINES (carprofile2.ts and
// carshade.ts spread them in), each only while its car's switch is on (core/fixes.ts). The
// profiles are EST from photographs, the nearest batch car's line scaled to the body.
import { FIX } from '../core/fixes.ts';
import type { CarProfile } from './carprofile.ts';

type Line = [number, number, number, 'shine' | 'soft' | 'shade'];

const PROTO_ROOF = (fin: number): [number, number][] => [[0, 0.95], [0.06, 0.95], [0.08, 0.74],
  [0.36, 0.82], [0.46, fin], [0.58, fin + 0.04], [0.66, 0.84], [0.9, 0.56], [1, 0.32]];

/** The extra profiles by roster id (render/carprofile2.ts). */
export const BATCH17_PROFILES: Record<string, CarProfile> = {
  ...(FIX.twingo ? { 'renolt-twingo': { len: 3.606, waist: 0.93, glass: [0.06, 0.7],
    roof: [[0, 0.6], [0.02, 1.0], [0.08, 1.33], [0.16, 1.45], [0.55, 1.47], [0.68, 1.05],
      [0.95, 0.8], [1, 0.55]] } } : {}),
  ...(FIX.porch962 ? { 'porch-962c': { len: 4.8, waist: 0.74, glass: [0.44, 0.66],
    roof: PROTO_ROOF(1.04) } } : {}),
  ...(FIX.madza787 ? { 'madza-787b': { len: 4.78, waist: 0.72, glass: [0.43, 0.65],
    roof: PROTO_ROOF(1.02) } } : {}),
  ...(FIX.ordir10 ? { 'ordi-r10': { len: 4.65, waist: 0.7, glass: [0.46, 0.68],
    roof: PROTO_ROOF(1.0) } } : {}),
  ...(FIX.idr ? { 'folks-idr': { len: 4.4, waist: 0.68, glass: [0.42, 0.62],
    roof: PROTO_ROOF(0.98) } } : {}),
  ...(FIX.tundratt ? { 'toyoter-tundratt': { len: 5.5,
    windows: [[0.42, 0.575, 1.62, 1.98], [0.59, 0.66, 1.6, 2.1]],
    waist: 1.55, glass: [0.38, 0.58], roof: [[0, 1.0], [0.02, 1.4], [0.3, 1.42], [0.34, 1.55],
      [0.38, 2.05], [0.58, 2.1], [0.66, 1.6], [0.95, 1.42], [1, 1.05]] } } : {}),
  ...(FIX.torolocko ? { 'torro-locko': { len: 5.2, waist: 2.2, glass: [0.36, 0.6],
    roof: [[0, 1.8], [0.02, 2.2], [0.34, 2.25], [0.38, 3.2], [0.56, 3.3], [0.62, 2.4],
      [0.95, 2.2], [1, 1.9]] } } : {}),
  ...(FIX.jondear ? { 'jondear-8r410': { len: 5.6,
    windows: [[0.335, 0.43, 1.45, 2.85], [0.445, 0.59, 1.35, 2.85]],
    waist: 1.6, glass: [0.33, 0.6], roof: [[0, 1.2], [0.3, 1.2], [0.32, 3.05], [0.6, 3.05],
      [0.62, 1.55], [1, 1.45]] } } : {}),
  ...(FIX.s800 ? { 'honder-s800': { len: 3.335, waist: 0.8, glass: [0.32, 0.58],
    roof: [[0, 0.55], [0.05, 0.8], [0.3, 0.85], [0.34, 1.05], [0.5, 1.07], [0.6, 0.8],
      [0.95, 0.66], [1, 0.5]] } } : {}),
};

/**
 * A car's crest lines: the roof's and bonnet's shoulders lit on the top side, soft on the lower,
 * and the flank's crest and its shadow (carshade.ts crests' own shape).
 * @param roof [from, until] the roof
 * @param bonnet [from, until] the bonnet
 * @returns the lines
 */
const crestsOf = (roof: [number, number], bonnet: [number, number]): Line[] => [
  [roof[0], roof[1], 0.3, 'shine'], [roof[0], roof[1], 0.7, 'soft'],
  [bonnet[0], bonnet[1], 0.3, 'shine'], [bonnet[0], bonnet[1], 0.7, 'soft'],
  [0.04, 0.96, 0.12, 'shine'], [0.04, 0.96, 0.88, 'shade'],
];

/** The crest lines by roster id (render/carshade.ts CAR_SHADE; null: the painter shades it). */
export const BATCH17_SHADE: Record<string, Line[] | null> = {
  ...(FIX.twingo ? { 'renolt-twingo': crestsOf([0.14, 0.56], [0.7, 0.95]) } : {}),
  ...(FIX.porch962 ? { 'porch-962c': null } : {}),
  ...(FIX.madza787 ? { 'madza-787b': null } : {}),
  ...(FIX.ordir10 ? { 'ordi-r10': null } : {}),
  ...(FIX.idr ? { 'folks-idr': null } : {}),
  ...(FIX.tundratt ? { 'toyoter-tundratt': crestsOf([0.4, 0.55], [0.63, 0.95]) } : {}),
  ...(FIX.torolocko ? { 'torro-locko': crestsOf([0.38, 0.56], [0.64, 0.95]) } : {}),
  ...(FIX.jondear ? { 'jondear-8r410': [[0.04, 0.96, 0.12, 'shine'],
    [0.04, 0.96, 0.88, 'shade']] } : {}),
  ...(FIX.s800 ? { 'honder-s800': null } : {}),
};

/** Where the race number panel sits on batch 17's bodies by kind (share of the length, side
 * count; carsprite.ts paintRaceNumber). */
export const BATCH17_SPOTS: Record<string, number[]> = {
  twingo: [0.38, 2], s800: [0.66, 1], p962: [0.24, 2], m787b: [0.24, 2], r10: [0.24, 2],
  idr: [0.24, 2], tundratt: [0.5, 2], locko: [0.5, 2], dear8r: [0.78, 2],
};
