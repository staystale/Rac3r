// newcars24.ts - CAR BATCH 17, THE THIN CLASSES: eight new vehicles for the classes with one to
// three cars - the Porch 962C and the Madza 787B (Group C), the Ordi R10 TDI (LMP1), the Toyoter
// Tundrah Trophy Truck, El Torro Locko (monster truck), the Jon Dear 8R 410 (tractor), the
// Folksvagon I.D. Arr (electric hill-climb car) and the Honder S800 (a roadster under 1.2 L). The
// pairs and race rows of the batch are newcars25.ts. Each behind its own switch (core/fixes.ts)
// until the owner passes it; the S800 in the UK traffic at its share (the count is an EST). The
// brief's figures are the foreman's; every number marked EST is a guess and says why. The names
// are PROPOSED (NOTES.md register).
import type { RosterRow } from './cars.ts';
import { FIX } from './core/fixes.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';

// a share of the traffic for each licensed car: the Fiester's 0.46 for its 1,270,805
const SHARE_PER_CAR = 0.46 / 1270805;

// Porsche 962C (1985-94 Group C; the brief: 3.0 L twin-turbo flat-six ~530 kW, ~850 kg, RWD): the
// flat six behind the driver, a five-speed manual, RWD. EST: every number the brief did not give -
// the 7,000 power peak and 8,000 limit, the torque (780 Nm at 4,500-6,000), the 2,770 wheelbase
// and 42 / 58 weight split (the C9's), the 4.8 x 2.0 m body and 1.6 m track, the 355/710-18 slick
// (the TS010's), the ratios (the C9's) and the 3.1 final drive (~365 km/h at the limit), Cd 0.37 x
// 1.95 m^2, the downforce (the C9's), the CG, the grip and the springs; no ABS or traction
// control. The turbos' spool is in physics/turbo.ts.
const P962: RosterRow = {
  id: 'porch-962c', name: 'Porch 962C', kind: 'p962', cls: 'proto',
  rimIn: 18,   // its real rim, inches (what tyres fit)
  cg: 0.3, rideH: 0.05, cyl: 6,
  aids: { abs: false, tcs: false },
  mass: 850, lf: 1.6066, lr: 1.1634, len: 4.8, wid: 2,
  trackWidth: 1.6,
  tyreWidth: 0.355, wheelR: 0.355,
  drive: 0, brakeBiasF: 0.58, caF: 140000,
  caR: 200000, mu: 1.75,
  curve: realCurve({ idle: 2000, low: 0.5, nm: 780, nmFrom: 4500, nmTo: 6000,
    kw: 530, kwAt: 7000, redline: 8000 }),
  redline: 8000, upshiftRpm: 7700, downshiftRpm: 4800, idleRpm: 2000,
  gears: [3, 2, 1.52, 1.2, 0.95], finalDrive: 3.1,
  dragC: dragOf(0.37, 1.95),
  aeroK: 1.8, downforceF: 1.2, downforceR: 1.8,
  susF: 3, susZ: 0.3,
  paint: '#f0f0ea', trim: '#1d3f9a', glass: '#2a2f38', rim: '#16181d',
};

