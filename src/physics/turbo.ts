// physics/turbo.ts - TURBO LAG (?turbolag; owner-approved 11-23): a turbocharged engine's
// torque curve (realcars.ts realCurve: its shape over the revs, full load) is the torque WITH its
// boost built; the boost takes time to build after the throttle opens and falls away when it
// shuts. Each turbo car keeps a boost level 0..1 that follows the throttle - building over spoolS
// (a first-order lag), falling over a third of it (the blow-off) - and the engine gives at most
// naShare + (1 - naShare) x boost of its curve (physics/loads.ts: the throttle's share of the
// curve, capped there). Held at any throttle the boost settles where that cap is above the
// throttle, so the steady car (its top speed, its part-throttle cruise, its curve) is unchanged;
// only the transients are (the launch, a lift and back on, flooring it from a cruise). ANTI-LAG
// (the rally, rallycross and Group B cars' ALS) keeps the boost up on a lift: it falls over three
// times spoolS instead.
// A car not in the table has no turbo (no lag). Sim time only: the same on every phone.
// The numbers are EST (no published spool times): naShare from the engines' type (a diesel ~0.45:
// most of its torque is boost; a petrol turbo ~0.6), spoolS from the turbo's size and age (a modern
// small turbo 0.3-0.5 s, a 2000s diesel 0.6-0.8 s, a 1990s big turbo 0.7-1 s, Group B 1.5 s).

/** One turbo engine's lag: s to build its boost, its torque's share without boost, anti-lag. */
import { BATCH17_TURBO } from '../cars17tables.ts';
import { BATCH18_TURBO } from '../cars18tables.ts';

export interface TurboSpec { spoolS: number; naShare: number; antiLag?: boolean }

// the blow-off: s to lose the boost as a share of spoolS (a third: a dump valve is quick); with
// anti-lag, three times spoolS
const FALL_SHARE = 1 / 3, ANTI_LAG_FALL = 3;

const DIESEL_MODERN: TurboSpec = { spoolS: 0.6, naShare: 0.45 };
const DIESEL_OLDER: TurboSpec = { spoolS: 0.8, naShare: 0.45 };
const DIESEL_BIG: TurboSpec = { spoolS: 1.0, naShare: 0.5 };
const PETROL_SMALL: TurboSpec = { spoolS: 0.35, naShare: 0.6 };
const RACE_TURBO: TurboSpec = { spoolS: 0.4, naShare: 0.55 };

