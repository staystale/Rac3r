// upgradeprofiles.ts - UPGRADE VARIETY (?upvariety): THE PER-CAR UPGRADE PROFILE, as data.
// Every car takes all 10 levels of every stat; its profile sets what level 10 is worth to THAT car
// (owner 12-15: "limited by its own limit", level 10 = the car fully built to its own real
// potential): the TOTAL gain at level 10 over its stock, spread over the levels from stock to 10
// (upgradevariety.ts). The numbers are reasoned estimates (EST), from the worker CD measurement
// (docs/specs/upgrade-variety.md); the owner tunes them here, nothing else holds a car's limit.
//   power      the power multiplier at ENGINE 10 over stock (equal steps between, each at least
//              MIN_POWER_STEP): a tuner turbo icon x2.1, a Seven x1.4, a 126 x1.2
//   strip      the share of its mass the shell loses by BODY 10 (equal steps): heavy saloons shed
//              most, an already stripped sports car little
//   grip       the share of the ladder's SUSPENSION grip gain it gets by 10 (today 0.5)
//   drivetrain the share of the ladder's DRIVETRAIN gain (gear change, inertia) it gets (today 1)

import { FIX } from './core/fixes.ts';

/** One car's profile. */
export interface UpgradeProfile { power: number; strip: number; grip: number; drivetrain: number }

/** An archetype: a profile and the real-car reasoning (EST) behind it. */
interface Archetype extends UpgradeProfile { why: string }

/** The archetypes by code. */
export const ARCHETYPES: Record<string, Archetype> = {
  ICON: { power: 2.10, strip: 0.11, grip: 0.65, drivetrain: 1.0,
    why: 'tuner-icon turbo / AWD: huge aftermarket, strong block, big turbo headroom' },
  HOTT: { power: 1.80, strip: 0.10, grip: 0.60, drivetrain: 0.9,
    why: 'hot turbo hatch / saloon: remap, turbo, internals; FWD limits the drivetrain a notch' },
  HOTN: { power: 1.45, strip: 0.09, grip: 0.60, drivetrain: 0.8,
    why: 'cult NA hot hatch / coupe: ITBs, cams, a swap; light, big handling parts' },
  LITE: { power: 1.42, strip: 0.06, grip: 0.65, drivetrain: 0.8,
    why: 'light sports car: already stripped (small share shed), best chassis headroom' },
  SPORT: { power: 1.38, strip: 0.09, grip: 0.55, drivetrain: 0.8,
    why: 'NA sports coupe / saloon: good parts supply, NA gains, a mid chassis' },
  SALN: { power: 1.30, strip: 0.09, grip: 0.50, drivetrain: 0.7,
    why: 'ordinary 2.0 NA saloon / estate: a cam and a map, a heavy shell with kg to shed' },
  SUPER: { power: 1.32, strip: 0.07, grip: 0.50, drivetrain: 0.9,
    why: 'road supercar: already near its per-litre limit, heavy; big chassis headroom' },
  MUSCLE: { power: 1.40, strip: 0.08, grip: 0.40, drivetrain: 0.7,
    why: 'V8 RWD muscle: big cheap power, live axle and bias-ply chassis, heavy flexy shell' },
  EVERY: { power: 1.22, strip: 0.08, grip: 0.45, drivetrain: 0.6,
    why: 'everyday NA supermini / hatch / crossover: mild tune, no cage-grade shell' },
  EVERYD: { power: 1.38, strip: 0.08, grip: 0.45, drivetrain: 0.6,
    why: 'everyday diesel car: a remap gives a lot, the rest is ordinary' },
  OLD: { power: 1.18, strip: 0.05, grip: 0.35, drivetrain: 0.5,
    why: 'old / simple tiny car (2CV, 126, Trabant): 20 kW engines, thin shells, no parts' },
  SUV: { power: 1.30, strip: 0.06, grip: 0.40, drivetrain: 0.7,
    why: '4x4 / SUV: remap, cage, lift; heavy and tall so engine and grip stay modest' },
  VAN: { power: 1.30, strip: 0.04, grip: 0.35, drivetrain: 0.5,
    why: 'van: diesel remap only; a load-carrying shell and chassis' },
  HEAVY: { power: 1.25, strip: 0.02, grip: 0.30, drivetrain: 0.5,
    why: 'bus / truck / tractor: heavy-diesel remap, very tough shell, little else' },
  R9: { power: 1.09, strip: 0.02, grip: 0.50, drivetrain: 1.0,
    why: 'purpose-built racer starting at 9: only the last gentle step is left' },
  R8: { power: 1.20, strip: 0.03, grip: 0.50, drivetrain: 1.0,
    why: 'purpose-built racer / race build at 8: swap headroom x1.1, x1.2 as today' },
  R7: { power: 1.30, strip: 0.04, grip: 0.50, drivetrain: 1.0,
    why: 'racer at 7 (Naffcar Gen, monster trucks, RX Lite): three steps of room' },
  R6: { power: 1.40, strip: 0.05, grip: 0.50, drivetrain: 1.0,
    why: 'club race build at 6 (Cleo Cup): four steps of room' },
};