// Mazda 787B (1991 Group C, the Le Mans winner; the brief: 2.6 L four-rotor ~515 kW, 830 kg,
// RWD): the R26B four-rotor behind the driver, a five-speed manual. EST: every number the brief
// did not give - the 9,000 power peak and 9,500 limit (the rotors rev), the torque (607 Nm at
// 6,000-7,500), the 2,660 wheelbase and 42 / 58 weight split, the 4.78 x 2.0 m body and 1.6 m
// track, the 355/710-18 slick, the ratios and the 3.7 final drive (~350 km/h at the limit), Cd
// 0.38 x 1.9 m^2, the downforce (the C9's), the CG, the grip and the springs; no ABS or traction
// control. NO ROTARY SOUND: the engine's note is the nearest baked one (the four-cylinder family,
// as the RX-Sevven's), until the owner has a rotary commissioned.
const M787B: RosterRow = {
  id: 'madza-787b', name: 'Madza 787B', kind: 'm787b', cls: 'proto',
  rimIn: 18,   // its real rim, inches (what tyres fit)
  cg: 0.3, rideH: 0.05, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 830, lf: 1.5428, lr: 1.1172, len: 4.78, wid: 2,
  trackWidth: 1.6,
  tyreWidth: 0.355, wheelR: 0.355,
  drive: 0, brakeBiasF: 0.58, caF: 140000,
  caR: 200000, mu: 1.75,
  curve: realCurve({ idle: 2500, low: 0.5, nm: 607, nmFrom: 6000, nmTo: 7500,
    kw: 515, kwAt: 9000, redline: 9500 }),
  redline: 9500, upshiftRpm: 9100, downshiftRpm: 5800, idleRpm: 2500,
  gears: [2.8, 1.95, 1.5, 1.2, 0.97], finalDrive: 3.7,
  dragC: dragOf(0.38, 1.9),
  aeroK: 1.8, downforceF: 1.2, downforceR: 1.8,
  susF: 3, susZ: 0.3,
  paint: '#f0f0ea', trim: '#f08a1c', glass: '#2a2f38', rim: '#16181d',
};

// Audi R10 TDI (2006-08 LMP1, the first diesel Le Mans winner; the brief: 5.5 L V12 twin-turbo
// diesel ~480 kW, ~900 kg, RWD): the V12 behind the driver, a six-speed sequential. EST: every
// number the brief did not give - the power's 4,200 rpm and the 5,200 limit, the torque (1,150
// Nm at 1,800-3,600: 480 kW needs more than the maker's 1,100), the 2,950 wheelbase and 45 / 55
// split (the R18's), the 4.65 x 2.0 m body and 1.65 m track, the 31/71-18 slick, the ratios (the
// 908's) and the 2.05 final drive (~340 km/h), Cd 0.36 x 1.85 m^2, the downforce (the R13's),
// the CG, the springs; traction control on, no ABS. The turbos' spool is in physics/turbo.ts. A
// different car from the roster's R18 (a V6, 2011).
const R10: RosterRow = {
  id: 'ordi-r10', name: 'Ordi R10 TDI', kind: 'r10', cls: 'proto',
  rimIn: 18,   // its real rim, inches (what tyres fit)
  cg: 0.3, rideH: 0.05, cyl: 12,
  aids: { abs: false, tcs: true },
  mass: 900, lf: 1.6225, lr: 1.3275, len: 4.65, wid: 2,
  trackWidth: 1.65,
  tyreWidth: 0.31, wheelR: 0.355,
  drive: 0, brakeBiasF: 0.58, caF: 140000,
  caR: 200000, mu: 1.75,
  curve: realCurve({ idle: 1500, low: 0.55, nm: 1150, nmFrom: 1800, nmTo: 3600,
    kw: 480, kwAt: 4200, redline: 5200 }),
  redline: 5200, upshiftRpm: 5000, downshiftRpm: 3000, idleRpm: 1500,
  gears: [2.6, 2, 1.62, 1.36, 1.17, 1.02], finalDrive: 2.05,
  dragC: dragOf(0.36, 1.85),
  aeroK: 1.8, downforceF: 1.2, downforceR: 1.8,
  susF: 3, susZ: 0.3,
  paint: '#d9dce0', trim: '#1c1e24', glass: '#2a2f38', rim: '#16181d',
};

