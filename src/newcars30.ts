// newcars30.ts - CAR BATCH 18's RALLYCROSS SUPERCAR ROWS (docs/specs/batch18-plan.md 11.5): seven
// cars of the rx / Supercar class, each a race version of a road car (raceversions.ts key
// '<road id>:rxsuper'), every road twin added here (rxroadrows18.ts: the 208 GTi, the Focus RS
// Mk3, the Veloster Turbo, the Dart GT, the WRX STI, the Megane IV RS and the A1). One car, one
// id: the road row in the roster and this race row reached by levels (carlevels.ts rallyLevels,
// rallyBuildSpec) into the class. The rows are the Pollo R and DeeEss3 RX rows' (newcars21.ts,
// newcars5.ts): the class's 1,300 kg with the driver (FIA Appendix J Art. 279), four-wheel
// drive, the six-speed sequential, 235/40 R17, and their torque curve (the stated power at 5,500
// rpm, the torque 3,400-4,300, the 6,250 limit: a limit far past the peak would add power past
// it), so the class stays one set. The figures are RECALL (no page was opened; the plan's
// 11.5 read "about 430-450 kW" at en.wikipedia FIA_World_Rallycross_Championship); EST where a
// row says so, and for all: the widths and tracks over the box arches, the 58 / 42 split, the
// box and final drive (the DS3 RX row's, ~200 km/h), Cd 0.60, the aero, the grip and springs
// (the Pollo R row's); no aids. The names are the register's (the plan's).
import type { RosterRow } from './cars.ts';
import type { MakerId } from './makers.ts';
import { realCurve, tyreR } from './realcars.ts';
import { roadOr } from './roadrows.ts';

// the RX Supercars' common figures (the Pollo R row's: newcars21.ts)
const RX_COMMON = {
  cls: 'rx', rimIn: 17, cg: 0.5, rideH: 0.2, cyl: 4, aids: { abs: false, tcs: false },
  mass: 1300, tyreWidth: 0.235, wheelR: tyreR(235, 40, 17),
  drive: 0.45, brakeBiasF: 0.65, caF: 112000, caR: 118000, mu: 1.48,
  redline: 6250, upshiftRpm: 6000, downshiftRpm: 3300, idleRpm: 1500,
  gears: [2.6, 2, 1.62, 1.35, 1.15, 1], finalDrive: 3.65, dragC: 0.6,
  aeroK: 1.4, downforceF: 0.6, downforceR: 1.2, susF: 1.15, susZ: 0.44, glass: '#2a2f38',
  rim: '#16181d',
};

/**
 * One RX Supercar race row on the common chassis.
 * @param own the car's own figures (id, name, kind, size, power, livery)
 * @returns the row
 */
function rxRow(own: {
  maker: MakerId;
  id: string; name: string; kind: string; wheelbase: number; len: number; wid: number;
  trackWidth: number; kw: number; paint: string; trim: string;
}): RosterRow {
  const { wheelbase, kw, ...rest } = own;
  return {
    ...RX_COMMON, ...rest, lf: +(wheelbase * 0.42).toFixed(4), lr: +(wheelbase * 0.58).toFixed(4),
    // (the DS3 RX row's curve, its torque scaled with the power: 900 Nm at 440 kW)
    curve: realCurve({ idle: 1500, low: 0.55, nm: Math.round(kw * 2.045), nmFrom: 3400,
      nmTo: 4300, kw, kwAt: 5500, redline: 6250 }),
  };
}

// Peugeot 208 WRX (Team Peugeot-Hansen, 2014-): the 2.0 turbo four, ~600 bhp, 447 kW (RECALL);
// the road 208 I's 3,962 long, wheelbase 2,538; width 1.84, track 1.64 (EST).
const GTI208_RX: RosterRow = rxRow({
  id: 'pugoat-208gti', name: 'Pugoat 208 WRX', kind: 'gti208', maker: 'pugoat',
  wheelbase: 2.538, len: 3.962, wid: 1.84, trackWidth: 1.64, kw: 447,
  paint: '#f0f0ea', trim: '#1d3f9a',
});

