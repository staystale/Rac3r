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
import { ROSTER, classOf, type RosterRow } from './cars.ts';
import { rallyLevels, rallyRowOf, type CarLevels } from './carlevels.ts';
import { RACE_VERSIONS, buildKeysOf, raceVersionOf, resolveBuild, roadIdOf }
  from './raceversions.ts';
import { FIX } from './core/fixes.ts';
import { CARS26_CLASS_CARS } from './cars35class.ts';
import { CARS27_CLASS_CARS, CARS27_NOT_RIVALS } from './cars36class.ts';
import { SERIES_TYPES } from './seriestypes.ts';
import { bandOf, canReachBand, fitsBand, type SeriesBand } from './seriesspec.ts';

/** One class: its family (a CLASSES id), type, band ('' when the type has none) and cars; with
 * its BUILDS too - the race versions (build keys, raceversions.ts) that join it at their race
 * levels. */
export interface CarClass { family: string; type: string; band: string; cars: string[];
  builds?: string[] }

// the bands' names, as the labels show them
const UP_TO_12 = 'up to 1.2 L', B13_14 = '1.3-1.4 L', B15_16 = '1.5-1.6 L', B17_19 = '1.7-1.9 L',
  B20 = '2.0 L', OVER_20 = 'over 2.0 L', SPORT = ' Sport',
  // the city tier: the old minimal cars (2CV, 126, Trabant) far slower than the modern 1.0-1.2s
  CITY = ' City';

/** Every class, in the order the garage lists them; each roster car in exactly one (a class with
 * no car - all moved out as road versions - left out). */
