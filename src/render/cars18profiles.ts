// render/cars18profiles.ts - CAR BATCH 18's SIDE PROFILES and CREST LINES (carprofile2.ts and
// carshade.ts spread them in): the six road twins of the WRC cars. The profiles are EST from
// photographs, the nearest batch car's line scaled to the body.
import type { CarProfile } from './carprofile.ts';
import { crestsOf } from './cars17profiles.ts';
import { CARS32_PROFILES, CARS32_SHADE, CARS32_SPOTS } from './cars32profiles.ts';

type Line = [number, number, number, 'shine' | 'soft' | 'shade'];

// the RX hatches' and saloons' side lines (the S1 RX's, carprofile.ts; a saloon's with its boot)
const HATCH_ROOF: [number, number][] = [[0, 0.6], [0.02, 1.0], [0.06, 1.38], [0.14, 1.42],
  [0.52, 1.42], [0.66, 0.98], [0.95, 0.82], [1, 0.5]];
const SALOON_ROOF: [number, number][] = [[0, 0.9], [0.02, 1.05], [0.1, 1.2], [0.22, 1.42],
  [0.54, 1.43], [0.68, 1.0], [0.95, 0.82], [1, 0.55]];

/** The extra profiles by roster id (render/carprofile2.ts). */
export const BATCH18_PROFILES: Record<string, CarProfile> = {
  ...CARS32_PROFILES,
  'citrone-see4': { len: 4.274, waist: 0.95, glass: [0.1, 0.7],
    roof: [[0, 0.8], [0.02, 1.05], [0.1, 1.3], [0.2, 1.44], [0.5, 1.45], [0.7, 1.1],
      [0.95, 0.85], [1, 0.65]] },
  'lanced-evo9': { len: 4.49, waist: 0.95, glass: [0.2, 0.7],
    roof: [[0, 0.9], [0.02, 1.1], [0.1, 1.2], [0.24, 1.45], [0.55, 1.46], [0.7, 1.05],
      [0.95, 0.85], [1, 0.65]] },
  'flabia-vrs': { len: 3.992, waist: 0.9, glass: [0.06, 0.7],
    roof: [[0, 0.65], [0.02, 1.05], [0.1, 1.35], [0.18, 1.46], [0.55, 1.47], [0.7, 1.05],
      [0.95, 0.8], [1, 0.6]] },
  'focust-rs': { len: 4.358, waist: 0.95, glass: [0.05, 0.7],
    roof: [[0, 0.7], [0.02, 1.05], [0.1, 1.3], [0.2, 1.45], [0.52, 1.48], [0.68, 1.08],
      [0.95, 0.82], [1, 0.6]] },
  'yawris-gr': { len: 3.995, waist: 0.92, glass: [0.08, 0.66],
    roof: [[0, 0.65], [0.02, 1.0], [0.1, 1.3], [0.2, 1.45], [0.5, 1.46], [0.68, 1.05],
      [0.95, 0.8], [1, 0.6]] },
  'hiyundai-i20c': { len: 3.995, waist: 0.92, glass: [0.06, 0.7],
    roof: [[0, 0.6], [0.02, 1.05], [0.1, 1.33], [0.18, 1.46], [0.55, 1.47], [0.7, 1.05],
      [0.95, 0.82], [1, 0.6]] },
  'imprezah-gc8': { len: 4.33, waist: 0.92, glass: [0.2, 0.7],
    roof: [[0, 0.88], [0.02, 1.08], [0.1, 1.2], [0.24, 1.4], [0.55, 1.41], [0.7, 1.05],
      [0.95, 0.85], [1, 0.65]] },
  'escourt-cossie': { len: 4.214, waist: 0.92, glass: [0.08, 0.7],
    roof: [[0, 0.8], [0.02, 1.12], [0.1, 1.3], [0.2, 1.38], [0.5, 1.39], [0.68, 1.05],
      [0.95, 0.82], [1, 0.62]] },
  'pollo-gti6c': { len: 3.972, waist: 0.9, glass: [0.06, 0.7],
    roof: [[0, 0.6], [0.02, 1.05], [0.1, 1.33], [0.18, 1.45], [0.55, 1.46], [0.7, 1.05],
      [0.95, 0.8], [1, 0.6]] },
  'bmv-g20': { len: 4.709, waist: 0.92, glass: [0.18, 0.7],
    roof: [[0, 0.9], [0.02, 1.1], [0.1, 1.22], [0.24, 1.42], [0.55, 1.43], [0.7, 1.05],
      [0.95, 0.85], [1, 0.65]] },
  'civvic-tourer': { len: 4.535, waist: 0.9, glass: [0.05, 0.74],
    roof: [[0, 0.7], [0.02, 1.1], [0.08, 1.3], [0.16, 1.43], [0.6, 1.44], [0.72, 1.05],
      [0.95, 0.82], [1, 0.6]] },
  'levvorg-gt': { len: 4.69, waist: 0.92, glass: [0.05, 0.74],
    roof: [[0, 0.75], [0.02, 1.12], [0.08, 1.3], [0.16, 1.46], [0.62, 1.47], [0.74, 1.05],
      [0.95, 0.85], [1, 0.62]] },
  'avensiss-t27': { len: 4.765, waist: 0.92, glass: [0.16, 0.7],
    roof: [[0, 0.9], [0.02, 1.1], [0.1, 1.22], [0.22, 1.45], [0.55, 1.46], [0.7, 1.05],
      [0.95, 0.85], [1, 0.65]] },
  'emgee-six': { len: 4.652, waist: 0.92, glass: [0.08, 0.68],
    roof: [[0, 0.75], [0.02, 1.0], [0.1, 1.25], [0.2, 1.42], [0.5, 1.46], [0.68, 1.06],
      [0.95, 0.85], [1, 0.65]] },
  'mershady-aye': { len: 4.292, waist: 0.92, glass: [0.06, 0.7],
    roof: [[0, 0.65], [0.02, 1.05], [0.1, 1.33], [0.18, 1.46], [0.55, 1.47], [0.7, 1.05],
      [0.95, 0.82], [1, 0.6]] },
  // the RX cars: the road twins' lines on the RX stance (the S1 RX's: carprofile.ts)
  'pugoat-208gti': { len: 3.962, waist: 0.95, glass: [0.06, 0.66], roof: HATCH_ROOF },
  'focust-rs3': { len: 4.39, waist: 0.95, glass: [0.06, 0.66], roof: HATCH_ROOF },
  'hiyundai-velostar': { len: 4.22, waist: 0.95, glass: [0.02, 0.66], roof: HATCH_ROOF },
  'doge-dartt': { len: 4.672, waist: 0.95, glass: [0.12, 0.68], roof: SALOON_ROOF },
  'subaroo-wrxsti': { len: 4.595, waist: 0.95, glass: [0.12, 0.68], roof: SALOON_ROOF },
  'renolt-meggarnrs': { len: 4.364, waist: 0.95, glass: [0.06, 0.66], roof: HATCH_ROOF },
  'ordi-aye1': { len: 3.954, waist: 0.95, glass: [0.06, 0.66], roof: HATCH_ROOF },
  'corolla-gr': { len: 4.37, waist: 0.9, glass: [0.08, 0.68],
    roof: [[0, 0.65], [0.02, 1.05], [0.1, 1.28], [0.2, 1.42], [0.52, 1.43], [0.7, 1.05],
      [0.95, 0.82], [1, 0.6]] },
  'bentlee-contigt': { len: 4.85, waist: 0.95, glass: [0.18, 0.62],
    roof: [[0, 0.9], [0.03, 1.05], [0.15, 1.2], [0.3, 1.38], [0.5, 1.39], [0.62, 1.1],
      [0.9, 0.9], [1, 0.7]] },
  'freeari-488': { len: 4.568, waist: 0.8, glass: [0.32, 0.66],
    roof: [[0, 0.5], [0.05, 0.78], [0.3, 0.95], [0.42, 1.14], [0.52, 1.15], [0.66, 0.9],
      [0.9, 0.7], [1, 0.5]] },
  'honder-nsx': { len: 4.49, waist: 0.8, glass: [0.3, 0.66],
    roof: [[0, 0.5], [0.05, 0.8], [0.3, 0.98], [0.4, 1.17], [0.52, 1.18], [0.66, 0.92],
      [0.9, 0.72], [1, 0.5]] },
  'chevvy-z06': { len: 4.685, waist: 0.8, glass: [0.32, 0.68],
    roof: [[0, 0.5], [0.05, 0.8], [0.3, 0.96], [0.42, 1.14], [0.54, 1.15], [0.68, 0.9],
      [0.9, 0.7], [1, 0.5]] },
  'porch-911-992': { len: 4.573, waist: 0.85, glass: [0.2, 0.64],
    roof: [[0, 0.7], [0.04, 0.95], [0.2, 1.15], [0.34, 1.3], [0.5, 1.31], [0.64, 1.0],
      [0.9, 0.78], [1, 0.58]] },
  'bmv-m4-comp': { len: 4.794, waist: 0.92, glass: [0.18, 0.66],
    roof: [[0, 0.9], [0.02, 1.08], [0.1, 1.2], [0.26, 1.38], [0.52, 1.39], [0.68, 1.05],
      [0.95, 0.85], [1, 0.65]] },
};

