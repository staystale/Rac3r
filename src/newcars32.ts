// newcars32.ts - CAR BATCH 19's HILL CLIMB UNLIMITED and DRIFT PRO ROWS (docs/specs/batch19-plan.md
// 3.11 and 3.15). One car, one id: a race version is the road car's race row (carlevels.ts
// rallyLevels, rallyBuildSpec) reached by levels into the class (raceversions.ts key '<road
// id>:<series>'); a pure car has its own row. HILL CLIMB (cls hillclimb): the Peugeot 405 T16 and
// Audi Sport Quattro S1 E2 on roster road cars, the 208 T16, Evo and Escort Cosworth as second
// versions, the Suzuki Escudo on a new road twin (roadrows32.ts), the Normal M20 and Oh-Sella PA30
// pure cars. DRIFT PRO: four new road cars (roadrows32.ts) each with its drift build. Marks: READ =
// a page was read this chunk, RECALL = remembered, EST = a guess the comment says why. The
// hill climb rows' gearing is the E36 Peak's six speeds with the final drive set so the top gear
// tops out at the stated speed at the limiter (physics keeps the road car's tyre radius); the
// drift rows are the batch 16 drift kit (newcars23.ts) on their own power and body.
import type { RosterRow } from './cars.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';
import { roadOr } from './roadrows.ts';
import type { MakerId } from './makers.ts';
import { KIT, stiff } from './newcars23.ts';

/**
 * A final drive for a top speed at the limiter in the top gear on a tyre.
 * @param redline the limit, rpm
 * @param wheelRadius the tyre's rolling radius, m
 * @param topKph the speed at the limit in the top gear
 * @param topGear the top gear's ratio
 * @returns the final drive, to two places
 */
const finalFor = (redline: number, wheelRadius: number, topKph: number, topGear: number): number =>
  +(redline * 2 * Math.PI * wheelRadius / (60 * (topKph / 3.6) * topGear)).toFixed(2);

// the hill climb cars' six-speed sequential set (the E36 Peak's)
const HILL_GEARS = [2.9, 2.1, 1.65, 1.35, 1.14, 1];

// lfShare is the CG's distance from the FRONT axle as a share of the wheelbase (lf / wheelbase): a
// front-heavy car has a SMALL one (the Evo's 0.42 = 58 / 42 front / rear), a mid-engined car a
// large one (0.6 = 40 / 60). Only a pure car's lf / lr reach the driven car; a build keeps its
// road twin's.
interface HillOwn {
  id: string; name: string; kind: string; maker: MakerId; mass: number; wheelbase: number;
  lfShare: number; len: number; wid: number; drive: number; kw: number; kwAt: number; nm: number;
  nmFrom: number; nmTo: number; redline: number; roadWheelR: number; topKph: number;
  cd: number; area: number; aero: [number, number, number]; paint: string; trim: string;
}

/**
 * One hill climb race row (a race version of a road car): its power, mass, drive, gearing and
 * aero are what the build takes (carlevels.ts); the rest is the common track chassis.
 * @param own the car's own figures
 * @returns the row
 */
function hillRow(own: HillOwn): RosterRow {
  const { wheelbase, lfShare, roadWheelR, topKph, kw, kwAt, nm, nmFrom, nmTo, cd, area, aero,
    ...rest } = own;
  return {
    ...rest, cls: 'hillclimb', rimIn: 18, cg: 0.45, rideH: 0.09, cyl: 4,
    aids: { abs: false, tcs: true }, tyreWidth: 0.3, wheelR: 0.34,
    lf: +(wheelbase * lfShare).toFixed(4), lr: +(wheelbase * (1 - lfShare)).toFixed(4),
    brakeBiasF: 0.6, caF: 130000, caR: 170000, mu: 1.7,
    curve: realCurve({ idle: 1500, low: 0.5, nm, nmFrom, nmTo, kw, kwAt, redline: own.redline }),
    upshiftRpm: own.redline - 200, downshiftRpm: Math.round(own.redline * 0.55 / 100) * 100,
    idleRpm: 1500, gears: HILL_GEARS,
    finalDrive: finalFor(own.redline, roadWheelR, topKph, 1),
    dragC: dragOf(cd, area), aeroK: aero[0], downforceF: aero[1], downforceR: aero[2],
    susF: 2.4, susZ: 0.32, glass: '#2a2f38', rim: '#16181d',
  };
}

