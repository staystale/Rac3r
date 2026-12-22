// newcars16.ts - THE F1 TEAM CARS, PRE-KERS (owner 12-07: "just use some generic major teams ...
// the cars are similar and just have subtle differences ... I don't really want to mess with
// KERS, not yet: keep it pre-KERS"): ten teams' cars of the 2008 season on ONE shared spec, as
// the Next Gen Cup cars are, each differing only by a small fraction of power and grip (about 1 %
// of a lap, first to last) in the order of the 2008 constructors' championship: Ferrari 172
// points, McLaren 151, BMW Sauber 135, Renault 80, Toyota 56, Toro Rosso 39, Red Bull 29,
// Williams 26, Honda 14, Force India 0
// (en.wikipedia.org/wiki/2008_Formula_One_World_Championship; the last two rows from memory). The
// spec (en.wikipedia.org/wiki/Ferrari_F2008): a 2.4 L (2,398 cc) naturally aspirated V8, 785 hp
// (585 kW) at 19,000 rpm, a seven-speed semi-automatic sequential, 605 kg with the driver, BBS
// 13-inch wheels, Bridgestone tyres (grooved: 2008 was the last season of them). EST (not on the
// pages): the torque (300 Nm over 14,000-17,500 rpm), the ratios and the final drive, the 3.1 m
// wheelbase and the 45 / 55 weight split, the size (4.7 m, tracks 1.48 m), the tyres' widths, Cd
// x A and the downforce (85 % of the Formula Won's, a 2008 car having less), the brakes. The
// Formula Won (the 2022 car) is untouched. Passed 12-08 (owner: "f1 teams pass"), the
// switch deleted; the names approved with it (NOTES.md register).
import type { RosterRow } from './cars.ts';
import { dragOf, realCurve } from './realcars.ts';