/** The turbo cars by roster id (the base id: an AI car's '#n' is stripped). */
export const TURBO: Record<string, TurboSpec> = {
  // the diesels: the Transits' EcoBlue and TDCi, the Defender's TDCi, the A4's TDI, the batch-1
  // diesels; the big diesels of the tractor, the truck and the school bus
  'transfit-van': DIESEL_MODERN, 'transfit-lwb': DIESEL_MODERN, 'transfit-custom': DIESEL_MODERN,
  'vee-dub-transporta': DIESEL_OLDER, 'citrone-berlingoh': DIESEL_MODERN,
  'vaxhaul-vivarro': DIESEL_MODERN, 'fjord-connectt': DIESEL_OLDER,
  'transfit-swb': DIESEL_OLDER, 'defunder-110': DIESEL_OLDER, 'ordi-a4': DIESEL_MODERN,
  'cashcow-j11': DIESEL_MODERN, 'octayevia-mk3': DIESEL_MODERN, 'sprintah-w906': DIESEL_OLDER,
  tractor: DIESEL_BIG, 'scanyah-r450': DIESEL_BIG, 'skool-bus': DIESEL_BIG,
  // the road petrol turbos: the Golf GTI's TSI, the M135i, the Focus ST's EcoBoost, the V70 R's
  // 2000s five, the 2005 Impreza's big single turbo
  'hatch-fwd': PETROL_SMALL, 'hatch-rwd': PETROL_SMALL, 'focust-st': PETROL_SMALL,
  'estate-4x4': { spoolS: 0.5, naShare: 0.6 }, 'wrz-awd': { spoolS: 0.7, naShare: 0.55 },
  'lanced-evo6': { spoolS: 0.6, naShare: 0.55 }, 'civvic-fk8': PETROL_SMALL,
  // the Celica GT-Four's 3S-GTE on its CT20B twin-entry turbo (EST, as the Evo's)
  'silica-st205': { spoolS: 0.7, naShare: 0.5 },
  // the Sierra Cosworth's YB on its big Garrett T3 (EST: famously laggy)
  'sierrah-cossie': { spoolS: 1.0, naShare: 0.45 },
  // the R5 GT Turbo's Garrett T2 on a carburettor 1.4 (EST: on-off)
  'cinq-gtturbo': { spoolS: 0.9, naShare: 0.4 },
  // the race turbos: the BTCC cars, the M4 GT3's twins, the E36 hill climb car's twin-turbo V8
  'civvic-btcc': RACE_TURBO, 'toyoter-corolla': RACE_TURBO, 'bmv-m4gt3': RACE_TURBO,
  'bmv-e36peak': RACE_TURBO,
  // the drift car's big turbo (no anti-lag); the rally and rallycross cars with anti-lag
  'drift-s13': { spoolS: 0.9, naShare: 0.5 },
  'mikra-r1': { spoolS: 0.4, naShare: 0.6 },
  'rx-super': { spoolS: 0.3, naShare: 0.5, antiLag: true },
  'rally-4x4': { spoolS: 1.5, naShare: 0.45, antiLag: true },
  // car batch 3: the Fabia R5's restricted turbo and the Delta Integrale's Garrett, both with
  // anti-lag (EST)
  'flabia-r5': { spoolS: 0.4, naShare: 0.55, antiLag: true },
  // the Charade GTti's small turbo three and the 208 Rally4's PureTech (no anti-lag: EST)
  'sharade-gtti': { spoolS: 0.8, naShare: 0.5 },
  'pugoat-208r4': { spoolS: 0.5, naShare: 0.55 },
  'delta-integrale': { spoolS: 0.6, naShare: 0.45, antiLag: true },
  // CAR BATCH 4: the RX Supercars' restricted 2.0 turbos on anti-lag (as the Fiester RX's)
  'ordi-s1rx': { spoolS: 0.3, naShare: 0.5, antiLag: true },
  'citrone-ds3rx': { spoolS: 0.3, naShare: 0.5, antiLag: true },
  'volvoh-c30rx': { spoolS: 0.3, naShare: 0.5, antiLag: true },
  // CAR BATCH 6 (newcars7.ts)
  'volvoh-fh460': DIESEL_BIG,
  'volvoh-850t5r': { spoolS: 0.6, naShare: 0.6 },
  'adl-enviro400': DIESEL_BIG,
  // CAR BATCH 6 PART B (EST): the Supra's sequential twins, the GT-R's twin turbos, the
  // Roadster's little single
  // PACE: the Supra's sequential twins give boost from 1,800 rpm (Wikipedia A80); the GT-R's
  // launch control holds the revs with the throttle open so the boost is built at the start
  'toyoter-soopra': { spoolS: 0.4, naShare: 0.8 },
  'nissun-gtarr': { spoolS: 0.3, naShare: 0.8 },
  // CAR BATCH 7 (EST: the diesels, the Countryman's small turbo)
  'nissun-patroll': DIESEL_MODERN,
  'toyoter-hylux': DIESEL_MODERN,
  'lend-discoverer': DIESEL_OLDER,
  'minnie-countryman': { spoolS: 0.35, naShare: 0.6 },
  'kamass-4326': DIESEL_BIG,
  // CAR BATCH 9 (EST: the Quattro's and the RS200's big laggy turbos, the Metro's T3)
  'ordi-kwattro': { spoolS: 0.9, naShare: 0.45 },
  'emgee-metro': { spoolS: 0.7, naShare: 0.5 },
  'fjord-rs200': { spoolS: 1.0, naShare: 0.4 },
  'nissun-pulsah': { spoolS: 0.7, naShare: 0.5 },
  'ordi-arrs4avant': { spoolS: 0.5, naShare: 0.55 },
  'lotuss-eleven': { spoolS: 0.15, naShare: 0.7 },
  'bmv-eks5d': DIESEL_MODERN,
  'sowber-c9': { spoolS: 0.7, naShare: 0.5 },
  'ordi-r18': { spoolS: 0.5, naShare: 0.45 },
  'pugoat-908': { spoolS: 0.5, naShare: 0.45 },
  'fent-942': { spoolS: 1.0, naShare: 0.5 },
  'massie-8s265': { spoolS: 1.0, naShare: 0.5 },
  'mershady-citarro': { spoolS: 1.0, naShare: 0.5 },
  'seat-leeon': { spoolS: 0.5, naShare: 0.6 },
  'hiyundai-i30n': { spoolS: 0.5, naShare: 0.6 },
  'mershady-amggt': { spoolS: 0.35, naShare: 0.6 },
  'aston-vantage': { spoolS: 0.35, naShare: 0.6 },
  'maclaren-720s': { spoolS: 0.3, naShare: 0.6 },
  'renolt-cinqt2': { spoolS: 0.7, naShare: 0.45 },
  'hiyundai-i20n': { spoolS: 0.4, naShare: 0.55, antiLag: true },
  'citrone-see3': { spoolS: 0.4, naShare: 0.55, antiLag: true },
  'fyat-tiposw': { spoolS: 0.6, naShare: 0.45 },
  'ordi-aye3': { spoolS: 0.7, naShare: 0.5 },
  'ordi-arrs2avant': { spoolS: 0.7, naShare: 0.45 },
  'sylvya-s15': { spoolS: 0.6, naShare: 0.5 },
  // (the rotary has no note of its own: the nearest turbo's, sequential twins)
  'madza-rx7': { spoolS: 0.5, naShare: 0.45 },
  'toyoter-chasah': { spoolS: 0.6, naShare: 0.5 },
  'nissun-skylane': { spoolS: 0.6, naShare: 0.5 },
  'smurt-roadstar': { spoolS: 0.5, naShare: 0.6 },
  ...BATCH17_TURBO, ...BATCH18_TURBO,
};