/**
 * A list of ids as a code map.
 * @param code the archetype code
 * @param ids the car ids, space separated
 * @returns id -> code
 */
const assign = (code: string, ids: string): Record<string, string> =>
  Object.fromEntries(ids.split(/\s+/).filter(Boolean).map((carId) => [carId, code]));

/** Each car's archetype code. */
export const ASSIGNED: Record<string, string> = {
  ...assign('ICON', `bmv-m4-comp bmv-g20 wrz-awd lanced-evo6 nissun-gtarr toyoter-soopra
    hatch-rwd silica-st205 lanced-evo9 imprezah-gc8 delta-integrale ordi-arrs4avant
    ordi-arrs2avant hatch-fwd civvic-fk8`),
  ...assign('ICON', `bmv-g20 wrz-awd lanced-evo6 nissun-gtarr toyoter-soopra hatch-rwd silica-st205
    subaroo-wrxsti lanced-evo9 imprezah-gc8 delta-integrale ordi-arrs4avant ordi-arrs2avant
    hatch-fwd civvic-fk8`),
  ...assign('HOTT', `ordi-kwattro fjord-rs200 sierrah-cossie nissun-pulsah volvoh-850t5r
    estate-4x4 minnie-countryman emgee-metro cinq-gtturbo sharade-gtti renolt-cinqt2 focust-st
    focust-rs yawris-gr seat-leeon hiyundai-i30n ordi-aye3 hiyundai-i20n lunchia-037 ordi-s1rx
    pugoat-208gti focust-rs3 hiyundai-velostar renolt-meggarnrs
    citrone-ds3rx volvoh-c30rx pugoat-208r4 tesla-m3 sylvya-s15 toyoter-chasah nissun-skylane`),
  ...assign('HOTN', `pugoat-205 gulf-mk2 truenoh-ae86 honder-crex mini-fwd escourt-rs2000
    bmv-em3e30 saxo-vtr cleo-rs200 swiff-s1600 pumah-s1600 citrone-c2s16 fyat-puntos16
    pugoat-206 citrone-see3 citrone-xsarah pugoat-106 honder-s800 renolt-twingo
    citrone-see4 flabia-vrs hiyundai-i20c escourt-cossie pollo-gti6c
    civvic-tourer levvorg-gt avensiss-t27 emgee-six mershady-aye corolla-gr
    doge-dartt ordi-aye1 fyat-500abarth`),
  // batch 19 chunk 7's road twins: the 2.0 kit cars' hatches, the turbo Group B cars, the 6R4
  ...assign('HOTN', 'seat-ibiza6k escourt-rs2000z'),
  ...assign('HOTT', 'delta-s4 pugoat-205t16 citrone-bx4tc'),
  ...assign('SPORT', 'emgee-6r4'),
  // ?cars26=1's six cars (newcars35.ts)
  ...(FIX.cars26 ? {
    ...assign('SPORT', 'jagwar-etype aston-db5'),
    ...assign('SALN', 'jagwar-xtype'),
    ...assign('LITE', 'lotuss-eliss'),
    ...assign('SUPER', 'lotuss-espree aston-dbs'),
  } : {}),
  ...(FIX.cars27 ? {
    ...assign('SUPER', 'freeari-f40 macaren-f1 lamburghini-countash'),
    ...assign('ICON', 'nissun-gtarr34'),
    ...assign('HOTT', 'porch-930'),
  } : {}),
  ...assign('LITE', 'seven-420r aerial-atomm bak-monno lotuss-eleven mxfiver-na honder-ess2000'),
  ...assign('SPORT', `em3-e46 bmv-em5 nissun-350zed mershady-190e toyoter-emarrtoo
    smurt-roadstar vaxhaul-cavaleer novice-gte pugoat-405mi16 alpha-155ts nissun-primerah
    citrone-zx16v vaxhaul-manta400 adumb-r2 meggarn-maxi coupay-kit saloon-rwd madza-rx7
    toyoter-gt86 sylvya-s14 madza-rx8`),
  ...assign('SALN', `fjord-mondayo honder-accord vaxhaul-vectrah renolt-lagoona folks-passatt20
    fjord-mondayoest volvoh-240folk volvoh-740folk sarb-900folk`),
  ...assign('SUPER', `lambo-awd lamburghini-diabolo ordi-arr8 freeari-f355 mershady-amggt
    aston-vantage maclaren-720s bentlee-contigt freeari-488 honder-nsx chevvy-z06
    porch-911-992`),
  ...assign('MUSCLE', 'muscle-rwd fjord-mustung doge-chargah doge-challenga383 mustung-s550'),
  ...assign('EVERY', `seat-ibiza coarsa-c yawris-xp90 honder-jass darcia-sandyro kiya-seed
    madza-free fjord-fiestah fjord-fokuss nissun-mikra13 ashtray-j fjord-kar renolt-cleo12
    kiya-pickanto toyoter-aygoh fiester-mk7 pollo-6r sixcento-kit flabia-r5 larder-kalina
    cashcow-j11 sportsage-ql nissun-jook darcia-loggan pugoat-406est pugoat-306est
    pugoat-107 citrone-c1 renolt-twingo1 renolt-cleo5 coarsa-f renolt-cleo2`),
  ...assign('EVERYD', 'ordi-a4 octayevia-mk3 fyat-tiposw'),
  ...assign('OLD', `citrone-2cv fyat-126 trabunt-601 fyat-500f renolt-four fyat-uno11
    fyat-pandah4x4`),
  ...assign('SUV', `defunder-110 strange-l322 lend-discoverer nissun-patroll mitsubushy-showgun
    toyoter-hylux bmv-eks5d suzooki-jimminy suzooki-escoodo`),
  ...assign('VAN', `transfit-van transfit-lwb transfit-swb transfit-custom sprintah-w906
    vee-dub-transporta citrone-berlingoh vaxhaul-vivarro fjord-connectt`),
  ...assign('HEAVY', `tractor fent-942 massie-8s265 scanyah-r450 volvoh-fh460 kamass-4326
    mershady-unimug routemonster skool-bus adl-enviro400 mershady-citarro jondear-8r410`),
  ...assign('R9', `track-rwd f2-rwd ts010 rebelion-r13 bmv-e36peak jagwar-xjr9 sowber-c9 ordi-r18
    pugoat-908 f1t-freeari f1t-maclaren f1t-sowber f1t-renolt f1t-toyoter f1t-rossa porch-962c
    madza-787b ordi-r10 folks-idr normal-m20 ohsella-pa30`),
  ...assign('R8', `naffcar rally-4x4 drift-s13 porch-gt3r bmv-m4gt3 rx-super effing-tt
    chevvy-silverardo stadyum-sst1 stadyum-sst2 f1t-bullock f1t-willums f1t-honder f1t-indya
    toyoter-tundratt`),
  ...assign('R7', `naffcar-chevvy naffcar-fjord naffcar-toyoter olsbugs-rxlite bigfut-monsta
    gravedigga-monsta kit-2l saxo-kit civvic-btcc toyoter-corolla torro-locko`),
  ...assign('R6', 'cleo-cup mikra-r1'),
};

