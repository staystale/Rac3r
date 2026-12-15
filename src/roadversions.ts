// roadversions.ts - THE ROAD VERSIONS (docs/specs/upgrades.md "Rally and RX cars
// are road cars plus levels", owner 12-01): each car batch 3 / 4 rally or RX car becomes its own
// road car - ONE car per pair, its id kept - in a road livery at road-spec stock levels, its rally
// or RX spec reached by levels (the AI in a rally class run it at those). Its painted-in race parts
// show by its levels (render/upgradeparts.ts showsRacePart). The Olsbugs RX Lite, a purpose-built
// spaceframe, has none.

import { FIX } from './core/fixes.ts';

// the road versions' stock levels by id, [E, B, S, D, Q] (docs/specs/upgrades.md, the stock-level
// table's road twins); the rally / RX build's levels are the car's old stock row (carlevels.ts)
const PAIRS: Record<string, number[]> = {
  'sixcento-kit': [3, 3, 3, 3, 7],
  'sharade-gtti': [4, 4, 4, 4, 7],
  'adumb-r2': [4, 3, 4, 4, 8],
  'pugoat-208r4': [4, 3, 3, 3, 8],
  'swiff-s1600': [4, 3, 4, 4, 8],
  'pumah-s1600': [4, 4, 4, 4, 7],
  'meggarn-maxi': [4, 3, 4, 4, 7],
  'coupay-kit': [4, 3, 4, 4, 7],
  'flabia-r5': [4, 3, 3, 3, 8],
  'delta-integrale': [5, 3, 4, 4, 7],
  'lunchia-037': [5, 3, 4, 4, 7],
  'ordi-s1rx': [5, 3, 4, 4, 8],
  'citrone-ds3rx': [5, 3, 4, 4, 8],
  'volvoh-c30rx': [5, 3, 3, 3, 8],
  'citrone-c2s16': [4, 3, 4, 4, 8],
  'larder-kalina': [3, 3, 4, 4, 8],
  'fyat-puntos16': [4, 3, 4, 4, 7],
  'volvoh-240folk': [3, 3, 3, 3, 7],
  'sarb-900folk': [4, 3, 3, 3, 7],
  'volvoh-740folk': [3, 3, 3, 3, 7],
  'hiyundai-i20n': [5, 3, 4, 4, 8],
  'citrone-see3': [4, 3, 3, 3, 8],
  'vaxhaul-manta400': [4, 3, 4, 4, 7],
  'pugoat-206': [3, 3, 3, 3, 8],
  // car batch 14's race builds of two roster cars: their road stock is their roster levels
  'citrone-xsarah': [5, 3, 4, 4, 8],
  'pollo-6r': [3, 3, 3, 3, 8],
  // car batch 15's race builds of eight roster cars: their road stock is their roster levels
  ...(FIX.gtrgt3 ? { 'nissun-gtarr': [7, 4, 5, 5, 8] } : {}),
  ...(FIX.huragt3 ? { 'lambo-awd': [7, 3, 5, 5, 8] } : {}),
  ...(FIX.vantgt3 ? { 'aston-vantage': [7, 4, 5, 5, 8] } : {}),
  ...(FIX.astrabtcc ? { 'ashtray-j': [3, 3, 3, 3, 8] } : {}),
  ...(FIX.i30btcc ? { 'hiyundai-i30n': [6, 3, 4, 4, 8] } : {}),
  ...(FIX.rs200gb ? { 'fjord-rs200': [7, 4, 5, 5, 7] } : {}),
  ...(FIX.cinqmaxi ? { 'renolt-cinqt2': [5, 4, 5, 4, 7] } : {}),
  ...(FIX.corsas1600 ? { 'coarsa-c': [3, 3, 3, 3, 8] } : {}),
  // car batch 16's drift builds: the five new road cars' stock, and the three roster cars' (their
  // roster levels) while their switch is on
  ...(FIX.s13road ? { 'drift-s13': [5, 3, 4, 4, 8] } : {}),
  ...(FIX.s15 ? { 'sylvya-s15': [6, 3, 4, 4, 8] } : {}),
  ...(FIX.rx7 ? { 'madza-rx7': [6, 3, 4, 4, 8] } : {}),
  ...(FIX.chaser ? { 'toyoter-chasah': [6, 3, 4, 4, 8] } : {}),
  ...(FIX.skyline ? { 'nissun-skylane': [6, 3, 4, 4, 8] } : {}),
  ...(FIX.supradrift ? { 'toyoter-soopra': [7, 3, 4, 4, 8] } : {}),
  ...(FIX.zdrift ? { 'nissun-350zed': [6, 3, 4, 4, 8] } : {}),
  ...(FIX.e46drift ? { 'em3-e46': [7, 3, 4, 4, 8] } : {}),
  // car batch 17: the new road Twingo's stock, and the Fiester's and Passatt's (their roster
  // levels) while their switch is on
  ...(FIX.twingo ? { 'renolt-twingo': [4, 3, 4, 4, 8] } : {}),
  ...(FIX.fiestar4 ? { 'fiester-mk7': [3, 3, 3, 3, 8] } : {}),
  ...(FIX.passattfr ? { 'folks-passatt20': [3, 3, 3, 4, 8] } : {}),
};
// the folkrace cars: their cage and roof board are painted in (rxcarlooks.ts folkRoof)
const FOLK_IDS = new Set(['volvoh-240folk', 'sarb-900folk', 'volvoh-740folk',
  ...(FIX.passattfr ? ['folks-passatt20'] : [])]);

/**
 * Whether a car is drawn and run as its road version (the switch on and the car one of the pairs).
 * @param carId the roster id (an AI's "id#n" too)
 * @returns true for a road version
 */
export const isRoadVersion = (carId: string): boolean =>
  String(carId).split('#')[0] in PAIRS;

/**
 * A road version's stock levels row ([E, B, S, D, Q]), or null when the car is not one.
 * @param carId the roster id
 * @returns the row, or null
 */
export const roadStockRow = (carId: string): number[] | null =>
  (isRoadVersion(carId) ? PAIRS[String(carId).split('#')[0]] : null);

/**
 * The looks a road version's own painter draws (its race parts by level), so the generic painter
 * (render/upgradeparts.ts) leaves them out: flares, the wings, the scoop or vents, the mud flaps,
 * and a folkrace car's cage.
 * @param carId the roster id
 * @returns the comma-wrapped looks, '' when not a road version
 */
export function ownRaceLooks(carId: string): string {
  if (!isRoadVersion(carId)) return '';
  const folk = FOLK_IDS.has(String(carId).split('#')[0]) ? 'cage,' : '';
  return ',flares,lip,wing,scoop,vents,flaps,' + folk;
}

/**
 * Whether a car's own painted-in race part shows: always on a car that is not a road version; on
 * one, only when its looks (its levels: upgradelooks.ts) include one of the part's looks.
 * @param spec the car's spec
 * @param spec.id its id
 * @param spec.looks its comma-wrapped looks
 * @param looks the part's looks, each comma-wrapped (',flares,')
 * @returns true when it shows
 */
export function showsRacePart(spec: { id: string; looks?: string }, ...looks: string[]): boolean {
  if (!isRoadVersion(spec.id)) return true;
  return !!spec.looks && looks.some((look) => spec.looks!.includes(look));
}