// Toyota Tundra trophy truck (an open-class spaceframe truck under a fibreglass Tundra body; the
// brief: ~6.5 L V8 ~560 kW, ~2,500 kg, RWD): the same class as the Effing-150 and the Silverardo
// (src/ttfeel.ts's numbers). EST: every number the brief did not give - the 6,000 power peak and
// 6,800 limit, the torque (940 Nm at 3,800-5,200), a three-speed automatic's ratios and the 5.0
// final drive (the Silverardo's), the 3.1 m wheelbase on a 5.5 x 2.3 m body and 2.0 m track, 50 /
// 50, 40 in tyres on 17-inch rims (the Silverardo's), Cd 0.6 x 3.2 m^2, the CG height, the
// long-travel springs, the tyres' grip and stiffness, the yaw inertia (src/ttfeel.ts's).
const TUNDRATT: RosterRow = {
  id: 'toyoter-tundratt', name: 'Toyoter Tundrah Trophy Truck', kind: 'tundratt',
  cls: 'offroad',
  rimIn: 17,   // its real rim, inches (what tyres fit)
  stockTyre: 'all-terrain',
  cg: 0.95, rideH: 0.6, cyl: 8,
  aids: { abs: false, tcs: false },
  mass: 2500, lf: 1.55, lr: 1.55, len: 5.5, wid: 2.3,
  trackWidth: 2,
  tyreWidth: 0.34, wheelR: 0.5,
  drive: 0, brakeBiasF: 0.6, caF: 135000,
  caR: 170000, mu: 1.07,
  curve: realCurve({ idle: 1000, low: 0.6, nm: 940, nmFrom: 3800, nmTo: 5200,
    kw: 560, kwAt: 6000, redline: 6800 }),
  redline: 6800, upshiftRpm: 6500, downshiftRpm: 3400, idleRpm: 1000,
  gears: [2.48, 1.48, 1], finalDrive: 5.2,
  dragC: dragOf(0.6, 3.2),
  izzK: 3.4,
  susF: 0.9, susZ: 0.45,
  paint: '#e9edf0', trim: '#16181d', glass: '#2a2f38', rim: '#16181d',
};

// El Torro Locko, a Monster Jam-spec monster truck (the brief: 9.5 L supercharged V8 ~1,100 kW,
// ~4,500 kg; the class rules as the Bigfut's: 66 x 43 in tyres on 25-inch rims, a modified
// two-speed automatic, four-wheel drive): EST: every number the brief did not give - the 7,000
// power peak and 7,800 limit, the torque (1,550 Nm at 4,500-6,000), 1.76 / 1.0 and a 20 final
// drive (the Bigfut's), the 5.2 x 3.5 m footprint (a 3.3 m wheelbase, track 2.4 m), Cd 0.8 x 8.5
// m^2, the CG, the soft four-link springs and the tyres' grip; no ABS or traction control. Its
// own body: a bull-horn livery (a parody, no real maker's).
const TORRO: RosterRow = {
  id: 'torro-locko', name: 'El Torro Locko', kind: 'locko', cls: 'offroad',
  rimIn: 25,   // its real rim, inches (what tyres fit)
  stockTyre: 'all-terrain',
  cg: 1.5, rideH: 0.9, cyl: 8,
  aids: { abs: false, tcs: false },
  mass: 4500, lf: 1.65, lr: 1.65, len: 5.2, wid: 3.5,
  trackWidth: 2.4,
  tyreWidth: 1.09, wheelR: 0.838,
  drive: 0.5, brakeBiasF: 0.5, caF: 500000,
  caR: 500000, mu: 1,
  curve: realCurve({ idle: 1500, low: 0.6, nm: 1550, nmFrom: 4500, nmTo: 6000,
    kw: 1100, kwAt: 7000, redline: 7800 }),
  redline: 7800, upshiftRpm: 7400, downshiftRpm: 4000, idleRpm: 1500,
  gears: [1.76, 1], finalDrive: 20,
  dragC: dragOf(0.8, 8.5),
  susF: 0.8, susZ: 0.9,
  paint: '#16181d', trim: '#c8321e', glass: '#2a2f38', rim: '#16181d',
};