/** A car as the turbo reads it: its spec's id, its boost level (written). */
interface TurboCar { spec: { id: string; noTurbo?: boolean }; boost?: number }

/**
 * A car's turbo spec, or null without one.
 * @param car the car
 * @returns its turbo or null
 */
export function turboOf(car: TurboCar): TurboSpec | null {
  // (a race version with a naturally aspirated engine: carlevels.ts rallyBuildSpec)
  if (car.spec.noTurbo) return null;
  return TURBO[String(car.spec.id).split('#')[0]] ?? null;
}

/**
 * One step of the boost (it follows the throttle, lagged) and the torque's share it allows.
 * @param car the car (its boost is written)
 * @param turbo its turbo
 * @param throttle the throttle this step, 0..1
 * @param dt the step, s
 * @returns the share of the curve's torque, naShare..1
 */
export function stepBoost(car: TurboCar, turbo: TurboSpec, throttle: number, dt: number): number {
  const boost = car.boost ?? 0, target = Math.max(0, Math.min(1, throttle));
  const fallS = turbo.spoolS * (turbo.antiLag ? ANTI_LAG_FALL : FALL_SHARE);
  const lagS = target > boost ? turbo.spoolS : fallS;
  car.boost = boost + (target - boost) * Math.min(1, dt / Math.max(0.01, lagS));
  return turbo.naShare + (1 - turbo.naShare) * car.boost;
}