// Peugeot 405 Turbo 16 GR, Pikes Peak 1988-89 (Vatanen's record, 10:47 in 1988): the 2.0 16-valve
// turbo four amidships, four-wheel drive with an adjustable centre differential (READ:
// Wikipedia, Motor Sport's track test; the power and weight were not published there). RECALL /
// EST: ~441 kW (600 PS) at 7,000, 1,050 kg, the 4.41 x 1.8 m body on the road 405's 2.67 wheelbase,
// 40 / 60, the big wing (more than a rally car's), 240 km/h top.
const P405_CLIMB: RosterRow = hillRow({
  id: 'pugoat-405mi16', name: 'Pugoat 405 T16 Peak', kind: 'p405', maker: 'pugoat',
  mass: 1050, wheelbase: 2.669, lfShare: 0.6, len: 4.408, wid: 1.8, drive: 0.5,
  kw: 441, kwAt: 7000, nm: 700, nmFrom: 4000, nmTo: 5500, redline: 7500, roadWheelR: 0.298,
  topKph: 240, cd: 0.45, area: 1.9, aero: [1.6, 0.5, 1.2], paint: '#f0f0ea', trim: '#2a4fa8',
});

// Audi Sport Quattro S1 E2, Pikes Peak 1987 (Rohrl's win): the 2.1 five-cylinder turbo,
// four-wheel drive, six-speed (READ: Wikipedia): 353 kW (480 PS) rated at ~8,000 (the page says
// over 500 PS), 1,090 kg after the weight cut, 4.24 x 1.86 m, wheelbase 2.204. EST: 60 / 40 on
// the front, the torque 600 Nm, the wings' downforce, 240 km/h top.
const S1E2_CLIMB: RosterRow = hillRow({
  id: 'ordi-kwattro', name: 'Ordi Kwattro S1 Peak', kind: 'kwattro', maker: 'ordi',
  mass: 1090, wheelbase: 2.204, lfShare: 0.4, len: 4.24, wid: 1.86, drive: 0.5,
  kw: 353, kwAt: 8000, nm: 600, nmFrom: 4500, nmTo: 5500, redline: 8500, roadWheelR: 0.314,
  topKph: 240, cd: 0.42, area: 1.95, aero: [1.6, 0.45, 1.1], paint: '#f0f0ea', trim: '#c8102e',
});

// Peugeot 208 T16 Pikes Peak (2013, Loeb's 8:13): the 3.2 V6 twin-turbo amidships, four-wheel
// drive, sequential six-speed (READ: Autosport, Evo, Carsales, Paultan, Pistonheads): 875 hp
// (653 kW), 883 Nm, 875 kg, ~4.5 x 2.0 m, wheelbase 2.7, the Le Mans 908's aero. EST: 7,000 and
// the limit 7,500, 40 / 60, the downforce, 240 km/h top.
const P208_CLIMB: RosterRow = hillRow({
  id: 'pugoat-208r4:climb', name: 'Pugoat 208 T16 Peak', kind: 'pugoat208', maker: 'pugoat',
  mass: 875, wheelbase: 2.7, lfShare: 0.6, len: 4.5, wid: 2, drive: 0.45,
  kw: 653, kwAt: 7000, nm: 883, nmFrom: 4000, nmTo: 5500, redline: 7500, roadWheelR: 0.31,
  topKph: 240, cd: 0.5, area: 1.9, aero: [2, 1.1, 2], paint: '#f0f0ea', trim: '#2a56c8',
});

// Mitsubishi Lancer Evolution hill climb special (British hill climb Evos: the 2.0 4G63 turbo
// four built to ~335 kW, four-wheel drive, lightened, sequential gearbox, big wing; RECALL: the
// type, no single car), ~1,000 kg, the road car's 4.49 x 1.77 m on 2.51 m, 58 / 42 front / rear
// (RECALL: its front-heavy split). EST: every other figure.
const EVO_CLIMB: RosterRow = hillRow({
  id: 'lanced-evo9:climb', name: 'Mitsubushy Lanced Evo Peak', kind: 'evo9', maker: 'mitsubushy',
  mass: 1000, wheelbase: 2.51, lfShare: 0.42, len: 4.49, wid: 1.77, drive: 0.45,
  kw: 335, kwAt: 6500, nm: 560, nmFrom: 3500, nmTo: 5000, redline: 7500, roadWheelR: 0.322,
  topKph: 240, cd: 0.4, area: 1.9, aero: [1.5, 0.3, 0.9], paint: '#c8102e', trim: '#f0f0ea',
});