// John Deere 8R 410 (2020-; the brief: the 9.0 L six-cylinder turbodiesel ~300 kW, ~12,000 kg,
// four-wheel drive, ~50 km/h): the PowerTech 9.0 along the front, a stepless drive (driven here as
// five steps, as the Fendt's). EST: every number the brief did not give - the power's 1,900 rpm
// and the 2,100 limit, the torque (1,850 Nm at 1,300-1,600), the 3.2 m wheelbase on a 5.6 x 2.55 m
// body and 1.95 m track, 45 / 55, 710/70 R38 tyres (all four drawn alike), the ratios (the
// Fendt's) and the 17.0 final drive (~50 km/h at the limit), Cd 0.9 x 8 m^2, the CG and ride
// height (the Fendt's), the springs; no ABS. Its turbo in physics/turbo.ts.
const DEERE8R: RosterRow = {
  id: 'jondear-8r410', name: 'Jon Dear 8R 410', kind: 'dear8r', cls: 'offroad',
  rimIn: 38,   // its real rim, inches (what tyres fit)
  stockTyre: 'ag-lug',
  cg: 1.05, rideH: 0.45, cyl: 6,
  aids: { abs: false, tcs: false },
  mass: 12000, lf: 1.76, lr: 1.44, len: 5.6, wid: 2.55,
  trackWidth: 1.95,
  tyreWidth: 0.71, wheelR: tyreR(710, 70, 38),
  drive: 0.5, brakeBiasF: 0.65, caF: 370000,
  caR: 650000, mu: 1.33,
  curve: realCurve({ idle: 800, low: 0.65, nm: 1850, nmFrom: 1300, nmTo: 1600,
    kw: 300, kwAt: 1900, redline: 2100 }),
  redline: 2100, upshiftRpm: 2000, downshiftRpm: 1000, idleRpm: 800,
  gears: [4.2, 2.7, 1.8, 1.25, 0.9], finalDrive: 17,
  dragC: dragOf(0.9, 8),
  aeroK: 0.8, downforceF: 0.0, downforceR: 0.0,
  susF: 1.1, susZ: 0.55,
  paint: '#367c2b', trim: '#f2c200', glass: '#37474f', rim: '#f2c200',
};

// Volkswagen I.D. R (2018, the Pikes Peak electric record car; the brief: two motors 500 kW,
// 1,100 kg, AWD, 0-100 ~2.3 s): one fixed reduction to each axle, no gearbox. EST: every number
// the brief did not give - the torque (650 Nm flat to 7,300 rpm, then its 500 kW), the 16,000
// limit, the 7.6 reduction (~262 km/h at the limit), the 2.75 m wheelbase and 48 / 52 split, the
// 4.4 x 2.0 m body and 1.65 m track, 30/68-18 slicks, 50 / 50 drive, Cd 0.6 x 1.6 m^2, the
// downforce (more than the E36 Peak's), the CG (the battery in the floor), the springs;
// traction control on. Its regen 0.2 g off the throttle, as the Tesla's. It uses the existing
// electric sound.
const IDR: RosterRow = {
  id: 'folks-idr', name: 'Folksvagon I.D. Arr', kind: 'idr', cls: 'hillclimb',
  rimIn: 18,   // its real rim, inches (what tyres fit)
  cg: 0.38, rideH: 0.07, regenG: 0.2,
  aids: { abs: false, tcs: false },
  mass: 1100, lf: 1.43, lr: 1.32, len: 4.4, wid: 2,
  trackWidth: 1.65,
  tyreWidth: 0.3, wheelR: 0.33,
  drive: 0.5, brakeBiasF: 0.6, caF: 125000,
  caR: 175000, mu: 1.75,
  curve: [[100, 650], [7300, 650], [9000, 531], [11000, 434], [13000, 367], [15000, 318],
    [16000, 298]],
  redline: 16000, upshiftRpm: 200, downshiftRpm: 150, idleRpm: 100,
  gears: [1.0], finalDrive: 7.6, dragC: dragOf(0.6, 1.6),
  aeroK: 2.4, downforceF: 1.5, downforceR: 2.4, susF: 2.6, susZ: 0.32,
  paint: '#f0f0ea', trim: '#1a4fa0', glass: '#2a2f38', rim: '#16181d',
};

