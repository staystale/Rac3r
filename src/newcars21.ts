// newcars21.ts - CAR BATCH 14's RACE ROWS (the pairs; newcars20.ts is the plain road cars): the
// Vaxhaul Mantah 400 Group B and the Pugoat 206 S1600, each the race build of a new road car
// (roadrows14.ts, the Flabia's pattern), and the Citrone Xsarah Kit Car and the Folksvagon Pollo
// R Supercar, the race builds of two cars the roster already holds (their roster rows are their
// road cars; the pair is switched on at their switch). One car, one id: the road row in the
// roster and the race row reached by levels (carlevels.ts rallyLevels, rallyBuildSpec) into the
// Group B, Kit car, Kit car 2.0 and RX Supercar classes. Each behind its own switch
// (core/fixes.ts); the new road cars in the UK traffic at their share (the counts are ESTs). The
// figures are the brief's where no page was opened; every number marked EST is a guess and says
// why. The names are PROPOSED (NOTES.md register).
import type { RosterRow } from './cars.ts';
import { FIX } from './core/fixes.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';
import { roadOr } from './roadrows.ts';

// a share of the traffic for each licensed car: the Fiester's 0.46 for its 1,270,805
const SHARE_PER_CAR = 0.46 / 1270805;

// Opel Manta 400 Group B (1984-86; the brief's figures, no page opened): the 2.4 L 16-valve
// four, ~200 kW (EST), ~960 kg, rear-wheel drive with a five-speed dog-leg box. EST: every
// number - the power's 7,500 rpm and the 8,500 limit, the torque (290 Nm at 6,000-7,000), the
// width on its flares (1.76 m) and the 1.50 track, 205/65 R15 gravel tyres, the ratios and final
// drive (the Group B class's ~200 km/h set), Cd 0.36 x 1.9 m^2, 52 / 48, the CG, the grip and
// springs (the Group A cars'); no aids.
const MANTA400: RosterRow = {
  id: 'vaxhaul-manta400', name: 'Vaxhaul Mantah 400 Group B', kind: 'manta400', cls: 'rally',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.17, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 960, lf: 1.2086, lr: 1.3094, len: 4.4, wid: 1.76,
  trackWidth: 1.5,
  tyreWidth: 0.205, wheelR: tyreR(205, 65, 15),
  drive: 0, brakeBiasF: 0.62, caF: 110000, caR: 112000, mu: 1.4,
  curve: realCurve({ idle: 1300, low: 0.5, nm: 290, nmFrom: 6000, nmTo: 7000,
    kw: 200, kwAt: 7500, redline: 8500 }),
  redline: 8200, upshiftRpm: 7900, downshiftRpm: 4800, idleRpm: 1200,
  gears: [2.5, 1.8, 1.4, 1.15, 1], finalDrive: 4.6,
  dragC: dragOf(0.36, 1.9),
  susF: 1.15, susZ: 0.44,
  paint: '#f0f0ea', trim: '#c8102e', glass: '#2a2f38', rim: '#f0f0ea',
};

// Peugeot 206 S1600 (2002-05; the brief's ~150 kW and ~1,000 kg, no page opened): the 1.6
// L 16-valve NA four, a sequential box, FWD. EST: every number - the power's 8,000 rpm and the
// 8,800 limit, the torque (175 Nm at 6,500-7,500), the width on its flares (1.76 m) and the 1.55
// track, 205/65 R15 gravel tyres, the six ratios and the final drive (the S1600 class's ~195
// km/h set), Cd 0.36 x 1.9 m^2, 62 / 38, the CG, the grip and springs (the Swift S1600's); no
// aids.
const P206: RosterRow = {
  id: 'pugoat-206', name: 'Pugoat 206 S1600', kind: 'p206', cls: 'rally',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.17, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1000, lf: 0.928, lr: 1.514, len: 3.835, wid: 1.76,
  trackWidth: 1.55,
  tyreWidth: 0.205, wheelR: tyreR(205, 65, 15),
  drive: 1, brakeBiasF: 0.62, caF: 110000, caR: 112000, mu: 1.43,
  curve: realCurve({ idle: 1300, low: 0.45, nm: 175, nmFrom: 6500, nmTo: 7500,
    kw: 150, kwAt: 8000, redline: 8800 }),
  redline: 8200, upshiftRpm: 7900, downshiftRpm: 4800, idleRpm: 1200,
  gears: [3, 2.2, 1.75, 1.45, 1.22, 1.05], finalDrive: 4.7,
  dragC: dragOf(0.36, 1.9),
  susF: 1.15, susZ: 0.44,
  paint: '#f0f0ea', trim: '#16181d', glass: '#2a2f38', rim: '#f0f0ea',
};

