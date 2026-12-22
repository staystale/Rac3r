// newcars29.ts - CAR BATCH 18's GT3 ROWS (docs/specs/batch18-plan.md 11.4): seven cars of the
// gt / GT3 class, each a race version of a road car (raceversions.ts key '<road id>:gt3'): the
// AMG GT3, 720S GT3 and R8 LMS on roster road cars and four whose road twin is added
// (roadrows18.ts:
// the Continental GT, 488 GTB, NSX and Corvette Z06); and the road twins of the two pure GT3 rows,
// the 911 GT3 (992) and the M4 Competition, plain roster cars linked to them (carlevels.ts
// RACE_BUILDS). One car, one id: the road row in the roster and this race row reached by levels
// (carlevels.ts rallyLevels, rallyBuildSpec) into the class. The rows are the GT-Arr's and the
// Hurrikan's (newcars22.ts): ~410 kW (the class's balance of performance: their 400 and 415), 1,250
// to 1,300 kg, 2.0 m wide on 30/68-18 front and 31/71-18 rear slicks, the six-speed sequential,
// aero and springs the BMV M4 GT3's. The figures are RECALL (no page was opened); EST for all: the
// power, the weights and sizes, the torque, the ratios and final drives, Cd 0.45 x 2.1 m^2, the
// CG, the grip. The names are the register's (the plan's section 6).
import type { RosterRow } from './cars.ts';
import type { MakerId } from './makers.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';
import { roadOr } from './roadrows.ts';

// the GT3 cars' common figures (the GT-Arr's: newcars22.ts)
const GT3_COMMON = {
  cls: 'gt', rimIn: 18, rideH: 0.08, aids: { abs: true, tcs: true },
  wid: 2.0, trackWidth: 1.7, tyreWidth: 0.31, wheelR: 0.355,
  drive: 0, brakeBiasF: 0.62, mu: 1.6,
  dragC: dragOf(0.45, 2.1), aeroK: 1.3, downforceF: 0.95, downforceR: 1.2, susF: 2.2, susZ: 0.32,
  glass: '#2a2f38', rim: '#16181d',
};

/**
 * One GT3 race row on the common chassis.
 * @param own the car's own figures (id, name, kind, engine, size, weight, livery)
 * @returns the row
 */
function gt3Row(own: {
  maker: MakerId;
  id: string; name: string; kind: string; isTurbo: boolean; cyl: number; wheelbase: number;
  front: number; len: number; mass: number; redline: number; paint: string; trim: string;
}): RosterRow {
  const { wheelbase, front, isTurbo, redline, ...rest } = own;
  // (a turbo's torque plateau and peak as the GT-Arr's; a naturally aspirated engine's as the
  // Hurrikan's; the final drive scaled so each gear tops out at the same speed)
  const curve = isTurbo
    ? realCurve({ idle: 1300, low: 0.6, nm: 650, nmFrom: 3500, nmTo: 5500, kw: 410,
      kwAt: redline - 700, redline })
    : realCurve({ idle: 1500, low: 0.6, nm: 560, nmFrom: 5000, nmTo: redline - 1500, kw: 410,
      kwAt: redline - 700, redline });
  return { ...GT3_COMMON, ...rest, cg: 0.43, lf: +(wheelbase * front).toFixed(4),
    lr: +(wheelbase * (1 - front)).toFixed(4), caF: 118000, caR: 163000, curve, redline,
    upshiftRpm: redline - 200, downshiftRpm: Math.round(redline * 0.56 / 100) * 100,
    idleRpm: isTurbo ? 1300 : 1500, gears: [3.1, 2.25, 1.8, 1.5, 1.29, 1.13],
    finalDrive: isTurbo ? +(3.1 * redline / 7500).toFixed(2) : +(3.5 * redline / 8500).toFixed(2) };
}

// Mercedes-AMG GT3 (2016-): the 6.2 L naturally aspirated V8 up front, rear transaxle, rear-wheel
// drive: ~410 kW, 1285 kg with the driver, 4.57 x 2.0 m, wheelbase 2.63, the limit 7400 rpm
// (EST).
const AMGGT_GT3: RosterRow = gt3Row({
  id: 'mershady-amggt', name: 'Mershady-AMG GT3', kind: 'amggt3', isTurbo: false, cyl: 8,
  maker: 'mershady',
  wheelbase: 2.63, front: 0.5, len: 4.57, mass: 1285, redline: 7400,
  paint: '#f0f0ea', trim: '#16181d',
});

