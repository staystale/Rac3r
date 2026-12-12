// newcars19.ts - CAR BATCH 13's RALLY ROWS (the pairs; newcars18.ts is the plain road cars): the
// Hiyundai i20 N Rally2 and the Citrone See3 Rally2, each the series build of a road car
// (roadrows13.ts, the Flabia's pattern): one car, one id, the road row in the roster and the rally
// row reached by levels (carlevels.ts rallyLevels, rallyBuildSpec) into the rally / 4WD turbo
// class. Each pair behind its own switch (core/fixes.ts); the road car in the UK traffic at its
// licensed share (every i20 140,688 licensed, 2022, theclassicvaluer.com; every C3 259,672,
// howrareismycar.co.uk). The figures are published ones where a page gave them (each row's
// comment names it); every number marked EST is a guess and says why. The names are PROPOSED
// (NOTES.md register).
import type { RosterRow } from './cars.ts';
import { FIX } from './core/fixes.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';
import { roadOr } from './roadrows.ts';

// a share of the traffic for each licensed car: the Fiester's 0.46 for its 1,270,805
const SHARE_PER_CAR = 0.46 / 1270805;

// Hyundai i20 N Rally2 (2021-; ultimatecarpage.com spec 8068,
// en.wikipedia.org/wiki/Hyundai_i20_N_Rally2):
// the 1.6 turbo four on its 32 mm restrictor, 216 kW (290 bhp) at 5,000 (Hyundai's own sheet, seen
// only as a search snippet, says 300 hp: the page's figure taken) and 420 Nm at 4,000, a 5-speed
// sequential, four-wheel drive, 1,230 kg (the class minimum; Wikipedia 1,210), 4,040 x 1,820 mm,
// wheelbase 2,560. The pages' 1,810 mm "track" equals the body width: not a wheel-centre track,
// so 1.60 is used (EST, the Flabia's). EST: the 7,000 limit, the torque's band, the ratios and the
// final drive (the Flabia's set, for ~200 km/h), 205/65 R15 gravel tyres (the page gave only the
// 8x18 tarmac wheel), Cd 0.42 x 2.0 m^2, 58 / 42, the CG, the turbo's spool and anti-lag
// (physics/turbo.ts), the grip and springs; no aids. The drive 0.45 as the Flabia's (a fixed split
// rides a little rear-ward under power: EST).
const I20N: RosterRow = {
  id: 'hiyundai-i20n', name: 'Hiyundai i20 N Rally2', kind: 'i20n', cls: 'rally',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.17, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1230, lf: 1.0752, lr: 1.4848, len: 4.04, wid: 1.82,
  trackWidth: 1.6,
  tyreWidth: 0.205, wheelR: tyreR(205, 65, 15),
  drive: 0.45, brakeBiasF: 0.62, caF: 110000, caR: 112000, mu: 1.43,
  curve: realCurve({ idle: 1500, low: 0.55, nm: 420, nmFrom: 3500, nmTo: 4750,
    kw: 216, kwAt: 5000, redline: 7000 }),
  redline: 7000, upshiftRpm: 6700, downshiftRpm: 4000, idleRpm: 1500,
  gears: [2.85, 2.06, 1.62, 1.33, 1.13], finalDrive: 3.8,
  dragC: dragOf(0.42, 2),
  susF: 1.15, susZ: 0.44,
  paint: '#f0f0ea', trim: '#1b3f9a', glass: '#2a2f38', rim: '#f0f0ea',
};

// Citroen C3 Rally2 (2021-; en.wikipedia.org/wiki/Citro%C3%ABn_C3_Rally2, Stellantis press
// "Citroen Racing", Race&Rally order form 09/2023): the 1,598 cc direct-injection turbo four on its
// 32 mm restrictor, 210 kW (282 bhp) at 5,000 and 420 Nm at 4,000, a SADEV five-speed sequential,
// four-wheel drive, 1,230 kg, 3,996 x 1,820 mm, wheelbase 2,567, axle track 1,618. EST (the pages
// gave none): the 7,000 limit, the torque's band, the ratios and the final drive (the Flabia's
// set, for ~200 km/h), 205/65 R15 gravel tyres, Cd 0.42 x 2.0 m^2, 58 / 42, the CG, the turbo's
// spool and anti-lag, the grip and springs; no aids. The drive 0.45 as the Flabia's.
const SEE3: RosterRow = {
  id: 'citrone-see3', name: 'Citrone See3 Rally2', kind: 'see3', cls: 'rally',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.17, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1230, lf: 1.0781, lr: 1.4889, len: 3.996, wid: 1.82,
  trackWidth: 1.618,
  tyreWidth: 0.205, wheelR: tyreR(205, 65, 15),
  drive: 0.45, brakeBiasF: 0.62, caF: 110000, caR: 112000, mu: 1.43,
  curve: realCurve({ idle: 1500, low: 0.55, nm: 420, nmFrom: 3500, nmTo: 4750,
    kw: 210, kwAt: 5000, redline: 7000 }),
  redline: 7000, upshiftRpm: 6700, downshiftRpm: 4000, idleRpm: 1500,
  gears: [2.85, 2.06, 1.62, 1.33, 1.13], finalDrive: 3.8,
  dragC: dragOf(0.42, 2),
  susF: 1.15, susZ: 0.44,
  paint: '#f0f0ea', trim: '#c8102e', glass: '#2a2f38', rim: '#f0f0ea',
};

/** One batch-13 pair: its rally row, its switch, its UK licensed count and generic car. */
interface Batch13Pair { row: RosterRow; isOn: boolean; licensed: number; from: string }

const PAIRS: Batch13Pair[] = [
  { row: I20N, isOn: FIX.i20n, licensed: 140688, from: 'hatch-fwd' },
  { row: SEE3, isOn: FIX.see3, licensed: 259672, from: 'hatch-fwd' },
];

/** Batch 13's rally rows, all of them (carlevels.ts anchors the road cars' climb). */
export const BATCH13_RALLY: RosterRow[] = PAIRS.map((pair) => pair.row);

/** Batch 13's pairs in the roster that are switched on: each its road version. */
export const BATCH13_PAIR_CARS: RosterRow[] = PAIRS.filter((pair) => pair.isOn)
  .map((pair) => roadOr(pair.row));

/** The pairs' traffic weights (ai/trafficCtx.ts VEH), each off its generic car's. */
export const BATCH13_PAIR_TRAFFIC: { carId: string; weight: number; from: string }[] = PAIRS
  .filter((pair) => pair.isOn)
  .map((pair) => ({ carId: pair.row.id, weight: pair.licensed * SHARE_PER_CAR, from: pair.from }));

/**
 * The traffic weight batch 13's pairs take off a generic car.
 * @param genericId the generic car's roster id
 * @returns the weight
 */
export const batch13PairShare = (genericId: string): number => BATCH13_PAIR_TRAFFIC
  .filter((car) => car.from === genericId).reduce((sum, car) => sum + car.weight, 0);
