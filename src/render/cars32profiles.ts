// render/cars32profiles.ts - CAR BATCH 19's SIDE PROFILES and CREST LINES (cars18profiles.ts
// spreads them in): the new road cars and the two hill climb prototypes. EST from photographs,
// the nearest batch car's line scaled to the body.
import type { CarProfile } from './carprofile.ts';
import { crestsOf } from './cars17profiles.ts';
import { CARS35_PROFILES, CARS35_SHADE, CARS35_SPOTS } from './cars35profiles.ts';
import { CARS36_PROFILES, CARS36_SHADE, CARS36_SPOTS } from './cars36profiles.ts';

type Line = [number, number, number, 'shine' | 'soft' | 'shade'];

// a hill climb prototype's side line: the low tub, the canopy to the tall air box, the nose
const CLIMB_ROOF = (fin: number): [number, number][] => [[0, 0.95], [0.06, 0.95], [0.08, 0.74],
  [0.36, 0.82], [0.46, fin], [0.58, fin + 0.04], [0.66, 0.84], [0.9, 0.56], [1, 0.32]];

/** The side profiles by roster id (carprofile2.ts). */
export const CARS32_PROFILES: Record<string, CarProfile> = {
  'toyoter-gt86': { len: 4.24, waist: 0.88, glass: [0.06, 0.68],
    roof: [[0, 0.6], [0.03, 0.9], [0.14, 1.12], [0.3, 1.22], [0.5, 1.24], [0.66, 0.96],
      [0.95, 0.7], [1, 0.5]] },
  'sylvya-s14': { len: 4.5, waist: 0.9, glass: [0.07, 0.7],
    roof: [[0, 0.6], [0.03, 0.92], [0.14, 1.2], [0.3, 1.27], [0.5, 1.28], [0.67, 0.98],
      [0.95, 0.72], [1, 0.5]] },
  'madza-rx8': { len: 4.43, waist: 0.92, glass: [0.07, 0.7],
    roof: [[0, 0.62], [0.03, 0.95], [0.14, 1.25], [0.3, 1.34], [0.52, 1.35], [0.68, 1.02],
      [0.95, 0.74], [1, 0.52]] },
  'mustung-s550': { len: 4.784, waist: 0.97, glass: [0.12, 0.66],
    roof: [[0, 0.7], [0.03, 1.0], [0.12, 1.25], [0.28, 1.38], [0.52, 1.39], [0.68, 1.05],
      [0.95, 0.82], [1, 0.62]] },
  'suzooki-escoodo': { len: 3.98, waist: 1.05, glass: [0.1, 0.72],
    roof: [[0, 0.9], [0.02, 1.3], [0.08, 1.62], [0.2, 1.7], [0.6, 1.72], [0.72, 1.3],
      [0.95, 1.08], [1, 0.8]] },
  'normal-m20': { len: 4.2, waist: 0.68, glass: [0.42, 0.66], roof: CLIMB_ROOF(1.0) },
  'ohsella-pa30': { len: 4.5, waist: 0.68, glass: [0.44, 0.68], roof: CLIMB_ROOF(0.96) },
  ...CARS35_PROFILES,
  ...CARS36_PROFILES,
};

/** The crest lines by roster id (carshade.ts; null: the painter shades it). */
export const CARS32_SHADE: Record<string, Line[] | null> = {
  'toyoter-gt86': null, 'sylvya-s14': null, 'madza-rx8': null,
  'mustung-s550': crestsOf([0.22, 0.5], [0.68, 0.96]),
  'suzooki-escoodo': crestsOf([0.2, 0.6], [0.74, 0.95]),
  'normal-m20': null, 'ohsella-pa30': null,
  ...CARS35_SHADE,
  ...CARS36_SHADE,
};

/** Where the race number panel sits on batch 19's bodies by kind (share of the length, side
 * count; carsprite.ts paintRaceNumber). */
export const CARS32_SPOTS: Record<string, number[]> = {
  gt86: [0.38, 2], sylvya14: [0.38, 2], rx8: [0.38, 2], s550: [0.4, 2], escoodo: [0.4, 2],
  normalm20: [0.24, 2], ohsellapa: [0.24, 2],
  ...CARS35_SPOTS,
  ...CARS36_SPOTS,
};
