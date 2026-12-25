// carlevels.ts - UPGRADE LEVELS (the design and the table's source: docs/specs/
// upgrades.md, TODO.md H). Every car - the purpose-built ones too (owner 11-30: "It should have
// stats like every other car, even if they're all or mostly maxed out") - has the five agreed
// stats -
// ENGINE, BODY, SUSPENSION, DRIVETRAIN, QUALITY - each at a level 1-10 on the owner's ladder
// (1-2 banger, 2-4 road / modded, 4-6 race spec, 6-8 pro, 8-10 extreme). A car as sold is its own
// STOCK level on each (STOCK_LEVELS) and drives exactly as its roster row; below it the car is
// worn, above it upgraded. A level reaches the physics only through the mods seam (cars.ts Mods,
// CLAUDE.md sim rule 4): ENGINE -> power, the speed limiter and the final drive (geared for the
// power); DRIVETRAIN -> the gear change and the drivetrain's inertia. BODY, SUSPENSION and QUALITY
// come with the later steps.
import { ROSTER, type Mods, type Curve, type RosterRow } from './cars.ts';
import { chassisMods, type ChassisMods } from './carchassis.ts';
import { roadStockRow } from './roadversions.ts';
import { RACE_VERSIONS, raceVersionOf, resolveBuild, roadIdOf } from './raceversions.ts';
import { FIX } from './core/fixes.ts';
import { BATCH3_RALLY } from './newcars4.ts';
import { BATCH4_RALLY } from './newcars5.ts';
import { BATCH13_RALLY } from './newcars19.ts';
import { BATCH14_RALLY } from './newcars21.ts';
import { BATCH15_RALLY } from './newcars22.ts';
import { BATCH16_RALLY } from './newcars23.ts';
import { BATCH17_RALLY } from './newcars25.ts';
import { BATCH18_RALLY } from './newcars26.ts';
import { BATCH18_RALLY2 } from './newcars27.ts';
import { BATCH18_BTCC } from './newcars28.ts';
import { BATCH18_GT3 } from './newcars29.ts';
import { BATCH19_RALLY } from './newcars31.ts';
import { BATCH19B_RALLY } from './newcars33.ts';
import { BATCH19C_RALLY } from './newcars34.ts';
import { BATCH18_RX } from './newcars30.ts';
import { BATCH19_RACE } from './newcars32.ts';
import { BATCH17_LEVELS, BATCH17_ENGINES } from './cars17tables.ts';
import { BATCH18_ENGINES, BATCH18_LEVELS } from './cars18tables.ts';
import { driftSpecOf, type DriftSpec } from './driftspec.ts';
import { raceAeroOf } from './racegrip.ts';
import { F1_SPREAD_LEVELS } from './newcars16.ts';
import { varietyMods } from './upgradevariety.ts';

/** The five agreed stats. */
export type StatName = 'engine' | 'body' | 'suspension' | 'drivetrain' | 'quality';
export const STAT_NAMES: StatName[] = ['engine', 'body', 'suspension', 'drivetrain', 'quality'];
/** A car's level on each stat, 1-10. */
export type CarLevels = Record<StatName, number>;
/** An engine's kind, as a tuner sees it. */
type EngineKind = 'na' | 'turbo' | 'diesel' | 'heavy' | 'ev';

/** The lowest and highest level. */
export const LEVEL_MIN = 1, LEVEL_MAX = 10;