/** Freeari F1-08: +2 % power, +1.2 % grip on the shared spec. */
const F1TFREEARI: RosterRow = {
  id: 'f1t-freeari', name: 'Freeari F1-08', kind: 'track', cls: 'single', maker: 'freeari',
  rimIn: 13,   // its real rim, inches (what tyres fit)
  cg: 0.36, rideH: 0.07, cyl: 8,
  aids: { abs: false, tcs: false },
  mass: 605, lf: 1.67, lr: 1.43, len: 4.7, wid: 1.4, trackWidth: 1.48, tyreWidth: 0.36,
  drive: 0.0, brakeBiasF: 0.6, caF: 150000, caR: 160000, mu: 1.943,
  curve: realCurve({ idle: 4000, low: 0.6, nm: 300, nmFrom: 14000, nmTo: 17500,
    kw: 596.7, kwAt: 19000, redline: 19000 }),
  redline: 19000, upshiftRpm: 18500, downshiftRpm: 11500, idleRpm: 4000,
  gears: [2.83, 2.17, 1.75, 1.46, 1.25, 1.09, 0.96], finalDrive: 7.4, dragC: dragOf(1.0, 1.1),
  aeroK: 1.4, wheelR: 0.33, downforceF: 1.47, downforceR: 2.12,
  susF: 2.3, susZ: 0.3,
  paint: '#c4161c', trim: '#f0f0f0', glass: '#9aa0ae',
};
/** MacLaren MP-08: +1.6 % power, +1 % grip on the shared spec. */
const F1TMACLAREN: RosterRow = {
  id: 'f1t-maclaren', name: 'Macaren MP-08', kind: 'track', cls: 'single', maker: 'maclaren',
  rimIn: 13,   // its real rim, inches (what tyres fit)
  cg: 0.36, rideH: 0.07, cyl: 8,
  aids: { abs: false, tcs: false },
  mass: 605, lf: 1.67, lr: 1.43, len: 4.7, wid: 1.4, trackWidth: 1.48, tyreWidth: 0.36,
  drive: 0.0, brakeBiasF: 0.6, caF: 150000, caR: 160000, mu: 1.939,
  curve: realCurve({ idle: 4000, low: 0.6, nm: 300, nmFrom: 14000, nmTo: 17500,
    kw: 594.4, kwAt: 19000, redline: 19000 }),
  redline: 19000, upshiftRpm: 18500, downshiftRpm: 11500, idleRpm: 4000,
  gears: [2.83, 2.17, 1.75, 1.46, 1.25, 1.09, 0.96], finalDrive: 7.4, dragC: dragOf(1.0, 1.1),
  aeroK: 1.4, wheelR: 0.33, downforceF: 1.47, downforceR: 2.12,
  susF: 2.3, susZ: 0.3,
  paint: '#c0c4c9', trim: '#c4161c', glass: '#9aa0ae',
};
/** BMV Sowber F-08: +1.2 % power, +0.6 % grip on the shared spec. */
const F1TSOWBER: RosterRow = {
  id: 'f1t-sowber', name: 'BMV Sowber F-08', kind: 'track', cls: 'single', maker: 'bmv',
  rimIn: 13,   // its real rim, inches (what tyres fit)
  cg: 0.36, rideH: 0.07, cyl: 8,
  aids: { abs: false, tcs: false },
  mass: 605, lf: 1.67, lr: 1.43, len: 4.7, wid: 1.4, trackWidth: 1.48, tyreWidth: 0.36,
  drive: 0.0, brakeBiasF: 0.6, caF: 150000, caR: 160000, mu: 1.932,
  curve: realCurve({ idle: 4000, low: 0.6, nm: 300, nmFrom: 14000, nmTo: 17500,
    kw: 592, kwAt: 19000, redline: 19000 }),
  redline: 19000, upshiftRpm: 18500, downshiftRpm: 11500, idleRpm: 4000,
  gears: [2.83, 2.17, 1.75, 1.46, 1.25, 1.09, 0.96], finalDrive: 7.4, dragC: dragOf(1.0, 1.1),
  aeroK: 1.4, wheelR: 0.33, downforceF: 1.47, downforceR: 2.12,
  susF: 2.3, susZ: 0.3,
  paint: '#f0f0f0', trim: '#1f4e9c', glass: '#9aa0ae',
};
/** Renolt R-08: +0.6 % power, +0.2 % grip on the shared spec. */
const F1TRENOLT: RosterRow = {
  id: 'f1t-renolt', name: 'Renolt R-08', kind: 'track', cls: 'single', maker: 'renolt',
  rimIn: 13,   // its real rim, inches (what tyres fit)
  cg: 0.36, rideH: 0.07, cyl: 8,
  aids: { abs: false, tcs: false },
  mass: 605, lf: 1.67, lr: 1.43, len: 4.7, wid: 1.4, trackWidth: 1.48, tyreWidth: 0.36,
  drive: 0.0, brakeBiasF: 0.6, caF: 150000, caR: 160000, mu: 1.924,
  curve: realCurve({ idle: 4000, low: 0.6, nm: 300, nmFrom: 14000, nmTo: 17500,
    kw: 588.5, kwAt: 19000, redline: 19000 }),
  redline: 19000, upshiftRpm: 18500, downshiftRpm: 11500, idleRpm: 4000,
  gears: [2.83, 2.17, 1.75, 1.46, 1.25, 1.09, 0.96], finalDrive: 7.4, dragC: dragOf(1.0, 1.1),
  aeroK: 1.4, wheelR: 0.33, downforceF: 1.47, downforceR: 2.12,
  susF: 2.3, susZ: 0.3,
  paint: '#f2c500', trim: '#1f4e9c', glass: '#9aa0ae',
};
/** Toyoter TF-08: +0 % power, +0 % grip on the shared spec. */
const F1TTOYOTER: RosterRow = {
  id: 'f1t-toyoter', name: 'Toyoter TF-08', kind: 'track', cls: 'single', maker: 'toyoter',
  rimIn: 13,   // its real rim, inches (what tyres fit)
  cg: 0.36, rideH: 0.07, cyl: 8,
  aids: { abs: false, tcs: false },
  mass: 605, lf: 1.67, lr: 1.43, len: 4.7, wid: 1.4, trackWidth: 1.48, tyreWidth: 0.36,
  drive: 0.0, brakeBiasF: 0.6, caF: 150000, caR: 160000, mu: 1.92,
  curve: realCurve({ idle: 4000, low: 0.6, nm: 300, nmFrom: 14000, nmTo: 17500,
    kw: 585, kwAt: 19000, redline: 19000 }),
  redline: 19000, upshiftRpm: 18500, downshiftRpm: 11500, idleRpm: 4000,
  gears: [2.83, 2.17, 1.75, 1.46, 1.25, 1.09, 0.96], finalDrive: 7.4, dragC: dragOf(1.0, 1.1),
  aeroK: 1.4, wheelR: 0.33, downforceF: 1.47, downforceR: 2.12,
  susF: 2.3, susZ: 0.3,
  paint: '#f0f0f0', trim: '#c4161c', glass: '#9aa0ae',
};
/** Toro Rossa STR-08: -0.4 % power, -0.2 % grip on the shared spec. */
const F1TROSSA: RosterRow = {
  id: 'f1t-rossa', name: 'Toro Rossa STR-08', kind: 'track', cls: 'single', maker: 'torrorossa',
  rimIn: 13,   // its real rim, inches (what tyres fit)
  cg: 0.36, rideH: 0.07, cyl: 8,
  aids: { abs: false, tcs: false },
  mass: 605, lf: 1.67, lr: 1.43, len: 4.7, wid: 1.4, trackWidth: 1.48, tyreWidth: 0.36,
  drive: 0.0, brakeBiasF: 0.6, caF: 150000, caR: 160000, mu: 1.916,
  curve: realCurve({ idle: 4000, low: 0.6, nm: 300, nmFrom: 14000, nmTo: 17500,
    kw: 582.7, kwAt: 19000, redline: 19000 }),
  redline: 19000, upshiftRpm: 18500, downshiftRpm: 11500, idleRpm: 4000,
  gears: [2.83, 2.17, 1.75, 1.46, 1.25, 1.09, 0.96], finalDrive: 7.4, dragC: dragOf(1.0, 1.1),
  aeroK: 1.4, wheelR: 0.33, downforceF: 1.47, downforceR: 2.12,
  susF: 2.3, susZ: 0.3,
  paint: '#2a4fa0', trim: '#c4161c', glass: '#9aa0ae',
};
/** Red Bullock RB-08: -0.8 % power, -0.4 % grip on the shared spec. */
const F1TBULLOCK: RosterRow = {
  id: 'f1t-bullock', name: 'Red Bullock RB-08', kind: 'track', cls: 'single', maker: 'redbullock',
  rimIn: 13,   // its real rim, inches (what tyres fit)
  cg: 0.36, rideH: 0.07, cyl: 8,
  aids: { abs: false, tcs: false },
  mass: 605, lf: 1.67, lr: 1.43, len: 4.7, wid: 1.4, trackWidth: 1.48, tyreWidth: 0.36,
  drive: 0.0, brakeBiasF: 0.6, caF: 150000, caR: 160000, mu: 1.912,
  curve: realCurve({ idle: 4000, low: 0.6, nm: 300, nmFrom: 14000, nmTo: 17500,
    kw: 580.3, kwAt: 19000, redline: 19000 }),
  redline: 19000, upshiftRpm: 18500, downshiftRpm: 11500, idleRpm: 4000,
  gears: [2.83, 2.17, 1.75, 1.46, 1.25, 1.09, 0.96], finalDrive: 7.4, dragC: dragOf(1.0, 1.1),
  aeroK: 1.4, wheelR: 0.33, downforceF: 1.47, downforceR: 2.12,
  susF: 2.3, susZ: 0.3,
  paint: '#1c2a5a', trim: '#c4161c', glass: '#9aa0ae',
};
/** Willums FW-08: -1.2 % power, -0.6 % grip on the shared spec. */
const F1TWILLUMS: RosterRow = {
  id: 'f1t-willums', name: 'Willums FW-08', kind: 'track', cls: 'single', maker: 'willums',
  rimIn: 13,   // its real rim, inches (what tyres fit)
  cg: 0.36, rideH: 0.07, cyl: 8,
  aids: { abs: false, tcs: false },
  mass: 605, lf: 1.67, lr: 1.43, len: 4.7, wid: 1.4, trackWidth: 1.48, tyreWidth: 0.36,
  drive: 0.0, brakeBiasF: 0.6, caF: 150000, caR: 160000, mu: 1.908,
  curve: realCurve({ idle: 4000, low: 0.6, nm: 300, nmFrom: 14000, nmTo: 17500,
    kw: 578, kwAt: 19000, redline: 19000 }),
  redline: 19000, upshiftRpm: 18500, downshiftRpm: 11500, idleRpm: 4000,
  gears: [2.83, 2.17, 1.75, 1.46, 1.25, 1.09, 0.96], finalDrive: 7.4, dragC: dragOf(1.0, 1.1),
  aeroK: 1.4, wheelR: 0.33, downforceF: 1.47, downforceR: 2.12,
  susF: 2.3, susZ: 0.3,
  paint: '#1f3a8f', trim: '#f0f0f0', glass: '#9aa0ae',
};
/** Honder RA-08: -1.6 % power, -0.8 % grip on the shared spec. */
const F1THONDER: RosterRow = {
  id: 'f1t-honder', name: 'Honder RA-08', kind: 'track', cls: 'single', maker: 'honder',
  rimIn: 13,   // its real rim, inches (what tyres fit)
  cg: 0.36, rideH: 0.07, cyl: 8,
  aids: { abs: false, tcs: false },
  mass: 605, lf: 1.67, lr: 1.43, len: 4.7, wid: 1.4, trackWidth: 1.48, tyreWidth: 0.36,
  drive: 0.0, brakeBiasF: 0.6, caF: 150000, caR: 160000, mu: 1.905,
  curve: realCurve({ idle: 4000, low: 0.6, nm: 300, nmFrom: 14000, nmTo: 17500,
    kw: 575.6, kwAt: 19000, redline: 19000 }),
  redline: 19000, upshiftRpm: 18500, downshiftRpm: 11500, idleRpm: 4000,
  gears: [2.83, 2.17, 1.75, 1.46, 1.25, 1.09, 0.96], finalDrive: 7.4, dragC: dragOf(1.0, 1.1),
  aeroK: 1.4, wheelR: 0.33, downforceF: 1.47, downforceR: 2.12,
  susF: 2.3, susZ: 0.3,
  paint: '#4a8a52', trim: '#2a6aa8', glass: '#9aa0ae',
};
/** Force Indya VJM-08: -2 % power, -1.2 % grip on the shared spec. */
const F1TINDYA: RosterRow = {
  id: 'f1t-indya', name: 'Force Indya VJM-08', kind: 'track', cls: 'single', maker: 'forceindya',
  rimIn: 13,   // its real rim, inches (what tyres fit)
  cg: 0.36, rideH: 0.07, cyl: 8,
  aids: { abs: false, tcs: false },
  mass: 605, lf: 1.67, lr: 1.43, len: 4.7, wid: 1.4, trackWidth: 1.48, tyreWidth: 0.36,
  drive: 0.0, brakeBiasF: 0.6, caF: 150000, caR: 160000, mu: 1.897,
  curve: realCurve({ idle: 4000, low: 0.6, nm: 300, nmFrom: 14000, nmTo: 17500,
    kw: 573.3, kwAt: 19000, redline: 19000 }),
  redline: 19000, upshiftRpm: 18500, downshiftRpm: 11500, idleRpm: 4000,
  gears: [2.83, 2.17, 1.75, 1.46, 1.25, 1.09, 0.96], finalDrive: 7.4, dragC: dragOf(1.0, 1.1),
  aeroK: 1.4, wheelR: 0.33, downforceF: 1.47, downforceR: 2.12,
  susF: 2.3, susZ: 0.3,
  paint: '#e8731a', trim: '#2a7a3a', glass: '#9aa0ae',
};