// Focus RS RX (Hoonigan Racing, 2016-18): the 2.0 turbo four, ~600 bhp, 447 kW (RECALL); the
// road Focus RS Mk3's 4,390 long, wheelbase 2,647; width 1.88, track 1.66 (EST).
const FOCUS_RX: RosterRow = rxRow({
  id: 'focust-rs3', name: 'Fjord Focust RS RX', kind: 'focusrx', maker: 'fjord',
  wheelbase: 2.647, len: 4.39, wid: 1.88, trackWidth: 1.66, kw: 447,
  paint: '#2b6cb8', trim: '#f0f0ea',
});

// Veloster Turbo (Rhys Millen Racing, Global Rallycross 2012-14): the 2.0 turbo four, ~600 hp,
// 440 kW (RECALL: the class's range); the road Veloster's 4,220 long, wheelbase 2,650; width
// 1.82, track 1.62 (EST).
const VELOSTAR_RX: RosterRow = rxRow({
  id: 'hiyundai-velostar', name: 'Hiyundai Velostar RX', kind: 'velostar', maker: 'hiyundai',
  wheelbase: 2.65, len: 4.22, wid: 1.82, trackWidth: 1.62, kw: 440,
  paint: '#e8e8e4', trim: '#c8102e',
});

// Dodge Dart (Global Rallycross 2013-14): the 2.0 turbo four, ~600 hp, 440 kW (RECALL: the
// class's range); the road Dart's 4,672 long, wheelbase 2,700; width 1.85, track 1.62 (EST).
const DARTT_RX: RosterRow = rxRow({
  id: 'doge-dartt', name: 'Doge Dartt RX', kind: 'dartt', maker: 'doge',
  wheelbase: 2.7, len: 4.672, wid: 1.85, trackWidth: 1.62, kw: 440,
  paint: '#c8102e', trim: '#16181d',
});

// Subaru WRX STI (Global Rallycross, 2012-17): the 2.0 turbo flat-four, ~600 hp, 440 kW (RECALL:
// the class's range); the road WRX STI VA's 4,595 long, wheelbase 2,650; width 1.83, track 1.62
// (EST).
const WRXSTI_RX: RosterRow = rxRow({
  id: 'subaroo-wrxsti', name: 'Subaroo WRX STI RX', kind: 'wrxsti', maker: 'subaroo',
  wheelbase: 2.65, len: 4.595, wid: 1.83, trackWidth: 1.62, kw: 440,
  paint: '#1d3f9a', trim: '#f2c200',
});

// Megane RS RX (GCK Renault Sport, 2018-19): the 2.0 turbo four, ~600 bhp, 447 kW (RECALL); the
// road Megane IV RS's 4,364 long, wheelbase 2,669; width 1.88, track 1.66 (EST).
const MEGGARN_RX: RosterRow = rxRow({
  id: 'renolt-meggarnrs', name: 'Renolt Meggarn Arr-Ess RX', kind: 'meggarnrs', maker: 'renolt',
  wheelbase: 2.669, len: 4.364, wid: 1.88, trackWidth: 1.66, kw: 447,
  paint: '#f2c200', trim: '#16181d',
});

// Audi A1 quattro EKS RX (2013-14): the 2.0 TFSI four, ~600 bhp, 440 kW (RECALL: the class's
// range); the road A1's 3,954 long, wheelbase 2,469; width 1.82, track 1.60 (EST).
const AYE1_RX: RosterRow = rxRow({
  id: 'ordi-aye1', name: 'Ordi Aye1 RX', kind: 'aye1', maker: 'ordi',
  wheelbase: 2.469, len: 3.954, wid: 1.82, trackWidth: 1.6, kw: 440,
  paint: '#c8102e', trim: '#16181d',
});

/** Batch 18's RX Supercar rows, all of them (carlevels.ts rallyRowOf reads a version's). */
export const BATCH18_RX: RosterRow[] = [GTI208_RX, FOCUS_RX, VELOSTAR_RX, DARTT_RX, WRXSTI_RX,
  MEGGARN_RX, AYE1_RX];

/** The seven new road twins in the roster: each its road version (rxroadrows18.ts). */
export const BATCH18_RX_PAIR_CARS: RosterRow[] = BATCH18_RX.map(roadOr);