const ALL_CLASSES: CarClass[] = [
  { family: 'road', type: 'Hatch', band: UP_TO_12,
    cars: ['yawris-xp90', 'pugoat-106', 'fyat-uno11', 'renolt-cleo12',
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
    cars: ['kiya-seed', 'madza-free', 'fjord-fokuss'] },
  { family: 'road', type: 'Hatch', band: B15_16 + SPORT, cars: ['saxo-vtr', 'novice-gte'] },
  { family: 'road', type: 'Hatch', band: B17_19,
    cars: ['gulf-mk2', 'pugoat-205', 'ordi-aye3'] },
  { family: 'road', type: 'Hatch', band: B20,
    cars: ['hatch-fwd', 'cleo-rs200', 'sierrah-cossie', 'citrone-zx16v',
      'renolt-lagoona'] },
  { family: 'road', type: 'Hatch', band: OVER_20,
    cars: ['focust-st', 'hatch-rwd', 'civvic-fk8', 'nissun-pulsah',
      'seat-leeon', 'corolla-gr'] },
  { family: 'road', type: 'Saloon', band: B20,
    cars: ['escourt-rs2000', 'vaxhaul-cavaleer',
      'fjord-mondayo', 'pugoat-405mi16',
      'alpha-155ts',
      'honder-accord', 'nissun-primerah',
      'vaxhaul-vectrah'] },
  { family: 'road', type: 'Saloon', band: OVER_20,
    cars: ['saloon-rwd', 'bmv-em3e30', 'mershady-190e', ...CARS26_CLASS_CARS.saloon] },
  { family: 'road', type: 'Saloon', band: OVER_20 + SPORT,
    cars: ['wrz-awd', 'lanced-evo6', 'tesla-m3', 'bmv-em5'] },
  { family: 'road', type: 'Estate', band: B15_16,
    cars: ['octayevia-mk3', 'darcia-loggan', 'pugoat-306est',
      'fyat-tiposw'] },
  // (the Civic Tourer's: the class holds it as a road twin alone)
  { family: 'road', type: 'Estate', band: B17_19, cars: [] },
  { family: 'road', type: 'Estate', band: B20,
    cars: ['ordi-a4', 'pugoat-406est', 'fjord-mondayoest'] },
  { family: 'road', type: 'Estate', band: OVER_20,
    cars: ['estate-4x4', 'volvoh-850t5r', 'ordi-arrs4avant',
      'ordi-arrs2avant'] },
  { family: 'road', type: 'Sports', band: UP_TO_12,
    cars: ['smurt-roadstar', 'honder-s800'] },
  { family: 'road', type: 'Sports', band: B15_16,
    cars: ['mxfiver-na', 'truenoh-ae86', 'toyoter-emarrtoo',
      'honder-crex'] },
  { family: 'road', type: 'Sports', band: B20,
    cars: ['silica-st205', 'honder-ess2000', ...CARS26_CLASS_CARS.sports20] },
  { family: 'road', type: 'Sports', band: OVER_20,
    cars: ['ordi-kwattro', 'bmv-m4-comp', ...CARS26_CLASS_CARS.sports,
      ...CARS27_CLASS_CARS.sports] },
  { family: 'road', type: 'Lightweight', band: '',
    cars: ['seven-420r', 'aerial-atomm', 'lotuss-eleven',
      'bak-monno'] },
  { family: 'road', type: 'Supercar', band: '',
    cars: ['ordi-arr8', 'lamburghini-diabolo',
      'freeari-f355', 'mershady-amggt',
      'maclaren-720s', 'porch-911-992', ...CARS26_CLASS_CARS.supercar,
      ...CARS27_CLASS_CARS.supercar] },
  { family: 'road', type: 'Muscle', band: '',
    cars: ['muscle-rwd', 'fjord-mustung',
      'doge-chargah', 'doge-challenga383'] },
  { family: 'road', type: 'SUV', band: B15_16,
    cars: ['cashcow-j11', 'sportsage-ql', 'nissun-jook',
      'minnie-countryman'] },
  { family: 'road', type: 'SUV', band: B20, cars: [] },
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
    cars: ['mikra-r1', 'sixcento-kit:rally',
      'sharade-gtti:rally'] },
  // the near-standard club cars (J1000, Twin'Cup): 9.5 s to 100, the R1 cars above 6.7-8.5
  { family: 'rally', type: 'Junior rally', band: UP_TO_12,
    cars: ['toyoter-aygoh:rally', 'pugoat-107:rally', 'citrone-c1:rally',
      'renolt-twingo1:rally'] },
  // R2 / Rally4: the Adam's 1.6 and the 208's 1.2 turbo race alike (by pace)
  { family: 'rally', type: 'Rally4 / R2', band: '',
    cars: ['adumb-r2:rally', 'pugoat-208r4:rally', 'renolt-twingo:rally',
      'fiester-mk7:rally', 'flabia-r5:rally', 'citrone-c2s16:rally', 'swiff-s1600:rally',
      'renolt-cleo5:rally', 'coarsa-f:rally', 'pugoat-208gti:rally', 'citrone-ds3rx:rally',
      'fyat-500abarth:rally'] },
  { family: 'rally', type: 'Kit car', band: B15_16,
    cars: ['saxo-kit', 'pumah-s1600:kit',
      'swiff-s1600:kit', 'pugoat-206:kit', 'renolt-cleo2:kit', 'coarsa-c:kit',
      'fyat-puntos16:kit'] },
  { family: 'rally', type: 'Kit car', band: B20,
    cars: ['kit-2l', 'meggarn-maxi:kit',
      'coupay-kit:kit', 'citrone-xsarah:kit', 'seat-ibiza6k:kit', 'renolt-cleo12:kit',
      'pugoat-106:kit', 'escourt-rs2000z:kit'] },
  // the four-wheel-drive turbos (R5 / Rally2, Group A) race within ~10 % of each other
  { family: 'rally', type: '4WD turbo', band: '',
    cars: ['flabia-r5:r5', 'delta-integrale:r5', 'hiyundai-i20n:r5',
      'citrone-see3:r5', 'lanced-evo6:r5', 'silica-st205:r5', 'imprezah-gc8:r5',
      'escourt-cossie:r5', 'fiester-mk7:r5', 'pollo-gti6c:r5', 'yawris-gr:r5',
      'hiyundai-i20c:r5'] },
  // the WRC cars (2.0 turbo, 34 mm restrictor and the later Rally1): their own class above Rally2
  // and Group A; its race versions come with the cars (raceversions.ts, series 'wrc')
  { family: 'rally', type: 'WRC', band: '',
    cars: ['wrz-awd:wrc', 'focust-rs:wrc', 'fiester-mk7:wrc', 'citrone-xsarah:wrc',
      'citrone-see4:wrc', 'citrone-ds3rx:wrc', 'pollo-6r:wrc', 'hiyundai-i20c:wrc',
      'yawris-gr:wrc', 'lanced-evo9:wrc', 'flabia-vrs:wrc', 'minnie-countryman:wrc'] },
  { family: 'rally', type: 'Group B', band: '',
    cars: ['rally-4x4', 'lunchia-037:groupb', 'vaxhaul-manta400:groupb',
      'fjord-rs200:groupb', 'renolt-cinqt2:groupb', 'delta-s4:groupb', 'pugoat-205t16:groupb',
      'emgee-6r4:groupb', 'citrone-bx4tc:groupb'] },
  { family: 'rx', type: 'Supercar', band: '',
    cars: ['rx-super', 'ordi-s1rx:rxsuper', 'citrone-ds3rx:rxsuper',
      'volvoh-c30rx:rxsuper', 'pollo-6r:rxsuper', 'pugoat-208gti:rxsuper',
      'focust-rs3:rxsuper', 'hiyundai-velostar:rxsuper', 'doge-dartt:rxsuper',
      'subaroo-wrxsti:rxsuper', 'renolt-meggarnrs:rxsuper', 'ordi-aye1:rxsuper'] },
  // car batch 4's (newcars5.ts)
  { family: 'rx', type: 'Super 1600', band: '',
    cars: ['citrone-c2s16:s1600', 'larder-kalina:s1600',
      'fyat-puntos16:s1600', 'coarsa-c:s1600'] },
  { family: 'rx', type: 'RX Lites', band: '', cars: ['olsbugs-rxlite'] },
  { family: 'rx', type: 'Folkrace', band: '',
    cars: ['volvoh-240folk:folk', 'sarb-900folk:folk',
      'volvoh-740folk:folk', 'folks-passatt20:folk'] },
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
  { family: 'drift', type: 'Pro', band: '', cars: ['drift-s13:drift',
    'sylvya-s15:drift', 'madza-rx7:drift',
    'toyoter-chasah:drift', 'nissun-skylane:drift',
    'toyoter-soopra:drift', 'nissun-350zed:drift',
    'em3-e46:drift', 'toyoter-gt86:drift', 'sylvya-s14:drift', 'madza-rx8:drift',
    'mustung-s550:drift'] },
  { family: 'offroad', type: 'Tractor', band: '', 
    cars: ['tractor', 'fent-942',
      'massie-8s265', 'jondear-8r410'] },
  { family: 'offroad', type: 'Trophy truck', band: '',
    cars: ['effing-tt', 'chevvy-silverardo', 'toyoter-tundratt'] },
  { family: 'offroad', type: 'Monster truck', band: '',
    cars: ['gravedigga-monsta', 'bigfut-monsta', 'torro-locko'] },
  { family: 'offroad', type: 'Super truck', band: '',
    cars: ['stadyum-sst1', 'stadyum-sst2'] },
  { family: 'offroad', type: '4x4', band: '',
    cars: ['defunder-110', 'suzooki-jimminy', 'lend-discoverer',
      'nissun-patroll'] },
  { family: 'gt', type: 'GT3', band: '', cars: ['porch-gt3r', 'bmv-m4gt3',
    'nissun-gtarr:gt3', 'lambo-awd:gt3',
    'aston-vantage:gt3', 'mershady-amggt:gt3', 'maclaren-720s:gt3', 'ordi-arr8:gt3',
    'bentlee-contigt:gt3', 'freeari-488:gt3', 'honder-nsx:gt3', 'chevvy-z06:gt3'] },
  { family: 'touring', type: 'BTCC', band: '', cars: ['civvic-btcc', 'toyoter-corolla',
    'ashtray-j:btcc', 'hiyundai-i30n:btcc', 'seat-leeon:btcc', 'hatch-rwd:btcc',
    'bmv-g20:btcc', 'civvic-tourer:btcc', 'levvorg-gt:btcc', 'avensiss-t27:btcc',
    'emgee-six:btcc', 'mershady-aye:btcc'] },
  { family: 'touring', type: 'One-make', band: '', cars: ['cleo-cup'] },
  { family: 'proto', type: 'Group C', band: '', cars: ['ts010', 'jagwar-xjr9',
      'sowber-c9', 'porch-962c',
      'madza-787b'] },
  { family: 'proto', type: 'LMP1', band: '',
    cars: ['rebelion-r13', 'ordi-r18',
      'pugoat-908', 'ordi-r10'] },
  { family: 'hillclimb', type: 'Unlimited', band: '',
    cars: ['bmv-e36peak', 'folks-idr', 'normal-m20', 'ohsella-pa30',
      'pugoat-405mi16:climb', 'ordi-kwattro:climb', 'pugoat-208r4:climb', 'lanced-evo9:climb',
      'escourt-cossie:climb', 'suzooki-escoodo:climb'] },
];

