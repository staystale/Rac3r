// newcars25.ts - CAR BATCH 17's RACE ROWS (newcars24.ts is the plain new cars): the Renolt Twingo
// R2 (the race build of the new road Twingo RS 133, roadrows17.ts), the Fjord Fiester Rally4 (the
// race build of the roster's Fiester) and the Folksvagon Passatt Folkrace (the race build of the
// roster's Passatt Variant). One car, one id: the road row in the roster and the race row reached
// by levels (carlevels.ts rallyLevels, rallyBuildSpec) into the Rally4 / R2 and Folkrace classes.
// Each behind its own switch (core/fixes.ts). The figures are the brief's; every number marked
// EST is a guess and says why. The final drives are set for each road car's own tyre radius (the
// physics keeps it). The names are PROPOSED (NOTES.md register).
import type { RosterRow } from './cars.ts';
import { FIX } from './core/fixes.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';
import { roadOr } from './roadrows.ts';

// a share of the traffic for each licensed car: the Fiester's 0.46 for its 1,270,805
const SHARE_PER_CAR = 0.46 / 1270805;

// Renault Twingo R2 (the brief: the 1.6 NA ~135 kW, ~1,030 kg, FWD, in Rally4 / R2): the road car
// is the new Twingo RS 133, its race build this row, reached by levels as the Adam R2's. EST:
// every number - the power's 7,000 rpm and the 7,800 limit, the torque (190 Nm at 5,500-6,500),
// the width on its flares (1.72 m), 205/65 R15 gravel tyres, a five-speed sequential (the Adam
// R2's ratios) and the final drive (set for ~190 km/h on the road car's tyre), Cd 0.38 x 1.95
// m^2, 62 / 38, the CG, the grip and springs (the Adam R2's); no aids.
const TWINGO_R2: RosterRow = {
  id: 'renolt-twingo', name: 'Renolt Twingo R2', kind: 'twingo', cls: 'rally',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.17, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1030, lf: 0.8995, lr: 1.4675, len: 3.606, wid: 1.72,
  trackWidth: 1.47,
  tyreWidth: 0.205, wheelR: tyreR(205, 65, 15),
  drive: 1.0, brakeBiasF: 0.65, caF: 95000, caR: 88000, mu: 1.4,
  curve: realCurve({ idle: 1200, low: 0.5, nm: 190, nmFrom: 5500, nmTo: 6500,
    kw: 135, kwAt: 7000, redline: 7800 }),
  redline: 7800, upshiftRpm: 7500, downshiftRpm: 4500, idleRpm: 1200,
  gears: [3.0, 2.15, 1.65, 1.33, 1.1], finalDrive: 4.0,
  dragC: dragOf(0.38, 1.95),
  susF: 1.15, susZ: 0.44,
  paint: '#f0f0ea', trim: '#c8102e', glass: '#2a2f38', rim: '#16181d',
};

// Ford Fiesta Rally4 (the brief: the 1.0 EcoBoost three, turbo, ~153 kW, ~1,090 kg, FWD, in Rally4
// / R2): the road car is the roster's Fiester (its body 3.95 x 1.722 m, wheelbase 2.489), its
// race build this row, reached by levels as the 208 Rally4's. The Fiester's engine-swap path to
// the RX car's engine (carlevels.ts RACE_BUILDS) is kept. EST: every number - the power's 5,500
// rpm and the 6,800 limit, the torque (290 Nm at 3,000-4,500), the width on its flares (1.76 m),
// the 1.50 track, 205/65 R15 gravel tyres, the 208 Rally4's ratios and a final drive set for ~190
// km/h on the road car's tyre, Cd 0.36 x 2.0 m^2, 62 / 38, the CG, the grip and springs (the
// 208 Rally4's); no aids. The turbo's spool is in physics/turbo.ts.
const FIESTER_R4: RosterRow = {
  id: 'fiester-mk7', name: 'Fjord Fiester Rally4', kind: 'fiester7', cls: 'rally',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.17, cyl: 3,
  aids: { abs: false, tcs: false },
  mass: 1090, lf: 0.971, lr: 1.518, len: 3.95, wid: 1.76,
  trackWidth: 1.5,
  tyreWidth: 0.205, wheelR: tyreR(205, 65, 15),
  drive: 1.0, brakeBiasF: 0.65, caF: 100000, caR: 92000, mu: 1.42,
  curve: realCurve({ idle: 1100, low: 0.6, nm: 290, nmFrom: 3000, nmTo: 4500,
    kw: 153, kwAt: 5500, redline: 6800 }),
  redline: 6800, upshiftRpm: 6500, downshiftRpm: 3000, idleRpm: 1100,
  gears: [3.0, 2.15, 1.65, 1.33, 1.1], finalDrive: 3.55,
  dragC: dragOf(0.36, 2.0),
  susF: 1.15, susZ: 0.44,
  paint: '#2a5fb0', trim: '#f0f0ea', glass: '#2a2f38', rim: '#16181d',
};