// THE WIDER SPREAD (owner 12-08: "can the cars upgrade levels vary a bit more across
// the teams", the table OK'd the same day): each team's levels, [engine, body, suspension,
// drivetrain, quality], and its row's pace from them: power from the engine's level, downforce
// and grip from the body's, grip too from the suspension's, the gear change from the
// drivetrain's; quality's fault chance comes through the levels' own seam (carlevels.ts
// qualityFaultRate reads the stock level). The base is level 8 on engine, body and suspension.
// MEASURED (tools/f1pace.mjs, Thruston, solo, one driver): the lap driver reads grip and the gear
// change, not power or downforce, so the laps follow body, suspension and drivetrain.
export const F1_SPREAD_LEVELS: Record<string, number[]> = {
  'f1t-freeari': [9, 9, 9, 9, 7], 'f1t-maclaren': [9, 9, 9, 9, 8],
  'f1t-sowber': [9, 9, 9, 9, 9], 'f1t-renolt': [9, 8, 9, 9, 8],
  'f1t-toyoter': [8, 9, 9, 8, 8], 'f1t-rossa': [9, 8, 8, 8, 8],
  'f1t-bullock': [8, 9, 8, 8, 7], 'f1t-willums': [8, 8, 8, 8, 8],
  'f1t-honder': [7, 8, 8, 8, 8], 'f1t-indya': [8, 7, 8, 7, 7],
};
// the level the shared spec's base is at on engine, body and suspension
const BASE_LEVEL = 8;
// the base: the shared spec's kW at the redline, tyre grip, and the default gear change (cars.ts)
const BASE_KW = 585, BASE_MU = 1.92, BASE_SHIFT_S = 0.25;
// per level above the base: power, the tyres' grip from the body and from the suspension, the
// downforce from the body (shares of the base)
// (SPREAD_SCALE: all four together - 1 gives about a second first to last on Thruston, solo,
// tools/f1pace.mjs)
const SPREAD_SCALE = 1;
const POWER_STEP = 0.010 * SPREAD_SCALE, MU_BODY_STEP = 0.0070 * SPREAD_SCALE;
const MU_SUSPENSION_STEP = 0.0050 * SPREAD_SCALE, DOWNFORCE_STEP = 0.02 * SPREAD_SCALE;
// the gear change's time by drivetrain level, against level 9 (carlevels.ts SHIFT_BY_LEVEL, 1-10)
const SHIFT_BY_LEVEL = [1.3, 1.15, 1, 0.85, 0.7, 0.55, 0.42, 0.3, 0.24, 0.2];