// Each road version's road class, by its road figures (type and band); its race classes keep
// each of its race versions as a build, joined at their race levels (classMates)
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
  // car batch 18: the WRC cars' road cars (the Impreza and the Countryman are in their road
  // classes already)
  'citrone-see4': ['Hatch', B20], 'lanced-evo9': ['Saloon', OVER_20 + SPORT],
  'flabia-vrs': ['Hatch', B17_19], 'focust-rs': ['Hatch', OVER_20],
  'yawris-gr': ['Hatch', OVER_20], 'hiyundai-i20c': ['Hatch', UP_TO_12],
  'wrz-awd': ['Saloon', OVER_20 + SPORT], 'minnie-countryman': ['SUV', B15_16],
  // the Rally2 / Group A cars' road twins (the Evo VI, the ST205, the Fiester, the GR Yawris and
  // the i20 Coupay are in their road classes already)
  'imprezah-gc8': ['Saloon', OVER_20 + SPORT], 'escourt-cossie': ['Hatch', B20],
  'pollo-gti6c': ['Hatch', B17_19], 'lanced-evo6': ['Saloon', OVER_20 + SPORT],
  'silica-st205': ['Sports', B20],
  // the BTCC cars' road twins (the Leon and the 125i are in their road class already; the Corolla
  // GR Sport is a plain road car linked to the pure Corolla BTCC row)
  'bmv-g20': ['Saloon', OVER_20], 'civvic-tourer': ['Estate', B17_19],
  'levvorg-gt': ['Estate', B15_16], 'avensiss-t27': ['Saloon', B20],
  'emgee-six': ['Hatch', B17_19], 'mershady-aye': ['Hatch', OVER_20],
  'seat-leeon': ['Hatch', OVER_20], 'hatch-rwd': ['Hatch', OVER_20],
  // the GT3 cars' road twins (the AMG GT, 720S and R8 are in their road class already; the 911
  // GT3 and the M4 Competition are plain road cars linked to the pure GT3 rows)
  'bentlee-contigt': ['Supercar', ''], 'freeari-488': ['Supercar', ''],
  'honder-nsx': ['Supercar', ''], 'chevvy-z06': ['Supercar', ''],
  'mershady-amggt': ['Supercar', ''], 'maclaren-720s': ['Supercar', ''],
  'ordi-arr8': ['Supercar', ''],
  // the RX Supercars' road twins
  'pugoat-208gti': ['Hatch', B15_16 + SPORT], 'focust-rs3': ['Hatch', OVER_20],
  'hiyundai-velostar': ['Hatch', B15_16 + SPORT], 'doge-dartt': ['Saloon', OVER_20],
  'subaroo-wrxsti': ['Saloon', OVER_20 + SPORT], 'renolt-meggarnrs': ['Hatch', B17_19],
  'ordi-aye1': ['Hatch', B13_14],
  // batch 19: the hill climb cars' road cars (the 405, Quattro, 208, Evo and Cosworth are in
  // theirs already) and the new drift cars' road twins
  'suzooki-escoodo': ['SUV', B20], 'toyoter-gt86': ['Sports', B20], 'sylvya-s14': ['Sports', B20],
  'madza-rx8': ['Sports', OVER_20], 'mustung-s550': ['Muscle', ''],
  'pugoat-405mi16': ['Saloon', B20], 'ordi-kwattro': ['Sports', OVER_20],
  // the club rally cars' road twins (batch 19 chunk 5)
  'toyoter-aygoh': ['Hatch', UP_TO_12], 'pugoat-107': ['Hatch', UP_TO_12],
  'citrone-c1': ['Hatch', UP_TO_12],
  'renolt-twingo1': ['Hatch', UP_TO_12],
  // the Rally4 / R3T cars' road twins and the Clio II's kit car (batch 19 chunk 6)
  'renolt-cleo5': ['Hatch', B13_14], 'coarsa-f': ['Hatch', UP_TO_12],
  'fyat-500abarth': ['Hatch', B13_14 + SPORT], 'renolt-cleo2': ['Hatch', B15_16],
  // the 2.0 kit cars and the Group B cars: the roster's 106 and Clio I carry a kit-car version,
  // the six new road twins (batch 19 chunk 7)
  'pugoat-106': ['Hatch', UP_TO_12], 'renolt-cleo12': ['Hatch', UP_TO_12],
  'seat-ibiza6k': ['Hatch', B20], 'escourt-rs2000z': ['Hatch', B20],
  'delta-s4': ['Sports', OVER_20], 'pugoat-205t16': ['Hatch', B17_19],
  'emgee-6r4': ['Sports', OVER_20], 'citrone-bx4tc': ['Hatch', OVER_20],
};