// THE STOCK LEVELS, [engine, body, suspension, drivetrain, quality] (docs/specs/upgrades.md):
// ENGINE by power to weight, BODY by weight for size (road) or the shell (race builds),
// SUSPENSION / DRIVETRAIN by the car's chassis and box, QUALITY by age. A road version's race
// levels are its race versions' (raceversions.ts). The purpose-built cars
// (owner 11-30: every car has stats) mostly 8-10, with headroom where it fits, QUALITY 8 (as the
// race builds; their fault rate as before). A car not here (none in the roster) is fixed spec.
const STOCK_LEVELS: Record<string, number[]> = {
  'hatch-fwd': [5, 3, 4, 4, 8], 'hatch-rwd': [7, 3, 4, 4, 8], 'saloon-rwd': [5, 3, 3, 3, 8],
  'wrz-awd': [6, 3, 4, 4, 8], 'estate-4x4': [6, 3, 4, 4, 8], 'muscle-rwd': [6, 3, 3, 3, 7],
  'rally-4x4': [8, 8, 8, 8, 8], 'tractor': [3, 3, 3, 3, 8], 'mini-fwd': [4, 3, 4, 4, 7],
  'mikra-r1': [5, 5, 6, 6, 8], 'kit-2l': [7, 7, 8, 7, 8],
  'rx-super': [8, 8, 8, 8, 8], 'porch-gt3r': [8, 8, 8, 8, 8],
  'seven-420r': [7, 4, 5, 5, 8], 'transfit-van': [3, 3, 3, 3, 8], 'civvic-btcc': [7, 8, 8, 8, 8],
  'defunder-110': [3, 2, 3, 3, 8], 'focust-st': [6, 3, 4, 4, 8], 'cleo-cup': [6, 6, 7, 7, 8],
  'cleo-rs200': [5, 3, 4, 4, 8], 'transfit-lwb': [3, 3, 3, 3, 8], 'transfit-swb': [3, 3, 3, 3, 8],
  'routemonster': [3, 3, 3, 3, 7], 'saxo-kit': [7, 7, 7, 7, 8], 'strange-l322': [4, 2, 3, 3, 8],
  'saxo-vtr': [4, 3, 4, 4, 8], 'tesla-m3': [7, 3, 3, 3, 8], 'bmv-m4gt3': [8, 8, 8, 8, 8],
  'toyoter-corolla': [7, 8, 8, 8, 8], 'seat-ibiza': [3, 3, 3, 3, 8], 'ordi-a4': [3, 3, 3, 3, 8],
  'transfit-custom': [3, 3, 3, 3, 8], 'skool-bus': [3, 3, 3, 3, 8],
  'scanyah-r450': [3, 3, 3, 3, 8],
  'cashcow-j11': [3, 3, 3, 3, 8],
  'yawris-xp90': [3, 3, 3, 3, 8], 'pugoat-106': [3, 4, 3, 3, 7], 'sportsage-ql': [4, 3, 3, 3, 8],
  'octayevia-mk3': [4, 4, 3, 3, 8], 'sprintah-w906': [3, 3, 3, 3, 8],
  'mxfiver-na': [4, 4, 4, 4, 7], 'lanced-evo6': [6, 3, 4, 4, 7],
  'civvic-fk8': [7, 3, 4, 4, 8], 'truenoh-ae86': [5, 4, 4, 4, 7], 'novice-gte': [4, 4, 4, 4, 7],
  'gulf-mk2': [4, 4, 4, 4, 7], 'escourt-rs2000': [4, 4, 4, 4, 7], 'silica-st205': [6, 3, 4, 4, 7],
  'sierrah-cossie': [5, 3, 4, 4, 7], 'pugoat-205': [5, 4, 4, 4, 7],
  'cinq-gtturbo': [5, 4, 4, 4, 7],
  'citrone-2cv': [3, 3, 3, 3, 7], 'fyat-126': [3, 3, 3, 3, 7],
  'trabunt-601': [3, 3, 3, 3, 7], 'fjord-kar': [3, 3, 3, 3, 7], 'honder-jass': [3, 3, 3, 3, 8],
  'darcia-sandyro': [3, 4, 3, 3, 8], 'kiya-seed': [4, 3, 3, 3, 8], 'madza-free': [3, 3, 3, 3, 8],
  'suzooki-jimminy': [3, 3, 3, 3, 8],
  // CAR BATCH 6 PART B (newcars8.ts; the road ladder: ENGINE by power to weight)
  'fjord-mustung': [5, 3, 3, 3, 7], 'doge-chargah': [5, 3, 3, 3, 7],
  'mitsubushy-showgun': [3, 3, 3, 4, 8], 'ordi-arr8': [7, 4, 5, 5, 8],
  'bmv-em5': [7, 3, 4, 4, 8], 'honder-ess2000': [6, 3, 5, 4, 8],
  // CAR BATCH 7 (newcars9.ts; ENGINE by power to weight)
  'toyoter-hylux': [3, 3, 3, 4, 8],
  'lend-discoverer': [2, 3, 3, 4, 7],
  'nissun-patroll': [3, 3, 3, 4, 8],
  'pugoat-405mi16': [5, 3, 4, 4, 8],
  'citrone-zx16v': [5, 3, 4, 4, 8],
  'minnie-countryman': [5, 4, 4, 4, 8],
  'kamass-4326': [1, 3, 3, 3, 8],
  'mershady-unimug': [1, 3, 3, 3, 8],
  // CAR BATCH 9 (newcars10.ts; ENGINE by power to weight)
  'ordi-kwattro': [5, 4, 4, 4, 7],
  'emgee-metro': [4, 3, 3, 3, 7],
  'bmv-em3e30': [6, 3, 5, 4, 8],
  'alpha-155ts': [4, 3, 4, 4, 8],
  'honder-accord': [4, 3, 3, 4, 8],
  'nissun-primerah': [4, 3, 4, 4, 8],
  'vaxhaul-vectrah': [3, 3, 3, 4, 8],
  'renolt-lagoona': [4, 3, 3, 4, 8],
  // CAR BATCH 10 (newcars13.ts; ENGINE by power to weight)
  'fyat-uno11': [2, 3, 3, 3, 7],
  'renolt-cleo12': [2, 3, 3, 3, 8],
  'fyat-pandah4x4': [2, 4, 3, 3, 7],
  'toyoter-aygoh': [3, 3, 3, 3, 8],
  'nissun-mikra13': [3, 3, 3, 3, 8],
  'fjord-fiestah': [3, 3, 3, 3, 8],
  'fjord-fokuss': [3, 3, 4, 4, 8],
  'honder-crex': [5, 4, 5, 4, 8],
  'nissun-pulsah': [6, 5, 4, 4, 8],
  // CAR BATCH 11 (newcars14.ts; ENGINE by power to weight)
  'pugoat-306est': [2, 3, 3, 3, 8],
  'fjord-mondayoest': [3, 3, 3, 4, 8],
  'ordi-arrs4avant': [7, 6, 6, 5, 8],
  'lotuss-eleven': [7, 4, 6, 5, 8],
  'bak-monno': [8, 4, 6, 5, 8],
  'lamburghini-diabolo': [7, 5, 6, 5, 7],
  'freeari-f355': [7, 6, 6, 6, 8],
  'doge-challenga383': [6, 3, 3, 5, 6],
  'bmv-eks5d': [4, 5, 4, 5, 8],
  // the Next Gen Cup cars (owner 12-07: not maxed - room to upgrade; ENGINE 7: a spec 670 hp
  // engine under a restrictor, 324 kW/t, the ladder's 8 by power but a series that equalises it)
  'naffcar-chevvy': [7, 7, 7, 7, 8],
  'naffcar-fjord': [7, 7, 7, 7, 8],
  'naffcar-toyoter': [7, 7, 7, 7, 8],
  // the F1 team cars (2008; levels by the 2008 order, the ladder's top for the tub and brakes)
  'f1t-freeari': [9, 9, 9, 9, 8],
  'f1t-maclaren': [9, 9, 9, 9, 8],
  'f1t-sowber': [9, 9, 9, 9, 8],
  'f1t-renolt': [9, 8, 9, 9, 8],
  'f1t-toyoter': [9, 8, 9, 9, 8],
  'f1t-rossa': [9, 8, 9, 9, 8],
  'f1t-bullock': [8, 8, 9, 8, 8],
  'f1t-willums': [8, 8, 9, 8, 8],
  'f1t-honder': [8, 8, 9, 8, 8],
  'f1t-indya': [8, 8, 9, 8, 8],
  // CAR BATCH 12 (newcars17.ts)
  'jagwar-xjr9': [9, 9, 9, 9, 8],
  'sowber-c9': [9, 9, 9, 9, 8],
  'ordi-r18': [9, 9, 9, 9, 8],
  'pugoat-908': [9, 9, 9, 9, 8],
  'chevvy-silverardo': [8, 8, 9, 8, 8],
  'bigfut-monsta': [7, 6, 8, 7, 8],
  'fent-942': [3, 3, 3, 3, 8],
  'massie-8s265': [3, 3, 3, 3, 8],
  'fyat-500f': [3, 3, 3, 3, 7],
  'renolt-four': [3, 3, 3, 3, 7],
  'mershady-citarro': [3, 3, 3, 3, 8],
  // CAR BATCH 13 (newcars18.ts / newcars19.ts)
  'seat-leeon': [7, 3, 4, 4, 8],
  'mershady-amggt': [7, 4, 5, 5, 8],
  'maclaren-720s': [9, 6, 6, 6, 8],
  'mershady-190e': [5, 4, 5, 4, 7],
  'kiya-pickanto': [2, 3, 3, 3, 8],
  'fyat-tiposw': [3, 3, 3, 3, 8],
  'ordi-aye3': [4, 3, 4, 4, 7],
  'ordi-arrs2avant': [6, 5, 5, 5, 8],
  'smurt-roadstar': [3, 3, 4, 4, 7],
  // the purpose-built cars (EST, the ladder: ENGINE by power to weight - 370+ kW/t 9; BODY by the
  // shell - a carbon tub 9, a steel chassis or spaceframe 7-8; SUSPENSION and DRIVETRAIN by the
  // chassis and box - pushrods and a seamless box 9, the stock car's 6). NO STOCK LEVEL IS 10
  // (owner 12-01: "every stat has a little bit of room for upgrade, just to keep it fun and
  // playable")
  'track-rwd': [9, 9, 9, 9, 8], 'f2-rwd': [9, 9, 9, 9, 8], 'ts010': [9, 9, 9, 9, 8],
  'rebelion-r13': [9, 9, 9, 9, 8], 'naffcar': [8, 8, 8, 8, 8],
  'effing-tt': [8, 8, 9, 8, 8],
  // the super trucks (EST, the ladder: 340 kW/t 8; a three-speed sequential 7; the long-travel
  // suspension 8, the lighter truck's 7; a steel tube frame 7, the lighter 6)
  // the vans as the Transits' [3,3,3,3,8]; the monster truck: 247 kW/t 7, a two-speed 6, the
  // four-link and nitrogen shocks 8, a tube frame under a fibreglass body 7
  'vee-dub-transporta': [3, 3, 3, 3, 8], 'citrone-berlingoh': [2, 3, 3, 3, 8],
  'vaxhaul-vivarro': [3, 3, 3, 3, 8], 'fjord-connectt': [2, 3, 3, 3, 8],
  'gravedigga-monsta': [7, 6, 8, 7, 8],
  'stadyum-sst1': [8, 7, 8, 7, 8], 'stadyum-sst2': [8, 7, 7, 6, 8], 'bmv-e36peak': [9, 8, 9, 9, 8],
  // the RX Lite (owner 11-30: levels, "make a sensible choice" - headroom on every stat)
  'olsbugs-rxlite': [7, 8, 8, 8, 8],
  // CAR BATCH 6 (newcars7.ts)
  'vaxhaul-cavaleer': [4, 3, 3, 3, 7],
  'fjord-mondayo': [3, 3, 3, 3, 7],
  'toyoter-emarrtoo': [4, 3, 4, 4, 7],
  'aerial-atomm': [7, 4, 5, 5, 8],
  'volvoh-fh460': [3, 3, 3, 3, 8],
  'volvoh-850t5r': [5, 3, 3, 3, 7],
  'pugoat-406est': [3, 3, 3, 3, 7],
  'darcia-loggan': [3, 3, 3, 3, 8],
  'nissun-jook': [3, 3, 3, 3, 8],
  'adl-enviro400': [3, 3, 3, 3, 8],
  // the F1 teams' own levels (owner 12-08), over the rows above (newcars16.ts)
  ...F1_SPREAD_LEVELS,
  // car batch 17: the new cars' stock levels
  ...BATCH17_LEVELS, ...BATCH18_LEVELS,
};

