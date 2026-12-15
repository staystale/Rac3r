// carclass.ts - CAR CLASSES BY TYPE AND ENGINE BAND. A class is a family (cars.ts
// CLASSES: road, rally ...), a TYPE (the body or the formula: Hatch, Van, Kit car, Group B) and
// a BAND (the engine size, with a pace tier where one size holds two kinds of car). VS AI deals
// only from your class (game/grid.ts aiCarIds): a class of one car is a one-make field. The
// garage files and labels each car by it (menu/garage.ts).
// THE BANDS, cut where the measured cars group: up to 1.2 L | 1.3-1.4 | 1.5-1.6 | 1.7-1.9 | 2.0 |
// over 2.0. 2.0 is its own band: the 1.8 / 1.9 hot hatches reach 100 km/h in 7.2-8.7 s, the 2.0
// ones in 6.6-7.6 s (tools/carstats.mjs, 11-29). A turbo or electric car goes where its pace puts
// it, never below its size band (the Civvic Type Arr, a 2.0 turbo at 177 kW/t and 5.4 s, is over
// 2.0). The family here is the class's; the roster row's cls still sets the tyres that fit, the
// fuel and the pit rules (the Subaroo WRZ, the road STI, is a road saloon here and a rally car
// there). tools/classcheck.mjs walks this table against the roster and prints every class's
// spread.
import { classOf, type RosterRow } from './cars.ts';
import { rallyLevels, rallyRowOf, stockLevels, type CarLevels } from './carlevels.ts';
import { isRoadVersion } from './roadversions.ts';
import { FIX } from './core/fixes.ts';
import { SERIES_TYPES } from './seriestypes.ts';
import { bandOf, canReachBand, fitsBand, type SeriesBand } from './seriesspec.ts';

/** One class: its family (a CLASSES id), type, band ('' when the type has none) and cars; with
 * its BUILDS too - the road versions that join it at their rally levels. */
export interface CarClass { family: string; type: string; band: string; cars: string[];
  builds?: string[] }

// the bands' names, as the labels show them
const UP_TO_12 = 'up to 1.2 L', B13_14 = '1.3-1.4 L', B15_16 = '1.5-1.6 L', B17_19 = '1.7-1.9 L',
  B20 = '2.0 L', OVER_20 = 'over 2.0 L', SPORT = ' Sport',
  // the city tier: the old minimal cars (2CV, 126, Trabant) far slower than the modern 1.0-1.2s
  CITY = ' City';

/**
 * A car in a class list only while a condition holds (car batch 15: newcars22.ts).
 * @param isListed whether the car is in the list
 * @param carId the car
 * @returns the car in a list, or none
 */
const listIf = (isListed: boolean, carId: string): string[] => (isListed ? [carId] : []);

/** Every class, in the order the garage lists them; each roster car in exactly one (a class with
 * no car - all moved out as road versions - left out). */
