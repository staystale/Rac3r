// racegrip.ts - RACE TYRES AND DOWNFORCE FOR A ROAD VERSION AT ITS RACE LEVELS (?racegrip, owner
// 12-14: "race-level upgrades must also give race tyres and downforce, balanced for the car and
// realistic"; "tyres should work how all tyres work: bought through the shop, in Test mode free";
// 12-16: a tyre never changes unless the player fits it in the tyre shop - picking a build or
// upgrading fits nothing.
// GRIP is a TYRE TYPE in the game's tyre system (cars.ts TYRES: grip x per surface, heat window,
// wear, price, the garage TYRES screen); a road version's SERIES names the type its race build
// runs. DOWNFORCE is the BODY side: from its race BODY level the build has its race car's aero
// (rallyBuildSpec). One car, one row: nothing here is a second car.

import { FIX } from "./core/fixes.ts";

/** A series' race tyre type and the aero its builds carry where the race row has none. */
interface Series { tyre: string | null; aero?: [number, number, number] }

// the series' tyre types (cars.ts TYRES): GT3 and BTCC slicks, the existing Gravel tyre for the
// rally series (their purpose-built cars' baked grip is a rally tyre), an RX tyre; the folkrace
// has none
// (its purpose-built cars run road-level tyres: no gap to close)
// aero [aeroK, downforceF, downforceR] where the race row states none (EST: a rally car's small
// wing; Group B's modest wings (the Fjord RS200's road row states 1.1 / 0.10 / 0.20); the R5
// cars' regulated wing; the 1600 kit cars' small wing)
const SERIES: Record<string, Series> = {
  gt3: { tyre: 'gt3-slick' },
  btcc: { tyre: 'btcc-slick' },
  groupb: { tyre: 'gravel', aero: [1.2, 0.15, 0.35] },
  kit: { tyre: 'gravel', aero: [1.1, 0.05, 0.15] },
  rally: { tyre: 'gravel' },
  r5: { tyre: 'gravel', aero: [1.3, 0.20, 0.45] },
  rxsuper: { tyre: 'rx-tyre' },
  s1600: { tyre: 'rx-tyre', aero: [1.1, 0.05, 0.15] },
  folk: { tyre: null },
  // the Drift Pro builds: the existing Drift tyre (no aero: the drift cars run none)
  drift: { tyre: 'drift' },
};
// each road version's series
const SERIES_OF: Record<string, string> = {
  'nissun-gtarr': 'gt3', 'lambo-awd': 'gt3', 'aston-vantage': 'gt3',
  'ashtray-j': 'btcc', 'hiyundai-i30n': 'btcc',
  'lunchia-037': 'groupb', 'vaxhaul-manta400': 'groupb', 'fjord-rs200': 'groupb',
  'renolt-cinqt2': 'groupb',
  'pumah-s1600': 'kit', 'swiff-s1600': 'kit', 'pugoat-206': 'kit', 'meggarn-maxi': 'kit',
  'coupay-kit': 'kit', 'citrone-xsarah': 'kit',
  'sixcento-kit': 'rally', 'sharade-gtti': 'rally', 'adumb-r2': 'rally', 'pugoat-208r4': 'rally',
  'flabia-r5': 'r5', 'delta-integrale': 'r5', 'hiyundai-i20n': 'r5', 'citrone-see3': 'r5',
  'ordi-s1rx': 'rxsuper', 'citrone-ds3rx': 'rxsuper', 'volvoh-c30rx': 'rxsuper',
  'pollo-6r': 'rxsuper',
  'citrone-c2s16': 's1600', 'larder-kalina': 's1600', 'fyat-puntos16': 's1600', 'coarsa-c': 's1600',
  'drift-s13': 'drift', 'sylvya-s15': 'drift', 'madza-rx7': 'drift', 'toyoter-chasah': 'drift',
  'nissun-skylane': 'drift', 'toyoter-soopra': 'drift', 'nissun-350zed': 'drift',
  'em3-e46': 'drift',
  'renolt-twingo': 'rally',
  'fiester-mk7': 'rally',
  'folks-passatt20': 'folk',
  'volvoh-240folk': 'folk', 'sarb-900folk': 'folk', 'volvoh-740folk': 'folk',
};

/**
 * The race tyre a road version's series runs.
 * @param carId the roster id (an AI's "id#n" too)
 * @returns the tyre id, or null (not a road version, or a series without one)
 */
export function raceTyreOf(carId: string): string | null {
  return SERIES[SERIES_OF[String(carId).split('#')[0]]]?.tyre ?? null;
}

/**
 * The road versions that may run a race tyre type (its tyre's `cars`).
 * @param tyreId the tyre id
 * @returns the car ids
 */
export const carsOnTyre = (tyreId: string): string[] =>
  Object.keys(SERIES_OF).filter((carId) => SERIES[SERIES_OF[carId]].tyre === tyreId);

/** A race build's aero over the road car's. */
export interface RaceAero { aeroK: number; downforceF: number; downforceR: number }

/**
 * A road version's aero at its race BODY level: its race row's own where it states one (GT3, BTCC,
 * RX), else its series' (EST above).
 * @param carId the roster id
 * @param race its race row's aero fields
 * @returns the aero, or null (switch off, or none to give)
 */
export function raceAeroOf(carId: string,
  race: { aeroK?: number; downforceF?: number; downforceR?: number }): RaceAero | null {
  if (race.aeroK !== undefined) {
    return { aeroK: race.aeroK, downforceF: race.downforceF ?? 0,
      downforceR: race.downforceR ?? 0 };
  }
  const aero = SERIES[SERIES_OF[String(carId).split('#')[0]]]?.aero;
  return aero ? { aeroK: aero[0], downforceF: aero[1], downforceR: aero[2] } : null;
}

/**
 * The grip an AI build plans its speed for: its suspension's and its race tyre's over the road
 * car's measured grip - the tyre's grip on the ground it is built for (the better of tarmac and
 * gravel).
 * @param gripLat its SUSPENSION grip mod (levelMods)
 * @param tyre its race tyre
 * @returns x the road car's measured grip
 */
export const planGripOf = (gripLat: number, tyre: { grip: Record<string, number> }): number =>
  // (?wideline: the plan reads the fitted tyre per surface itself - ai/line.ts profileOf)
  FIX.wideline ? gripLat : gripLat * Math.max(tyre.grip.tarmac, tyre.grip.gravel);