// THE RACE BUILDS a road car's levels reach, where both are in the roster (road id -> build id):
// the build's power at its ENGINE level anchors the road car's climb to it
export const RACE_BUILDS: Record<string, string> = {
  'saxo-vtr': 'saxo-kit', 'cleo-rs200': 'cleo-cup', 'fiester-mk7': 'rx-super',
  'civvic-fk8': 'civvic-btcc', 'corolla-gr': 'toyoter-corolla',
  'porch-911-992': 'porch-gt3r', 'bmv-m4-comp': 'bmv-m4gt3',
};

// THE ENGINES, [litres, kind] (the real car's; a supercharger counts as a turbo; an electric
// car has no litres): what ENGINE's level 8 is worked out from
const ENGINE_SPECS: Record<string, [number, 'na' | 'turbo' | 'diesel' | 'ev']> = {
  'hatch-fwd': [2, 'turbo'], 'hatch-rwd': [3, 'turbo'], 'saloon-rwd': [3, 'na'],
  'wrz-awd': [2.5, 'turbo'], 'estate-4x4': [2.5, 'turbo'], 'muscle-rwd': [7.4, 'na'],
  'rally-4x4': [2.1, 'turbo'], 'tractor': [8.3, 'diesel'], 'mini-fwd': [1.3, 'na'],
  'lambo-awd': [5.2, 'na'], 'mikra-r1': [1, 'turbo'], 'kit-2l': [2, 'na'],
  'rx-super': [2, 'turbo'], 'drift-s13': [2, 'turbo'], 'porch-gt3r': [4.2, 'na'],
  'seven-420r': [2, 'na'], 'transfit-van': [2, 'diesel'], 'civvic-btcc': [2, 'turbo'],
  'defunder-110': [2.2, 'diesel'], 'focust-st': [2.3, 'turbo'], 'cleo-cup': [2, 'na'],
  'cleo-rs200': [2, 'na'], 'transfit-lwb': [2, 'diesel'], 'transfit-swb': [2.2, 'diesel'],
  'routemonster': [9.6, 'diesel'], 'saxo-kit': [1.6, 'na'], 'strange-l322': [4.4, 'na'],
  'saxo-vtr': [1.6, 'na'], 'tesla-m3': [0, 'ev'], 'bmv-m4gt3': [3, 'turbo'],
  'toyoter-corolla': [2, 'turbo'], 'seat-ibiza': [1.4, 'na'], 'ordi-a4': [2, 'diesel'],
  'transfit-custom': [2, 'diesel'], 'skool-bus': [6.7, 'diesel'], 'scanyah-r450': [12.7, 'diesel'],
  'fiester-mk7': [1.25, 'na'], 'coarsa-c': [1.2, 'na'], 'pollo-6r': [1.2, 'na'],
  'ashtray-j': [1.6, 'na'], 'cashcow-j11': [1.5, 'diesel'], 'yawris-xp90': [1, 'na'],
  'pugoat-106': [1.1, 'na'], 'sportsage-ql': [1.6, 'na'], 'octayevia-mk3': [1.6, 'diesel'],
  'sprintah-w906': [2.1, 'diesel'], 'mxfiver-na': [1.6, 'na'], 'em3-e46': [3.2, 'na'],
  'lanced-evo6': [2, 'turbo'], 'civvic-fk8': [2, 'turbo'], 'truenoh-ae86': [1.6, 'na'],
  'novice-gte': [1.6, 'na'], 'gulf-mk2': [1.8, 'na'], 'escourt-rs2000': [2, 'na'],
  'silica-st205': [2, 'turbo'], 'sierrah-cossie': [2, 'turbo'], 'pugoat-205': [1.9, 'na'],
  'cinq-gtturbo': [1.4, 'turbo'], 'sixcento-kit': [1.1, 'na'], 'sharade-gtti': [1, 'turbo'],
  'adumb-r2': [1.6, 'na'], 'pugoat-208r4': [1.2, 'turbo'], 'swiff-s1600': [1.6, 'na'],
  'pumah-s1600': [1.6, 'na'], 'meggarn-maxi': [2, 'na'], 'coupay-kit': [2, 'na'],
  'flabia-r5': [1.6, 'turbo'], 'delta-integrale': [2, 'turbo'], 'lunchia-037': [2.1, 'turbo'],
  'ordi-s1rx': [2, 'turbo'], 'citrone-ds3rx': [2, 'turbo'], 'volvoh-c30rx': [2, 'turbo'],
  'citrone-c2s16': [1.6, 'na'], 'larder-kalina': [1.6, 'na'], 'fyat-puntos16': [1.6, 'na'],
  'volvoh-240folk': [2.3, 'na'], 'sarb-900folk': [2, 'na'], 'volvoh-740folk': [2.3, 'na'],
  'citrone-2cv': [0.6, 'na'], 'fyat-126': [0.65, 'na'], 'trabunt-601': [0.6, 'na'],
  'fjord-kar': [1.3, 'na'], 'honder-jass': [1.4, 'na'], 'darcia-sandyro': [1.4, 'na'],
  'kiya-seed': [1.6, 'na'], 'madza-free': [1.6, 'na'], 
  'suzooki-jimminy': [1.3, 'na'],
  // CAR BATCH 6 PART B
  'fjord-mustung': [6.4, 'na'], 'doge-chargah': [7.2, 'na'], 'nissun-350zed': [3.5, 'na'],
  'toyoter-soopra': [3.0, 'turbo'], 'mitsubushy-showgun': [3.2, 'diesel'],
  'ordi-arr8': [5.2, 'na'], 'nissun-gtarr': [3.8, 'turbo'], 'bmv-em5': [4.9, 'na'],
  'toyoter-hylux': [2.8, 'diesel'],
  'lend-discoverer': [2.5, 'diesel'],
  'nissun-patroll': [3.0, 'diesel'],
  'pugoat-405mi16': [1.9, 'na'],
  'citrone-zx16v': [2.0, 'na'],
  'minnie-countryman': [1.6, 'turbo'],
  'kamass-4326': [10.85, 'diesel'],
  'mershady-unimug': [5.7, 'diesel'],
  'ordi-kwattro': [2.1, 'turbo'],
  'emgee-metro': [1.3, 'turbo'],
  'fjord-rs200': [1.8, 'turbo'],
  'bmv-em3e30': [2.3, 'na'],
  'alpha-155ts': [2.0, 'na'],
  'honder-accord': [2.0, 'na'],
  'nissun-primerah': [2.0, 'na'],
  'vaxhaul-vectrah': [2.0, 'na'],
  'renolt-lagoona': [2.0, 'na'],
  'citrone-xsarah': [2.0, 'na'],
  'fyat-uno11': [1.1, 'na'],
  'renolt-cleo12': [1.2, 'na'],
  'fyat-pandah4x4': [1.1, 'na'],
  'toyoter-aygoh': [1.0, 'na'],
  'nissun-mikra13': [1.3, 'na'],
  'fjord-fiestah': [1.25, 'na'],
  'fjord-fokuss': [1.6, 'na'],
  'honder-crex': [1.6, 'na'],
  'nissun-pulsah': [2.0, 'turbo'],
  'pugoat-306est': [1.6, 'na'],
  'folks-passatt20': [2.0, 'na'],
  'fjord-mondayoest': [2.0, 'na'],
  'ordi-arrs4avant': [2.7, 'turbo'],
  'lotuss-eleven': [1.8, 'turbo'],
  'bak-monno': [2.3, 'na'],
  'lamburghini-diabolo': [5.7, 'na'],
  'freeari-f355': [3.5, 'na'],
  'doge-challenga383': [6.3, 'na'],
  'bmv-eks5d': [3.0, 'diesel'],
  'naffcar-chevvy': [5.9, 'na'],
  'naffcar-fjord': [5.9, 'na'],
  'naffcar-toyoter': [5.9, 'na'],
  'f1t-freeari': [2.4, 'na'],
  'f1t-maclaren': [2.4, 'na'],
  'f1t-sowber': [2.4, 'na'],
  'f1t-renolt': [2.4, 'na'],
  'f1t-toyoter': [2.4, 'na'],
  'f1t-rossa': [2.4, 'na'],
  'f1t-bullock': [2.4, 'na'],
  'f1t-willums': [2.4, 'na'],
  'f1t-honder': [2.4, 'na'],
  'f1t-indya': [2.4, 'na'],
  'jagwar-xjr9': [7.0, 'na'],
  'sowber-c9': [5.0, 'turbo'],
  'ordi-r18': [3.7, 'diesel'],
  'pugoat-908': [5.5, 'diesel'],
  'chevvy-silverardo': [7.0, 'na'],
  'bigfut-monsta': [9.4, 'turbo'],
  'fent-942': [9.0, 'diesel'],
  'massie-8s265': [7.4, 'diesel'],
  'fyat-500f': [0.5, 'na'],
  'renolt-four': [1.1, 'na'],
  'mershady-citarro': [6.4, 'diesel'],
  'seat-leeon': [2.0, 'turbo'],
  'hiyundai-i30n': [2.0, 'turbo'],
  'mershady-amggt': [4.0, 'turbo'],
  'aston-vantage': [4.0, 'turbo'],
  'maclaren-720s': [4.0, 'turbo'],
  'mershady-190e': [2.5, 'na'],
  'renolt-cinqt2': [1.4, 'turbo'],
  'hiyundai-i20n': [1.6, 'turbo'],
  'citrone-see3': [1.6, 'turbo'],
  'kiya-pickanto': [1.0, 'na'],
  'sylvya-s15': [2.0, 'turbo'],
  'madza-rx7': [1.3, 'turbo'],
  'toyoter-chasah': [2.5, 'turbo'],
  'nissun-skylane': [2.5, 'turbo'],
  'fyat-tiposw': [1.6, 'diesel'],
  'ordi-aye3': [1.8, 'turbo'],
  'ordi-arrs2avant': [2.2, 'turbo'],
  'vaxhaul-manta400': [2.4, 'na'],
  'pugoat-206': [1.6, 'na'],
  'honder-ess2000': [2.0, 'na'], 'smurt-roadstar': [0.7, 'turbo'],
  'track-rwd': [1.6, 'turbo'], 'f2-rwd': [3.4, 'turbo'], 'ts010': [3.5, 'na'],
  'rebelion-r13': [4.5, 'na'], 'naffcar': [5.9, 'na'],
  'effing-tt': [7.2, 'na'],
  'vee-dub-transporta': [2.5, 'diesel'], 'citrone-berlingoh': [1.6, 'diesel'],
  'vaxhaul-vivarro': [2.0, 'diesel'], 'fjord-connectt': [1.8, 'diesel'],
  'gravedigga-monsta': [9.4, 'turbo'],
  'stadyum-sst1': [6.2, 'na'], 'stadyum-sst2': [6.2, 'na'], 'bmv-e36peak': [4.4, 'turbo'],
  'olsbugs-rxlite': [2.4, 'na'],
  // CAR BATCH 6 (newcars7.ts)
  'vaxhaul-cavaleer': [2, 'na'],
  'fjord-mondayo': [2, 'na'],
  'toyoter-emarrtoo': [1.6, 'na'],
  'aerial-atomm': [2, 'na'],
  'volvoh-fh460': [12.8, 'diesel'],
  'volvoh-850t5r': [2.3, 'turbo'],
  'pugoat-406est': [2, 'na'],
  'darcia-loggan': [1.6, 'na'],
  'nissun-jook': [1.6, 'na'],
  'adl-enviro400': [6.7, 'diesel'],
  ...BATCH17_ENGINES, ...BATCH18_ENGINES,
};