// Ford Escort RS Cosworth hill climb special (RECALL: the type, the 2.0 YBT turbo four built to
// ~300 kW, four-wheel drive, lightened, sequential gearbox, big wing; no single car), ~1,000 kg,
// 4.21 x 1.72 m on 2.525, 57 / 43 front / rear (RECALL: its front-heavy split). EST: the rest.
const COSSIE_CLIMB: RosterRow = hillRow({
  id: 'escourt-cossie:climb', name: 'Fjord Cossie Peak', kind: 'escosworth', maker: 'fjord',
  mass: 1000, wheelbase: 2.525, lfShare: 0.43, len: 4.214, wid: 1.716, drive: 0.4,
  kw: 300, kwAt: 6500, nm: 520, nmFrom: 3500, nmTo: 5000, redline: 7500, roadWheelR: 0.306,
  topKph: 240, cd: 0.42, area: 1.85, aero: [1.5, 0.3, 0.9], paint: '#1f4e8c', trim: '#f0f0ea',
});

// Suzuki Escudo Pikes Peak Special (Tajima, 1996-98): the twin-turbo V6 (2,736 cc in one source)
// amidships in a tube frame, four-wheel drive, sequential, ~1,000 PS: READ (supercars.net,
// carfromjapan and others disagree on the engine; ~980-1,000 hp, 1,020 kg with the driver). So
// ~735 kW at 7,000 (EST: the limit 7,500, 1,050 Nm), 4.0 x 1.81 m, wheelbase 2.44 (the road
// car's), 45 / 55, the wing and splitter. This is the road twin's first version (its id).
const ESCUDO_CLIMB: RosterRow = hillRow({
  id: 'suzooki-escoodo', name: 'Suzooki Escoodo Peak', kind: 'escoodo', maker: 'suzooki',
  mass: 1020, wheelbase: 2.44, lfShare: 0.55, len: 3.98, wid: 1.81, drive: 0.5,
  kw: 735, kwAt: 7000, nm: 1050, nmFrom: 4000, nmTo: 5500, redline: 7500, roadWheelR: 0.3607,
  topKph: 230, cd: 0.5, area: 2, aero: [1.7, 0.6, 1.3], paint: '#f0f0ea', trim: '#1d3f9a',
});

/** What differs between the two pure hill climb prototypes. */
interface ProtoOwn {
  id: string; name: string; kind: string; maker: MakerId; mass: number; wheelbase: number;
  lfShare: number; len: number; wid: number; drive: number; kw: number; kwAt: number; nm: number;
  nmFrom: number; nmTo: number; redline: number; cyl: number; gears: number[]; paint: string;
  trim: string;
}

/**
 * One pure hill climb prototype (a ground-effect carbon car with a big wing, on 30/68-18 slicks).
 * @param own the car's own figures
 * @returns the row
 */
function protoRow(own: ProtoOwn): RosterRow {
  const { wheelbase, lfShare, kw, kwAt, nm, nmFrom, nmTo, ...rest } = own;
  return {
    ...rest, cls: 'hillclimb', rimIn: 18, cg: 0.36, rideH: 0.06,
    aids: { abs: false, tcs: true }, tyreWidth: 0.3, wheelR: 0.33, trackWidth: 1.62,
    lf: +(wheelbase * lfShare).toFixed(4), lr: +(wheelbase * (1 - lfShare)).toFixed(4),
    brakeBiasF: 0.6, caF: 135000, caR: 185000, mu: 1.8,
    curve: realCurve({ idle: 1500, low: 0.55, nm, nmFrom, nmTo, kw, kwAt,
      redline: own.redline }),
    upshiftRpm: own.redline - 200, downshiftRpm: Math.round(own.redline * 0.55 / 100) * 100,
    idleRpm: 1500, finalDrive: finalFor(own.redline, 0.33, 235, own.gears[own.gears.length - 1]),
    dragC: dragOf(0.55, 1.5), aeroK: 2.4, downforceF: 1.5, downforceR: 2.2,
    susF: 2.8, susZ: 0.3, glass: '#2a2f38', rim: '#16181d',
  };
}

