// newcars27.ts - CAR BATCH 18's RALLY2 / GROUP A ROWS (docs/specs/batch18-plan.md 11.1): eight
// cars of the rally / 4WD turbo class, each a race version of a road car (raceversions.ts key
// '<road id>:r5'): the Evo VI and the ST205 Group A cars on roster road cars, the Fiester R5, GR
// Yawris Rally2 and i20 Coupay R5 as second versions of cars that have a WRC one, and three whose
// road twin is added here (roadrows18.ts: the Impreza Turbo 2000, the Escort RS Cosworth and the
// Polo GTI). One car, one id: the road row in the roster and this race row reached by levels
// (carlevels.ts rallyLevels, rallyBuildSpec) into the class. The rows are the i20 N Rally2's
// (newcars19.ts) chassis, gearbox and torque curve with each car's own power and size: the
// figures are RECALL (no page was opened) and EST where a row says so. The torque curve follows
// the other Rally2 rows' convention (its peak reads about a fifth over the stated power), so the
// class stays one set. EST for all: the 7,000 limit, the torque band, the five ratios and the
// 3.8 final drive, 205/65 R15 gravel tyres, Cd 0.42 x 2.0 m^2, the drive 0.45, 58 / 42, the
// CG, the turbo's spool and anti-lag, the grip and the springs; no aids. The names are the
// register's (the Impreza, Escort and Polo names were approved 12-21).
import type { RosterRow } from './cars.ts';
import type { MakerId } from './makers.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';
import { roadOr } from './roadrows.ts';

// the Rally2 / Group A cars' common figures (the i20 N Rally2's)
const RALLY2_COMMON = {
  cls: 'rally', rimIn: 15, cg: 0.5, rideH: 0.17, cyl: 4, aids: { abs: false, tcs: false },
  tyreWidth: 0.205, wheelR: tyreR(205, 65, 15),
  drive: 0.45, brakeBiasF: 0.62, caF: 110000, caR: 112000, mu: 1.43,
  redline: 7000, upshiftRpm: 6700, downshiftRpm: 4000, idleRpm: 1500,
  gears: [2.85, 2.06, 1.62, 1.33, 1.13], finalDrive: 3.8,
  dragC: dragOf(0.42, 2), susF: 1.15, susZ: 0.44, glass: '#2a2f38',
};

/**
 * One Rally2 / Group A race row on the common chassis.
 * @param own the car's own figures (id, name, kind, mass, size, power, livery)
 * @returns the row
 */
function rally2Row(own: {
  maker: MakerId;
  id: string; name: string; kind: string; mass: number; wheelbase: number; len: number;
  wid: number; trackWidth: number; kw: number; paint: string; trim: string; cyl?: number;
}): RosterRow {
  const { wheelbase, kw, ...rest } = own;
  return {
    ...RALLY2_COMMON, ...rest, lf: +(wheelbase * 0.42).toFixed(4),
    lr: +(wheelbase * 0.58).toFixed(4),
    curve: realCurve({ idle: 1500, low: 0.55, nm: Math.round(kw * 1.95), nmFrom: 3500,
      nmTo: 4750, kw, kwAt: 5000, redline: 7000 }),
    rim: '#f0f0ea',
  };
}

// Lancer Evolution VI Group A, 1999-2001: the 2.0 4G63 turbo four, ~300 bhp, 224 kW at 5000
// (RECALL); 1230 kg, 4.35 x 1.77 m, wheelbase 2.51, track 1.5 (EST).
const EVO6_GRPA: RosterRow = rally2Row({
  id: 'lanced-evo6', name: 'Mitsubushy Lanced Evo VI Group A', kind: 'lanced', maker: 'mitsubushy',
  mass: 1230, wheelbase: 2.51, len: 4.35, wid: 1.77, trackWidth: 1.5,
  kw: 224, paint: '#c8102e', trim: '#f0f0ea',
});

// Celica GT-Four ST205 Group A, 1994-95: the 3S-GTE 2.0 turbo four, ~300 bhp, 224 kW at 5000
// (RECALL); 1200 kg, 4.43 x 1.75 m, wheelbase 2.525, track 1.5 (EST).
const ST205_GRPA: RosterRow = rally2Row({
  id: 'silica-st205', name: 'Toyoter Silica GT-Fore Group A', kind: 'silica', maker: 'toyoter',
  mass: 1200, wheelbase: 2.525, len: 4.43, wid: 1.75, trackWidth: 1.5,
  kw: 224, paint: '#f0f0ea', trim: '#c8102e',
});