const ALL_CLASSES: CarClass[] = [
  { family: 'road', type: 'Hatch', band: UP_TO_12,
    cars: ['yawris-xp90', 'pugoat-106', ...listIf(!FIX.corsas1600, 'coarsa-c'),
      ...listIf(!FIX.fiestar4, 'fiester-mk7'),
      'fyat-uno11', 'renolt-cleo12',
      'fyat-pandah4x4', 'toyoter-aygoh', 'kiya-pickanto'] },
  // car batch 5's (newcars6.ts)
  { family: 'road', type: 'Hatch', band: UP_TO_12 + CITY,
    cars: ['citrone-2cv', 'fyat-126',
      'trabunt-601', 'fyat-500f',
      'renolt-four'] },
  { family: 'road', type: 'Hatch', band: B13_14,
    cars: ['seat-ibiza', 'fjord-kar', 'honder-jass',
      'darcia-sandyro', 'nissun-mikra13',
      'fjord-fiestah'] },
  { family: 'road', type: 'Hatch', band: B13_14 + SPORT, cars: ['mini-fwd', 'cinq-gtturbo',
    'emgee-metro'] },
  { family: 'road', type: 'Hatch', band: B15_16,
    cars: [...listIf(!FIX.astrabtcc, 'ashtray-j'), 'kiya-seed', 'madza-free', 'fjord-fokuss'] },
  { family: 'road', type: 'Hatch', band: B15_16 + SPORT, cars: ['saxo-vtr', 'novice-gte'] },
  { family: 'road', type: 'Hatch', band: B17_19,
    cars: ['gulf-mk2', 'pugoat-205', 'ordi-aye3'] },
  { family: 'road', type: 'Hatch', band: B20,
    cars: ['hatch-fwd', 'cleo-rs200', 'sierrah-cossie', 'citrone-zx16v',
      'renolt-lagoona', ...listIf(!FIX.cinqmaxi, 'renolt-cinqt2')] },
  { family: 'road', type: 'Hatch', band: OVER_20,
    cars: ['focust-st', 'hatch-rwd', 'civvic-fk8', 'nissun-pulsah',
      'seat-leeon', ...listIf(!FIX.i30btcc, 'hiyundai-i30n')] },
  { family: 'road', type: 'Saloon', band: B20,
    cars: ['escourt-rs2000', 'vaxhaul-cavaleer',
      'fjord-mondayo', 'pugoat-405mi16',
      'alpha-155ts',
      'honder-accord', 'nissun-primerah',
      'vaxhaul-vectrah'] },
  { family: 'road', type: 'Saloon', band: OVER_20,
    cars: ['saloon-rwd', 'bmv-em3e30', 'mershady-190e'] },
  { family: 'road', type: 'Saloon', band: OVER_20 + SPORT,
    cars: ['wrz-awd', 'lanced-evo6', 'tesla-m3', 'bmv-em5'] },
  { family: 'road', type: 'Estate', band: B15_16,
    cars: ['octayevia-mk3', 'darcia-loggan', 'pugoat-306est',
      'fyat-tiposw'] },
  { family: 'road', type: 'Estate', band: B20,
    cars: ['ordi-a4', 'pugoat-406est', ...listIf(!FIX.passattfr, 'folks-passatt20'),
      'fjord-mondayoest'] },
  { family: 'road', type: 'Estate', band: OVER_20,
    cars: ['estate-4x4', 'volvoh-850t5r', 'ordi-arrs4avant',
      'ordi-arrs2avant'] },
  { family: 'road', type: 'Sports', band: UP_TO_12,
    cars: ['smurt-roadstar', ...listIf(FIX.s800, 'honder-s800')] },
  { family: 'road', type: 'Sports', band: B15_16,
    cars: ['mxfiver-na', 'truenoh-ae86', 'toyoter-emarrtoo',
      'honder-crex'] },
  { family: 'road', type: 'Sports', band: B20,
    cars: ['silica-st205', 'honder-ess2000'] },
  { family: 'road', type: 'Sports', band: OVER_20,
    cars: [...listIf(!FIX.e46drift, 'em3-e46'), ...listIf(!FIX.zdrift, 'nissun-350zed'),
      ...listIf(!FIX.supradrift, 'toyoter-soopra'), 'ordi-kwattro',
      ...listIf(!FIX.rs200gb, 'fjord-rs200')] },
  { family: 'road', type: 'Lightweight', band: '',
    cars: ['seven-420r', 'aerial-atomm', 'lotuss-eleven',
      'bak-monno'] },
  { family: 'road', type: 'Supercar', band: '',
    cars: [...listIf(!FIX.huragt3, 'lambo-awd'), 'ordi-arr8',
      ...listIf(!FIX.gtrgt3, 'nissun-gtarr'), 'lamburghini-diabolo',
      'freeari-f355', 'mershady-amggt',
      ...listIf(!FIX.vantgt3, 'aston-vantage'), 'maclaren-720s'] },
  { family: 'road', type: 'Muscle', band: '',
    cars: ['muscle-rwd', 'fjord-mustung',
      'doge-chargah', 'doge-challenga383'] },
  { family: 'road', type: 'SUV', band: B15_16,
    cars: ['cashcow-j11', 'sportsage-ql', 'nissun-jook',
      'minnie-countryman'] },
  { family: 'road', type: 'SUV', band: OVER_20,
    cars: ['strange-l322', 'mitsubushy-showgun', 'toyoter-hylux',
      'bmv-eks5d'] },
  { family: 'road', type: 'Van', band: '',
    cars: ['transfit-custom', 'transfit-van', 'transfit-swb', 'transfit-lwb', 'sprintah-w906',
      'vee-dub-transporta',
      'citrone-berlingoh', 'vaxhaul-vivarro',
      'fjord-connectt'] },
  { family: 'road', type: 'Bus', band: '',
    cars: ['routemonster', 'skool-bus', 'adl-enviro400',
      'mershady-citarro'] },
  { family: 'road', type: 'Truck', band: '',
    cars: ['scanyah-r450', 'volvoh-fh460', 'kamass-4326',
      'mershady-unimug'] },
  { family: 'rally', type: 'Rally', band: UP_TO_12,
    cars: ['mikra-r1', 'sixcento-kit',
      'sharade-gtti'] },
  // R2 / Rally4: the Adam's 1.6 and the 208's 1.2 turbo race alike (by pace)
  { family: 'rally', type: 'Rally4 / R2', band: '',
    cars: ['adumb-r2', 'pugoat-208r4', ...listIf(FIX.twingo, 'renolt-twingo'),
      ...listIf(FIX.fiestar4, 'fiester-mk7')] },
  { family: 'rally', type: 'Kit car', band: B15_16,
    cars: ['saxo-kit', 'pumah-s1600',
      'swiff-s1600', 'pugoat-206'] },
  { family: 'rally', type: 'Kit car', band: B20,
    cars: ['kit-2l', 'meggarn-maxi',
      'coupay-kit', 'citrone-xsarah'] },
  // the four-wheel-drive turbos (R5 / Rally2, Group A) race within ~10 % of each other
  { family: 'rally', type: '4WD turbo', band: '',
    cars: ['flabia-r5', 'delta-integrale', 'hiyundai-i20n',
      'citrone-see3'] },
  { family: 'rally', type: 'Group B', band: '',
    cars: ['rally-4x4', 'lunchia-037', 'vaxhaul-manta400',
      ...listIf(FIX.rs200gb, 'fjord-rs200'), ...listIf(FIX.cinqmaxi, 'renolt-cinqt2')] },
  { family: 'rx', type: 'Supercar', band: '',
    cars: ['rx-super', 'ordi-s1rx', 'citrone-ds3rx',
      'volvoh-c30rx', 'pollo-6r'] },
  // car batch 4's (newcars5.ts)
  { family: 'rx', type: 'Super 1600', band: '',
    cars: ['citrone-c2s16', 'larder-kalina',
      'fyat-puntos16', ...listIf(FIX.corsas1600, 'coarsa-c')] },
  { family: 'rx', type: 'RX Lites', band: '', cars: ['olsbugs-rxlite'] },
  { family: 'rx', type: 'Folkrace', band: '',
    cars: ['volvoh-240folk', 'sarb-900folk',
      'volvoh-740folk', ...listIf(FIX.passattfr, 'folks-passatt20')] },
  { family: 'oval', type: 'Naffcar', band: '',
    cars: ['naffcar', 'naffcar-chevvy',
      'naffcar-fjord', 'naffcar-toyoter'] },
  { family: 'single', type: 'F1', band: '',
    cars: ['track-rwd',
      'f1t-freeari',
      'f1t-maclaren',
      'f1t-sowber',
      'f1t-renolt',
      'f1t-toyoter',
      'f1t-rossa',
      'f1t-bullock',
      'f1t-willums',
      'f1t-honder',
      'f1t-indya'] },
  { family: 'single', type: 'F2', band: '', cars: ['f2-rwd'] },
  { family: 'drift', type: 'Pro', band: '', cars: ['drift-s13',
    ...listIf(FIX.s15, 'sylvya-s15'), ...listIf(FIX.rx7, 'madza-rx7'),
    ...listIf(FIX.chaser, 'toyoter-chasah'), ...listIf(FIX.skyline, 'nissun-skylane'),
    ...listIf(FIX.supradrift, 'toyoter-soopra'), ...listIf(FIX.zdrift, 'nissun-350zed'),
    ...listIf(FIX.e46drift, 'em3-e46')] },
  { family: 'offroad', type: 'Tractor', band: '', 
    cars: ['tractor', 'fent-942',
      'massie-8s265', ...listIf(FIX.jondear, 'jondear-8r410')] },
  { family: 'offroad', type: 'Trophy truck', band: '',
    cars: ['effing-tt', 'chevvy-silverardo', ...listIf(FIX.tundratt, 'toyoter-tundratt')] },
  { family: 'offroad', type: 'Monster truck', band: '',
    cars: ['gravedigga-monsta', 'bigfut-monsta', ...listIf(FIX.torolocko, 'torro-locko')] },
  { family: 'offroad', type: 'Super truck', band: '',
    cars: ['stadyum-sst1', 'stadyum-sst2'] },
  { family: 'offroad', type: '4x4', band: '',
    cars: ['defunder-110', 'suzooki-jimminy', 'lend-discoverer',
      'nissun-patroll'] },
  { family: 'gt', type: 'GT3', band: '', cars: ['porch-gt3r', 'bmv-m4gt3',
    ...listIf(FIX.gtrgt3, 'nissun-gtarr'), ...listIf(FIX.huragt3, 'lambo-awd'),
    ...listIf(FIX.vantgt3, 'aston-vantage')] },
  { family: 'touring', type: 'BTCC', band: '', cars: ['civvic-btcc', 'toyoter-corolla',
    ...listIf(FIX.astrabtcc, 'ashtray-j'), ...listIf(FIX.i30btcc, 'hiyundai-i30n')] },
  { family: 'touring', type: 'One-make', band: '', cars: ['cleo-cup'] },
  { family: 'proto', type: 'Group C', band: '', cars: ['ts010', 'jagwar-xjr9',
      'sowber-c9', ...listIf(FIX.porch962, 'porch-962c'),
      ...listIf(FIX.madza787, 'madza-787b')] },
  { family: 'proto', type: 'LMP1', band: '',
    cars: ['rebelion-r13', 'ordi-r18',
      'pugoat-908', ...listIf(FIX.ordir10, 'ordi-r10')] },
  { family: 'hillclimb', type: 'Unlimited', band: '',
    cars: ['bmv-e36peak', ...listIf(FIX.idr, 'folks-idr')] },
];