// ENGINE: LEVEL 8 IS THE CAR'S OWN REALISTIC PEAK - its engine well tuned: its power x the tuner's
// gain for that kind of engine (TUNE_GAIN), held under what that kind reaches per litre when well
// tuned (PEAK_KW_PER_LITRE), at least MIN_STEP a level over stock; a race build with the car's own
// engine at or over that is the peak itself. Between stock and 8 the power climbs in equal steps
// (x the same each level), through a weaker same-engine build at its level. Levels 9-10 are the
// headroom above it: a race build with another engine (an engine swap) reaches its power at 9 and
// a gentle step more at 10; any other car gets SWAP_HEADROOM x the level-8 power. Every car keeps
// headroom above its race build.
// GAIN: the share a well-tuned engine of that kind makes over stock (cams, intake and exhaust and a
// map for a petrol engine; a bigger turbo and a map for a turbo; a remap and a turbo for a diesel;
// software for an electric car; the heavy diesels of buses, lorries and tractors a remap)
const TUNE_GAIN: Record<EngineKind, number> = {
  na: 1.3, turbo: 1.6, diesel: 1.4, heavy: 1.3, ev: 1.2,
};
// kW a litre a well-tuned engine of that kind reaches (the race NA four ~105, a tuned 2.0 turbo
// ~300 kW, a tuned 2.0 TDI ~170 kW, a lorry's 16 L ~550 kW); none for an electric motor
const PEAK_KW_PER_LITRE: Record<EngineKind, number> = {
  na: 110, turbo: 150, diesel: 85, heavy: 45, ev: Infinity,
};
// levels 9 and 10: x the level-8 power (an engine swap, gently capped)
export const SWAP_HEADROOM = [1.1, 1.2];
const PEAK_LEVEL = 8;
// the least each level adds from stock to 8 for an engine already at its peak per litre (a
// blueprint: the parts matched and balanced), so no two levels are the same
const MIN_STEP = 0.03;
// the everyday level the DRIVETRAIN ladder is measured against
const LADDER_FROM = 3;
// litres: a diesel this big or bigger is a heavy diesel (a bus's, a lorry's, a tractor's)
const HEAVY_DIESEL_L = 5;
// the share of its power a worn engine keeps at level 1 (a banger: a little slower; between
// level 1 and the car's stock, in steps)
const WORN_POWER = 0.8;
// DRIVETRAIN: the gear change's time and the drivetrain's inertia by level, against an everyday
// level-3 box (a sequential race box at 8 changes in under a third of the time); level 1 a worn,
// notchy box
const SHIFT_BY_LEVEL = [1.3, 1.15, 1, 0.85, 0.7, 0.55, 0.42, 0.3, 0.24, 0.2];
const INERTIA_BY_LEVEL = [1.1, 1.05, 1, 0.95, 0.9, 0.85, 0.8, 0.75, 0.72, 0.7];

