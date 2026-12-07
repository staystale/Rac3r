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
// Formula Won (the 2022 car) is untouched. All behind ?f1teams (core/fixes.ts). The names are
// PROPOSED 12-08 (NOTES.md register).
import type { RosterRow } from './cars.ts';
import { FIX } from './core/fixes.ts';
import { dragOf, realCurve } from './realcars.ts';

/** Freeari F1-08: +0.5 % power, +0.3 % grip on the shared spec. */
const F1TFREEARI: RosterRow = {
  id: 'f1t-freeari', name: 'Freeari F1-08', kind: 'track', cls: 'single',
  rimIn: 13,   // its real rim, inches (what tyres fit)
  cg: 0.36, rideH: 0.07, cyl: 8,
  aids: { abs: false, tcs: false },
  mass: 605, lf: 1.67, lr: 1.43, len: 4.7, wid: 1.4, trackWidth: 1.48, tyreWidth: 0.36,
  drive: 0.0, brakeBiasF: 0.6, caF: 150000, caR: 160000, mu: 1.926,
  curve: realCurve({ idle: 4000, low: 0.6, nm: 300, nmFrom: 14000, nmTo: 17500,
    kw: 587.9, kwAt: 19000, redline: 19000 }),
  redline: 19000, upshiftRpm: 18500, downshiftRpm: 11500, idleRpm: 4000,
  gears: [2.83, 2.17, 1.75, 1.46, 1.25, 1.09, 0.96], finalDrive: 7.4, dragC: dragOf(1.0, 1.1),
  aeroK: 1.4, wheelR: 0.33, downforceF: 1.47, downforceR: 2.12,
  susF: 2.3, susZ: 0.3,
  paint: '#c4161c', trim: '#f0f0f0', glass: '#9aa0ae',
};
/** MacLaren MP-08: +0.4 % power, +0.25 % grip on the shared spec. */
const F1TMACLAREN: RosterRow = {
  id: 'f1t-maclaren', name: 'MacLaren MP-08', kind: 'track', cls: 'single',
  rimIn: 13,   // its real rim, inches (what tyres fit)
  cg: 0.36, rideH: 0.07, cyl: 8,
  aids: { abs: false, tcs: false },
  mass: 605, lf: 1.67, lr: 1.43, len: 4.7, wid: 1.4, trackWidth: 1.48, tyreWidth: 0.36,
  drive: 0.0, brakeBiasF: 0.6, caF: 150000, caR: 160000, mu: 1.925,
  curve: realCurve({ idle: 4000, low: 0.6, nm: 300, nmFrom: 14000, nmTo: 17500,
    kw: 587.3, kwAt: 19000, redline: 19000 }),
  redline: 19000, upshiftRpm: 18500, downshiftRpm: 11500, idleRpm: 4000,
  gears: [2.83, 2.17, 1.75, 1.46, 1.25, 1.09, 0.96], finalDrive: 7.4, dragC: dragOf(1.0, 1.1),
  aeroK: 1.4, wheelR: 0.33, downforceF: 1.47, downforceR: 2.12,
  susF: 2.3, susZ: 0.3,
  paint: '#c0c4c9', trim: '#c4161c', glass: '#9aa0ae',
};
/** BMV Sowber F-08: +0.3 % power, +0.15 % grip on the shared spec. */
const F1TSOWBER: RosterRow = {
  id: 'f1t-sowber', name: 'BMV Sowber F-08', kind: 'track', cls: 'single',
  rimIn: 13,   // its real rim, inches (what tyres fit)
  cg: 0.36, rideH: 0.07, cyl: 8,
  aids: { abs: false, tcs: false },
  mass: 605, lf: 1.67, lr: 1.43, len: 4.7, wid: 1.4, trackWidth: 1.48, tyreWidth: 0.36,
  drive: 0.0, brakeBiasF: 0.6, caF: 150000, caR: 160000, mu: 1.923,
  curve: realCurve({ idle: 4000, low: 0.6, nm: 300, nmFrom: 14000, nmTo: 17500,
    kw: 586.8, kwAt: 19000, redline: 19000 }),
  redline: 19000, upshiftRpm: 18500, downshiftRpm: 11500, idleRpm: 4000,
  gears: [2.83, 2.17, 1.75, 1.46, 1.25, 1.09, 0.96], finalDrive: 7.4, dragC: dragOf(1.0, 1.1),
  aeroK: 1.4, wheelR: 0.33, downforceF: 1.47, downforceR: 2.12,
  susF: 2.3, susZ: 0.3,
  paint: '#f0f0f0', trim: '#1f4e9c', glass: '#9aa0ae',
};
/** Renolt R-08: +0.15 % power, +0.05 % grip on the shared spec. */
const F1TRENOLT: RosterRow = {
  id: 'f1t-renolt', name: 'Renolt R-08', kind: 'track', cls: 'single',
  rimIn: 13,   // its real rim, inches (what tyres fit)
  cg: 0.36, rideH: 0.07, cyl: 8,
  aids: { abs: false, tcs: false },
  mass: 605, lf: 1.67, lr: 1.43, len: 4.7, wid: 1.4, trackWidth: 1.48, tyreWidth: 0.36,
  drive: 0.0, brakeBiasF: 0.6, caF: 150000, caR: 160000, mu: 1.921,
  curve: realCurve({ idle: 4000, low: 0.6, nm: 300, nmFrom: 14000, nmTo: 17500,
    kw: 585.9, kwAt: 19000, redline: 19000 }),
  redline: 19000, upshiftRpm: 18500, downshiftRpm: 11500, idleRpm: 4000,
  gears: [2.83, 2.17, 1.75, 1.46, 1.25, 1.09, 0.96], finalDrive: 7.4, dragC: dragOf(1.0, 1.1),
  aeroK: 1.4, wheelR: 0.33, downforceF: 1.47, downforceR: 2.12,
  susF: 2.3, susZ: 0.3,
  paint: '#f2c500', trim: '#1f4e9c', glass: '#9aa0ae',
};
/** Toyoter TF-08: +0 % power, +0 % grip on the shared spec. */
const F1TTOYOTER: RosterRow = {
  id: 'f1t-toyoter', name: 'Toyoter TF-08', kind: 'track', cls: 'single',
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
/** Toro Rossa STR-08: -0.1 % power, -0.05 % grip on the shared spec. */
const F1TROSSA: RosterRow = {
  id: 'f1t-rossa', name: 'Toro Rossa STR-08', kind: 'track', cls: 'single',
  rimIn: 13,   // its real rim, inches (what tyres fit)
  cg: 0.36, rideH: 0.07, cyl: 8,
  aids: { abs: false, tcs: false },
  mass: 605, lf: 1.67, lr: 1.43, len: 4.7, wid: 1.4, trackWidth: 1.48, tyreWidth: 0.36,
  drive: 0.0, brakeBiasF: 0.6, caF: 150000, caR: 160000, mu: 1.919,
  curve: realCurve({ idle: 4000, low: 0.6, nm: 300, nmFrom: 14000, nmTo: 17500,
    kw: 584.4, kwAt: 19000, redline: 19000 }),
  redline: 19000, upshiftRpm: 18500, downshiftRpm: 11500, idleRpm: 4000,
  gears: [2.83, 2.17, 1.75, 1.46, 1.25, 1.09, 0.96], finalDrive: 7.4, dragC: dragOf(1.0, 1.1),
  aeroK: 1.4, wheelR: 0.33, downforceF: 1.47, downforceR: 2.12,
  susF: 2.3, susZ: 0.3,
  paint: '#2a4fa0', trim: '#c4161c', glass: '#9aa0ae',
};
/** Red Bullock RB-08: -0.2 % power, -0.1 % grip on the shared spec. */
const F1TBULLOCK: RosterRow = {
  id: 'f1t-bullock', name: 'Red Bullock RB-08', kind: 'track', cls: 'single',
  rimIn: 13,   // its real rim, inches (what tyres fit)
  cg: 0.36, rideH: 0.07, cyl: 8,
  aids: { abs: false, tcs: false },
  mass: 605, lf: 1.67, lr: 1.43, len: 4.7, wid: 1.4, trackWidth: 1.48, tyreWidth: 0.36,
  drive: 0.0, brakeBiasF: 0.6, caF: 150000, caR: 160000, mu: 1.918,
  curve: realCurve({ idle: 4000, low: 0.6, nm: 300, nmFrom: 14000, nmTo: 17500,
    kw: 583.8, kwAt: 19000, redline: 19000 }),
  redline: 19000, upshiftRpm: 18500, downshiftRpm: 11500, idleRpm: 4000,
  gears: [2.83, 2.17, 1.75, 1.46, 1.25, 1.09, 0.96], finalDrive: 7.4, dragC: dragOf(1.0, 1.1),
  aeroK: 1.4, wheelR: 0.33, downforceF: 1.47, downforceR: 2.12,
  susF: 2.3, susZ: 0.3,
  paint: '#1c2a5a', trim: '#c4161c', glass: '#9aa0ae',
};
/** Willums FW-08: -0.3 % power, -0.15 % grip on the shared spec. */
const F1TWILLUMS: RosterRow = {
  id: 'f1t-willums', name: 'Willums FW-08', kind: 'track', cls: 'single',
  rimIn: 13,   // its real rim, inches (what tyres fit)
  cg: 0.36, rideH: 0.07, cyl: 8,
  aids: { abs: false, tcs: false },
  mass: 605, lf: 1.67, lr: 1.43, len: 4.7, wid: 1.4, trackWidth: 1.48, tyreWidth: 0.36,
  drive: 0.0, brakeBiasF: 0.6, caF: 150000, caR: 160000, mu: 1.917,
  curve: realCurve({ idle: 4000, low: 0.6, nm: 300, nmFrom: 14000, nmTo: 17500,
    kw: 583.2, kwAt: 19000, redline: 19000 }),
  redline: 19000, upshiftRpm: 18500, downshiftRpm: 11500, idleRpm: 4000,
  gears: [2.83, 2.17, 1.75, 1.46, 1.25, 1.09, 0.96], finalDrive: 7.4, dragC: dragOf(1.0, 1.1),
  aeroK: 1.4, wheelR: 0.33, downforceF: 1.47, downforceR: 2.12,
  susF: 2.3, susZ: 0.3,
  paint: '#1f3a8f', trim: '#f0f0f0', glass: '#9aa0ae',
};
/** Honder RA-08: -0.4 % power, -0.2 % grip on the shared spec. */
const F1THONDER: RosterRow = {
  id: 'f1t-honder', name: 'Honder RA-08', kind: 'track', cls: 'single',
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
  paint: '#4a8a52', trim: '#2a6aa8', glass: '#9aa0ae',
};
/** Force Indya VJM-08: -0.5 % power, -0.3 % grip on the shared spec. */
const F1TINDYA: RosterRow = {
  id: 'f1t-indya', name: 'Force Indya VJM-08', kind: 'track', cls: 'single',
  rimIn: 13,   // its real rim, inches (what tyres fit)
  cg: 0.36, rideH: 0.07, cyl: 8,
  aids: { abs: false, tcs: false },
  mass: 605, lf: 1.67, lr: 1.43, len: 4.7, wid: 1.4, trackWidth: 1.48, tyreWidth: 0.36,
  drive: 0.0, brakeBiasF: 0.6, caF: 150000, caR: 160000, mu: 1.914,
  curve: realCurve({ idle: 4000, low: 0.6, nm: 300, nmFrom: 14000, nmTo: 17500,
    kw: 582.1, kwAt: 19000, redline: 19000 }),
  redline: 19000, upshiftRpm: 18500, downshiftRpm: 11500, idleRpm: 4000,
  gears: [2.83, 2.17, 1.75, 1.46, 1.25, 1.09, 0.96], finalDrive: 7.4, dragC: dragOf(1.0, 1.1),
  aeroK: 1.4, wheelR: 0.33, downforceF: 1.47, downforceR: 2.12,
  susF: 2.3, susZ: 0.3,
  paint: '#e8731a', trim: '#2a7a3a', glass: '#9aa0ae',
};

/** The team cars (newcars.ts NEW_CARS takes them) while ?f1teams is on. */
export const F1TEAM_CARS: RosterRow[] = FIX.f1teams ? [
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
] : [];