// Norma M20 FC, the Pikes Peak car (2014-): a carbon monocoque sports prototype, the 2.0 Honda
// K20 turbo four ~450 hp (335 kW), 610 kg with its seat, four-wheel drive from 2016, a Sadev
// six-speed sequential (READ: Wikipedia, Topspeed; one sheet lists 540 kg). EST: 7,500 (the
// limit 8,500), the torque 500 Nm, 4.2 x 1.9 m on 2.5, 45 / 55, the wings, 235 km/h top.
const NORMAL_M20: RosterRow = protoRow({
  id: 'normal-m20', name: 'Normal M20 Climb', kind: 'normalm20', maker: 'normal',
  mass: 610, wheelbase: 2.5, lfShare: 0.55, len: 4.2, wid: 1.9, drive: 0.5,
  kw: 335, kwAt: 7500, nm: 500, nmFrom: 4500, nmTo: 6000, redline: 8500, cyl: 4,
  gears: [2.9, 2.1, 1.65, 1.35, 1.14, 1], paint: '#16181d', trim: '#f2c200',
});

// Osella PA30, the hill climb prototype (2011-): a ground-effect carbon car, the 3.0 Zytek (Judd
// KV) V8 naturally aspirated, over 450 hp (340 kW), 575 kg, rear-wheel drive, a Sadev SL-75
// six-speed sequential, 4.5 x 2.0 m on 2.64 (READ: Wikipedia). EST: 8,200 for the power peak,
// the limit 9,000, the torque 420 Nm, 44 / 56, the wings, 235 km/h top.
const OHSELLA_PA30: RosterRow = protoRow({
  id: 'ohsella-pa30', name: 'Oh-Sella PA30 Climb', kind: 'ohsellapa', maker: 'ohsella',
  mass: 575, wheelbase: 2.64, lfShare: 0.56, len: 4.5, wid: 2, drive: 0,
  kw: 340, kwAt: 8200, nm: 420, nmFrom: 5500, nmTo: 7000, redline: 9000, cyl: 8,
  gears: [2.7, 1.95, 1.55, 1.28, 1.1, 0.97], paint: '#c8102e', trim: '#f0f0ea',
});

// each Drift Pro build: the road car's body and wheelbase on the batch 16 drift kit (its lock, its
// softer rear axle, its yaw inertia, no aids), the final drive set for ~255 km/h at the limit on
// the road car's own tyre in the kit's fifth gear (0.75); every figure EST: the build's power
// (the kind of power each car's drift builds carry), its torque and weight

// Toyota GT86 DRIFT: the FA20 boxer turbocharged to ~250 kW, 1,190 kg, RWD, welded; the road
// car's 4.24 x 1.775 on 2.57 (READ), 47 / 53.
const GT86_DRIFT: RosterRow = {
  id: 'toyoter-gt86', name: 'Toyoter GT86 D', kind: 'gt86', cls: 'drift', maker: 'toyoter',
  rimIn: 17, ...KIT, ...stiff(1190),
  mass: 1190, lf: +(2.57 * 0.47).toFixed(4), lr: +(2.57 * 0.53).toFixed(4), len: 4.24, wid: 1.775,
  curve: realCurve({ idle: 1300, low: 0.5, nm: 400, nmFrom: 4500, nmTo: 5500,
    kw: 250, kwAt: 7000, redline: 7600 }),
  redline: 7600, upshiftRpm: 7200, downshiftRpm: 3400,
  finalDrive: finalFor(7600, tyreR(215, 45, 17), 255, 0.75),
  paint: '#f0f0ea', trim: '#2f9f4a', glass: '#2a2f38', rim: '#c9a227',
};

