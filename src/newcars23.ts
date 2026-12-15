// newcars23.ts - CAR BATCH 16, THE DRIFT CARS: eight Drift Pro builds, each the race row of a road
// car (one car, one id: the road row in the roster and the race row reached by levels, as batches
// 14 and 15: carlevels.ts rallyLevels, rallyBuildSpec) into the Drift Pro class. FIVE are new road
// cars with their own pair (roadrows16.ts): the Nissun Sylvya S13 (the roster's old drift car,
// its id drift-s13 kept: with ?s13road off the row below IS the car, as before), the Nissun
// Sylvya S15 Spek-Arr, the Madza RX-Sevven, the Toyoter Chasah Tourer Vee and the Nissun Skylane
// 25GT-T; THREE are race rows on roster road cars (the Toyoter Soopra, the Nissun 350Zed and the
// BMV Em3). Each behind its own switch (core/fixes.ts). The figures are the brief's where no page
// was opened; every number marked EST is a guess and says why. All eight carry the S13 drift
// car's drift kit (its lock, its softer rear axle, its yaw inertia, no aids); the final drives
// are set for each road car's own tyre radius (the physics keeps it) so the top gear tops out at
// ~250-265 km/h at the race engine's limit. The names are in the NOTES.md register.
import type { Curve, RosterRow } from './cars.ts';
import { realCurve } from './realcars.ts';
import { roadOr } from './roadrows.ts';
import { FIX } from './core/fixes.ts';

// a share of the traffic for each licensed car: the Fiester's 0.46 for its 1,270,805
const SHARE_PER_CAR = 0.46 / 1270805;

/** The S13 drift car's torque curve (445 kW at ~7,000 rpm): the roster's own, moved here. */
export const CURVE_DRIFT: Curve = [[1200, 344], [2500, 579], [3500, 724], [4500, 751],
  [5500, 724], [6500, 652], [7800, 543]];

// Nissan Silvia S13 PRO DRIFT build (the roster's old drift car, its row unchanged): a big-turbo
// 2-litre, RWD, a welded diff, ANGLE KIT (steerMax 0.85 rad = 49 deg of lock; the road cars 0.56),
// a softer rear axle (caR < caF) so it breaks loose and holds angle.
export const DRIFT_S13: RosterRow = {
  id: 'drift-s13', name: 'Nissun Sylvya S13 D', kind: 'drift', cls: 'drift',
  rimIn: 17,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.11, steerMax: 0.85,
  aids: { abs: false, tcs: false },
  mass: 1220, lf: 1.23, lr: 1.25, len: 4.52, wid: 1.69,
  drive: 0.0, brakeBiasF: 0.65, caF: 116000, caR: 98000, mu: 1.37,
  curve: CURVE_DRIFT, redline: 7800, upshiftRpm: 7400, downshiftRpm: 3500,
  gears: [3.32, 1.9, 1.31, 1.0, 0.75], finalDrive: 4.6, dragC: 0.42, izzK: 2.6,
  paint: '#f0f0ea', trim: '#e86fa8', glass: '#2a2f38', rim: '#c9a227',
};

// the drift kit every row below shares with the S13 (the figures of its row): 49 deg of lock, the
// softer rear axle (the front's 95 N/rad per kg and the rear's 80), the grip, the yaw inertia, the
// close five-speed set, the drag; no aids, no downforce
const KIT = { steerMax: 0.85, mu: 1.37, izzK: 2.6, brakeBiasF: 0.65, drive: 0,
  gears: [3.32, 1.9, 1.31, 1.0, 0.75], dragC: 0.42, cg: 0.5, rideH: 0.11,
  aids: { abs: false, tcs: false } };
const stiff = (mass: number) => ({ caF: Math.round(mass * 95 / 1000) * 1000,
  caR: Math.round(mass * 80 / 1000) * 1000 });

// Nissan Silvia S15 Spec-R DRIFT (the brief: 2.0 turbo built to ~400 kW, ~1,150 kg): the road
// car's body and wheelbase (2,525). EST: every number - the power's 7,200 rpm and the 7,800
// limit, the torque (560 Nm at 4,500-6,000), the 4.86 final (set for 255 km/h on the road car's
// 205/55 R16), the kit's lock, rear axle, yaw inertia and drag (the S13 drift car's).
const S15_DRIFT: RosterRow = {
  id: 'sylvya-s15', name: 'Nissun Sylvya S15 Spek-Arr D', kind: 'sylvya15', cls: 'drift',
  rimIn: 17, ...KIT, ...stiff(1150),
  mass: 1150, lf: 1.1615, lr: 1.3635, len: 4.445, wid: 1.695,
  curve: realCurve({ idle: 1300, low: 0.5, nm: 560, nmFrom: 4500, nmTo: 6000,
    kw: 400, kwAt: 7200, redline: 7800 }),
  redline: 7800, upshiftRpm: 7400, downshiftRpm: 3500, finalDrive: 4.86,
  paint: '#f0f0ea', trim: '#2f9fd8', glass: '#2a2f38', rim: '#c9a227',
};