// Each road version's road class, by its road figures (type and band); its rally
// or RX class keeps it as a build, joined at its rally levels (classMates)
const ROAD_CLASS_OF: Record<string, [string, string]> = {
  'sixcento-kit': ['Hatch', UP_TO_12], 'flabia-r5': ['Hatch', UP_TO_12],
  'sharade-gtti': ['Hatch', B13_14 + SPORT], 'adumb-r2': ['Hatch', B13_14 + SPORT],
  'pugoat-208r4': ['Hatch', B13_14 + SPORT], 'larder-kalina': ['Hatch', B15_16],
  'swiff-s1600': ['Hatch', B15_16 + SPORT], 'citrone-c2s16': ['Hatch', B15_16 + SPORT],
  'pumah-s1600': ['Hatch', B17_19], 'fyat-puntos16': ['Hatch', B17_19],
  'meggarn-maxi': ['Hatch', B20], 'sarb-900folk': ['Hatch', B20],
  'delta-integrale': ['Hatch', OVER_20], 'ordi-s1rx': ['Hatch', OVER_20],
  'citrone-ds3rx': ['Hatch', OVER_20], 'volvoh-c30rx': ['Hatch', OVER_20],
  'coupay-kit': ['Sports', B20], 'lunchia-037': ['Sports', B20],
  'volvoh-240folk': ['Saloon', OVER_20], 'volvoh-740folk': ['Saloon', OVER_20],
  'hiyundai-i20n': ['Hatch', B20], 'citrone-see3': ['Hatch', UP_TO_12],
  'vaxhaul-manta400': ['Sports', OVER_20], 'pugoat-206': ['Hatch', B15_16],
  'citrone-xsarah': ['Hatch', B20], 'pollo-6r': ['Hatch', UP_TO_12],
  'nissun-gtarr': ['Supercar', ''], 'lambo-awd': ['Supercar', ''],
  'aston-vantage': ['Supercar', ''], 'ashtray-j': ['Hatch', B15_16],
  'hiyundai-i30n': ['Hatch', OVER_20], 'fjord-rs200': ['Sports', OVER_20],
  'renolt-cinqt2': ['Hatch', B20], 'coarsa-c': ['Hatch', UP_TO_12],
  'drift-s13': ['Sports', B20], 'sylvya-s15': ['Sports', B20], 'madza-rx7': ['Sports', OVER_20],
  'toyoter-chasah': ['Saloon', OVER_20], 'nissun-skylane': ['Sports', OVER_20],
  'toyoter-soopra': ['Sports', OVER_20], 'nissun-350zed': ['Sports', OVER_20],
  'em3-e46': ['Sports', OVER_20], 'renolt-twingo': ['Hatch', B15_16 + SPORT],
  'fiester-mk7': ['Hatch', UP_TO_12], 'folks-passatt20': ['Estate', B20],
};

