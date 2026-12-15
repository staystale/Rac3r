// roadrows17.ts - CAR BATCH 17's ROAD VERSION'S ROW (roadversions.ts PAIRS, roadrows.ts takes it):
// the Renolt Twingo RS 133, the road car of the Twingo R2 (newcars25.ts): the same id and body, the
// road figures, a road livery. The Fiester and the Passatt keep their roster rows as their road
// cars (their road tyres as drawn are below). EST marks the estimates.
import type { RosterRow } from './cars.ts';
import { FIX } from './core/fixes.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';

// Renault Twingo II RS 133 (2008-12, the K4M 1.6 16V, five-speed manual, FWD; the brief's 98 kW,
// ~1,050 kg, 0-100 ~8.7 s, ~200 km/h): the 1,598 cc four across the nose, 98 kW (133 PS) at
// 6,750. EST: the torque (160 Nm at 4,400-5,500), the 7,200 limit, the ratios (3.73 / 2.05 / 1.39
// / 1.09 / 0.85) and the 4.1 final drive (set for ~200 km/h), 3,606 x 1,688 mm, wheelbase 2,367,
// the 1.46 track, 195/45 R16, Cd 0.34 x 1.95 m^2, 62 / 38, the CG, the springs; ABS and ESP.
const TWINGO_ROAD: RosterRow = {
  id: 'renolt-twingo', name: 'Renolt Twingo RS 133', kind: 'twingo', cls: 'road',
  rimIn: 16,   // its real rim, inches (what tyres fit)
  cg: 0.52, rideH: 0.13, cyl: 4,
  aids: { abs: true, tcs: true },
  mass: 1050, lf: 0.8995, lr: 1.4675, len: 3.606, wid: 1.688,
  trackWidth: 1.46,
  tyreWidth: 0.195, wheelR: tyreR(195, 45, 16),
  drive: 1, brakeBiasF: 0.68, caF: 84000, caR: 69000, mu: 1.12,
  curve: realCurve({ idle: 850, low: 0.7, nm: 160, nmFrom: 4400, nmTo: 5500,
    kw: 98, kwAt: 6750, redline: 7200 }),
  redline: 7200, upshiftRpm: 6900, downshiftRpm: 3000, idleRpm: 850,
  gears: [3.73, 2.05, 1.39, 1.09, 0.85], finalDrive: 4.1,
  dragC: dragOf(0.34, 1.95),
  susF: 1.4, susZ: 0.4,
  paint: '#e8c42a', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

/** Batch 17's road rows. */
export const BATCH17_ROAD_ROWS: RosterRow[] = [TWINGO_ROAD];

type Tyre = { wF: number; wR: number; dia: number; rim: number };

/** Each road version's tyres as drawn (m: front and rear widths, the diameter, the rim). */
export const BATCH17_ROAD_TYRE: Record<string, Tyre> = {
  ...(FIX.twingo ? { 'renolt-twingo': { wF: 0.195, wR: 0.195, dia: 0.5819, rim: 0.406 } } : {}),
  // the roster car that gains a Rally4 build: its road tyres as the roster draws them
  ...(FIX.fiestar4 ? { 'fiester-mk7': { wF: 0.195, wR: 0.195, dia: 0.576, rim: 0.381 } } : {}),
};