// QUALITY: faults in a normal race by level 1-10 (the owner's curve, agreed 11-30)
export const FAULTS_PER_RACE = [3, 2, 1.2, 0.6, 0.3, 0.2, 0.1, 0.05, 0.03, 0.02];
// km: a normal race (step 0's 10-minute AI races drove 8.1-16.4 km a car, 12.75 on average)
const RACE_KM = 12.75;
// a fixed-spec car's QUALITY: a purpose-built race car's, as the race builds' (~8)
const FIXED_SPEC_QUALITY = 8;

/**
 * QUALITY's fault rate, for mods.faultRate (physics/faults.ts).
 * @param levels the car's levels (null: fixed spec)
 * @returns faults a km
 */
export function qualityFaultRate(levels: CarLevels | null): number {
  const quality = levels ? levels.quality : FIXED_SPEC_QUALITY;
  return FAULTS_PER_RACE[quality - LEVEL_MIN] / RACE_KM;
}

/**
 * QUALITY's fault severity, for mods.faultSeverity (physics/faults.ts): 1 at QUALITY 1, 0 at 10.
 * @param levels the car's levels (null: fixed spec)
 * @returns 0-1
 */
export function qualityFaultSeverity(levels: CarLevels | null): number {
  const quality = levels ? levels.quality : FIXED_SPEC_QUALITY;
  return (LEVEL_MAX - quality) / (LEVEL_MAX - LEVEL_MIN);
}

/**
 * QUALITY's two fault mods: the rate and the severity.
 * @param levels the car's levels (null: fixed spec)
 * @returns mods.faultRate and mods.faultSeverity
 */
export const faultMods = (levels: CarLevels | null): Pick<Mods, 'faultRate' | 'faultSeverity'> =>
  ({ faultRate: qualityFaultRate(levels), faultSeverity: qualityFaultSeverity(levels) });

/**
 * A car's engine kind (its ENGINE_SPECS row), or null when it has none.
 * @param carId the roster id
 * @returns 'na', 'turbo', 'diesel', 'ev' or null
 */