/**
 * Moves each road version from its rally / RX class's cars to its builds, and into
 * its road class's cars.
 * @param classes the classes as listed
 * @returns the classes (the same objects)
 */
function moveRoadVersions(classes: CarClass[]): CarClass[] {
  for (const carClass of classes) {
    const moved = carClass.cars.filter((carId) => isRoadVersion(carId) && ROAD_CLASS_OF[carId]);
    if (!moved.length) continue;
    carClass.cars = carClass.cars.filter((carId) => !moved.includes(carId));
    carClass.builds = moved;
    for (const carId of moved) {
      const [type, band] = ROAD_CLASS_OF[carId];
      classes.find((road) => road.family === 'road' && road.type === type && road.band === band)
        ?.cars.push(carId);
    }
  }
  return classes;
}

export const CAR_CLASSES: CarClass[] = moveRoadVersions(ALL_CLASSES)
  .filter((carClass) => carClass.cars.length > 0 || (carClass.builds || []).length > 0);

const CLASS_OF_CAR = new Map<string, CarClass>();
for (const carClass of CAR_CLASSES) {
  for (const carId of carClass.cars) CLASS_OF_CAR.set(carId, carClass);
}

/**
 * A car's class.
 * @param carId the roster id (an AI's "id#n" too)
 * @returns its class, or undefined for a car the table lacks
 */