/** Per-car overrides over the archetype (EST). */
const OVERRIDES: Record<string, Partial<UpgradeProfile>> = {
  // Golf GTI / Civic Type R: icons, but front-driven so the box limits the power
  'hatch-fwd': { power: 1.95 }, 'civvic-fk8': { power: 1.95 },
  // 205 GTI: the NA cult car
  'pugoat-205': { power: 1.55 },
  // 106 Rallye / GTI parts
  'pugoat-106': { power: 1.35 },
  // turbo 1.8 Elise-type
  'lotuss-eleven': { power: 1.70 },
  // electric: software only, heavy
  'tesla-m3': { power: 1.25, grip: 0.45 },
  // stock 9 already: the racer's last step
  'maclaren-720s': { power: 1.09 },
  // 0.7 L turbo, tiny: a big share of little
  'smurt-roadstar': { power: 1.60 },
  // the two 1,000 hp icons
  'nissun-gtarr': { power: 2.20 }, 'toyoter-soopra': { power: 2.20 },
  'mikra-r1': { power: 1.35 }, 'drift-s13': { power: 1.25 },
};

// STEERING LOCK (owner 12-15: an upgrade on the SUSPENSION ladder, never a mode rule: knuckles,
// arms and tie rods): the lock in rad a car reaches at SUSPENSION 10, from its stock (0.56) in
// equal steps. EST: the drift-heritage RWD cars take an angle kit (50 deg of lock), other
// rear-drive cars a middling limit, four-wheel and front-wheel drive a small one (a FWD car's
// driven wheels are the steered).
export const LOCK_STOCK = 0.56;
export const LOCK_LIMITS = { drift: 0.87, rwd: 0.7, awd: 0.62, fwd: 0.58 };
const DRIFT_HERITAGE = new Set(['drift-s13', 'sylvya-s15', 'nissun-skylane', 'toyoter-chasah',
  'toyoter-soopra', 'truenoh-ae86', 'em3-e46', 'madza-rx7', 'nissun-350zed', 'toyoter-gt86',
  'sylvya-s14', 'madza-rx8', 'mustung-s550']);

/**
 * The steering lock a car reaches at SUSPENSION 10, rad.
 * @param carId the roster id
 * @param drive the car's drive (cars.ts: 1 front, 0 rear, 0.5 four-wheel)
 * @returns rad
 */
export function lockLimitOf(carId: string, drive: number): number {
  const base = String(carId).split('#')[0];
  if (DRIFT_HERITAGE.has(base)) return LOCK_LIMITS.drift;
  return drive < 0.25 ? LOCK_LIMITS.rwd : drive > 0.75 ? LOCK_LIMITS.fwd : LOCK_LIMITS.awd;
}

/**
 * A car's upgrade profile.
 * @param carId the roster id (an AI's "id#n" too)
 * @returns its profile, or null for a car with none (it keeps today's levels)
 */
export function profileOf(carId: string): UpgradeProfile | null {
  const base = String(carId).split('#')[0];
  const archetype = ARCHETYPES[ASSIGNED[base]];
  if (!archetype) return null;
  const { power, strip, grip, drivetrain } = archetype;
  return { power, strip, grip, drivetrain, ...OVERRIDES[base] };
}