// Impreza 555 Group A (GC8), 1993-96: the EJ20 2.0 flat-four turbo, ~300 bhp, 224 kW at 5000
// (RECALL); 1230 kg, 4.33 x 1.7 m, wheelbase 2.52, track 1.46 (EST).
const GC8_GRPA: RosterRow = rally2Row({
  id: 'imprezah-gc8', name: 'Subaroo Impreza Turbo 2000 Group A', kind: 'gc8', maker: 'subaroo',
  mass: 1230, wheelbase: 2.52, len: 4.33, wid: 1.7, trackWidth: 1.46,
  kw: 224, paint: '#1d3f9a', trim: '#f2c200',
});

// Escort RS Cosworth Group A, 1993-96: the YBT 2.0 turbo four, ~300 bhp, 224 kW at 5000 (RECALL);
// 1200 kg, 4.21 x 1.72 m, wheelbase 2.525, track 1.45 (EST).
const COSWORTH_GRPA: RosterRow = rally2Row({
  id: 'escourt-cossie', name: 'Fjord Escourt RS Cosworth Group A', kind: 'escosworth',
  maker: 'fjord',
  mass: 1200, wheelbase: 2.525, len: 4.21, wid: 1.72, trackWidth: 1.45,
  kw: 224, paint: '#1f4e8c', trim: '#f0f0ea',
});

// Fiesta R5, 2013-19 (on the Mk7): the 1.6 EcoBoost turbo four on its 32 mm restrictor, ~280 bhp,
// 206 kW at 5000 (RECALL); 1230 kg, 3.98 x 1.82 m, wheelbase 2.49, track 1.6 (EST).
const FIESTA_R5: RosterRow = rally2Row({
  id: 'fiester-mk7:r5', name: 'Fjord Fiester R5', kind: 'fiester7', maker: 'fjord',
  mass: 1230, wheelbase: 2.49, len: 3.98, wid: 1.82, trackWidth: 1.6,
  kw: 206, paint: '#1f4e8c', trim: '#f0f0ea',
});

// Polo GTI R5, 2014- (Polo 6C): the 1.6 TSI turbo four on its 32 mm restrictor, ~272 bhp, 200 kW
// at 5000 (RECALL); 1230 kg, 3.99 x 1.82 m, wheelbase 2.47, track 1.6 (EST).
const POLO_R5: RosterRow = rally2Row({
  id: 'pollo-gti6c', name: 'Folksvagon Pollo GTEye R5', kind: 'pollogti', maker: 'folksvagon',
  mass: 1230, wheelbase: 2.47, len: 3.99, wid: 1.82, trackWidth: 1.6,
  kw: 200, paint: '#f0f0ea', trim: '#16181d',
});

// GR Yaris Rally2, 2021-: the 1.6 three-cylinder turbo on its 32 mm restrictor, ~290 bhp, 216 kW
// at 5000 (RECALL); 1230 kg, 4 x 1.82 m, wheelbase 2.56, track 1.6 (EST).
const YARIS_RALLY2: RosterRow = rally2Row({
  id: 'yawris-gr:r5', name: 'Toyoter GR Yawris Rally2', kind: 'gryaris', maker: 'toyoter',
  mass: 1230, wheelbase: 2.56, len: 4, wid: 1.82, trackWidth: 1.6,
  kw: 216, paint: '#c8102e', trim: '#f0f0ea', cyl: 3,
});

// i20 R5, 2016-: the 1.6 turbo four on its 32 mm restrictor, ~280 bhp, 207 kW at 5000 (RECALL);
// 1230 kg, 3.99 x 1.82 m, wheelbase 2.57, track 1.6 (EST).
const I20_R5: RosterRow = rally2Row({
  id: 'hiyundai-i20c:r5', name: 'Hiyundai i20 Coupay R5', kind: 'i20c', maker: 'hiyundai',
  mass: 1230, wheelbase: 2.57, len: 3.99, wid: 1.82, trackWidth: 1.6,
  kw: 207, paint: '#2b6cb8', trim: '#f0f0ea',
});

/** Batch 18's Rally2 / Group A rows, all of them (carlevels.ts rallyRowOf reads a version's). */
export const BATCH18_RALLY2: RosterRow[] = [EVO6_GRPA, ST205_GRPA, GC8_GRPA, COSWORTH_GRPA,
  FIESTA_R5, POLO_R5, YARIS_RALLY2, I20_R5];

/** The three new road twins in the roster: each its road version (roadrows18.ts). */
export const BATCH18_RALLY2_PAIR_CARS: RosterRow[] = [GC8_GRPA, COSWORTH_GRPA,
  POLO_R5].map(roadOr);