export const carClassOf = (carId: string): CarClass | undefined =>
  CLASS_OF_CAR.get(String(carId).split('#')[0]);

/**
 * A class's name: its type and band ("Hatch 1.3-1.4 L Sport"; "Van" for a type with no band).
 * @param carClass the class
 * @returns the name
 */
export const classLabel = (carClass: CarClass): string =>
  carClass.band ? carClass.type + ' ' + carClass.band : carClass.type;

/**
 * The cars VS AI deals from for a car: its class's (a one-car class: that car alone).
 * @param carId the roster id
 * @returns roster ids
 */
export function classMates(carId: string, levels?: CarLevels | null): string[] {
  const base = String(carId).split('#')[0];
  // (a road version at its rally levels races its rally class, builds and all)
  const build = levels ? buildClassAt(base, levels) : null;
  if (build) return [...build.cars, ...(build.builds || [])];
  const carClass = carClassOf(base);
  if (carClass && FIX.buildlist) return [...carClass.cars, ...(carClass.builds || [])];
  return carClass ? carClass.cars.slice() : [base];
}

// each series' band by spec, built once (?upvariety)
const BANDS = new Map<CarClass, SeriesBand>();

/**
 * A series' band by spec: the power to weight and drives of its own cars at their race spec, and
 * the types it takes: its builds' road types and the real series' allowances (seriestypes.ts).
 * @param carClass the series
 * @returns the band
 */
function bandOfClass(carClass: CarClass): SeriesBand {
  let band = BANDS.get(carClass);
  if (band) return band;
  band = bandOf(carClass.cars, carClass.builds || []);
  const own = (carClass.builds || []).map((buildId) => carClassOf(buildId)?.type ?? '');
  band.types = [...new Set([...own, ...(SERIES_TYPES[carClass.family + '/' + classLabel(carClass)]
    ?? [])])];
  BANDS.set(carClass, band);
  return band;
}