export const engineKindOf = (carId: string): string | null => ENGINE_SPECS[carId]?.[1] ?? null;

/**
 * A car's engine displacement.
 * @param carId the roster id
 * @returns litres (0 for an electric car), or 0 when it has no row
 */
export const engineLitresOf = (carId: string): number => ENGINE_SPECS[carId]?.[0] ?? 0;

/**
 * A car's stock levels, or null for a fixed-spec car.
 * @param carId the roster id (an AI's "id#n" too)
 * @returns the levels
 */
export function stockLevels(carId: string): CarLevels | null {
  // (a road version's own row; its rally build's is rallyLevels)
  const row = roadStockRow(carId) ?? STOCK_LEVELS[roadIdOf(carId)];
  if (!row) return null;
  return Object.fromEntries(STAT_NAMES.map((stat, i) => [stat, row[i]])) as CarLevels;
}

/**
 * A race version's levels (the car's old stock row: the AI's in its rally class, the class's
 * gate), or null when the car is not a road version.
 * @param ref a build key, a roster id or "id#n" (a road id: its first race version)
 * @returns the levels, or null
 */
export function rallyLevels(ref: string): CarLevels | null {
  const version = raceVersionOf(ref);
  if (!version) return null;
  return Object.fromEntries(STAT_NAMES.map((stat, i) => [stat, version.levels[i]])) as CarLevels;
}

// every race row (a race version's: its own row, newcars4.ts ... newcars25.ts)
const raceRows = (): RosterRow[] => [...BATCH3_RALLY, ...BATCH4_RALLY, ...BATCH13_RALLY,
  ...BATCH14_RALLY, ...BATCH15_RALLY, ...BATCH16_RALLY, ...BATCH17_RALLY,
  ...BATCH18_RALLY, ...BATCH18_RALLY2, ...BATCH18_BTCC,
  ...BATCH18_GT3, ...BATCH18_RX, ...BATCH19_RALLY, ...BATCH19B_RALLY, ...BATCH19_RACE,
  ...BATCH19C_RALLY];

/**
 * A race version's row: the row whose id is its key, or (a car's first version) its road id.
 * @param ref a build key, a roster id or "id#n" (a road id: its first race version)
 * @returns the row, or null
 */
export const rallyRowOf = (ref: string): RosterRow | null => {
  const key = resolveBuild(ref);
  if (!key) return null;
  const isFirst = key === resolveBuild(roadIdOf(key));
  return raceRows().find((row) => row.id === key || (isFirst && row.id === roadIdOf(key))) ?? null;
};

/**
 * Whether a road version at a DRIVETRAIN level has its rally box - at the rally
 * build's level and above, when that is above the road car's stock (the folkrace cars' is not).
 * @param carId the roster id
 * @param drivetrain its DRIVETRAIN level
 * @returns true with the rally box
 */
export function hasRallyBox(carId: string, drivetrain: number): boolean {
  const rally = rallyLevels(carId), stock = stockLevels(carId);
  if (!rally || !stock) return false;
  return rally.drivetrain > stock.drivetrain && drivetrain >= rally.drivetrain;
}

/** What a road version's rally build changes on its spec: the gearbox, final drive and drive. */
export type RallyBuildSpec = Pick<RosterRow, 'gears' | 'finalDrive' | 'drive'>
  & Partial<Pick<RosterRow, 'aeroK' | 'downforceF' | 'downforceR'>> & DriftSpec
  & { noTurbo: boolean };

/**
 * Whether a race version runs a naturally aspirated race engine on a turbo road car's body: from
 * the race ENGINE level it has no turbo lag (physics/turbo.ts).
 * @param ref a build key, a roster id or "id#n"
 * @param levels its levels (none: its stock)
 * @param rally the race version's own levels
 * @returns true without the road turbo's lag
 */
function runsNaEngine(ref: string, levels: CarLevels | null, rally: CarLevels): boolean {
  return !!levels && levels.engine >= rally.engine && !!raceVersionOf(ref)?.noTurbo;
}

/**
 * (owner 12-02): A road version's gearbox at its levels - from its race version's
 * DRIVETRAIN level the race car's ratios and final drive (its sequential box; the final drive
 * scaled to the road engine's lower limit, so each gear tops out where the race car's does),
 * the race car's drive for the conversions; below it the road car's own. Null when not a road
 * version.
 * @param ref a build key, a roster id or "id#n" (a road id: its first race version)
 * @param levels its levels (none: its stock)
 * @returns the spec fields to set, or null
 */
export function rallyBuildSpec(ref: string, levels: CarLevels | null): RallyBuildSpec | null {
  const rally = rallyLevels(ref), rallyRow = rallyRowOf(ref);
  const base = roadIdOf(ref), road = ROSTER.find((row) => row.id === base);
  if (!rally || !rallyRow || !road) return null;
  const isRallyBox = !!levels && hasRallyBox(ref, levels.drivetrain);
  const box = isRallyBox ? rallyRow : road;
  const drive = isRallyBox && raceVersionOf(ref)?.takesRaceDrive ? rallyRow.drive : road.drive;
  // (the rally box geared for this engine's rev range: the rally car's speed at the limiter in each
  // gear - its race engine revs higher than the road one)
  const revs = isRallyBox ? (road.redline || 1) / (rallyRow.redline || road.redline || 1) : 1;
  // (?racegrip: from its race BODY level the race row's own aero - racegrip.ts)
  const aero = levels && levels.body >= rally.body ? raceAeroOf(ref, rallyRow) : null;
  // (a drift build's lock, rear axle, aids and yaw inertia - driftspec.ts)
  const drift = driftSpecOf(road, rallyRow, rally, levels);
  const noTurbo = runsNaEngine(ref, levels, rally);
  return { gears: box.gears, finalDrive: box.finalDrive * revs, drive, noTurbo, ...aero, ...drift };
}

/**
 * (owner 12-02): A road version's mass at its rally build's BODY level and above -
 * the rally car's, its class's floor (BODY's weight strip stops there); null below it or when not
 * a road version.
 * @param carId the roster id
 * @param levels its levels
 * @returns the mass over the road car's, or null
 */
function rallyMassFloor(carId: string, levels: CarLevels): number | null {
  const rally = rallyLevels(carId), rallyRow = rallyRowOf(carId);
  const road = ROSTER.find((row) => row.id === roadIdOf(carId));
  if (!rally || !rallyRow || !road || levels.body < rally.body) return null;
  return rallyRow.mass / road.mass;
}

/**
 * A road version's rally build as an ENGINE anchor - its ENGINE level and its power
 * over the road car's (the rally row's curve, newcars4.ts / newcars5.ts), or null when not one.
 * @param carId the roster id
 * @returns the anchor, or null
 */