/**
 * Moves each race version (a build key) from its race class's cars to its builds, and its road
 * car (once, whatever its versions) into its road class's cars.
 * @param classes the classes as listed
 * @returns the classes (the same objects)
 */
function moveRoadVersions(classes: CarClass[]): CarClass[] {
  for (const carClass of classes) {
    const moved = carClass.cars.filter((entry) => entry in RACE_VERSIONS
      && ROAD_CLASS_OF[roadIdOf(entry)]);
    if (!moved.length) continue;
    carClass.cars = carClass.cars.filter((entry) => !moved.includes(entry));
    carClass.builds = moved;
    for (const roadId of new Set(moved.map(roadIdOf))) {
      const [type, band] = ROAD_CLASS_OF[roadId];
      const road = classes.find((each) => each.family === 'road' && each.type === type
        && each.band === band);
      if (road && !road.cars.includes(roadId)) road.cars.push(roadId);
    }
  }
  return classes;
}

// ?classfit: the road cars whose pace does not suit their class, and the road class they move to
// (type, band); their race versions stay in their classes
const CLASSFIT_MOVES: Record<string, [string, string]> = {
  'lamburghini-countash': ['Sports', OVER_20], 'lamburghini-diabolo': ['Sports', OVER_20],
  'lotuss-espree': ['Sports', OVER_20], 'jagwar-etype': ['Muscle', ''],
  'aston-db5': ['Muscle', ''], 'corolla-gr': ['Hatch', B20], 'citrone-ds3rx': ['Hatch', B20],
  'renolt-cinqt2': ['Hatch', B13_14 + SPORT], 'cleo-rs200': ['Hatch', OVER_20],
  'renolt-meggarnrs': ['Hatch', OVER_20], 'renolt-cleo5': ['Hatch', B13_14 + SPORT],
  'ordi-aye1': ['Hatch', B13_14 + SPORT],
};