/**
 * The series (classes with builds, outside the road family) a car could be fitted for: its best
 * spec reaches the series' band (the reach table, tools/scratch/upvariety/cu-reach.mjs).
 * @param carId the roster id
 * @returns the series
 */
export const seriesReachOf = (carId: string): CarClass[] =>
  CAR_CLASSES.filter((each) => each.family !== 'road' && (each.builds || []).length > 0
    && canReachBand(carId, bandOfClass(each), carClassOf(carId)?.type ?? ''));

/**
 * The rally / RX class a road version is in at its levels - when its BODY and
 * ENGINE are within the class's range (the Series rule: BODY and an ENGINE range; SUSPENSION,
 * DRIVETRAIN and QUALITY never gate), over its members' builds - or null (its road class).
 * @param carId the roster id
 * @param levels its levels
 * @returns the class, or null
 */
export function buildClassAt(carId: string, levels: CarLevels): CarClass | null {
  const base = String(carId).split('#')[0];
  if (!isRoadVersion(base)) return null;
  const carClass = CAR_CLASSES.find((each) => (each.builds || []).includes(base));
  if (!carClass) return null;
  // (?upvariety: by its actual spec at these levels, not by their numbers)
  if (FIX.upvariety) {
    const carType = carClassOf(base)?.type ?? '';
    return fitsBand(base, levels, bandOfClass(carClass), carType) ? carClass : null;
  }
  const rows = [...carClass.cars.map((member) => stockLevels(member)),
    ...(carClass.builds || []).map((member) => rallyLevels(member))]
    .filter((row): row is CarLevels => !!row);
  const inRange = (stat: 'body' | 'engine') => {
    const values = rows.map((row) => row[stat]);
    return levels[stat] >= Math.min(...values) && levels[stat] <= Math.max(...values);
  };
  return inRange('body') && inRange('engine') ? carClass : null;
}

// The spec tag a road version's name takes in its rally / RX class
const SPEC_TAG: Record<string, string> = {
  'sixcento-kit': 'KIT CAR', 'sharade-gtti': 'GROUP A', 'adumb-r2': 'R2',
  'pugoat-208r4': 'RALLY4', 'swiff-s1600': 'S1600', 'pumah-s1600': 'S1600',
  'meggarn-maxi': 'MAXI', 'coupay-kit': 'KIT CAR', 'flabia-r5': 'R5',
  'delta-integrale': 'GROUP A', 'lunchia-037': 'GROUP B', 'ordi-s1rx': 'RX',
  'citrone-ds3rx': 'RX', 'volvoh-c30rx': 'RX', 'citrone-c2s16': 'S1600',
  'larder-kalina': 'S1600', 'fyat-puntos16': 'S1600', 'volvoh-240folk': 'FOLKRACE',
  'sarb-900folk': 'FOLKRACE', 'volvoh-740folk': 'FOLKRACE',
  'hiyundai-i20n': 'RALLY2', 'citrone-see3': 'RALLY2',
  'vaxhaul-manta400': 'GROUP B', 'pugoat-206': 'S1600', 'citrone-xsarah': 'KIT CAR',
  'pollo-6r': 'RX',
  'nissun-gtarr': 'GT3', 'lambo-awd': 'GT3', 'aston-vantage': 'GT3', 'ashtray-j': 'BTCC',
  'hiyundai-i30n': 'BTCC', 'fjord-rs200': 'GROUP B', 'renolt-cinqt2': 'GROUP B',
  'coarsa-c': 'S1600',
  'drift-s13': 'DRIFT', 'sylvya-s15': 'DRIFT', 'madza-rx7': 'DRIFT', 'toyoter-chasah': 'DRIFT',
  'nissun-skylane': 'DRIFT', 'toyoter-soopra': 'DRIFT', 'nissun-350zed': 'DRIFT',
  'em3-e46': 'DRIFT', 'renolt-twingo': 'R2', 'fiester-mk7': 'RALLY4',
  'folks-passatt20': 'FOLKRACE',
};

/**
 * A car's name at its levels: a road version in its rally class takes the spec
 * tag ("Skode Flabia · R5 SPEC").
 * @param row the car
 * @param levels its levels (none: its stock)
 * @returns the name
 */
