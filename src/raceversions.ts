// raceversions.ts - THE RACE VERSIONS of the road versions (roadversions.ts). A road car may have
// several race versions (a Fiester as a Rally4, a Rally2 and a WRC car): each is a BUILD with its
// own KEY, "<road id>:<series>" ('citrone-xsarah:wrc'), the series being a racegrip.ts series.
// Everything the road car does not say about a race version is keyed here or by the key: its
// race levels, its spec tag, its series (tyre and aero), its class (carclass.ts builds), its race
// row (carlevels.ts rallyRowOf). The road id stays the car's id everywhere else (the roster, the
// painters, the saved levels, the AI's "id#n"). A bare road id stands for the car's FIRST version,
// so a car with one version is named the same either way.

/** A race version: its spec tag, its race levels [E, B, S, D, Q] and whether it takes its race
 * row's drive where the road car's differs (a road car converted at the race DRIVETRAIN level).
 * noTurbo: its race engine is naturally aspirated where the road car's is turbocharged (a road
 * turbo's lag, physics/turbo.ts, is then off from the race ENGINE level). */
export interface RaceVersion {
  tag: string; levels: number[]; takesRaceDrive?: boolean; noTurbo?: boolean;
}

// the key's separator; no road id or AI "id#n" holds it
const SEPARATOR = ':';