const FITTED_FROM = new Map<string, CarClass>();

/**
 * The road class a ?classfit car was in before it moved (a season entered before the move is
 * finished in it).
 * @param carId the roster id or build key
 * @returns the old class, or undefined for a car that did not move
 */
export const classBeforeFit = (carId: string): CarClass | undefined =>
  FITTED_FROM.get(roadIdOf(carId));

/**
 * Moves each CLASSFIT_MOVES car to its new road class (?classfit).
 * @param classes the classes as listed
 * @returns the classes (the same objects)
 */
function moveFitted(classes: CarClass[]): CarClass[] {
  if (!FIX.classfit) return classes;
  for (const [carId, [type, band]] of Object.entries(CLASSFIT_MOVES)) {
    if ((process.env.N46_SKIP ?? '').split(',').includes(carId)) continue;
    const from = classes.find((each) => each.family === 'road' && each.cars.includes(carId));
    const target = classes.find((each) => each.family === 'road' && each.type === type
      && each.band === band);
    // (a car whose batch is not in the game has no class to leave: it is not added)
    if (!target || !from || from === target) continue;
    from.cars = from.cars.filter((entry) => entry !== carId);
    target.cars.push(carId);
    FITTED_FROM.set(carId, from);
  }
  return classes;
}

export const CAR_CLASSES: CarClass[] = moveFitted(moveRoadVersions(ALL_CLASSES))
  .filter((carClass) => carClass.cars.length > 0 || (carClass.builds || []).length > 0);

