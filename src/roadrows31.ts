// roadrows31.ts - CAR BATCH 19 CHUNK 5's ROAD TWINS (roadversions.ts PAIRS, roadrows.ts takes
// them): the three road cars of the club rally cars in newcars31.ts - the Pugoat 107, the Citrone
// See1 and the Renolt Twingo I 1.2: the same id and body (its painter), its road figures, a road
// livery (its stock paint; no number, no stripes). READ = taken from a page opened for this chunk;
// RECALL = general knowledge; EST = an estimate, as each comment says.
import type { RosterRow } from './cars.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';

// Peugeot 107 1.0 (2005-14, the 1KR-FE 998 cc three, five-speed manual, FWD): 69 PS (50.7 kW) at
// 6,000 (READ, the 107 page); RECALL: 93 Nm at 3,600, 805 kg, 3,430 x 1,630 mm, wheelbase 2,340,
// tracks 1,420 / 1,410, 155/65 R14, 157 km/h, 0-100 13.5 s, ABS. EST: the 6,500 limit, the Aygo's
// ratios (3.545 / 1.913 / 1.31 / 0.973 / 0.804) and final drive 4.09 (the same engine and box),
// Cd 0.37 x 1.9 m^2, 62 / 38.
const ROAD_107: RosterRow = {
  id: 'pugoat-107', name: 'Pugoat 107 1.0', kind: 'pugoat107', cls: 'road', maker: 'pugoat',
  rimIn: 14,   // its real rim, inches (what tyres fit)
  cg: 0.52, rideH: 0.14, cyl: 3,
  aids: { abs: true, tcs: false },
  mass: 805, lf: 0.889, lr: 1.451, len: 3.43, wid: 1.63, trackWidth: 1.415,
  tyreWidth: 0.155, wheelR: tyreR(155, 65, 14),
  drive: 1.0, brakeBiasF: 0.66, caF: 66000, caR: 54000, mu: 1.05,
  curve: realCurve({ idle: 900, low: 0.55, nm: 93, nmFrom: 3000, nmTo: 4200,
    kw: 50.7, kwAt: 6000, redline: 6500 }),
  redline: 6500, upshiftRpm: 6200, downshiftRpm: 3200, idleRpm: 900,
  gears: [3.545, 1.913, 1.31, 0.973, 0.804], finalDrive: 4.09, dragC: dragOf(0.37, 1.9),
  susF: 1.5, susZ: 0.36,
  paint: '#2b6cb8', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Citroen C1 1.0 (2005-14, the 1KR-FE 998 cc three, five-speed manual, FWD): 68 PS (50 kW) at
// 6,000 (READ, the C1 page), 830 kg minimum kerb and 3,435 mm long (READ, a spec sheet); RECALL:
// 93 Nm at 3,600, 1,615 mm wide, wheelbase 2,340, tracks 1,420 / 1,410, 155/65 R14, 160 km/h,
// 0-100 14.2 s, ABS. EST: the 6,500 limit, the Aygo's ratios and final drive, Cd 0.37 x 1.9 m^2,
// 62 / 38.
const ROAD_C1: RosterRow = {
  id: 'citrone-c1', name: 'Citrone See1 1.0', kind: 'c1', cls: 'road', maker: 'citrone',
  rimIn: 14,   // its real rim, inches (what tyres fit)
  cg: 0.52, rideH: 0.14, cyl: 3,
  aids: { abs: true, tcs: false },
  mass: 830, lf: 0.889, lr: 1.451, len: 3.435, wid: 1.615, trackWidth: 1.415,
  tyreWidth: 0.155, wheelR: tyreR(155, 65, 14),
  drive: 1.0, brakeBiasF: 0.66, caF: 66000, caR: 54000, mu: 1.05,
  curve: realCurve({ idle: 900, low: 0.55, nm: 93, nmFrom: 3000, nmTo: 4200,
    kw: 50, kwAt: 6000, redline: 6500 }),
  redline: 6500, upshiftRpm: 6200, downshiftRpm: 3200, idleRpm: 900,
  gears: [3.545, 1.913, 1.31, 0.973, 0.804], finalDrive: 4.09, dragC: dragOf(0.37, 1.9),
  susF: 1.5, susZ: 0.36,
  paint: '#d9531e', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Renault Twingo 1.2 (Twingo I, 1993-2007, the D7F 1,149 cc four, five-speed manual, FWD): 58 PS
// (43 kW) at 5,250 and 855 kg (READ, a spec database); RECALL: 93 Nm at 2,500, 3,430 x 1,630 mm,
// wheelbase 2,345, tracks 1,410 / 1,390, 145/70 R13, 150 km/h, 0-100 14.7 s, no ABS. EST: the
// 6,000 limit, the five ratios (3.73 / 2.05 / 1.32 / 0.97 / 0.76) and the 4.4 final drive, Cd
// 0.35 x 1.95 m^2, 62 / 38.
const ROAD_TWINGO1: RosterRow = {
  id: 'renolt-twingo1', name: 'Renolt Twingo 1.2', kind: 'twingo1', cls: 'road', maker: 'renolt',
  rimIn: 13,   // its real rim, inches (what tyres fit)
  cg: 0.53, rideH: 0.15, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 855, lf: 0.891, lr: 1.454, len: 3.43, wid: 1.63, trackWidth: 1.4,
  tyreWidth: 0.145, wheelR: tyreR(145, 70, 13),
  drive: 1.0, brakeBiasF: 0.66, caF: 62000, caR: 52000, mu: 1.02,
  curve: realCurve({ idle: 850, low: 0.55, nm: 93, nmFrom: 2500, nmTo: 3500,
    kw: 43, kwAt: 5250, redline: 6000 }),
  redline: 6000, upshiftRpm: 5700, downshiftRpm: 2900, idleRpm: 850,
  gears: [3.73, 2.05, 1.32, 0.97, 0.76], finalDrive: 4.4, dragC: dragOf(0.35, 1.95),
  susF: 1.4, susZ: 0.4,
  paint: '#d9a000', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

/** Batch 19 chunk 5's road rows. */
export const BATCH19_ROAD_ROWS: RosterRow[] = [ROAD_107, ROAD_C1, ROAD_TWINGO1];

/** The road twins' tyres as drawn (m: front and rear widths, the diameter, the rim). */
export const BATCH19_ROAD_TYRE: Record<string, { wF: number; wR: number; dia: number;
  rim: number }> = {
  'pugoat-107': { wF: 0.155, wR: 0.155, dia: 0.557, rim: 0.356 },
  'citrone-c1': { wF: 0.155, wR: 0.155, dia: 0.557, rim: 0.356 },
  'renolt-twingo1': { wF: 0.145, wR: 0.145, dia: 0.533, rim: 0.33 },
};