/** The crest lines by roster id (render/carshade.ts CAR_SHADE). */
export const BATCH18_SHADE: Record<string, Line[] | null> = {
  ...CARS32_SHADE,
  'citrone-see4': crestsOf([0.16, 0.54], [0.72, 0.95]),
  'lanced-evo9': crestsOf([0.24, 0.56], [0.72, 0.95]),
  'flabia-vrs': crestsOf([0.14, 0.56], [0.7, 0.95]),
  'focust-rs': crestsOf([0.14, 0.52], [0.7, 0.95]),
  'yawris-gr': crestsOf([0.16, 0.52], [0.7, 0.95]),
  'hiyundai-i20c': crestsOf([0.14, 0.55], [0.72, 0.95]),
  'imprezah-gc8': crestsOf([0.24, 0.56], [0.72, 0.95]),
  'escourt-cossie': crestsOf([0.16, 0.52], [0.7, 0.95]),
  'pollo-gti6c': crestsOf([0.14, 0.56], [0.7, 0.95]),
  'bmv-g20': crestsOf([0.22, 0.56], [0.72, 0.95]),
  'civvic-tourer': crestsOf([0.12, 0.62], [0.74, 0.95]),
  'levvorg-gt': crestsOf([0.12, 0.64], [0.76, 0.95]),
  'avensiss-t27': crestsOf([0.2, 0.56], [0.72, 0.95]),
  'emgee-six': crestsOf([0.16, 0.54], [0.7, 0.95]),
  'mershady-aye': crestsOf([0.14, 0.56], [0.7, 0.95]),
  'corolla-gr': crestsOf([0.14, 0.54], [0.7, 0.95]),
  'bentlee-contigt': crestsOf([0.26, 0.5], [0.66, 0.96]),
  'freeari-488': null,
  'honder-nsx': null,
  'chevvy-z06': null,
  'porch-911-992': null,
  'bmv-m4-comp': crestsOf([0.24, 0.54], [0.7, 0.95]),
  // the RX cars' painters shade their own bodies
  'pugoat-208gti': null, 'focust-rs3': null, 'hiyundai-velostar': null, 'doge-dartt': null,
  'subaroo-wrxsti': null, 'renolt-meggarnrs': null, 'ordi-aye1': null,
};

/** Where the race number panel sits on batch 18's bodies by kind (share of the length, side
 * count; carsprite.ts paintRaceNumber). */
export const BATCH18_SPOTS: Record<string, number[]> = {
  ...CARS32_SPOTS,
  see4: [0.38, 2], evo9: [0.4, 2], flabia1: [0.38, 2], focusrs: [0.38, 2], gryaris: [0.38, 2],
  i20c: [0.38, 2], gc8: [0.4, 2], escosworth: [0.38, 2], pollogti: [0.38, 2],
  g20: [0.4, 2], tourer: [0.4, 2], levvorg: [0.4, 2], avensiss: [0.4, 2], emgee6: [0.38, 2],
  ayeclass: [0.38, 2], contigt: [0.4, 2], f488: [0.45, 2], nsx: [0.45, 2], z06: [0.45, 2],
  porch992: [0.42, 2], m4comp: [0.4, 2],
  gti208: [0.36, 2], focusrx: [0.36, 2], velostar: [0.36, 2], dartt: [0.36, 2],
  wrxsti: [0.36, 2], meggarnrs: [0.36, 2], aye1: [0.36, 2],
};