// Nissan Silvia S14 DRIFT: the SR20DET built to ~360 kW, 1,200 kg, RWD; the road car's 4.5 x 1.73
// on 2.525 (READ), 46 / 54.
const S14_DRIFT: RosterRow = {
  id: 'sylvya-s14', name: 'Nissun Sylvya S14 D', kind: 'sylvya14', cls: 'drift', maker: 'nissun',
  rimIn: 17, ...KIT, ...stiff(1200),
  mass: 1200, lf: +(2.525 * 0.46).toFixed(4), lr: +(2.525 * 0.54).toFixed(4), len: 4.5, wid: 1.73,
  curve: realCurve({ idle: 1300, low: 0.5, nm: 540, nmFrom: 4500, nmTo: 6000,
    kw: 360, kwAt: 7000, redline: 7800 }),
  redline: 7800, upshiftRpm: 7400, downshiftRpm: 3500,
  finalDrive: finalFor(7800, tyreR(205, 55, 16), 255, 0.75),
  paint: '#f0f0ea', trim: '#38c0c8', glass: '#2a2f38', rim: '#c9a227',
};

// Mazda RX-8 DRIFT: the Renesis turbocharged to ~300 kW, 1,250 kg, RWD; the road car's 4.43 x
// 1.77 on 2.7 (READ), 50 / 50. The rotary revs to 9,000.
const RX8_DRIFT: RosterRow = {
  id: 'madza-rx8', name: 'Madza RX-Eight D', kind: 'rx8', cls: 'drift', maker: 'madza',
  rimIn: 18, ...KIT, ...stiff(1250),
  mass: 1250, lf: 1.35, lr: 1.35, len: 4.43, wid: 1.77,
  curve: realCurve({ idle: 1300, low: 0.5, nm: 400, nmFrom: 4500, nmTo: 6500,
    kw: 300, kwAt: 8000, redline: 9000 }),
  redline: 9000, upshiftRpm: 8600, downshiftRpm: 4000,
  finalDrive: finalFor(9000, tyreR(225, 45, 18), 255, 0.75),
  paint: '#f0f0ea', trim: '#d8262d', glass: '#2a2f38', rim: '#c9a227',
};

// Ford Mustang RTR DRIFT (the Formula Drift Mustang): the 5.0 Coyote V8 supercharged to ~500 kW,
// 1,400 kg, RWD; the S550's 4.784 x 1.916 on 2.72 (READ), 52 / 48 with the engine set back. The
// yaw inertia factor is 2.2 (the kit's 2.6): the inertia grows with the mass and the wheelbase
// (this car's the longest and one of the heaviest) and an RTR car sets its engine back, so its
// mass sits nearer the middle; EST. At the kit's 2.6 the AI spun it in 7 of 72 runs (the others
// 0-3), 14.8 points a run against their 18-24; at 2.2, 2 spins and 17.9 points.
const MUSTANG_DRIFT: RosterRow = {
  id: 'mustung-s550', name: 'Fjord Mustung RTR D', kind: 's550', cls: 'drift', maker: 'fjord',
  rimIn: 18, ...KIT, ...stiff(1400),
  izzK: 2.2,
  mass: 1400, lf: +(2.72 * 0.48).toFixed(4), lr: +(2.72 * 0.52).toFixed(4), len: 4.784,
  wid: 1.916,
  curve: realCurve({ idle: 1300, low: 0.5, nm: 760, nmFrom: 4500, nmTo: 6000,
    kw: 500, kwAt: 7000, redline: 7600 }),
  redline: 7600, upshiftRpm: 7200, downshiftRpm: 3400,
  finalDrive: finalFor(7600, tyreR(255, 40, 19), 255, 0.75),
  paint: '#f0f0ea', trim: '#7ac843', glass: '#2a2f38', rim: '#c9a227',
};

/** Batch 19's pure cars (not road versions): the two hill climb prototypes. */
export const BATCH19_CARS: RosterRow[] = [NORMAL_M20, OHSELLA_PA30];

/** Batch 19's race rows, all of them (carlevels.ts rallyRowOf reads a version's). */
export const BATCH19_RACE: RosterRow[] = [P405_CLIMB, S1E2_CLIMB, P208_CLIMB, EVO_CLIMB,
  COSSIE_CLIMB, ESCUDO_CLIMB, GT86_DRIFT, S14_DRIFT, RX8_DRIFT, MUSTANG_DRIFT];

/** The new road cars in the roster: the race rows whose road twin is new (roadrows32.ts). */
export const BATCH19_PAIR_CARS: RosterRow[] = [ESCUDO_CLIMB, GT86_DRIFT, S14_DRIFT, RX8_DRIFT,
  MUSTANG_DRIFT].map(roadOr);