const CLASS_OF_CAR = new Map<string, CarClass>();
for (const carClass of CAR_CLASSES) {
  for (const carId of carClass.cars) CLASS_OF_CAR.set(carId, carClass);
}

/**
 * A car's class (a race version's: its road car's).
 * @param carId the roster id (an AI's "id#n" or a build key too)
 * @returns its class, or undefined for a car the table lacks
 */
export const carClassOf = (carId: string): CarClass | undefined =>
  CLASS_OF_CAR.get(roadIdOf(carId));

/**
 * A class's name: its type and band ("Hatch 1.3-1.4 L Sport"; "Van" for a type with no band).
 * @param carClass the class
 * @returns the name
 */
export const classLabel = (carClass: CarClass): string =>
  carClass.band ? carClass.type + ' ' + carClass.band : carClass.type;

/**
 * Whether a car may be dealt as an AI rival (the one list of cars that may not is
 * cars36class.ts CARS27_NOT_RIVALS; a build key counts as its road car).
 * @param carId the roster id or build key
 * @returns false for a car that is only ever the player's
 */
export const canBeRival = (carId: string): boolean =>
  !CARS27_NOT_RIVALS.includes(roadIdOf(carId));

/**
 * The cars VS AI deals from for a car: its class's (a one-car class: that car alone).
 * @param carId the roster id
 * @param levels its levels (its class by them), or none
 * @param pick ?buildlist: the version the player picked - a build key, or null for the road car -
 * which decides over the levels (none: by the levels)
 * @returns roster ids and the class's build keys
 */
export function classMates(carId: string, levels?: CarLevels | null,
  pick?: string | null): string[] {
  const carClass = racingClassOf(carId, levels, pick);
  return carClass ? [...carClass.cars, ...(carClass.builds || [])] : [roadIdOf(carId)];
}

/**
 * The class a car races in (the one classMates deals from).
 * @param carId the roster id
 * @param levels its levels (its class by them), or none
 * @param pick ?buildlist: the version the player picked - a build key, or null for the road car
 * @returns the class, or undefined for a car the table lacks
 */
export function racingClassOf(carId: string, levels?: CarLevels | null,
  pick?: string | null): CarClass | undefined {
  const base = roadIdOf(carId);
  const picked = pick === undefined ? undefined
    : pick ? pickedClassAt(pick, levels) : carClassOf(base);
  if (picked) return picked;
  // (a road version at its race levels races its race class, builds and all)
  const build = levels ? buildClassAt(base, levels) : null;
  return build ?? carClassOf(base);
}

// each series' band by spec, built once
const BANDS = new Map<CarClass, SeriesBand>();

/**
 * A series' band by spec: the power to weight and drives of its own cars at their race spec, and
 * the types it takes: its builds' road types and the real series' allowances (seriestypes.ts).
 * @param carClass the series
 * @returns the band
 */