/**
 * A team's row at its levels: the shared spec, its pace from the levels.
 * @param row the old row
 * @returns the row with the power, grip, downforce and gear change its levels give
 */
function atLevels(row: RosterRow): RosterRow {
  const [engine, body, suspension, drivetrain] = F1_SPREAD_LEVELS[row.id];
  const grip = 1 + MU_BODY_STEP * (body - BASE_LEVEL)
    + MU_SUSPENSION_STEP * (suspension - BASE_LEVEL);
  const downforce = 1 + DOWNFORCE_STEP * (body - BASE_LEVEL);
  return { ...row,
    mu: Math.round(BASE_MU * grip * 1000) / 1000,
    curve: realCurve({ idle: 4000, low: 0.6, nm: 300, nmFrom: 14000, nmTo: 17500,
      kw: Math.round(BASE_KW * (1 + POWER_STEP * (engine - BASE_LEVEL)) * 10) / 10, kwAt: 19000,
      redline: 19000 }),
    downforceF: Math.round(row.downforceF! * downforce * 1000) / 1000,
    downforceR: Math.round(row.downforceR! * downforce * 1000) / 1000,
    shiftTime: Math.round(BASE_SHIFT_S * SHIFT_BY_LEVEL[drivetrain - 1] / SHIFT_BY_LEVEL[8]
      * 1000) / 1000,
  };
}

/** The team cars (newcars.ts NEW_CARS takes them). */
const F1TEAM_ROWS: RosterRow[] = [
  F1TFREEARI,
  F1TMACLAREN,
  F1TSOWBER,
  F1TRENOLT,
  F1TTOYOTER,
  F1TROSSA,
  F1TBULLOCK,
  F1TWILLUMS,
  F1THONDER,
  F1TINDYA,
];
/** The team cars: their pace follows their levels. */
export const F1TEAM_CARS: RosterRow[] = F1TEAM_ROWS.map(atLevels);