function rallyAnchor(carId: string): EngineAnchor | null {
  const rally = rallyLevels(carId);
  const rallyRow = rallyRowOf(carId);
  const roadCurve = ROSTER.find((row) => row.id === roadIdOf(carId))?.curve;
  if (!rally || !rallyRow || !roadCurve) return null;
  return { level: rally.engine, ratio: peakPowerKw(rallyRow.curve) / peakPowerKw(roadCurve) };
}

/**
 * A car's levels: its stock, with the saved ones over it (whole, 1-10).
 * @param carId the roster id
 * @param saved the levels the garage saved for it, if any
 * @returns the levels, or null for a fixed-spec car
 */
export function levelsOf(carId: string, saved?: Partial<CarLevels> | null): CarLevels | null {
  const stock = stockLevels(carId);
  if (!stock) return null;
  for (const stat of STAT_NAMES) {
    const level = saved && saved[stat];
    if (typeof level === 'number' && Number.isFinite(level)) {
      stock[stat] = Math.min(LEVEL_MAX, Math.max(LEVEL_MIN, Math.round(level)));
    }
  }
  return stock;
}

/**
 * A stat below its stock: from the worn value at level 1 up to 1 at the stock level.
 * @param level the level
 * @param stock the stock level
 * @param worn the value at level 1
 * @returns the multiplier
 */
function wornShare(level: number, stock: number, worn: number): number {
  if (stock <= LEVEL_MIN) return 1;
  return worn + (1 - worn) * (level - LEVEL_MIN) / (stock - LEVEL_MIN);
}

/**
 * A torque curve's peak power, kW.
 * @param curve the curve, [rpm, Nm]
 * @returns kW
 */
export function peakPowerKw(curve: Curve): number {
  let best = 0;
  for (const [rpm, torqueNm] of curve) best = Math.max(best, torqueNm * rpm * Math.PI / 30e3);
  return best;
}

/** The mods the levels set. */
export type LevelMods = Pick<Mods, 'power' | 'topLimit' | 'shiftTime' | 'inertia' | 'finalDrive'>
  & ChassisMods;

/** A road car's race build as an ENGINE anchor: its level and its power over the road car's. */
interface EngineAnchor { level: number; ratio: number }
/**
 * A car's ENGINE climb: its race build on the way (one with the road car's own engine, below its
 * peak), its level-8 power (its own realistic peak), and an engine swap's power at 10 (a race build
 * with another engine), each over stock.
 */
interface EngineClimb { anchor: EngineAnchor | null; peak: number; swap: number | null }

/**
 * ENGINE: the power multiplier at a level. Below stock the engine is worn; from stock to 8 it
 * climbs in equal steps to the car's own peak (through its race build's power at its level, if
 * any); 9 an engine swap's (a race build with another engine) and 10 a gentle step beyond it, else
 * the gently capped headroom.
 * @param stock the car's stock ENGINE level
 * @param level the level
 * @param climb its climb (engineClimb)
 * @returns the multiplier (1 at stock)
 */
export function enginePowerAt(stock: number, level: number, climb: EngineClimb): number {
  if (level === stock) return 1;
  if (level < stock) return wornShare(level, stock, WORN_POWER);
  // a car built above its own peak (a purpose-built racer at 9): the headroom's gentle step on
  if (stock > PEAK_LEVEL) {
    return SWAP_HEADROOM[level - PEAK_LEVEL - 1] / SWAP_HEADROOM[stock - PEAK_LEVEL - 1];
  }
  if (level > PEAK_LEVEL) {
    const peak = stock >= PEAK_LEVEL ? 1 : climb.peak;
    if (!climb.swap) return peak * SWAP_HEADROOM[level - PEAK_LEVEL - 1];
    // the swap's own power at 9, and the same gentle step beyond it at 10 as any car's headroom
    const beyond = SWAP_HEADROOM[1] / SWAP_HEADROOM[0];
    return level === LEVEL_MAX ? climb.swap * beyond : climb.swap;
  }
  const anchor = climb.anchor;
  if (anchor && level <= anchor.level) {
    return anchor.ratio ** ((level - stock) / (anchor.level - stock));
  }
  const base = anchor ? anchor.ratio : 1, baseLevel = anchor ? anchor.level : stock;
  return base * (climb.peak / base) ** ((level - baseLevel) / (PEAK_LEVEL - baseLevel));
}

/**
 * A car's own realistic peak power (its level 8) over its stock: its engine well tuned, held under
 * its kind's peak per litre; at least MIN_STEP a level up from stock (an engine already at its peak
 * per litre is blueprinted), so no two levels are the same.
 * @param carId the roster id
 * @param stock its stock ENGINE level
 * @returns the multiplier at level 8
 */
function ownPeak(carId: string, stock: number): number {
  const spec = ENGINE_SPECS[carId], curve = ROSTER.find((row) => row.id === carId)?.curve;
  const floor = (1 + MIN_STEP) ** Math.max(0, PEAK_LEVEL - stock);
  if (!spec || !curve) return floor;
  const [litres, fuel] = spec;
  const kind: EngineKind = fuel === 'diesel' && litres >= HEAVY_DIESEL_L ? 'heavy' : fuel;
  const stockKw = peakPowerKw(curve);
  const ceilingKw = litres > 0 ? litres * PEAK_KW_PER_LITRE[kind] : Infinity;
  return Math.max(floor, Math.min(stockKw * TUNE_GAIN[kind], ceilingKw) / stockKw);
}

/**
 * The power over stock of an engine swap from a race build in the roster with ANOTHER engine (the
 * Fiester RX's 2.0 turbo in the 1.25 Fiester), or null (no such build, or the same engine).
 * @param carId the roster id
 * @param own the car's own peak power over stock
 * @returns the multiplier, or null
 */
function buildSwapOf(carId: string, own: number): number | null {
  const build = engineAnchor(carId), buildId = RACE_BUILDS[carId];
  if (!build || !buildId) return null;
  const road = ENGINE_SPECS[carId], race = ENGINE_SPECS[buildId];
  const swapped = !road || !race || road[0] !== race[0] || road[1] !== race[1];
  return swapped ? Math.max(build.ratio, own * SWAP_HEADROOM[0]) : null;
}

/**
 * The ENGINE climb of a road version through its rally build.
 * @param rally the rally build's level and power
 * @param stock the stock ENGINE level
 * @param own the car's own peak power over stock
 * @param swap an engine swap's power, or null
 * @returns the climb
 */