export function bandOfClass(carClass: CarClass): SeriesBand {
  let band = BANDS.get(carClass);
  if (band) return band;
  band = bandOf(carClass.cars, carClass.builds || []);
  const own = (carClass.builds || []).map((key) => carClassOf(key)?.type ?? '');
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
 * Whether a car at its levels meets a series' spec: its power to weight, drive and type, with no
 * race version of its own needed (a folk race takes any upgraded road car of the right spec).
 * @param carId the roster id
 * @param levels its levels
 * @param carClass the series
 * @returns true when it fits
 */
export const meetsSeriesSpec = (carId: string, levels: CarLevels, carClass: CarClass): boolean =>
  fitsBand(carId, levels, bandOfClass(carClass), carClassOf(carId)?.type ?? '');

/**
 * The race class a race version is in at the levels - when its BODY and ENGINE are within the
 * class's range (the Series rule: BODY and an ENGINE range; SUSPENSION, DRIVETRAIN and QUALITY
 * never gate), over its members' builds - or null (the road class).
 * @param key the build key
 * @param levels the levels
 * @returns the class, or null
 */
function classOfBuildAt(key: string, levels: CarLevels): CarClass | null {
  const carClass = seriesOf(key);
  if (!carClass) return null;
  // (by its actual spec at these levels, not by their numbers)
  const carType = carClassOf(key)?.type ?? '';
  return fitsBand(key, levels, bandOfClass(carClass), carType) ? carClass : null;
}

/**
 * Whether levels reach a race version's own ENGINE and BODY levels (the build's spec).
 * @param key the build key
 * @param levels the levels
 * @returns true when neither is under the race version's
 */
function reachesBuild(key: string, levels: CarLevels): boolean {
  const race = rallyLevels(key);
  return !!race && levels.engine >= race.engine && levels.body >= race.body;
}

/**
 * ?raceownstats: the class a part-built race version counts in - the series of its own family
 * (rally, rx ...) below its own whose band the car's spec at these levels fits (the highest
 * such), else none (its road class).
 * @param key the build key
 * @param levels the levels
 * @returns the class, or null
 */
function classBelowAt(key: string, levels: CarLevels): CarClass | null {
  const own = seriesOf(key), carType = carClassOf(key)?.type ?? '';
  if (!own) return null;
  const below = CAR_CLASSES.filter((each) => each.family === own.family && !!each.builds?.length
    && bandOfClass(each).high < bandOfClass(own).high
    && fitsBand(key, levels, bandOfClass(each), carType));
  return below.reduce<CarClass | null>((best, each) =>
    best && bandOfClass(best).high >= bandOfClass(each).high ? best : each, null);
}

/**
 * The class a picked race version races in at its levels: its series; with ?raceownstats, only
 * from its race ENGINE and BODY levels up - with parts taken off, the class below (classBelowAt),
 * else its road class - until it is upgraded back.
 * @param key the build key
 * @param levels the levels (none: the series)
 * @returns the class, or undefined for a key in no series
 */
export function pickedClassAt(key: string, levels?: CarLevels | null): CarClass | undefined {
  const own = seriesOf(key);
  if (!FIX.raceownstats || !own || !levels || reachesBuild(key, levels)) return own;
  return classBelowAt(key, levels) ?? carClassOf(key);
}

/**
 * The race version a road car is in at its levels: of the versions whose class it fits
 * (classOfBuildAt), the ones whose ENGINE and BODY levels it has reached (a build at its own
 * levels), else all that fit - then the most demanding, the one with the highest race levels in
 * all (a car with a Kit car and a WRC version, at WRC levels, is in the WRC class; at R5 levels a
 * car with an R5 and a WRC version is in the R5 class, though its power would fit the WRC band);
 * of equals, the first.
 * @param carId the roster id (an AI's "id#n" too)
 * @param levels its levels
 * @returns the build key, or null (its road class)
 */
export function buildAt(carId: string, levels: CarLevels): string | null {
  const fitting = buildKeysOf(carId).filter((key) => !!classOfBuildAt(key, levels));
  const reached = fitting.filter((key) => reachesBuild(key, levels));
  const total = (key: string): number => (raceVersionOf(key)?.levels ?? [])
    .reduce((sum, level) => sum + level, 0);
  return (reached.length ? reached : fitting).reduce<string | null>((best, key) =>
    best === null || total(key) > total(best) ? key : best, null);
}

/**
 * The race class a road version is in at its levels (see classOfBuildAt), or null.
 * @param carId the roster id
 * @param levels its levels
 * @returns the class, or null
 */
export function buildClassAt(carId: string, levels: CarLevels): CarClass | null {
  const key = buildAt(carId, levels);
  return key ? seriesOf(key) ?? null : null;
}

/**
 * The version a car is running, for its pit and fuel class: the player's pick, else the levels'.
 * @param carId the roster id
 * @param levels its levels, or none
 * @param pick the build key picked, null for the road car, undefined for none
 * @returns the build key, or null (the road car)
 */
export function runningBuild(carId: string, levels: CarLevels | null | undefined,
  pick: string | null | undefined): string | null {
  if (pick !== undefined) return resolveBuild(pick);
  return levels ? buildAt(carId, levels) : null;
}

/**
 * A car's roster class (cars.ts CLASSES id) as it runs: its race row's for a race version, else
 * its roster row's - the class whose fuel and pit stops it takes (a GT3 build is a GT car).
 * @param carId the roster id (an AI's "id#n" too)
 * @param build the race version it runs (a build key), or null for the road car
 * @returns the roster class, or '' for a car not in the roster
 */
export const runningClsOf = (carId: string, build: string | null): string =>
  (build ? rallyRowOf(build)?.cls : undefined)
  ?? ROSTER.find((row) => row.id === roadIdOf(carId))?.cls ?? '';


/**
 * A car's name at its levels: a road version in its race class takes the spec tag ("Skode
 * Flabia · R5 SPEC").
 * @param row the car
 * @param levels its levels (none: its stock)
 * @param build the race version it runs (none: the levels' version)
 * @returns the name
 */
export function carNameAt(row: RosterRow, levels: CarLevels | null, build?: string): string {
  const key = build ?? (levels ? buildAt(row.id, levels) : null);
  // (?raceownstats: a picked version is its version's SPEC only from its race levels up)
  const isBuilt = !key || !levels || build === undefined || !FIX.raceownstats
    || reachesBuild(key, levels);
  const tag = key && levels && isBuilt && classOfBuildAt(key, levels)
    ? raceVersionOf(key)?.tag : undefined;
  return tag ? `${row.name} · ${tag} SPEC` : row.name;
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
  // (a class of builds alone lists no car at stock, but its builds)
  return CAR_CLASSES.filter((carClass) => carClass.family === family
    && (carClass.cars.length > 0 || !!carClass.builds?.length))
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
 * The race series a race version is eligible for as a BUILD (?buildlist): the class whose builds
 * list holds it - BTCC for the Ashtray, GT3 for the GT-Arr. Story will read eligibility from a
 * car's own levels here (buildClassAt); the Test-mode pickers list every build at its race spec.
 * @param ref a build key, a roster id (its first version) or "id#n"
 * @returns the class, or undefined (none)
 */
export function seriesOf(ref: string): CarClass | undefined {
  const key = resolveBuild(ref);
  return key ? CAR_CLASSES.find((each) => (each.builds || []).includes(key)) : undefined;
}

/**
 * How the Test-mode car pickers list a car under a family and type: as itself (null) in its own
 * class and, with ?buildlist, as each race version (its build key) in the series it is eligible
 * for. The all-classes list holds each car once, as itself.
 * @param row the car
 * @param family a CLASSES id, or 'ALL'
 * @param type a class name (pickerType, familyTypes), or 'ALL'
 * @returns one entry for each way it is listed there (none: not listed)
 */
export function listingsOf(row: RosterRow, family: string, type: string): (string | null)[] {
  const matches = (carFamily: string, carType: string) =>
    (family === 'ALL' || carFamily === family) && (type === 'ALL' || carType === type);
  const out: (string | null)[] = [];
  if (matches(pickerFamily(row), pickerType(row))) out.push(null);
  if (family === 'ALL') return out;
  for (const key of buildKeysOf(row.id)) {
    const series = seriesOf(key);
    if (series && matches(series.family, classLabel(series))) out.push(key);
  }
  return out;
}

/**
 * A race version's name ("Nissun GT-Arr GT3").
 * @param ref a build key, or a roster id (its first version)
 * @returns the name, or null for a car with no race version
 */
export const buildNameOf = (ref: string): string | null => rallyRowOf(ref)?.name ?? null;

/**
 * Whether a car's class has builds the AI field draws from, at their race levels (?buildlist).
 * @param carId the roster id
 * @returns true when its class has builds
 */
export const fieldHasBuilds = (carId: string): boolean =>
  !!carClassOf(carId)?.builds?.length;