// the race levels are the old stock row of each purpose-built car (docs/specs/upgrades.md); the
// road car's own stock is in roadversions.ts
export const RACE_VERSIONS: Record<string, RaceVersion> = {
  'lambo-awd:gt3': { tag: 'GT3', levels: [8, 8, 8, 8, 8], takesRaceDrive: true },
  'drift-s13:drift': { tag: 'DRIFT', levels: [8, 6, 7, 7, 8] },
  'fiester-mk7:rally': { tag: 'RALLY4', levels: [6, 6, 7, 6, 8] },
  'coarsa-c:s1600': { tag: 'S1600', levels: [6, 7, 7, 7, 8] },
  'pollo-6r:rxsuper': { tag: 'RX', levels: [8, 8, 8, 8, 8], takesRaceDrive: true },
  'ashtray-j:btcc': { tag: 'BTCC', levels: [7, 8, 8, 8, 8] },
  'em3-e46:drift': { tag: 'DRIFT', levels: [7, 6, 7, 7, 8] },
  'sixcento-kit:rally': { tag: 'KIT CAR', levels: [5, 5, 6, 6, 8] },
  'sharade-gtti:rally': { tag: 'GROUP A', levels: [5, 5, 6, 6, 8] },
  'adumb-r2:rally': { tag: 'R2', levels: [6, 6, 7, 6, 8] },
  'pugoat-208r4:rally': { tag: 'RALLY4', levels: [6, 6, 7, 6, 8] },
  'swiff-s1600:kit': { tag: 'S1600', levels: [6, 7, 7, 7, 8] },
  'pumah-s1600:kit': { tag: 'S1600', levels: [6, 7, 7, 7, 8] },
  'meggarn-maxi:kit': { tag: 'MAXI', levels: [7, 7, 8, 7, 8] },
  'coupay-kit:kit': { tag: 'KIT CAR', levels: [7, 7, 8, 7, 8] },
  'flabia-r5:r5': { tag: 'R5', levels: [7, 7, 8, 8, 8], takesRaceDrive: true },
  'delta-integrale:r5': { tag: 'GROUP A', levels: [7, 7, 8, 8, 8] },
  'lunchia-037:groupb': { tag: 'GROUP B', levels: [7, 8, 8, 8, 8] },
  'ordi-s1rx:rxsuper': { tag: 'RX', levels: [8, 8, 8, 8, 8] },
  'citrone-ds3rx:rxsuper': { tag: 'RX', levels: [8, 8, 8, 8, 8], takesRaceDrive: true },
  'volvoh-c30rx:rxsuper': { tag: 'RX', levels: [8, 8, 8, 8, 8], takesRaceDrive: true },
  'citrone-c2s16:s1600': { tag: 'S1600', levels: [7, 7, 7, 7, 8] },
  'larder-kalina:s1600': { tag: 'S1600', levels: [6, 7, 7, 7, 8] },
  'fyat-puntos16:s1600': { tag: 'S1600', levels: [6, 7, 7, 7, 8] },
  'volvoh-240folk:folk': { tag: 'FOLKRACE', levels: [4, 5, 4, 3, 7] },
  'sarb-900folk:folk': { tag: 'FOLKRACE', levels: [4, 5, 4, 3, 7] },
  'volvoh-740folk:folk': { tag: 'FOLKRACE', levels: [4, 5, 4, 3, 7] },
  'nissun-350zed:drift': { tag: 'DRIFT', levels: [8, 6, 7, 7, 8] },
  'toyoter-soopra:drift': { tag: 'DRIFT', levels: [8, 6, 7, 7, 8] },
  'nissun-gtarr:gt3': { tag: 'GT3', levels: [8, 8, 8, 8, 8], takesRaceDrive: true },
  'fjord-rs200:groupb': { tag: 'GROUP B', levels: [8, 8, 8, 8, 8] },
  'citrone-xsarah:kit': { tag: 'KIT CAR', levels: [7, 7, 8, 7, 8] },
  'folks-passatt20:folk': { tag: 'FOLKRACE', levels: [4, 5, 4, 4, 8] },
  'hiyundai-i30n:btcc': { tag: 'BTCC', levels: [7, 8, 8, 8, 8] },
  'aston-vantage:gt3': { tag: 'GT3', levels: [8, 8, 8, 8, 8] },
  'renolt-cinqt2:groupb': { tag: 'GROUP B', levels: [7, 8, 8, 8, 8] },
  'hiyundai-i20n:r5': { tag: 'RALLY2', levels: [7, 7, 8, 8, 8], takesRaceDrive: true },
  'citrone-see3:r5': { tag: 'RALLY2', levels: [7, 7, 8, 8, 8], takesRaceDrive: true },
  'vaxhaul-manta400:groupb': { tag: 'GROUP B', levels: [7, 8, 8, 8, 8] },
  'pugoat-206:kit': { tag: 'S1600', levels: [6, 7, 7, 7, 8] },
  'sylvya-s15:drift': { tag: 'DRIFT', levels: [8, 6, 7, 7, 8] },
  'madza-rx7:drift': { tag: 'DRIFT', levels: [8, 6, 7, 7, 8] },
  'toyoter-chasah:drift': { tag: 'DRIFT', levels: [8, 6, 7, 7, 8] },
  'nissun-skylane:drift': { tag: 'DRIFT', levels: [8, 6, 7, 7, 8] },
  'renolt-twingo:rally': { tag: 'R2', levels: [6, 6, 7, 6, 8] },
  'wrz-awd:wrc': { tag: 'WRC', levels: [8, 8, 8, 8, 8], takesRaceDrive: true },
  'focust-rs:wrc': { tag: 'WRC', levels: [8, 8, 8, 8, 8], takesRaceDrive: true },
  'fiester-mk7:wrc': { tag: 'WRC', levels: [8, 8, 8, 8, 8], takesRaceDrive: true },
  'citrone-xsarah:wrc': { tag: 'WRC', levels: [8, 8, 8, 8, 8], takesRaceDrive: true },
  'citrone-see4:wrc': { tag: 'WRC', levels: [8, 8, 8, 8, 8], takesRaceDrive: true },
  'citrone-ds3rx:wrc': { tag: 'WRC', levels: [8, 8, 8, 8, 8], takesRaceDrive: true },
  'pollo-6r:wrc': { tag: 'WRC', levels: [8, 8, 8, 8, 8], takesRaceDrive: true },
  'hiyundai-i20c:wrc': { tag: 'WRC', levels: [8, 8, 8, 8, 8], takesRaceDrive: true },
  'yawris-gr:wrc': { tag: 'RALLY1', levels: [8, 8, 8, 8, 8], takesRaceDrive: true },
  'lanced-evo9:wrc': { tag: 'WRC', levels: [8, 8, 8, 8, 8], takesRaceDrive: true },
  'flabia-vrs:wrc': { tag: 'WRC', levels: [8, 8, 8, 8, 8], takesRaceDrive: true },
  'lanced-evo6:r5': { tag: 'GROUP A', levels: [7, 7, 8, 8, 8], takesRaceDrive: true },
  'silica-st205:r5': { tag: 'GROUP A', levels: [7, 7, 8, 8, 8], takesRaceDrive: true },
  'imprezah-gc8:r5': { tag: 'GROUP A', levels: [7, 7, 8, 8, 8], takesRaceDrive: true },
  'escourt-cossie:r5': { tag: 'GROUP A', levels: [7, 7, 8, 8, 8], takesRaceDrive: true },
  'fiester-mk7:r5': { tag: 'R5', levels: [7, 7, 8, 8, 8], takesRaceDrive: true },
  'pollo-gti6c:r5': { tag: 'R5', levels: [7, 7, 8, 8, 8], takesRaceDrive: true },
  'yawris-gr:r5': { tag: 'RALLY2', levels: [7, 7, 8, 8, 8], takesRaceDrive: true },
  'hiyundai-i20c:r5': { tag: 'R5', levels: [7, 7, 8, 8, 8], takesRaceDrive: true },
  'seat-leeon:btcc': { tag: 'BTCC', levels: [7, 8, 8, 8, 8], takesRaceDrive: true },
  'hatch-rwd:btcc': { tag: 'BTCC', levels: [7, 8, 8, 8, 8], takesRaceDrive: true },
  'bmv-g20:btcc': { tag: 'BTCC', levels: [7, 8, 8, 8, 8], takesRaceDrive: true },
  'civvic-tourer:btcc': { tag: 'BTCC', levels: [7, 8, 8, 8, 8], takesRaceDrive: true },
  'levvorg-gt:btcc': { tag: 'BTCC', levels: [7, 8, 8, 8, 8], takesRaceDrive: true },
  'avensiss-t27:btcc': { tag: 'BTCC', levels: [7, 8, 8, 8, 8], takesRaceDrive: true },
  'emgee-six:btcc': { tag: 'BTCC', levels: [7, 8, 8, 8, 8], takesRaceDrive: true },
  'mershady-aye:btcc': { tag: 'BTCC', levels: [7, 8, 8, 8, 8], takesRaceDrive: true },
  'mershady-amggt:gt3': { tag: 'GT3', levels: [8, 8, 8, 8, 8], takesRaceDrive: true },
  'maclaren-720s:gt3': { tag: 'GT3', levels: [8, 8, 8, 8, 8], takesRaceDrive: true },
  'ordi-arr8:gt3': { tag: 'GT3', levels: [8, 8, 8, 8, 8], takesRaceDrive: true },
  'bentlee-contigt:gt3': { tag: 'GT3', levels: [8, 8, 8, 8, 8], takesRaceDrive: true },
  'freeari-488:gt3': { tag: 'GT3', levels: [8, 8, 8, 8, 8], takesRaceDrive: true },
  'honder-nsx:gt3': { tag: 'GT3', levels: [8, 8, 8, 8, 8], takesRaceDrive: true },
  'chevvy-z06:gt3': { tag: 'GT3', levels: [8, 8, 8, 8, 8], takesRaceDrive: true },
  'pugoat-208gti:rxsuper': { tag: 'RX', levels: [8, 8, 8, 8, 8], takesRaceDrive: true },
  'focust-rs3:rxsuper': { tag: 'RX', levels: [8, 8, 8, 8, 8], takesRaceDrive: true },
  'hiyundai-velostar:rxsuper': { tag: 'RX', levels: [8, 8, 8, 8, 8], takesRaceDrive: true },
  'doge-dartt:rxsuper': { tag: 'RX', levels: [8, 8, 8, 8, 8], takesRaceDrive: true },
  'subaroo-wrxsti:rxsuper': { tag: 'RX', levels: [8, 8, 8, 8, 8], takesRaceDrive: true },
  'renolt-meggarnrs:rxsuper': { tag: 'RX', levels: [8, 8, 8, 8, 8], takesRaceDrive: true },
  'ordi-aye1:rxsuper': { tag: 'RX', levels: [8, 8, 8, 8, 8], takesRaceDrive: true },
  'pugoat-405mi16:climb': { tag: 'HILL CLIMB', levels: [9, 9, 9, 9, 8], takesRaceDrive: true },
  'ordi-kwattro:climb': { tag: 'HILL CLIMB', levels: [9, 9, 9, 9, 8], takesRaceDrive: true },
  'pugoat-208r4:climb': { tag: 'HILL CLIMB', levels: [8, 9, 9, 9, 8], takesRaceDrive: true },
  'lanced-evo9:climb': { tag: 'HILL CLIMB', levels: [9, 9, 9, 9, 8], takesRaceDrive: true },
  'escourt-cossie:climb': { tag: 'HILL CLIMB', levels: [9, 9, 9, 9, 8], takesRaceDrive: true },
  'suzooki-escoodo:climb': { tag: 'HILL CLIMB', levels: [8, 9, 9, 9, 8], takesRaceDrive: true },
  'toyoter-gt86:drift': { tag: 'DRIFT', levels: [8, 6, 7, 7, 8] },
  'sylvya-s14:drift': { tag: 'DRIFT', levels: [8, 6, 7, 7, 8] },
  'madza-rx8:drift': { tag: 'DRIFT', levels: [8, 6, 7, 7, 8] },
  'mustung-s550:drift': { tag: 'DRIFT', levels: [8, 6, 7, 7, 8] },
  'minnie-countryman:wrc': { tag: 'WRC', levels: [8, 8, 8, 8, 8], takesRaceDrive: true },
  // batch 19 chunk 5: the club rally cars (R1 / J1000) and the R2 versions (newcars31.ts)
  'toyoter-aygoh:rally': { tag: 'R1', levels: [5, 5, 6, 6, 8] },
  'pugoat-107:rally': { tag: 'R1', levels: [5, 5, 6, 6, 8] },
  'citrone-c1:rally': { tag: 'R1', levels: [5, 5, 6, 6, 8] },
  'renolt-twingo1:rally': { tag: 'R1', levels: [5, 5, 6, 6, 8] },
  'flabia-r5:rally': { tag: 'R2', levels: [6, 6, 7, 6, 8], noTurbo: true },
  'citrone-c2s16:rally': { tag: 'R2', levels: [6, 6, 7, 6, 8] },
  'swiff-s1600:rally': { tag: 'R2', levels: [6, 6, 7, 6, 8] },
  // batch 19 chunk 6: the Rally4 / R2 / R3T cars and the Super 1600 kit cars (newcars33.ts)
  'renolt-cleo5:rally': { tag: 'RALLY4', levels: [6, 6, 7, 6, 8] },
  'coarsa-f:rally': { tag: 'RALLY4', levels: [6, 6, 7, 6, 8] },
  'pugoat-208gti:rally': { tag: 'R2', levels: [6, 6, 7, 6, 8], noTurbo: true },
  'citrone-ds3rx:rally': { tag: 'R3', levels: [6, 6, 7, 6, 8] },
  'fyat-500abarth:rally': { tag: 'R3', levels: [6, 6, 7, 6, 8] },
  'renolt-cleo2:kit': { tag: 'S1600', levels: [6, 7, 7, 7, 8] },
  'coarsa-c:kit': { tag: 'S1600', levels: [6, 7, 7, 7, 8] },
  'fyat-puntos16:kit': { tag: 'S1600', levels: [6, 7, 7, 7, 8] },
  // batch 19 chunk 7: the 2.0 kit cars and the Group B cars (newcars34.ts)
  'seat-ibiza6k:kit': { tag: 'KIT CAR', levels: [7, 7, 8, 7, 8] },
  'renolt-cleo12:kit': { tag: 'MAXI', levels: [7, 7, 8, 7, 8] },
  'pugoat-106:kit': { tag: 'MAXI', levels: [7, 7, 8, 7, 8] },
  'escourt-rs2000z:kit': { tag: 'KIT CAR', levels: [7, 7, 8, 7, 8] },
  'delta-s4:groupb': { tag: 'GROUP B', levels: [8, 8, 8, 8, 8] },
  'pugoat-205t16:groupb': { tag: 'GROUP B', levels: [8, 8, 8, 8, 8] },
  'emgee-6r4:groupb': { tag: 'GROUP B', levels: [7, 8, 8, 8, 8] },
  'citrone-bx4tc:groupb': { tag: 'GROUP B', levels: [8, 8, 8, 8, 8] },
};

