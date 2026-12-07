// carprofile2.ts - THE SIDE PROFILES OF THE SUPER TRUCKS AND CAR BATCH 8 PART A
// (render/carprofile.ts spreads them into PROFILES: a file of its own, carprofile.ts being at
// its line cap).
import type { CarProfile } from "./carprofile.ts";

/** The extra cars' profiles by roster id. */
export const EXTRA_PROFILES: Record<string, CarProfile> = {
  // super trucks (EST from photos): a low open bed, a tall short cab with a raked screen, a short
  // steep bonnet; the SST-1 is 1.57 m high (Wikipedia)
  'stadyum-sst1': { len: 4.09, waist: 1.0, glass: [0.4, 0.62], roof: [[0, 0.65], [0.02, 0.95],
    [0.32, 0.97], [0.36, 1.2], [0.4, 1.55], [0.6, 1.57], [0.68, 1.1], [0.95, 1.0], [1, 0.7]] },
  'stadyum-sst2': { len: 3.9, waist: 0.98, glass: [0.4, 0.62], roof: [[0, 0.62], [0.02, 0.92],
    [0.32, 0.95], [0.36, 1.18], [0.4, 1.5], [0.6, 1.52], [0.68, 1.08], [0.95, 0.98], [1, 0.68]] },
  // batch 8 part A's vans: the box to the cab, the raked screen, the short bonnet (EST from photos)
  'vee-dub-transporta': { len: 4.892,
    windows: [[0.57, 0.725, 1.2, 1.8], [0.735, 0.8, 1.2, 1.9]],
    waist: 1.2, glass: [0.69, 0.79], roof: [[0, 0.6], [0.01, 1.9],
    [0.03, 1.95], [0.69, 1.95], [0.72, 1.8], [0.8, 1.2], [0.97, 1.05], [1, 0.66]] },
  'citrone-berlingoh': { len: 4.135,
    windows: [[0.49, 0.64, 1.1, 1.62], [0.65, 0.72, 1.1, 1.72]],
    waist: 1.1, glass: [0.6, 0.73], roof: [[0, 0.6], [0.01, 1.7],
    [0.03, 1.73], [0.6, 1.73], [0.66, 1.62], [0.74, 1.1], [0.95, 0.95], [1, 0.62]] },
  'vaxhaul-vivarro': { len: 4.782,
    windows: [[0.56, 0.72, 1.2, 1.85], [0.73, 0.79, 1.2, 1.95]],
    waist: 1.2, glass: [0.67, 0.78], roof: [[0, 0.6], [0.01, 1.95],
    [0.03, 1.97], [0.68, 1.97], [0.71, 1.85], [0.79, 1.2], [0.97, 1.05], [1, 0.66]] },
  'fjord-connectt': { len: 4.278,
    windows: [[0.5, 0.65, 1.1, 1.7], [0.66, 0.73, 1.1, 1.8]],
    waist: 1.1, glass: [0.62, 0.74], roof: [[0, 0.6], [0.01, 1.78],
    [0.03, 1.81], [0.62, 1.81], [0.67, 1.7], [0.75, 1.1], [0.95, 0.95], [1, 0.62]] },
  // monster truck: 3.7 m tall, the bed low behind the tall cab, the short bonnet (EST)
  'gravedigga-monsta': { len: 5.2, waist: 2.2, glass: [0.36, 0.6], roof: [[0, 1.8],
    [0.02, 2.2], [0.34, 2.25], [0.38, 3.2], [0.56, 3.3], [0.62, 2.4], [0.95, 2.2], [1, 1.9]] },
  // car batch 10 (EST from photos): each its own roof line
  'folks-beetel1200': { len: 4.07, waist: 0.9, glass: [0.2, 0.66],
    roof: [[0, 0.6], [0.03, 0.85], [0.2, 1.1], [0.32, 1.42], [0.5, 1.5],
      [0.62, 1.35], [0.68, 0.9], [0.92, 0.85], [1, 0.6]] },
  'fyat-uno11': { len: 3.645, waist: 0.92, glass: [0.06, 0.7],
    roof: [[0, 0.65], [0.02, 1.0], [0.08, 1.38], [0.55, 1.42], [0.68, 1.0],
      [0.95, 0.8], [1, 0.55]] },
  'renolt-cleo12': { len: 3.709, waist: 0.9, glass: [0.1, 0.68],
    roof: [[0, 0.6], [0.02, 1.0], [0.1, 1.3], [0.5, 1.36], [0.68, 1.0], [0.95, 0.78], [1, 0.55]] },
  'fyat-pandah4x4': { len: 3.435, waist: 0.95, glass: [0.04, 0.76],
    roof: [[0, 0.6], [0.01, 1.0], [0.04, 1.4], [0.6, 1.445], [0.74, 1.0], [0.97, 0.9], [1, 0.6]] },
  'toyoter-aygoh': { len: 3.405, waist: 0.9, glass: [0.04, 0.72],
    roof: [[0, 0.55], [0.02, 0.95], [0.07, 1.38], [0.5, 1.46], [0.7, 0.9], [0.95, 0.7], [1, 0.5]] },
  'nissun-mikra13': { len: 3.745, waist: 0.88, glass: [0.1, 0.68],
    roof: [[0, 0.6], [0.03, 0.95], [0.12, 1.3], [0.3, 1.42], [0.55, 1.43],
      [0.68, 1.0], [0.95, 0.75], [1, 0.55]] },
  'fjord-fiestah': { len: 3.832, waist: 0.9, glass: [0.08, 0.68],
    roof: [[0, 0.6], [0.02, 1.0], [0.1, 1.28], [0.5, 1.32], [0.66, 0.98], [0.95, 0.8], [1, 0.55]] },
  'fjord-fokuss': { len: 4.175, waist: 0.92, glass: [0.1, 0.68],
    roof: [[0, 0.65], [0.02, 1.05], [0.08, 1.36], [0.52, 1.44], [0.68, 1.05],
      [0.95, 0.82], [1, 0.58]] },
  'honder-crex': { len: 3.99, waist: 0.85, glass: [0.18, 0.66],
    roof: [[0, 0.7], [0.04, 1.0], [0.2, 1.15], [0.32, 1.25], [0.5, 1.25],
      [0.66, 0.92], [0.95, 0.7], [1, 0.45]] },
  'nissun-pulsah': { len: 3.975, waist: 0.92, glass: [0.1, 0.68],
    roof: [[0, 0.7], [0.02, 1.1], [0.1, 1.32], [0.5, 1.4], [0.68, 1.0], [0.95, 0.8], [1, 0.55]] },
};