// Volkswagen Passat B5.5 as a folkrace car (the brief, corrected: a cheap near-stock 2.0, ~85 kW,
// ~1,250 kg with the cage and a stripped interior, FWD): the road
// car is the roster's Passatt Variant, its race build this row, reached by levels as the Volvo
// 240's (no race box: the road car's five speeds). EST: every number - the power's 5,800 rpm and
// the 6,500 limit, the torque (160 Nm at 3,500-4,500), the width (1.74 m), 195/65 R15, the road
// car's ratios and 3.74 final, Cd 0.34 x 2.1 m^2 (the cage and nets), 60 / 40, the CG, the springs
// (the Volvo 740's); no aids.
const PASSATT_FOLK: RosterRow = {
  id: 'folks-passatt20', name: 'Folksvagon Passatt Folkrace', kind: 'passatt', cls: 'rx',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.55, rideH: 0.17, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1250, lf: 1.027, lr: 1.676, len: 4.681, wid: 1.74, trackWidth: 1.5,
  tyreWidth: 0.195, wheelR: tyreR(195, 65, 15),
  drive: 1.0, brakeBiasF: 0.68, caF: 85000, caR: 76000, mu: 1.0,
  curve: realCurve({ idle: 850, low: 0.6, nm: 160, nmFrom: 3500, nmTo: 4500,
    kw: 85, kwAt: 5800, redline: 6500 }),
  redline: 6500, upshiftRpm: 6200, downshiftRpm: 3300, idleRpm: 850,
  gears: [3.78, 2.12, 1.36, 0.97, 0.76], finalDrive: 3.74,
  dragC: dragOf(0.34, 2.1),
  susF: 1.3, susZ: 0.4,
  paint: '#c7b98f', trim: '#16181d', glass: '#2a2f38', rim: '#2a2d34',
};

/** Batch 17's race rows, all of them (carlevels.ts reads a road version's). */
export const BATCH17_RALLY: RosterRow[] = [TWINGO_R2, FIESTER_R4, PASSATT_FOLK];

/** Batch 17's new pair car in the roster while its switch is on: its road version. */
export const BATCH17_PAIR_CARS: RosterRow[] = FIX.twingo ? [roadOr(TWINGO_R2)] : [];

// (the Twingo's UK count is an EST: 8,000)
/** The new pair's traffic weight (ai/trafficCtx.ts VEH), off the generic hatch's. */
export const BATCH17_PAIR_TRAFFIC: { carId: string; weight: number; from: string }[] = FIX.twingo
  ? [{ carId: 'renolt-twingo', weight: 8000 * SHARE_PER_CAR, from: 'hatch-fwd' }] : [];

/**
 * The traffic weight batch 17's pair takes off a generic car.
 * @param genericId the generic car's roster id
 * @returns the weight
 */
export const batch17PairShare = (genericId: string): number => BATCH17_PAIR_TRAFFIC
  .filter((car) => car.from === genericId).reduce((sum, car) => sum + car.weight, 0);
