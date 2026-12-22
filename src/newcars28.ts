// newcars28.ts - CAR BATCH 18's BTCC ROWS (docs/specs/batch18-plan.md 11.3): eight cars of the
// touring / BTCC class, each a race version of a road car (raceversions.ts key
// '<road id>:btcc'): the Leon and the 125i on roster road cars and six whose road twin is added
// (roadrows18.ts: the 330i G20, Civic Tourer, Levorg, Avensis, MG6 and A-Class); and the road twin
// of the pure Corolla BTCC row, the Corolla GR Sport, a plain roster car linked to it
// (carlevels.ts RACE_BUILDS). One car, one id: the road row in the roster and this race row
// reached by levels (carlevels.ts rallyLevels, rallyBuildSpec) into the class. The rows are the
// Ashtray's and i30 N's (newcars22.ts) with each car's own size, drive and weight: the NGTC rules'
// 261 kW 2.0 turbo (peak at 6,500, 450 Nm), 1,280 kg front-driven and 1,300 kg rear-driven with
// the driver, the six-speed sequential, 1.875 m wide on 265/660 R18 slicks. The figures are RECALL
// (no page was opened); EST for all: the lengths and wheelbases, the torque, the ratios and the
// 3.0 final drive (the Civvic BTCC's), Cd 0.40 x 2.1 m^2, the 1.68 track, the CG, the grip,
// downforce and springs (the i30 N's); no aids. The names are the register's.
import type { RosterRow } from './cars.ts';
import type { MakerId } from './makers.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';
import { roadOr } from './roadrows.ts';

// the NGTC cars' common figures (the i30 N BTCC's: newcars22.ts)
const BTCC_COMMON = {
  cls: 'touring', rimIn: 18, cg: 0.45, rideH: 0.07, cyl: 4, aids: { abs: false, tcs: false },
  tyreWidth: 0.265, wheelR: 0.33, wid: 1.875, trackWidth: 1.68,
  brakeBiasF: 0.65, caF: 115000, caR: 115000, mu: 1.5,
  curve: realCurve({ idle: 1500, low: 0.6, nm: 450, nmFrom: 3500, nmTo: 5500, kw: 261,
    kwAt: 6500, redline: 7000 }),
  redline: 7000, upshiftRpm: 6800, downshiftRpm: 3800, idleRpm: 1500,
  gears: [2.92, 2.21, 1.8, 1.52, 1.31, 1.15], finalDrive: 3.0, dragC: dragOf(0.4, 2.1),
  aeroK: 1.2, downforceF: 0.35, downforceR: 0.45, susF: 2.4, susZ: 0.32, glass: '#2a2f38',
  rim: '#16181d',
};

/**
 * One NGTC race row on the common chassis.
 * @param own the car's own figures (id, name, kind, drive, mass, size, livery)
 * @returns the row
 */
function btccRow(own: {
  maker: MakerId;
  id: string; name: string; kind: string; drive: number; mass: number; wheelbase: number;
  len: number; paint: string; trim: string;
}): RosterRow {
  const { wheelbase, ...rest } = own;
  // (a front-driven car carries 58 % on its nose, a rear-driven one 53 %)
  const front = rest.drive ? 0.42 : 0.47;
  return { ...BTCC_COMMON, ...rest, lf: +(wheelbase * front).toFixed(4),
    lr: +(wheelbase * (1 - front)).toFixed(4) };
}

// Cupra Leon NGTC (Team HARD, 2021-25; the roster Leon is the 5F, the race car a later body): 261
// kW, 1280 kg with the driver, 2.64 m wheelbase, 4.27 m long (EST).
const LEEON_BTCC: RosterRow = btccRow({
  id: 'seat-leeon', name: 'Seet Leeon BTCC', kind: 'leeon', drive: 1, maker: 'seat',
  mass: 1280, wheelbase: 2.64, len: 4.27, paint: '#f0f0ea', trim: '#c8102e',
});

// 125i M Sport NGTC (West Surrey Racing, 2013-15; on the roster M135i F20 platform), rear-wheel
// drive: 261 kW, 1300 kg with the driver, 2.69 m wheelbase, 4.32 m long (EST).
const EM135_BTCC: RosterRow = btccRow({
  id: 'hatch-rwd', name: 'BMV 125Aye M Sport BTCC', kind: 'hatch', drive: 0, maker: 'bmv',
  mass: 1300, wheelbase: 2.69, len: 4.32, paint: '#f0f0ea', trim: '#1d3f9a',
});

// 330i M Sport NGTC (West Surrey Racing, 2019-), rear-wheel drive: 261 kW, 1300 kg with the
// driver, 2.85 m wheelbase, 4.71 m long (EST).
const G20_BTCC: RosterRow = btccRow({
  id: 'bmv-g20', name: 'BMV 3 Serious M Sport (G20) BTCC', kind: 'g20', drive: 0, maker: 'bmv',
  mass: 1300, wheelbase: 2.85, len: 4.71, paint: '#f0f0ea', trim: '#1d3f9a',
});