function rallyClimb(rally: EngineAnchor, stock: number, own: number, swap: number | null):
EngineClimb {
  if (rally.level >= PEAK_LEVEL) return { anchor: null, peak: rally.ratio, swap };
  const past = rally.ratio * (1 + MIN_STEP) ** (PEAK_LEVEL - rally.level);
  return { anchor: rally.level > stock ? rally : null, peak: Math.max(own, past), swap };
}

/**
 * A car's ENGINE climb. Its race build in the roster with ANOTHER engine (the Fiester RX's 2.0
 * turbo in the 1.25 Fiester) is an engine swap: its power at level 9, a gentle step more at 10.
 * One with the car's own engine as strong as its own peak or stronger is that peak (the Saxo
 * Max's 157 kW at 8); one below it is passed on the way, at its level.
 * @param carId the roster id, or a build key (the race version whose power it climbs through)
 * @param stock its stock ENGINE level
 * @returns the climb
 */
export function engineClimb(carId: string, stock: number): EngineClimb {
  const road = roadIdOf(carId), own = ownPeak(road, stock), rally = rallyAnchor(carId);
  // (the road version reaches its rally build's power at its level - the same
  // engine row, so no swap - and climbs on past it to 8)
  const swap = rally ? buildSwapOf(road, own) : null;
  // (a race build held BELOW the road car's power by its class's rules is no step on the road car's
  // climb: an upgrade never loses power; the race version itself, a build key, keeps its own)
  if (rally && carId === road && rally.ratio < 1) return { anchor: null, peak: own, swap };
  if (rally) return rallyClimb(rally, stock, own, swap);
  const build = engineAnchor(road);
  const buildId = RACE_BUILDS[road];
  if (!build || !buildId) return { anchor: null, peak: own, swap: null };
  const swapPower = buildSwapOf(road, own);
  if (swapPower !== null) return { anchor: null, peak: own, swap: swapPower };
  if (build.ratio >= own) return { anchor: null, peak: build.ratio, swap: null };
  const onTheWay = build.level > stock && build.level < PEAK_LEVEL && build.ratio > 1;
  return { anchor: onTheWay ? build : null, peak: own, swap: null };
}

/**
 * ?raceownstats: a race version's ENGINE power from its OWN race level - the race row's power at
 * its race ENGINE level, worn below it, climbing from it - where that level is no more than the
 * road car's stock (the road path would stand it at the road car's own power, or wear it below).
 * @param ref the roster id, or a build key
 * @param stockEngine the road car's stock ENGINE level
 * @param level the ENGINE level
 * @returns the multiplier over the road car, or null (the road path stands)
 */
function ownRacePower(ref: string, stockEngine: number, level: number): number | null {
  const anchor = FIX.raceownstats && ref in RACE_VERSIONS ? rallyAnchor(ref) : null;
  if (!anchor || anchor.level > stockEngine) return null;
  const peak = (1 + MIN_STEP) ** Math.max(0, PEAK_LEVEL - anchor.level);
  return anchor.ratio * enginePowerAt(anchor.level, level, { anchor: null, peak, swap: null });
}

/**
 * DRIVETRAIN: a multiplier of a ladder at a level against the car's stock (worn below stock).
 * @param ladder the values by level, 1-10
 * @param stock the stock level
 * @param level the level
 * @returns the multiplier (1 at stock)
 */
function drivetrainAt(ladder: number[], stock: number, level: number): number {
  if (level === stock) return 1;
  if (level < stock) return wornShare(level, stock, ladder[0] / ladder[LADDER_FROM - 1]);
  return ladder[level - 1] / ladder[stock - 1];
}

/**
 * The ENGINE anchor of a road car with a race build in the roster.
 * @param carId the road car's id
 * @returns the anchor, or null
 */
function engineAnchor(carId: string): EngineAnchor | null {
  const buildId = RACE_BUILDS[carId];
  const buildLevels = buildId ? stockLevels(buildId) : null;
  const curveOf = (rosterId: string) => ROSTER.find((row) => row.id === rosterId)?.curve;
  const roadCurve = curveOf(carId), buildCurve = buildId ? curveOf(buildId) : null;
  if (!buildLevels || !roadCurve || !buildCurve) return null;
  return { level: buildLevels.engine, ratio: peakPowerKw(buildCurve) / peakPowerKw(roadCurve) };
}

/**
 * The mods a car's levels set: ENGINE and DRIVETRAIN here - power, the speed limiter (lifted above
 * stock: an upgrade takes the maker's limiter off), the gear change and the inertia - SUSPENSION
 * and BODY in carchassis.ts. A fixed-spec car, or one at stock, gets 1 (as built) on each, but its
 * own toughness.
 * @param carId the roster id, or a build key (the race version it runs)
 * @param levels its levels (null: fixed spec)
 * @returns the mods
 */
export function levelModsToday(carId: string, levels: CarLevels | null): LevelMods {
  const base = roadIdOf(carId), stock = stockLevels(base);
  if (!levels || !stock) {
    return { power: 1, topLimit: 1, shiftTime: 1, inertia: 1, finalDrive: 1,
      ...chassisMods(base, null, null) };
  }
  const power = ownRacePower(carId, stock.engine, levels.engine)
    ?? enginePowerAt(stock.engine, levels.engine, engineClimb(carId, stock.engine));
  // (the rally box is geared for the rally power already; the rally mass a floor)
  const isRallyBox = hasRallyBox(carId, levels.drivetrain);
  const chassis = chassisMods(base, levels, stock), floor = rallyMassFloor(carId, levels);
  return {
    power,
    topLimit: levels.engine > stock.engine ? Infinity : 1,
    shiftTime: drivetrainAt(SHIFT_BY_LEVEL, stock.drivetrain, levels.drivetrain),
    inertia: drivetrainAt(INERTIA_BY_LEVEL, stock.drivetrain, levels.drivetrain),
    // geared for the engine: a top speed held by power goes as its cube root, so the final drive
    // is made taller by that much (the car still tops out where its stock one did, at the power)
    finalDrive: power > 1 && !isRallyBox ? power ** (-1 / 3) : 1,
    ...chassis,
    ...(floor === null ? {} : { mass: floor }),
  };
}

/**
 * The mods a car's levels set: the game's own (levelModsToday) with the car's
 * upgrade profile over them (upgradevariety.ts: every car climbs to level 10 within its own limit).
 * @param carId the roster id
 * @param levels its levels (null: fixed spec)
 * @returns the mods
 */
export const levelMods = (carId: string, levels: CarLevels | null): LevelMods =>
  varietyMods(carId, levels);
