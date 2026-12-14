// roadrows14.ts - CAR BATCH 14's ROAD VERSIONS' ROWS (roadversions.ts PAIRS, roadrows.ts takes
// them): the Vaxhaul Mantah 400 and the Pugoat 206 XS, each the road car of a race car (the race
// rows are in newcars21.ts): the same id and body (its painter), its road figures, a road livery
// (its stock paint; no number, no stripes). EST marks the estimates. The Xsarah and the Pollo
// keep their roster rows as their road cars.
import type { RosterRow } from './cars.ts';
import { FIX } from './core/fixes.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';

// Opel Manta 400 road car (1983-84, 245 built for the Group B homologation, five-speed manual,
// RWD; the brief's figures, no page opened): the 2.4 L 16-valve four ahead of the cabin, ~106 kW
// (EST), ~1,000 kg (EST), 4,400 x 1,700 mm (EST: the widened body), wheelbase 2,518; the
// brief gave no top speed or 0-100: 200 km/h and 7.5 s are ESTs. EST: every other number - the
// torque (220 Nm at 4,000-5,000), the 54 / 46 split, the 1.44 track, 205/55 R15, the 6,500 limit,
// the ratios (3.32 / 2.00 / 1.40 / 1.00 / 0.85) and the final drive (set for 200 km/h), Cd 0.34
// x 1.9 m^2, the CG, the springs; no aids. Its UK traffic count is an EST (40). The rally build
// is its Group B row (newcars21.ts).
const MANTA400_ROAD: RosterRow = {
  id: 'vaxhaul-manta400', name: 'Vaxhaul Mantah 400', kind: 'manta400', cls: 'road',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.48, rideH: 0.12, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1000, lf: 1.1583, lr: 1.3597, len: 4.4, wid: 1.7,
  trackWidth: 1.44,
  tyreWidth: 0.205, wheelR: tyreR(205, 55, 15),
  drive: 0, brakeBiasF: 0.62, caF: 80000, caR: 66000, mu: 1.15,
  curve: realCurve({ idle: 900, low: 0.6, nm: 220, nmFrom: 4000, nmTo: 5000,
    kw: 106, kwAt: 5200, redline: 6500 }),
  redline: 6500, upshiftRpm: 6200, downshiftRpm: 3400, idleRpm: 900,
  gears: [3.32, 2, 1.4, 1, 0.85], finalDrive: 2.97,
  dragC: dragOf(0.4, 1.95),
  susF: 1.6, susZ: 0.36,
  paint: '#eceeea', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Peugeot 206 1.6 16V 110 (1998-2009, three-door, five-speed manual, FWD; the brief's ~80 kW and
// ~1,030 kg, no page opened): the 1,587 cc 16-valve four across the nose. EST: the size (3,835 x
// 1,652 mm, wheelbase 2,442), the torque (147 Nm at 3,500-4,500), the 62 / 38 split, the 1.435 /
// 1.430 track, 185/55 R15, the 6,500 limit, the ratios (3.42 / 1.81 / 1.28 / 0.97 / 0.76) and
// the final drive (set for 192 km/h), 192 km/h and 0-100 10.3 s, Cd 0.33 x 1.95 m^2, the CG,
// the springs; ABS, no stability control. Its UK traffic count is an EST (25,000). The rally
// build is its 206 S1600 row (newcars21.ts).
const P206_ROAD: RosterRow = {
  id: 'pugoat-206', name: 'Pugoat 206 XS', kind: 'p206', cls: 'road',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.52, rideH: 0.14, cyl: 4,
  aids: { abs: true, tcs: false },
  mass: 1030, lf: 0.928, lr: 1.514, len: 3.835, wid: 1.652,
  trackWidth: 1.435, trackR: 1.43,
  tyreWidth: 0.185, wheelR: tyreR(185, 55, 15),
  drive: 1, brakeBiasF: 0.68, caF: 82000, caR: 68000, mu: 1.08,
  curve: realCurve({ idle: 800, low: 0.6, nm: 147, nmFrom: 3500, nmTo: 4500,
    kw: 80, kwAt: 5800, redline: 6500 }),
  redline: 6500, upshiftRpm: 6200, downshiftRpm: 2700, idleRpm: 800,
  gears: [3.42, 1.81, 1.28, 0.97, 0.76], finalDrive: 3.72,
  dragC: dragOf(0.31, 1.9),
  susF: 1.4, susZ: 0.4,
  paint: '#2b6cb8', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

/** Batch 14's road rows. */
export const BATCH14_ROAD_ROWS: RosterRow[] = [MANTA400_ROAD, P206_ROAD];

// each road version's tyres as drawn (m: front and rear widths, the diameter, the rim)
export const BATCH14_ROAD_TYRE: Record<string,
  { wF: number; wR: number; dia: number; rim: number }> = {
  'vaxhaul-manta400': { wF: 0.205, wR: 0.205, dia: 0.6065, rim: 0.381 },
  'pugoat-206': { wF: 0.185, wR: 0.185, dia: 0.5845, rim: 0.381 },
  // the roster cars that gain a race build: their road tyres as the roster draws them
  ...(FIX.xsarakit ? { 'citrone-xsarah': { wF: 0.195, wR: 0.195, dia: 0.5955, rim: 0.381 } } : {}),
  ...(FIX.polorx ? { 'pollo-6r': { wF: 0.175, wR: 0.175, dia: 0.601, rim: 0.356 } } : {}),
};