// Civic Tourer NGTC (Honda Yuasa Racing, 2013-15): 261 kW, 1280 kg with the driver, 2.6 m
// wheelbase, 4.54 m long (EST).
const TOURER_BTCC: RosterRow = btccRow({
  id: 'civvic-tourer', name: 'Honder Civvic Tourer BTCC', kind: 'tourer', drive: 1, maker: 'honder',
  mass: 1280, wheelbase: 2.6, len: 4.54, paint: '#f0f0ea', trim: '#16181d',
});

// Levorg GT NGTC (Team BMR, 2016-; the road estate is four-wheel drive, the race car
// front-driven): 261 kW, 1280 kg with the driver, 2.65 m wheelbase, 4.69 m long (EST).
const LEVORG_BTCC: RosterRow = btccRow({
  id: 'levvorg-gt', name: 'Subaroo Levvorg GT BTCC', kind: 'levvorg', drive: 1, maker: 'subaroo',
  mass: 1280, wheelbase: 2.65, len: 4.69, paint: '#1d3f9a', trim: '#f2c200',
});

// Avensis NGTC (Speedworks / Handy Motorsport, 2011-17): 261 kW, 1280 kg with the driver, 2.7 m
// wheelbase, 4.77 m long (EST).
const AVENSIS_BTCC: RosterRow = btccRow({
  id: 'avensiss-t27', name: 'Toyoter Avensiss BTCC', kind: 'avensiss', drive: 1, maker: 'toyoter',
  mass: 1280, wheelbase: 2.7, len: 4.77, paint: '#f0f0ea', trim: '#c8102e',
});

// MG6 GT NGTC (Triple Eight, 2012-): 261 kW, 1280 kg with the driver, 2.7 m wheelbase, 4.65 m
// long (EST).
const MG6_BTCC: RosterRow = btccRow({
  id: 'emgee-six', name: 'Em-Gee Six GT BTCC', kind: 'emgee6', drive: 1, maker: 'emgee',
  mass: 1280, wheelbase: 2.7, len: 4.65, paint: '#f0f0ea', trim: '#16181d',
});

// A-Class NGTC (Ciceley, 2014-18): 261 kW, 1280 kg with the driver, 2.73 m wheelbase, 4.29 m long
// (EST).
const AYE_BTCC: RosterRow = btccRow({
  id: 'mershady-aye', name: 'Mershady Aye-Class BTCC', kind: 'ayeclass', drive: 1,
  maker: 'mershady',
  mass: 1280, wheelbase: 2.73, len: 4.29, paint: '#a8aeb8', trim: '#16181d',
});

// Toyota Corolla GR Sport 2.0 Hybrid (2019-, e-CVT; the system's figures stand in for the
// engine's, the hybrid is not modelled; front-wheel drive): 135 kW (184 PS) system output at
// 6,000 and 250 Nm; 1,400 kg; 4,370 x 1,790 mm, wheelbase 2,640, track 1,530; 225/40 R18; 180
// km/h (hybrid), 0-100 8.1 s. EST: six steps stand in for the CVT (3.50 / 2.00 / 1.40 / 1.05 /
// 0.85 / 0.70) and the final drive, the 6,600 limit, Cd 0.29 x 2.1 m^2, 60 / 40.
const COROLLA_ROAD: RosterRow = {
  id: 'corolla-gr', name: 'Toyoter Corolla GR Sport', kind: 'corolla', cls: 'road',
  maker: 'toyoter',
  rimIn: 18,   // its real rim, inches (what tyres fit)
  cg: 0.54, rideH: 0.13, cyl: 4,
  aids: { abs: true, tcs: true },
  mass: 1400, lf: 1.056, lr: 1.584, len: 4.37, wid: 1.79,
  trackWidth: 1.53,
  tyreWidth: 0.225, wheelR: tyreR(225, 40, 18),
  drive: 1, brakeBiasF: 0.66, caF: 92000, caR: 80000, mu: 1.15,
  curve: realCurve({ idle: 800, low: 0.6, nm: 250, nmFrom: 2000, nmTo: 5000,
    kw: 135, kwAt: 6000, redline: 6600 }),
  redline: 6600, upshiftRpm: 6300, downshiftRpm: 2600, idleRpm: 800,
  gears: [3.5, 2, 1.4, 1.05, 0.85, 0.7], finalDrive: 6.0,
  dragC: dragOf(0.29, 2.1),
  susF: 1.5, susZ: 0.38,
  paint: '#f0f0ea', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

/** The Corolla GR Sport, a plain roster road car (its race car is the pure Corolla BTCC row). */
export const BATCH18_BTCC_CARS: RosterRow[] = [COROLLA_ROAD];

/** Batch 18's BTCC rows, all of them (carlevels.ts rallyRowOf reads a version's). */
export const BATCH18_BTCC: RosterRow[] = [LEEON_BTCC, EM135_BTCC, G20_BTCC, TOURER_BTCC,
  LEVORG_BTCC, AVENSIS_BTCC, MG6_BTCC, AYE_BTCC];

/** The six new road twins in the roster: each its road version (roadrows18.ts). */
export const BATCH18_BTCC_PAIR_CARS: RosterRow[] = [G20_BTCC, TOURER_BTCC, LEVORG_BTCC,
  AVENSIS_BTCC, MG6_BTCC, AYE_BTCC].map(roadOr);