// Mazda RX-7 FD3S DRIFT (the brief: a built 13B twin turbo, ~330 kW, ~1,200 kg, 50 / 50): the
// road car's body and wheelbase (2,425). EST: every number - the power's 7,500 rpm and the 8,200
// limit (the rotary revs), the torque (470 Nm at 4,500-6,200), the 5.21 final (set for 250 km/h
// on the road car's 225/50 R16).
const RX7_DRIFT: RosterRow = {
  id: 'madza-rx7', name: 'Madza RX-Sevven D', kind: 'rx7', cls: 'drift',
  rimIn: 17, ...KIT, ...stiff(1200),
  mass: 1200, lf: 1.2125, lr: 1.2125, len: 4.28, wid: 1.76,
  curve: realCurve({ idle: 1300, low: 0.5, nm: 470, nmFrom: 4500, nmTo: 6200,
    kw: 330, kwAt: 7500, redline: 8200 }),
  redline: 8200, upshiftRpm: 7800, downshiftRpm: 3600, finalDrive: 5.21,
  paint: '#f0f0ea', trim: '#e0603a', glass: '#2a2f38', rim: '#c9a227',
};

// Toyota Chaser JZX100 DRIFT (the brief: the 1JZ-GTE built to ~350 kW, ~1,380 kg): the road
// saloon's body and wheelbase (2,700). EST: every number - the power's 6,800 rpm and the 7,600
// limit, the torque (580 Nm at 4,200-5,600), the 4.83 final (set for 250 km/h on the road car's
// 205/55 R16).
const CHASER_DRIFT: RosterRow = {
  id: 'toyoter-chasah', name: 'Toyoter Chasah Tourer Vee D', kind: 'chaser', cls: 'drift',
  rimIn: 17, ...KIT, ...stiff(1380),
  mass: 1380, lf: 1.269, lr: 1.431, len: 4.73, wid: 1.76,
  curve: realCurve({ idle: 1300, low: 0.5, nm: 580, nmFrom: 4200, nmTo: 5600,
    kw: 350, kwAt: 6800, redline: 7600 }),
  redline: 7600, upshiftRpm: 7200, downshiftRpm: 3400, finalDrive: 4.83,
  paint: '#f0f0ea', trim: '#8a4fd0', glass: '#2a2f38', rim: '#c9a227',
};

// Nissan Skyline ER34 25GT-T DRIFT (the brief: the RB25DET built to ~380 kW, ~1,250 kg, RWD): the
// road coupe's body and wheelbase (2,665). EST: every number - the power's 7,000 rpm and the
// 7,800 limit, the torque (540 Nm at 4,500-6,200), the 4.78 final (set for 255 km/h on the road
// car's 215/50 R16).
const SKYLINE_DRIFT: RosterRow = {
  id: 'nissun-skylane', name: 'Nissun Skylane 25GT-T D', kind: 'skyline25', cls: 'drift',
  rimIn: 17, ...KIT, ...stiff(1250),
  mass: 1250, lf: 1.2259, lr: 1.4391, len: 4.6, wid: 1.72,
  curve: realCurve({ idle: 1300, low: 0.5, nm: 540, nmFrom: 4500, nmTo: 6200,
    kw: 380, kwAt: 7000, redline: 7800 }),
  redline: 7800, upshiftRpm: 7400, downshiftRpm: 3500, finalDrive: 4.78,
  paint: '#f0f0ea', trim: '#1d3f9a', glass: '#2a2f38', rim: '#c9a227',
};

// Toyota Supra A80 DRIFT (the brief: the 2JZ with a big turbo, ~450 kW, 1,350 kg): the roster
// road car's own body and wheelbase. EST: every number - the power's 6,800 rpm and the 7,600
// limit, the torque (680 Nm at 4,500-6,000), the 4.6 final (set for 265 km/h on the road car's
// 245/42 R17).
const SUPRA_DRIFT: RosterRow = {
  id: 'toyoter-soopra', name: 'Toyoter Soopra Mk4 TT D', kind: 'soopra', cls: 'drift',
  rimIn: 17, ...KIT, ...stiff(1350),
  mass: 1350, lf: 1.1985, lr: 1.3515, len: 4.52, wid: 1.81,
  curve: realCurve({ idle: 1300, low: 0.5, nm: 680, nmFrom: 4500, nmTo: 6000,
    kw: 450, kwAt: 6800, redline: 7600 }),
  redline: 7600, upshiftRpm: 7200, downshiftRpm: 3400, finalDrive: 4.6,
  paint: '#f0f0ea', trim: '#16181d', glass: '#2a2f38', rim: '#c9a227',
};

