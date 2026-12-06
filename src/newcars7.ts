// newcars7.ts - CAR BATCH 6 (owner 12-06: "more appropriate vehicles that we need to fill in our
// classes"): road cars for the thin road classes - the saloons, the sports cars, the estates, the
// lightweight, the truck, the bus - each its real specs (kerb weights, no driver, as every road
// car), its own crash parts (carbits.ts), its own painter (render/newcarlooks7.ts) and its real
// share of the traffic (the UK licensed count, against the Fiester's 1,270,805 = 0.46, as batch
// 5), each behind its own switch (core/fixes.ts) until the owner passes it. NO REPEATS: none is
// a second copy of a roster model. EST marks a figure no source gave; the names are PROPOSED.
import type { RosterRow } from './cars.ts';
import { FIX } from './core/fixes.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';

// a share of the traffic for each licensed car: the Fiester's 0.46 for its 1,270,805
const SHARE_PER_CAR = 0.46 / 1270805;

// Vauxhall Cavalier Mk3 2.0 GSi 16v (1989-95; Vauxhall's brochure figures, en.wikipedia
// "Vauxhall Cavalier", period road tests - RECALLED published figures, not re-fetched on 12-06):
// the C20XE 1,998 cc four across the front, 110 kW (150 PS) at 6,000, 196 Nm at 4,800; FWD,
// five-speed; ~1,150 kg (the sheets give 1,150-1,230); 4,520 x 1,690, wheelbase 2,600, tracks
// ~1,430; 195/50 R15; Cd 0.29; 215 km/h (134 mph), 0-60 mph ~7.9 s (0-100 ~8.4 s). EST: the 61 / 39
// split, the 6,700 limit (at most the peak's rpm / 0.88), the ratios and final drive (set to
// ~215 km/h at the limit), the frontal area 1.95 m^2, the springs; no ABS (an option).
const CAVALEER: RosterRow = {
  id: 'vaxhaul-cavaleer', name: 'Vaxhaul Cavaleer GSi', kind: 'cavaleer', cls: 'road',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.14, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1150, lf: 1.014, lr: 1.586, len: 4.52, wid: 1.69, trackWidth: 1.43,
  tyreWidth: 0.195, wheelR: tyreR(195, 50, 15),
  drive: 1.0, brakeBiasF: 0.68, caF: 92000, caR: 80000, mu: 1.05,
  curve: realCurve({ idle: 850, low: 0.65, nm: 196, nmFrom: 4400, nmTo: 5200,
    kw: 110, kwAt: 6000, redline: 6700 }),
  redline: 6700, upshiftRpm: 6400, downshiftRpm: 2900, idleRpm: 850,
  gears: [3.54, 2.05, 1.43, 1.1, 0.88], finalDrive: 3.94, dragC: dragOf(0.29, 1.95),
  susF: 1.5, susZ: 0.4,
  // Vauxhall's Power Red, the black grille and sills (the second colour)
  paint: '#a8192b', trim: '#1c1d22', glass: '#2a2f38', rim: '#c9ccd4',
};


// Ford Mondeo Mk1 2.0 Zetec 16v (1993-96; Ford's brochure, en.wikipedia "Ford Mondeo (first
// generation)", period tests - RECALLED published figures, not re-fetched on 12-06): the 1,988 cc
// Zetec four across the front, 100 kW (136 PS) at 5,600, 178 Nm at 4,000; FWD, five-speed MTX-75;
// ~1,240 kg (the sheets give 1,215-1,260); 4,481 x 1,748, wheelbase 2,705, tracks ~1,490;
// 195/60 R15; Cd 0.31; 203 km/h (126 mph), 0-60 mph ~10.2 s (0-100 ~10.6 s). EST: the 61 / 39
// split, the 6,400 limit (at most the peak's rpm / 0.88 = 6,360), the ratios and final drive,
// the frontal area (2.0 m^2; set toward the 203 km/h if the sourced figure holds it too fast),
// the springs; no ABS (an option on the early cars).
const MONDAYO: RosterRow = {
  id: 'fjord-mondayo', name: 'Fjord Mondayo 2.0', kind: 'mondayo', cls: 'road',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.52, rideH: 0.15, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1240, lf: 1.055, lr: 1.65, len: 4.481, wid: 1.748, trackWidth: 1.49,
  tyreWidth: 0.195, wheelR: tyreR(195, 60, 15),
  drive: 1.0, brakeBiasF: 0.68, caF: 94000, caR: 82000, mu: 1.04,
  curve: realCurve({ idle: 800, low: 0.65, nm: 178, nmFrom: 3600, nmTo: 4600,
    kw: 100, kwAt: 5600, redline: 6350 }),
  redline: 6350, upshiftRpm: 6000, downshiftRpm: 2700, idleRpm: 800,
  gears: [3.58, 2.05, 1.37, 1.03, 0.82], finalDrive: 4.06, dragC: dragOf(0.31, 2.0),
  susF: 1.5, susZ: 0.4,
  // Radiant Red, the grey bumper strips (the second colour)
  paint: '#b3262e', trim: '#4a4d54', glass: '#2a2f38', rim: '#c9ccd4',
};


/** One batch-6 car: its row, its switch, its UK licensed count and the generic car it comes off. */
interface Batch6Car { row: RosterRow; isOn: boolean; licensed: number; from: string }

// the cars, in the order they were built; each its switch (core/fixes.ts)
const BATCH6: Batch6Car[] = [
  { row: CAVALEER, isOn: FIX.cavaleer, licensed: 300, from: 'saloon-rwd' },
  { row: MONDAYO, isOn: FIX.mondayo, licensed: 600, from: 'saloon-rwd' },
];

/** Car batch 6's rows that are switched on (newcars.ts NEW_CARS takes them). */
export const BATCH6_CARS: RosterRow[] = BATCH6.filter((car) => car.isOn).map((car) => car.row);

/** Batch 6's traffic weights (ai/trafficCtx.ts VEH), each off its generic car's. */
export const BATCH6_TRAFFIC: { carId: string; weight: number; from: string }[] = BATCH6
  .filter((car) => car.isOn && car.licensed > 0)
  .map((car) => ({ carId: car.row.id, weight: car.licensed * SHARE_PER_CAR, from: car.from }));

/**
 * The traffic weight batch 6 takes off a generic car.
 * @param genericId the generic car's roster id
 * @returns the weight
 */
export const batch6Share = (genericId: string): number => BATCH6_TRAFFIC
  .filter((car) => car.from === genericId).reduce((sum, car) => sum + car.weight, 0);