// Honda S800 (1966-70 roadster; the brief: 0.79 L four 51 kW, 770 kg, RWD, 0-100 ~14 s, ~160
// km/h): the 791 cc DOHC four with its four carburettors, a four-speed manual, RWD. EST: every
// number the brief did not give - the power's 8,000 rpm and the 9,000 limit, the torque (67 Nm at
// 5,500-6,500), the 2.0 m wheelbase and 53 / 47 split, the 3.335 x 1.4 m body and 1.16 m track,
// 145/80 R13, the ratios (3.38 / 2.06 / 1.36 / 1.0) and the 5.4 final drive (~165 km/h), Cd
// 0.42 x 1.45 m^2, the CG, the springs; no ABS or stability control. It uses the small-engine
// sound (the four-cylinder family): no sound of its own. Its UK traffic count is an EST (500).
const S800: RosterRow = {
  id: 'honder-s800', name: 'Honder S800', kind: 's800', cls: 'road',
  rimIn: 13,   // its real rim, inches (what tyres fit)
  cg: 0.48, rideH: 0.13, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 770, lf: 0.94, lr: 1.06, len: 3.335, wid: 1.4,
  trackWidth: 1.16,
  tyreWidth: 0.145, wheelR: tyreR(145, 80, 13),
  drive: 0, brakeBiasF: 0.6, caF: 55000,
  caR: 46000, mu: 0.95,
  curve: realCurve({ idle: 1000, low: 0.6, nm: 67, nmFrom: 5500, nmTo: 6500,
    kw: 51, kwAt: 8000, redline: 9000 }),
  redline: 9000, upshiftRpm: 8500, downshiftRpm: 4000, idleRpm: 1000,
  gears: [3.38, 2.06, 1.36, 1], finalDrive: 5.4,
  dragC: dragOf(0.42, 1.45),
  susF: 1.3, susZ: 0.4,
  paint: '#d8d4c2', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

/** One batch-17 car: its row, its switch, its UK licensed count (0: not in traffic), the generic
 * car it comes off. */
interface Batch17Car { row: RosterRow; isOn: boolean; licensed: number; from: string }

// (the S800's UK count is an EST: a few hundred survive)
const CARS: Batch17Car[] = [
  { row: P962, isOn: FIX.porch962, licensed: 0, from: '' },
  { row: M787B, isOn: FIX.madza787, licensed: 0, from: '' },
  { row: R10, isOn: FIX.ordir10, licensed: 0, from: '' },
  { row: TUNDRATT, isOn: FIX.tundratt, licensed: 0, from: '' },
  { row: TORRO, isOn: FIX.torolocko, licensed: 0, from: '' },
  { row: DEERE8R, isOn: FIX.jondear, licensed: 0, from: '' },
  { row: IDR, isOn: FIX.idr, licensed: 0, from: '' },
  { row: S800, isOn: FIX.s800, licensed: 500, from: 'hatch-rwd' },
];

/** Car batch 17's plain new cars that are switched on (newcars.ts NEW_CARS takes them). */
export const BATCH17_CARS: RosterRow[] = CARS.filter((car) => car.isOn).map((car) => car.row);

/** Batch 17's traffic weights (ai/trafficCtx.ts VEH), each off its generic car's. */
export const BATCH17_TRAFFIC: { carId: string; weight: number; from: string }[] = CARS
  .filter((car) => car.isOn && car.licensed > 0)
  .map((car) => ({ carId: car.row.id, weight: car.licensed * SHARE_PER_CAR, from: car.from }));

/**
 * The traffic weight batch 17 takes off a generic car.
 * @param genericId the generic car's roster id
 * @returns the weight
 */
export const batch17Share = (genericId: string): number => BATCH17_TRAFFIC
  .filter((car) => car.from === genericId).reduce((sum, car) => sum + car.weight, 0);