// McLaren 720S GT3 (2019-): the 4.0 L twin-turbo V8 amidships, rear-wheel drive: ~410 kW, 1270 kg
// with the driver, 4.57 x 2.0 m, wheelbase 2.67, the limit 7500 rpm (EST).
const S720_GT3: RosterRow = gt3Row({
  id: 'maclaren-720s', name: 'Macaren 720S GT3', kind: 's720gt3', isTurbo: true, cyl: 8,
  maker: 'maclaren',
  wheelbase: 2.67, front: 0.57, len: 4.57, mass: 1270, redline: 7500,
  paint: '#f0f0ea', trim: '#e8501a',
});

// Audi R8 LMS (2009-15): the 5.2 L naturally aspirated V10 amidships, rear-wheel drive (the road
// car is four-wheel drive): ~410 kW, 1260 kg with the driver, 4.43 x 2.0 m, wheelbase 2.65, the
// limit 8500 rpm (EST).
const ARR8_GT3: RosterRow = gt3Row({
  id: 'ordi-arr8', name: 'Ordi Arr8 LMS', kind: 'arr8lms', isTurbo: false, cyl: 10, maker: 'ordi',
  wheelbase: 2.65, front: 0.56, len: 4.43, mass: 1260, redline: 8500,
  paint: '#f0f0ea', trim: '#c8102e',
});

// Bentley Continental GT3 (2018-): the 4.0 L twin-turbo V8 up front, rear-wheel drive (the road
// car is four-wheel drive): ~410 kW, 1300 kg with the driver, 4.85 x 2.0 m, wheelbase 2.85, the
// limit 7500 rpm (EST).
const CONTI_GT3: RosterRow = gt3Row({
  id: 'bentlee-contigt', name: 'Bentlee Continentle GT3', kind: 'contigt3', isTurbo: true, cyl: 8,
  maker: 'bentlee',
  wheelbase: 2.85, front: 0.5, len: 4.85, mass: 1300, redline: 7500,
  paint: '#1f4e8c', trim: '#f0f0ea',
});

// Ferrari 488 GT3 (2016-): the 3.9 L twin-turbo V8 amidships, rear-wheel drive: ~410 kW, 1250 kg
// with the driver, 4.57 x 2.0 m, wheelbase 2.65, the limit 7500 rpm (EST).
const F488_GT3: RosterRow = gt3Row({
  id: 'freeari-488', name: 'Freeari 488 GT3', kind: 'f488gt3', isTurbo: true, cyl: 8,
  maker: 'freeari',
  wheelbase: 2.65, front: 0.57, len: 4.57, mass: 1250, redline: 7500,
  paint: '#c8102e', trim: '#f0f0ea',
});

// Honda NSX GT3 (2017-): the 3.5 L twin-turbo V6 amidships, rear-wheel drive (the road car is a
// four-wheel-drive hybrid): ~410 kW, 1290 kg with the driver, 4.57 x 2.0 m, wheelbase 2.63, the
// limit 7500 rpm (EST).
const NSX_GT3: RosterRow = gt3Row({
  id: 'honder-nsx', name: 'Honder NSX GT3', kind: 'nsxgt3', isTurbo: true, cyl: 6, maker: 'honder',
  wheelbase: 2.63, front: 0.56, len: 4.57, mass: 1290, redline: 7500,
  paint: '#f0f0ea', trim: '#c8102e',
});

// Chevrolet Corvette Z06 GT3.R (2024-): the 5.5 L naturally aspirated flat-plane V8 amidships,
// rear-wheel drive: ~410 kW, 1300 kg with the driver, 4.68 x 2.0 m, wheelbase 2.72, the limit
// 8500 rpm (EST).
const Z06_GT3: RosterRow = gt3Row({
  id: 'chevvy-z06', name: 'Chevvy Corvett Z06 GT3 Arr', kind: 'z06gt3', isTurbo: false, cyl: 8,
  maker: 'chevvy',
  wheelbase: 2.72, front: 0.57, len: 4.68, mass: 1300, redline: 8500,
  paint: '#f2c200', trim: '#16181d',
});

/** The two plain GT3 road twins (the pure GT3 rows' own road cars): roster cars linked to the pure
 * rows by RACE_BUILDS. */
