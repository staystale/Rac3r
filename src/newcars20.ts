// newcars20.ts - CAR BATCH 14, THE PLAIN ROAD CARS (the pairs are newcars21.ts): the Kiya Pickanto
// 1.0 (a learner car for the planned Test Centre) in the Hatch up to 1.2 L, the Fyat Tipo SW 1.6
// MultiJet in the Estate 1.5-1.6 L, the Ordi Aye3 1.8T in the Hatch 1.7-1.9 L and the Ordi
// Arr-Ess2 Avant in the Estate over 2.0 L. Each behind its own switch (core/fixes.ts) until the
// owner passes it; every one in the UK traffic at its share (SHARE_PER_CAR; the counts are ESTs).
// The figures are published ones where a page gave them (each row's comment names it); every
// number marked EST is a guess and says why. The names are PROPOSED (NOTES.md register).
import type { RosterRow } from './cars.ts';
import { FIX } from './core/fixes.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';

// a share of the traffic for each licensed car: the Fiester's 0.46 for its 1,270,805
const SHARE_PER_CAR = 0.46 / 1270805;

// Kia Picanto TA 1.0 (2011-17, five-door, five-speed manual, FWD; the maker's and auto-data.net's
// 1.0 MPI sheets, recalled and not reopened): the 998 cc three across the nose, 51 kW (69 PS) at
// 6,200 and 95 Nm at 3,500; about 860 kg; 3,595 x 1,595 mm, wheelbase 2,385; 161 km/h, 0-100 14.3
// s. EST (no page opened for any of it): every figure above to the page's rounding, the 62 / 38
// split, the 1.40 track, 165/60 R14, the 6,600 limit, the ratios (3.55 / 1.90 / 1.19 / 0.88 /
// 0.71) and the final drive (set for 161 km/h), Cd 0.33 x 1.95 m^2, the CG, the springs; ABS, no
// stability control on the base car. The learner car of the planned Test Centre. Its UK traffic
// count is an EST (120,000).
const PICKANTO: RosterRow = {
  id: 'kiya-pickanto', name: 'Kiya Pickanto 1.0', kind: 'pickanto', cls: 'road',
  rimIn: 14,   // its real rim, inches (what tyres fit)
  cg: 0.55, rideH: 0.15, cyl: 3,
  aids: { abs: true, tcs: false },
  mass: 860, lf: 0.9063, lr: 1.4787, len: 3.595, wid: 1.595,
  trackWidth: 1.4,
  tyreWidth: 0.165, wheelR: tyreR(165, 60, 14),
  drive: 1, brakeBiasF: 0.68, caF: 69000, caR: 57000, mu: 1,
  curve: realCurve({ idle: 800, low: 0.7, nm: 95, nmFrom: 3500, nmTo: 4500,
    kw: 51, kwAt: 6200, redline: 6600 }),
  redline: 6600, upshiftRpm: 6300, downshiftRpm: 2500, idleRpm: 800,
  gears: [3.55, 1.9, 1.19, 0.88, 0.71], finalDrive: 4.81,
  dragC: dragOf(0.33, 1.95),
  susF: 1.3, susZ: 0.4,
  paint: '#c8102e', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Fiat Tipo Station Wagon 1.6 MultiJet 120 (2016-, six-speed manual, FWD; the maker's and
// auto-data.net's sheets, recalled and not reopened): the 1,598 cc diesel four across the nose,
// 88 kW (120 PS) at 3,750 and 320 Nm at 1,750; 4,571 x 1,792 mm, wheelbase 2,638; 200 km/h,
// 0-100 10.3 s. EST: the kerb weight (1,345 kg, the brief's), the 60 / 40 split, the 1.545 /
// 1.548 track, 205/55 R16, the 2,500 end of the torque's band, the 4,800 limit, the ratios (3.909
// / 2.158 / 1.345 / 0.976 / 0.755 / 0.62) and the final drive (set for 200 km/h), Cd 0.31 x 2.2
// m^2, the CG, the springs; ABS and ESP fitted. The turbo's spool as the other modern diesels'
// (physics/turbo.ts). Its UK traffic count is an EST (14,000).
const TIPOSW: RosterRow = {
  id: 'fyat-tiposw', name: 'Fyat Tipo SW', kind: 'tiposw', cls: 'road',
  rimIn: 16,   // its real rim, inches (what tyres fit)
  cg: 0.55, rideH: 0.14, cyl: 4,
  aids: { abs: true, tcs: true },
  mass: 1345, lf: 1.0552, lr: 1.5828, len: 4.571, wid: 1.792,
  trackWidth: 1.545, trackR: 1.548,
  tyreWidth: 0.205, wheelR: tyreR(205, 55, 16),
  drive: 1, brakeBiasF: 0.68, caF: 108000, caR: 89000, mu: 1.1,
  curve: realCurve({ idle: 850, low: 0.55, nm: 320, nmFrom: 1750, nmTo: 2500,
    kw: 88, kwAt: 3750, redline: 4800 }),
  redline: 4800, upshiftRpm: 4400, downshiftRpm: 1600, idleRpm: 850,
  gears: [3.909, 2.158, 1.345, 0.976, 0.755, 0.62], finalDrive: 3.06,
  dragC: dragOf(0.3, 2.1),
  susF: 1.5, susZ: 0.38,
  paint: '#7c8087', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Audi A3 (8L, 1996-2003, three-door, five-speed manual, FWD) 1.8 T 150 PS (the maker's and
// auto-data.net's sheets, recalled and not reopened): the 1,781 cc 20-valve turbo four across the
// nose, 110 kW (150 PS) at 5,700 and 210 Nm at 1,750-4,600; about 1,200 kg; 4,152 x 1,735 mm,
// wheelbase 2,513, track 1,513 / 1,497; 216 km/h, 0-100 8.4 s. EST: the 61 / 39 split, 205/55
// R16, the 6,500 limit, the ratios (3.78 / 2.12 / 1.36 / 1.03 / 0.82) and the final drive (set for
// 216 km/h), Cd 0.32 x 2.05 m^2, the CG, the springs; ABS, no stability control. The turbo's
// spool (0.7 s, a 1990s KKK K03) and its UK traffic count (9,000) are ESTs.
const A3T: RosterRow = {
  id: 'ordi-aye3', name: 'Ordi Aye3 1.8T', kind: 'a3t', cls: 'road',
  rimIn: 16,   // its real rim, inches (what tyres fit)
  cg: 0.53, rideH: 0.13, cyl: 4,
  aids: { abs: true, tcs: false },
  mass: 1200, lf: 0.9801, lr: 1.5329, len: 4.152, wid: 1.735,
  trackWidth: 1.513, trackR: 1.497,
  tyreWidth: 0.205, wheelR: tyreR(205, 55, 16),
  drive: 1, brakeBiasF: 0.66, caF: 96000, caR: 79000, mu: 1.15,
  curve: realCurve({ idle: 850, low: 0.55, nm: 210, nmFrom: 1750, nmTo: 4600,
    kw: 110, kwAt: 5700, redline: 6500 }),
  redline: 6500, upshiftRpm: 6200, downshiftRpm: 2800, idleRpm: 850,
  gears: [3.78, 2.12, 1.36, 1.03, 0.82], finalDrive: 3.26,
  dragC: dragOf(0.31, 2),
  susF: 1.5, susZ: 0.38,
  paint: '#c9ccd4', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Audi RS2 Avant (1994-95, 2,891 built, six-speed manual, quattro four-wheel drive with a Torsen
// centre differential; the Porsche-built estate; en.wikipedia.org/wiki/Audi_RS2_Avant, recalled and
// not reopened): the 2,226 cc 20-valve turbo five ahead of the front axle, 232 kW (315 PS) at
// 6,500 and 410 Nm at 3,000-5,000; 1,595 kg; 262 km/h limited, 0-100 4.8 s. EST (no page opened):
// the size (4,490 x 1,730 mm, wheelbase 2,610), the 1.46 track, the 61 / 39 split, 245/40 R17,
// the 7,000 limit, the ratios (3.50 / 2.00 / 1.40 / 1.10 / 0.88 / 0.72) and the final drive (set
// for 262 km/h), Cd 0.33 x 2.1 m^2, the CG, the springs; ABS, no stability control; the
// turbo's spool (0.7 s, a 1990s KKK K26) and its UK traffic count (40). The drive 0.5 as the RS4's.
const RS2: RosterRow = {
  id: 'ordi-arrs2avant', name: 'Ordi Arr-Ess2 Avant', kind: 'rs2', cls: 'road',
  rimIn: 17,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.11, cyl: 5,
  aids: { abs: true, tcs: false },
  mass: 1595, lf: 1.0179, lr: 1.5921, len: 4.49, wid: 1.73,
  trackWidth: 1.46,
  tyreWidth: 0.245, wheelR: tyreR(245, 40, 17),
  drive: 0.5, brakeBiasF: 0.62, caF: 128000, caR: 105000, mu: 1.2,
  curve: realCurve({ idle: 850, low: 0.5, nm: 410, nmFrom: 3000, nmTo: 5000,
    kw: 232, kwAt: 6500, redline: 7000 }),
  redline: 7000, upshiftRpm: 6700, downshiftRpm: 3800, idleRpm: 850,
  gears: [3.5, 2, 1.4, 1.1, 0.88, 0.72], finalDrive: 3.47,
  dragC: dragOf(0.33, 2.1),
  susF: 1.9, susZ: 0.32,
  paint: '#1f3a7a', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

/** One batch-14 car: its row, its switch, its UK licensed count, the generic car it comes off. */
interface Batch14Car { row: RosterRow; isOn: boolean; licensed: number; from: string }

// the licensed counts are ESTs (no page opened): the Picanto 120,000, the Tipo SW 14,000, the A3
// 8L 9,000 and the RS2 40
const CARS: Batch14Car[] = [
  { row: PICKANTO, isOn: FIX.pickanto, licensed: 120000, from: 'hatch-fwd' },
  { row: TIPOSW, isOn: FIX.tiposw, licensed: 14000, from: 'estate-4x4' },
  { row: A3T, isOn: FIX.a3t, licensed: 9000, from: 'hatch-fwd' },
  { row: RS2, isOn: FIX.rs2avant, licensed: 40, from: 'estate-4x4' },
];

/** Car batch 14's plain road cars that are switched on (newcars.ts NEW_CARS takes them). */
export const BATCH14_CARS: RosterRow[] = CARS.filter((car) => car.isOn).map((car) => car.row);

/** Batch 14's traffic weights (ai/trafficCtx.ts VEH), each off its generic car's. */
export const BATCH14_TRAFFIC: { carId: string; weight: number; from: string }[] = CARS
  .filter((car) => car.isOn && car.licensed > 0)
  .map((car) => ({ carId: car.row.id, weight: car.licensed * SHARE_PER_CAR, from: car.from }));

/**
 * The traffic weight batch 14 takes off a generic car.
 * @param genericId the generic car's roster id
 * @returns the weight
 */
export const batch14Share = (genericId: string): number => BATCH14_TRAFFIC
  .filter((car) => car.from === genericId).reduce((sum, car) => sum + car.weight, 0);