// the road ids found, by ref (asked many thousands of times by the limits and the fields), and how
// many are kept before they start again
const ROAD_IDS = new Map<string, string>();
const ROAD_IDS_MOST = 5000;

/**
 * The road car behind a car id, an AI's "id#n" or a build key.
 * @param ref a roster id, "id#n" or a build key
 * @returns the road id
 */
export function roadIdOf(ref: string): string {
  const known = ROAD_IDS.get(ref);
  if (known !== undefined) return known;
  const road = String(ref).split('#')[0].split(SEPARATOR)[0];
  if (ROAD_IDS.size >= ROAD_IDS_MOST) ROAD_IDS.clear();
  ROAD_IDS.set(ref, road);
  return road;
}

/**
 * A build key's series.
 * @param key a build key
 * @returns the racegrip.ts series id
 */
export const seriesIdOf = (key: string): string => key.slice(key.indexOf(SEPARATOR) + 1);

// each road car's race versions, sorted out once (asked thousands of times by an event's limits)
const NO_KEYS: readonly string[] = [], KEYS_OF_ROAD = new Map<string, string[]>();
for (const key of Object.keys(RACE_VERSIONS)) {
  const roadId = roadIdOf(key), known = KEYS_OF_ROAD.get(roadId);
  if (known) known.push(key);
  else KEYS_OF_ROAD.set(roadId, [key]);
}

/**
 * A road car's race versions' keys, in the table's order.
 * @param roadId the road id
 * @returns the keys (none: no race version)
 */
export const buildKeysOf = (roadId: string): readonly string[] =>
  KEYS_OF_ROAD.get(roadIdOf(roadId)) ?? NO_KEYS;

/**
 * A road car's first race version.
 * @param roadId the road id
 * @returns its key, or null for a car with none
 */
export const defaultBuildOf = (roadId: string): string | null => buildKeysOf(roadId)[0] ?? null;

/**
 * The race version a reference names: a key as it is, a bare road id (or an AI's "id#n") as its
 * car's first version.
 * @param ref a build key, a roster id or "id#n"
 * @returns the key, or null when there is no such version
 */
export function resolveBuild(ref: string | null | undefined): string | null {
  if (!ref) return null;
  return ref in RACE_VERSIONS ? ref : defaultBuildOf(ref);
}

/**
 * A race version's table entry.
 * @param ref a build key, a roster id or "id#n"
 * @returns the entry, or null
 */
export function raceVersionOf(ref: string | null | undefined): RaceVersion | null {
  const key = resolveBuild(ref);
  return key ? RACE_VERSIONS[key] : null;
}