// Porsche 911 GT3 (992, 2021-, the 4.0 flat-six, seven-speed dual-clutch, rear-wheel drive): 375
// kW (510 PS) at 8,400 and 470 Nm at 6,100; 1,435 kg; 4,573 x 1,852 mm, wheelbase 2,457, track
// 1,610; 315/30 R21 (rear); 318 km/h, 0-100 3.4 s. EST: the ratios (3.75 / 2.38 / 1.72 / 1.34 /
// 1.08 / 0.88 / 0.62) and the final drive, the 9,000 limit, Cd 0.33 x 2.0 m^2, 36 / 64 (rear
// engine).
const PORSCHE_ROAD: RosterRow = {
  id: 'porch-911-992', name: 'Porch 911 GT3 (992)', kind: 'porch992', cls: 'road', maker: 'porch',
  rimIn: 21,   // its real rim, inches (what tyres fit)
  cg: 0.46, rideH: 0.1, cyl: 6,
  aids: { abs: true, tcs: true },
  mass: 1435, lf: 1.5725, lr: 0.8845, len: 4.573, wid: 1.852,
  trackWidth: 1.61,
  tyreWidth: 0.315, wheelR: tyreR(315, 30, 21),
  drive: 0, brakeBiasF: 0.56, caF: 118000, caR: 170000, mu: 1.4,
  curve: realCurve({ idle: 850, low: 0.6, nm: 470, nmFrom: 5000, nmTo: 6100,
    kw: 375, kwAt: 8400, redline: 9000 }),
  redline: 9000, upshiftRpm: 8700, downshiftRpm: 3600, idleRpm: 850,
  gears: [3.75, 2.38, 1.72, 1.34, 1.08, 0.88, 0.62], finalDrive: 4.5,
  dragC: dragOf(0.33, 2),
  susF: 1.6, susZ: 0.3,
  paint: '#f0f0ea', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// BMW M4 Competition (G82, 2021-, the S58 3.0 twin-turbo six, eight-speed automatic, rear-wheel
// drive): 375 kW (510 PS) at 6,250 and 650 Nm at 2,750-5,500; 1,725 kg; 4,794 x 1,887 mm,
// wheelbase 2,857, track 1,600; 285/30 R20 (rear); 290 km/h (limited), 0-100 3.9 s. EST: the ZF
// ratios (5.0 / 3.2 / 2.14 / 1.72 / 1.31 / 1.0 / 0.82 / 0.64) and the final drive, the 7,200
// limit, Cd 0.33 x 2.3 m^2, 52 / 48, ESP fitted.
const M4COMP_ROAD: RosterRow = {
  id: 'bmv-m4-comp', name: 'BMV M4 Competition', kind: 'm4comp', cls: 'road', maker: 'bmv',
  rimIn: 20,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.12, cyl: 6,
  aids: { abs: true, tcs: true },
  mass: 1725, lf: 1.4285, lr: 1.4285, len: 4.794, wid: 1.887,
  trackWidth: 1.6,
  tyreWidth: 0.285, wheelR: tyreR(285, 30, 20),
  drive: 0, brakeBiasF: 0.6, caF: 112000, caR: 128000, mu: 1.3,
  curve: realCurve({ idle: 850, low: 0.6, nm: 650, nmFrom: 2750, nmTo: 5500,
    kw: 375, kwAt: 6250, redline: 7200 }),
  redline: 7200, upshiftRpm: 6900, downshiftRpm: 2900, idleRpm: 850,
  gears: [5, 3.2, 2.14, 1.72, 1.31, 1, 0.82, 0.64], finalDrive: 3.6,
  dragC: dragOf(0.33, 2.3),
  susF: 1.5, susZ: 0.34,
  paint: '#1d3f9a', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

export const BATCH18_GT3_CARS: RosterRow[] = [PORSCHE_ROAD, M4COMP_ROAD];

/** Batch 18's GT3 rows, all of them (carlevels.ts rallyRowOf reads a version's). */
export const BATCH18_GT3: RosterRow[] = [AMGGT_GT3, S720_GT3, ARR8_GT3, CONTI_GT3, F488_GT3,
  NSX_GT3, Z06_GT3];

/** The four new road twins in the roster: each its road version (roadrows18.ts). */
export const BATCH18_GT3_PAIR_CARS: RosterRow[] = [CONTI_GT3, F488_GT3, NSX_GT3, Z06_GT3]
  .map(roadOr);