// Nissan 350Z DRIFT (the brief: the VQ35 built to ~400 kW, 1,350 kg): the roster road car's own
// body and wheelbase. EST: every number - the power's 7,200 rpm and the 7,800 limit, the torque
// (560 Nm at 4,500-6,200), the 5.21 final (set for 255 km/h on the road car's 245/45 R18).
const ZED_DRIFT: RosterRow = {
  id: 'nissun-350zed', name: 'Nissun 350Zed D', kind: 'zed350', cls: 'drift',
  rimIn: 18, ...KIT, ...stiff(1350),
  mass: 1350, lf: 1.2455, lr: 1.4045, len: 4.31, wid: 1.816,
  curve: realCurve({ idle: 1300, low: 0.5, nm: 560, nmFrom: 4500, nmTo: 6200,
    kw: 400, kwAt: 7200, redline: 7800 }),
  redline: 7800, upshiftRpm: 7400, downshiftRpm: 3500, finalDrive: 5.21,
  paint: '#f0f0ea', trim: '#16181d', glass: '#2a2f38', rim: '#c9a227',
};

// BMW M3 E46 DRIFT (the brief: the S54 built to ~290 kW, 1,350 kg): the roster road car's own
// body and wheelbase. EST: every number - the power's 8,000 rpm and the 8,600 limit, the torque
// (380 Nm at 5,000-7,000), the 5.72 final (set for 250 km/h on the road car's 255/40 R18).
const E46_DRIFT: RosterRow = {
  id: 'em3-e46', name: 'BMV Em3 D', kind: 'em3', cls: 'drift',
  rimIn: 18, ...KIT, ...stiff(1350),
  mass: 1350, lf: 1.366, lr: 1.365, len: 4.492, wid: 1.78,
  curve: realCurve({ idle: 1300, low: 0.5, nm: 380, nmFrom: 5000, nmTo: 7000,
    kw: 290, kwAt: 8000, redline: 8600 }),
  redline: 8600, upshiftRpm: 8200, downshiftRpm: 4200, finalDrive: 5.72,
  paint: '#f0f0ea', trim: '#16181d', glass: '#2a2f38', rim: '#c9a227',
};

/** One batch-16 pair: its race row, its switch, its UK licensed count and generic car. */
interface Batch16Pair { row: RosterRow; isOn: boolean; licensed: number; from: string }

// (the UK counts are ESTs: the S13 / S15 / FD3S / ER34 were JDM imports)
const PAIRS: Batch16Pair[] = [
  { row: S15_DRIFT, isOn: FIX.s15, licensed: 600, from: 'hatch-rwd' },
  { row: RX7_DRIFT, isOn: FIX.rx7, licensed: 1500, from: 'hatch-rwd' },
  { row: CHASER_DRIFT, isOn: FIX.chaser, licensed: 150, from: 'saloon-rwd' },
  { row: SKYLINE_DRIFT, isOn: FIX.skyline, licensed: 900, from: 'hatch-rwd' },
];

/** Batch 16's race rows, all of them (carlevels.ts reads a road version's). */
export const BATCH16_RALLY: RosterRow[] = [DRIFT_S13, ...PAIRS.map((pair) => pair.row),
  SUPRA_DRIFT, ZED_DRIFT, E46_DRIFT];

/** Batch 16's new road cars in the roster that are switched on: each its road version. */
export const BATCH16_PAIR_CARS: RosterRow[] = PAIRS.filter((pair) => pair.isOn)
  .map((pair) => roadOr(pair.row));

/** The new pairs' traffic weights (ai/trafficCtx.ts VEH), each off its generic car's. */
export const BATCH16_PAIR_TRAFFIC: { carId: string; weight: number; from: string }[] = PAIRS
  .filter((pair) => pair.isOn)
  .map((pair) => ({ carId: pair.row.id, weight: pair.licensed * SHARE_PER_CAR, from: pair.from }));

/**
 * The traffic weight batch 16's pairs take off a generic car.
 * @param genericId the generic car's roster id
 * @returns the weight
 */
export const batch16PairShare = (genericId: string): number => BATCH16_PAIR_TRAFFIC
  .filter((car) => car.from === genericId).reduce((sum, car) => sum + car.weight, 0);