export function carNameAt(row: RosterRow, levels: CarLevels | null): string {
  const tag = SPEC_TAG[row.id];
  return tag && levels && buildClassAt(row.id, levels) ? `${row.name} · ${tag} SPEC` : row.name;
}

/**
 * The family the garage files a car under: its class's, else (in no class) its roster cls.
 * @param row the car
 * @returns a CLASSES id
 */
export function pickerFamily(row: RosterRow): string {
  const carClass = carClassOf(row.id);
  return carClass ? carClass.family : row.cls;
}

/**
 * The type the garage files a car under: its class's name (none for a car in no class - there is
 * none: tools/classcheck.mjs).
 * @param row the car
 * @returns the name
 */
export function pickerType(row: RosterRow): string {
  const carClass = carClassOf(row.id);
  return carClass ? classLabel(carClass) : '';
}

/**
 * A family's types in the garage's order: its classes' names.
 * @param family a CLASSES id
 * @returns the names
 */
export function familyTypes(family: string): string[] {
  // (a class of builds alone lists no car at stock, but with ?buildlist its builds)
  return CAR_CLASSES.filter((carClass) => carClass.family === family
    && (carClass.cars.length > 0 || (FIX.buildlist && !!carClass.builds?.length)))
    .map(classLabel);
}

// a band's sizes are never split over two lines ("1.5-" / "1.6 L"): a word joiner after each
// hyphen and a no-break space before the litres
const WORD_JOINER = '⁠', NO_BREAK_SPACE = ' ';

/**
 * A type as the garage shows it: upper case, its band kept on one line.
 * @param type a picker type (pickerType, familyTypes)
 * @returns the text
 */
export function typeText(type: string): string {
  return type.toUpperCase().replace(/-(?=\d)/g, '-' + WORD_JOINER)
    .replace(/ L\b/g, NO_BREAK_SPACE + 'L');
}

/**
 * The garage's CLASS line for a car: "ROAD · HATCH 1.3-1.4 L SPORT".
 * @param row the car
 * @returns the text
 */
export const classLine = (row: RosterRow): string =>
  classOf(pickerFamily(row))!.name + ' · ' + typeText(pickerType(row));


/**
 * The race series a car is eligible for as a BUILD (?buildlist): the class whose builds list holds
 * it - BTCC for the Ashtray, GT3 for the GT-Arr. Story will read eligibility from a car's own
 * levels here (buildClassAt); the Test-mode pickers list every build at its race spec.
 * @param carId the roster id
 * @returns the class, or undefined (none, or without ?buildlist)
 */
export function seriesOf(carId: string): CarClass | undefined {
  if (!FIX.buildlist) return undefined;
  const base = String(carId).split('#')[0];
  return CAR_CLASSES.find((each) => (each.builds || []).includes(base));
}

/**
 * How the Test-mode car pickers list a car under a family and type: as itself (false) in its own
 * class and, with ?buildlist, as its race build (true) in the series it is eligible for. The
 * all-classes list holds each car once, as itself.
 * @param row the car
 * @param family a CLASSES id, or 'ALL'
 * @param type a class name (pickerType, familyTypes), or 'ALL'
 * @returns one flag for each way it is listed there (none: not listed)
 */
export function listingsOf(row: RosterRow, family: string, type: string): boolean[] {
  const matches = (carFamily: string, carType: string) =>
    (family === 'ALL' || carFamily === family) && (type === 'ALL' || carType === type);
  const out: boolean[] = [];
  if (matches(pickerFamily(row), pickerType(row))) out.push(false);
  const series = family === 'ALL' ? undefined : seriesOf(row.id);
  if (series && matches(series.family, classLabel(series))) out.push(true);
  return out;
}

/**
 * A build's race name ("Nissun GT-Arr GT3").
 * @param carId the roster id
 * @returns the name, or null for a car with no race build
 */
export const buildNameOf = (carId: string): string | null => rallyRowOf(carId)?.name ?? null;

/**
 * Whether a car's class has builds the AI field draws from, at their race levels (?buildlist).
 * @param carId the roster id
 * @returns true when its class has builds
 */
export const fieldHasBuilds = (carId: string): boolean =>
  FIX.buildlist && !!carClassOf(carId)?.builds?.length;