// Citroen Xsara Kit Car (the brief's 2.0 NA, ~220 kW EST, ~1,050 kg, FWD, a sequential box;
// no page opened): the road car is the roster's Xsarah VTS (newcars10.ts), its race build this
// row, reached by levels as the Hyundai Coupe Kit's. EST: every number - the power's 8,000 rpm and
// the 8,800 limit, the torque (260 Nm at 6,500-7,500), the width on its flares (1.77 m) and the
// 1.50 track, 205/65 R15 gravel tyres, the six ratios and the final drive (the 2.0 kit cars' ~210
// km/h set), Cd 0.34 x 1.9 m^2, 62 / 38, the CG, the grip and springs (the Coupe Kit's); no aids.
const XSARAH: RosterRow = {
  id: 'citrone-xsarah', name: 'Citrone Xsarah Kit Car', kind: 'xsarah', cls: 'rally',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.17, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1050, lf: 0.9652, lr: 1.5748, len: 4.188, wid: 1.77,
  trackWidth: 1.5,
  tyreWidth: 0.205, wheelR: tyreR(205, 65, 15),
  drive: 1, brakeBiasF: 0.62, caF: 110000, caR: 112000, mu: 1.43,
  curve: realCurve({ idle: 1300, low: 0.5, nm: 260, nmFrom: 6500, nmTo: 7500,
    kw: 220, kwAt: 8000, redline: 8800 }),
  redline: 8200, upshiftRpm: 7900, downshiftRpm: 4800, idleRpm: 1200,
  gears: [3, 2.2, 1.75, 1.45, 1.22, 1.05], finalDrive: 4.5,
  dragC: dragOf(0.34, 1.9),
  susF: 1.15, susZ: 0.44,
  paint: '#f0f0ea', trim: '#c8102e', glass: '#2a2f38', rim: '#f0f0ea',
};

// Volkswagen Polo R Supercar (the brief's FIA Supercar spec: 2.0 turbo, ~440 kW EST, ~1,300 kg
// with the driver, four-wheel drive; no page opened): the road car is the roster's Pollo, its
// race build this row, reached by levels as the DS3 RX's (a 1.2 three at 44 kW climbs to 440 kW:
// the engine ladder's anchor does it). The Polo R's body is the 6R's 3,970 x ~1,820 mm (EST),
// wheelbase 2,470. EST: every number - the 5,500 peak and the 6,250 limit, the torque (900 Nm at
// 3,400-4,300), the 1.60 track, 235/40 R17, the box and final drive (the DS3 RX row's), the
// aero and Cd 0.60 (the class's), 58 / 42, the CG, the grip and springs (the DS3 RX row's); no
// aids.
const POLLO: RosterRow = {
  id: 'pollo-6r', name: 'Folksvagon Pollo R Supercar', kind: 'pollo', cls: 'rx',
  rimIn: 17,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.2, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1300, lf: 1.0374, lr: 1.4326, len: 3.97, wid: 1.82,
  trackWidth: 1.6,
  tyreWidth: 0.235, wheelR: tyreR(235, 40, 17),
  drive: 0.45, brakeBiasF: 0.65, caF: 112000, caR: 118000, mu: 1.48,
  curve: realCurve({ idle: 1500, low: 0.55, nm: 900, nmFrom: 3400, nmTo: 4300,
    kw: 440, kwAt: 5500, redline: 6250 }),
  redline: 6250, upshiftRpm: 6000, downshiftRpm: 3300, idleRpm: 1500,
  gears: [2.6, 2, 1.62, 1.35, 1.15, 1], finalDrive: 3.65,
  dragC: 0.6,
  aeroK: 1.4, downforceF: 0.6, downforceR: 1.2, susF: 1.15, susZ: 0.44,
  paint: '#f0f0ea', trim: '#1d3f9a', glass: '#2a2f38', rim: '#16181d',
};

/** One batch-14 pair: its race row, its switch, its UK licensed count and generic car. */
interface Batch14Pair { row: RosterRow; isOn: boolean; licensed: number; from: string }

const PAIRS: Batch14Pair[] = [
  { row: MANTA400, isOn: FIX.manta400, licensed: 40, from: 'hatch-rwd' },
  { row: P206, isOn: FIX.pug206, licensed: 25000, from: 'hatch-fwd' },
];

/** Batch 14's race rows, all of them (carlevels.ts anchors the road cars' climb). */
export const BATCH14_RALLY: RosterRow[] = [...PAIRS.map((pair) => pair.row),
  XSARAH, POLLO];

/** Batch 14's new pair cars in the roster that are switched on: each its road version. */
export const BATCH14_PAIR_CARS: RosterRow[] = PAIRS.filter((pair) => pair.isOn)
  .map((pair) => roadOr(pair.row));

/** The pairs' traffic weights (ai/trafficCtx.ts VEH), each off its generic car's. */
export const BATCH14_PAIR_TRAFFIC: { carId: string; weight: number; from: string }[] = PAIRS
  .filter((pair) => pair.isOn)
  .map((pair) => ({ carId: pair.row.id, weight: pair.licensed * SHARE_PER_CAR, from: pair.from }));

/**
 * The traffic weight batch 14's pairs take off a generic car.
 * @param genericId the generic car's roster id
 * @returns the weight
 */
export const batch14PairShare = (genericId: string): number => BATCH14_PAIR_TRAFFIC
  .filter((car) => car.from === genericId).reduce((sum, car) => sum + car.weight, 0);
