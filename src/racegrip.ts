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
import { RACE_VERSIONS, resolveBuild, roadIdOf, seriesIdOf } from "./raceversions.ts";

/** A series' race tyre type and the aero its builds carry where the race row has none. */
interface Series { tyre: string | null; aero?: [number, number, number] }

// the series' tyre types (cars.ts TYRES): GT3 and BTCC slicks, the existing Gravel tyre for the
// rally series (their purpose-built cars' baked grip is a rally tyre), an RX tyre; the folkrace
// has none
// (its purpose-built cars run road-level tyres: no gap to close)
// aero [aeroK, downforceF, downforceR] where the race row states none (EST: a rally car's small
// wing; Group B's modest wings (the Fjord RS200's road row states 1.1 / 0.10 / 0.20); the R5
// cars' regulated wing, the WRC cars' bigger one; the 1600 kit cars' small wing)
const SERIES: Record<string, Series> = {
  gt3: { tyre: 'gt3-slick' },
  btcc: { tyre: 'btcc-slick' },
  groupb: { tyre: 'gravel', aero: [1.2, 0.15, 0.35] },
  kit: { tyre: 'gravel', aero: [1.1, 0.05, 0.15] },
  rally: { tyre: 'gravel' },
  r5: { tyre: 'gravel', aero: [1.3, 0.20, 0.45] },
  // the WRC cars' big wings (EST: above the R5's regulated wing)
  wrc: { tyre: 'gravel', aero: [1.4, 0.20, 0.50] },
  rxsuper: { tyre: 'rx-tyre' },
  s1600: { tyre: 'rx-tyre', aero: [1.1, 0.05, 0.15] },
  folk: { tyre: null },
  // the hill climb builds: mixed tarmac and gravel (Pikes Peak's rally cars), the row's aero
  climb: { tyre: 'rx-tyre' },
  // the Drift Pro builds: the existing Drift tyre (no aero: the drift cars run none)
  drift: { tyre: 'drift' },
};
/**
 * The series a race version runs in (its key's: raceversions.ts).
 * @param ref a build key, a roster id or "id#n" (a road id: its first race version)
 * @returns the series, or undefined (not a road version)
 */
function seriesOfBuild(ref: string): Series | undefined {
  const key = resolveBuild(ref);
  return key ? SERIES[seriesIdOf(key)] : undefined;
}

/**
 * The race tyre a race version's series runs.
 * @param ref a build key, a roster id or "id#n" (a road id: its first race version)
 * @returns the tyre id, or null (not a road version, or a series without one)
 */
export const raceTyreOf = (ref: string): string | null => seriesOfBuild(ref)?.tyre ?? null;

/**
 * The road versions that may run a race tyre type (its tyre's `cars`): those with a race
 * version in a series that runs it.
 * @param tyreId the tyre id
 * @returns the road ids
 */
export const carsOnTyre = (tyreId: string): string[] => [...new Set(Object.keys(RACE_VERSIONS)
  .filter((key) => SERIES[seriesIdOf(key)].tyre === tyreId).map(roadIdOf))];

/** A race build's aero over the road car's. */
export interface RaceAero { aeroK: number; downforceF: number; downforceR: number }

/**
 * A road version's aero at its race BODY level: its race row's own where it states one (GT3, BTCC,
 * RX), else its series' (EST above).
 * @param ref a build key, a roster id or "id#n"
 * @param race its race row's aero fields
 * @returns the aero, or null (switch off, or none to give)
 */
export function raceAeroOf(ref: string,
  race: { aeroK?: number; downforceF?: number; downforceR?: number }): RaceAero | null {
  if (race.aeroK !== undefined) {
    return { aeroK: race.aeroK, downforceF: race.downforceF ?? 0,
      downforceR: race.downforceR ?? 0 };
  }
  const aero = seriesOfBuild(ref)?.aero;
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
  // (?wideline, ?aityres: the plan reads the fitted tyre per surface itself - ai/line.ts profileOf)
  FIX.wideline || FIX.aityres ? gripLat : gripLat * Math.max(tyre.grip.tarmac, tyre.grip.gravel);
