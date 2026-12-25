// roadversions.ts - THE ROAD VERSIONS (docs/specs/upgrades.md "Rally and RX cars
// are road cars plus levels", owner 12-01): each car batch 3 / 4 rally or RX car becomes its own
// road car - ONE car per pair, its id kept - in a road livery at road-spec stock levels, its rally
// or RX spec reached by levels (the AI in a rally class run it at those). Its painted-in race parts
// show by its levels (render/upgradeparts.ts showsRacePart). The Olsbugs RX Lite, a purpose-built
// spaceframe, has none. A road car may have several race versions (raceversions.ts).
import { roadIdOf } from './raceversions.ts';

// the road versions' stock levels by id, [E, B, S, D, Q] (docs/specs/upgrades.md, the stock-level
// table's road twins); the race versions' levels are raceversions.ts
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
  'nissun-gtarr': [7, 4, 5, 5, 8],
  'lambo-awd': [7, 3, 5, 5, 8],
  'aston-vantage': [7, 4, 5, 5, 8],
  'ashtray-j': [3, 3, 3, 3, 8],
  'hiyundai-i30n': [6, 3, 4, 4, 8],
  'fjord-rs200': [7, 4, 5, 5, 7],
  'renolt-cinqt2': [5, 4, 5, 4, 7],
  'coarsa-c': [3, 3, 3, 3, 8],
  // car batch 16's drift builds: the five new road cars' stock, and the three roster cars' (their
  // roster levels)
  'drift-s13': [5, 3, 4, 4, 8],
  'sylvya-s15': [6, 3, 4, 4, 8],
  'madza-rx7': [6, 3, 4, 4, 8],
  'toyoter-chasah': [6, 3, 4, 4, 8],
  'nissun-skylane': [6, 3, 4, 4, 8],
  'toyoter-soopra': [7, 3, 4, 4, 8],
  'nissun-350zed': [6, 3, 4, 4, 8],
  'em3-e46': [7, 3, 4, 4, 8],
  // car batch 17: the new road Twingo's stock, and the Fiester's and Passatt's (their roster
  // levels)
  'renolt-twingo': [4, 3, 4, 4, 8],
  'fiester-mk7': [3, 3, 3, 3, 8],
  'folks-passatt20': [3, 3, 3, 4, 8],
  // car batch 18: the six new road twins of the WRC cars (their road rows: roadrows18.ts)
  'citrone-see4': [5, 3, 4, 4, 8],
  'lanced-evo9': [6, 3, 4, 4, 8],
  'flabia-vrs': [3, 3, 3, 3, 8],
  'focust-rs': [6, 3, 4, 4, 8],
  'yawris-gr': [6, 3, 4, 4, 8],
  'hiyundai-i20c': [3, 3, 3, 3, 8],
  // the Rally2 / Group A cars' new road twins (roadrows18.ts)
  'imprezah-gc8': [5, 3, 4, 4, 7],
  'escourt-cossie': [5, 3, 4, 4, 7],
  'pollo-gti6c': [5, 3, 4, 4, 8],
  // the BTCC cars' new road twins (roadrows18.ts)
  'bmv-g20': [5, 3, 4, 4, 8],
  'civvic-tourer': [3, 3, 3, 3, 8],
  'levvorg-gt': [3, 3, 3, 3, 8],
  'avensiss-t27': [3, 3, 3, 3, 8],
  'emgee-six': [3, 3, 3, 3, 8],
  'mershady-aye': [4, 3, 4, 4, 8],
  // the GT3 cars' new road twins (roadrows18.ts)
  'bentlee-contigt': [7, 3, 4, 4, 8],
  // (ENGINE 7, the GT3 cars' road level: their race version's ENGINE 8 anchors to the row's power)
  'freeari-488': [7, 4, 5, 5, 8],
  'honder-nsx': [7, 4, 5, 5, 8],
  'chevvy-z06': [7, 4, 5, 5, 8],
  // the RX Supercars' new road twins (rxroadrows18.ts)
  'pugoat-208gti': [5, 3, 4, 4, 8],
  'focust-rs3': [6, 3, 4, 4, 8],
  'hiyundai-velostar': [5, 3, 4, 4, 8],
  'doge-dartt': [4, 3, 4, 4, 8],
  'subaroo-wrxsti': [6, 3, 4, 4, 8],
  'renolt-meggarnrs': [6, 3, 4, 4, 8],
  'ordi-aye1': [3, 3, 3, 3, 8],
  // batch 19's new road twins (roadrows32.ts): the Escudo and the drift cars
  'suzooki-escoodo': [3, 3, 3, 3, 8],
  'toyoter-gt86': [5, 3, 4, 4, 8],
  'sylvya-s14': [5, 3, 4, 4, 8],
  'madza-rx8': [5, 3, 4, 4, 8],
  'mustung-s550': [6, 3, 4, 4, 8],
  // the club rally cars' new road twins (roadrows31.ts)
  'pugoat-107': [3, 3, 3, 3, 8],
  'citrone-c1': [3, 3, 3, 3, 8],
  'renolt-twingo1': [3, 3, 3, 3, 7],
  // the Rally4 / R3T cars' new road twins (roadrows33.ts)
  'renolt-cleo5': [3, 3, 3, 3, 8],
  'coarsa-f': [3, 3, 3, 3, 8],
  'fyat-500abarth': [4, 3, 4, 4, 8],
  'renolt-cleo2': [3, 3, 3, 3, 8],
  // the 2.0 kit cars' and Group B cars' new road twins (roadrows34.ts)
  'seat-ibiza6k': [4, 3, 4, 4, 8],
  'escourt-rs2000z': [4, 3, 4, 4, 8],
  'delta-s4': [6, 3, 4, 4, 7],
  'pugoat-205t16': [5, 3, 4, 4, 7],
  'emgee-6r4': [5, 3, 4, 4, 7],
  'citrone-bx4tc': [5, 3, 4, 4, 7],
};
// the folkrace cars: their cage and roof board are painted in (rxcarlooks.ts folkRoof)
const FOLK_IDS = new Set(['volvoh-240folk', 'sarb-900folk', 'volvoh-740folk',
  'folks-passatt20']);

/**
 * Whether a car is drawn and run as its road version (the car one of the pairs).
 * @param carId the roster id (an AI's "id#n" or a build key too)
 * @returns true for a road version
 */
export const isRoadVersion = (carId: string): boolean => roadIdOf(carId) in PAIRS;

/**
 * A road version's stock levels row ([E, B, S, D, Q]), or null when the car is not one.
 * @param carId the roster id
 * @returns the row, or null
 */
export const roadStockRow = (carId: string): number[] | null =>
  (isRoadVersion(carId) ? PAIRS[roadIdOf(carId)] : null);

/**
 * The looks a road version's own painter draws (its race parts by level), so the generic painter
 * (render/upgradeparts.ts) leaves them out: flares, the wings, the scoop or vents, the mud flaps,
 * and a folkrace car's cage.
 * @param carId the roster id
 * @returns the comma-wrapped looks, '' when not a road version
 */
export function ownRaceLooks(carId: string): string {
  if (!isRoadVersion(carId)) return '';
  const folk = FOLK_IDS.has(roadIdOf(carId)) ? 'cage,' : '';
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
