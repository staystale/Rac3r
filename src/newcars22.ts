// newcars22.ts - CAR BATCH 15's RACE ROWS: eight race builds of cars the roster already holds
// (their roster rows are their road cars, as the Xsarah Kit Car's and the Pollo R Supercar's in
// newcars21.ts): the Nissun GT-Arr, Lamburghini Hurrikan and Aston Martyr Vantage GT3 cars, the
// Vaxhaul Ashtray and Hiyundai i30 N BTCC cars, the Fjord Arr-Ess 200 and Renolt Cinq Turbo 2
// Group B cars and the Vaxhaul Coarsa Super 1600. One car, one id: the road row in the roster
// and the race row reached by levels (carlevels.ts rallyLevels, rallyBuildSpec) into its class.
// The figures are the brief's where no page was
// opened; every number marked EST is a guess and says why. The final drives are set for each road
// car's own tyre radius (the physics keeps it), so each gear tops out at the race car's speed. The
// names are PROPOSED (NOTES.md register).
import type { RosterRow } from './cars.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';

// Nissan GT-R Nismo GT3 (2015-, the brief's 3.8 L twin-turbo V6, ~400 kW EST, ~1,300 kg EST):
// the VR38 behind the front axle, a rear transaxle, RWD (the road car is four-wheel drive; the
// GT3 car is rear-driven: the brief). EST: every number - the 6,800 peak and the 7,500 limit, the
// torque (650 Nm at 3,500-5,500), the 2.0 m width and 4.69 m length, the 1.70 track, the 30/68-18
// front and 31/71-18 rear slicks, the six ratios and the final drive (the GT3 cars' ~285 km/h
// set), Cd 0.45 x 2.1 m^2, 52 / 48, the CG, the grip, downforce and springs (the BMV M4 GT3's).
const GTARR_GT3: RosterRow = {
  id: 'nissun-gtarr', name: 'Nissun GT-Arr GT3', kind: 'gtarr', cls: 'gt', maker: 'nissun',
  rimIn: 18,   // its real rim, inches (what tyres fit)
  cg: 0.43, rideH: 0.08, cyl: 6,
  aids: { abs: true, tcs: true },
  mass: 1300, lf: 1.3344, lr: 1.4456, len: 4.69, wid: 2.0, trackWidth: 1.7,
  tyreWidth: 0.31, wheelR: 0.355,
  drive: 0.0, brakeBiasF: 0.62, caF: 120000, caR: 160000, mu: 1.6,
  curve: realCurve({ idle: 1300, low: 0.6, nm: 650, nmFrom: 3500, nmTo: 5500,
    kw: 400, kwAt: 6800, redline: 7500 }),
  redline: 7500, upshiftRpm: 7300, downshiftRpm: 4200, idleRpm: 1300,
  gears: [3.1, 2.25, 1.8, 1.5, 1.29, 1.13], finalDrive: 3.1,
  dragC: dragOf(0.45, 2.1),
  aeroK: 1.3, downforceF: 0.95, downforceR: 1.2, susF: 2.2, susZ: 0.32,
  paint: '#f0f0ea', trim: '#c8342a', glass: '#2a2f38', rim: '#16181d',
};

// Lamborghini Huracan GT3 Evo (2019-, the brief's 5.2 L naturally aspirated V10, ~415 kW EST,
// ~1,290 kg EST): the V10 behind the seats, RWD (the road car is four-wheel drive; the GT3 car
// is rear-driven: the brief). EST: every number - the 7,800 peak and the 8,500 limit, the torque
// (560 Nm at 5,500-7,000), the 2.0 m width and 4.55 m length, the 1.70 track, the 30/68-18 front
// and 31/71-18 rear slicks, the six ratios and the final drive (the GT3 cars' ~285 km/h set), Cd
// 0.45 x 2.1 m^2, 43 / 57, the CG, the grip, downforce and springs (the BMV M4 GT3's).
const HURACAN_GT3: RosterRow = {
  id: 'lambo-awd', name: 'Lamburghini Hurrikan GT3 Evo', kind: 'lambo', cls: 'gt',
  maker: 'lamburghini',
  rimIn: 18,   // its real rim, inches (what tyres fit)
  cg: 0.42, rideH: 0.08, cyl: 10,
  aids: { abs: true, tcs: true },
  mass: 1290, lf: 1.4934, lr: 1.1266, len: 4.55, wid: 2.0, trackWidth: 1.7,
  tyreWidth: 0.31, wheelR: 0.355,
  drive: 0.0, brakeBiasF: 0.62, caF: 118000, caR: 165000, mu: 1.6,
  curve: realCurve({ idle: 1500, low: 0.6, nm: 560, nmFrom: 5500, nmTo: 7000,
    kw: 415, kwAt: 7800, redline: 8500 }),
  redline: 8500, upshiftRpm: 8300, downshiftRpm: 4800, idleRpm: 1500,
  gears: [3.1, 2.3, 1.85, 1.5, 1.28, 1.12], finalDrive: 3.5,
  dragC: dragOf(0.45, 2.1),
  aeroK: 1.3, downforceF: 0.9, downforceR: 1.25, susF: 2.2, susZ: 0.32,
  paint: '#f0f0ea', trim: '#16181d', glass: '#2a2f38', rim: '#16181d',
};

// Aston Martin Vantage GT3 (2018-, the brief's 4.0 L twin-turbo V8, ~410 kW EST, ~1,250 kg EST):
// the V8 along the front, RWD, a rear transaxle. EST: every number - the 6,200 peak and the
// 7,000 limit, the torque (700 Nm at 2,750-5,500), the 2.0 m width and 4.65 m length, the 1.70
// track, the 30/68-18 front and 31/71-18 rear slicks, the six ratios and the final drive (the GT3
// cars' ~285 km/h set), Cd 0.45 x 2.1 m^2, 50 / 50, the CG, the grip, downforce and springs (the
// BMV M4 GT3's).
const VANTAGE_GT3: RosterRow = {
  id: 'aston-vantage', name: 'Aston Martyr Vantage GT3', kind: 'vantage', cls: 'gt',
  maker: 'astonmartyr',
  rimIn: 18,   // its real rim, inches (what tyres fit)
  cg: 0.43, rideH: 0.08, cyl: 8,
  aids: { abs: true, tcs: true },
  mass: 1250, lf: 1.352, lr: 1.352, len: 4.65, wid: 2.0, trackWidth: 1.7,
  tyreWidth: 0.31, wheelR: 0.355,
  drive: 0.0, brakeBiasF: 0.62, caF: 120000, caR: 160000, mu: 1.6,
  curve: realCurve({ idle: 1300, low: 0.6, nm: 700, nmFrom: 2750, nmTo: 5500,
    kw: 410, kwAt: 6200, redline: 7000 }),
  redline: 7000, upshiftRpm: 6800, downshiftRpm: 4000, idleRpm: 1300,
  gears: [3.1, 2.25, 1.8, 1.5, 1.29, 1.13], finalDrive: 2.91,
  dragC: dragOf(0.45, 2.1),
  aeroK: 1.3, downforceF: 0.95, downforceR: 1.2, susF: 2.2, susZ: 0.32,
  paint: '#f0f0ea', trim: '#2d5a3d', glass: '#2a2f38', rim: '#16181d',
};

// Vauxhall Astra (J) NGTC (BTCC, 2012-14; the class's figures, the brief's): the 2.0 L turbo
// four across the front, 261 kW, 1,280 kg with the driver, FWD, an Xtrac six-speed sequential,
// NGTC's 1,875 mm width, 265/660 R18 slicks. EST: the length (4.42 m), the torque (450 Nm at
// 3,500-5,500), the 6,500 peak and 7,000 limit, the ratios and final drive (the Civvic BTCC's),
// Cd 0.40 x 2.1 m^2, 58 / 42, the 1.68 track, the CG, the grip, downforce and springs (the
// Civvic BTCC's); no aids.
const ASTRA_BTCC: RosterRow = {
  id: 'ashtray-j', name: 'Vaxhaul Ashtray BTCC', kind: 'ashtray', cls: 'touring', maker: 'vaxhaul',
  rimIn: 18,   // its real rim, inches (what tyres fit)
  cg: 0.45, rideH: 0.07, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1280, lf: 1.1277, lr: 1.5573, len: 4.42, wid: 1.875, trackWidth: 1.68,
  tyreWidth: 0.265, wheelR: 0.33,
  drive: 1.0, brakeBiasF: 0.65, caF: 115000, caR: 115000, mu: 1.5,
  curve: realCurve({ idle: 1500, low: 0.6, nm: 450, nmFrom: 3500, nmTo: 5500,
    kw: 261, kwAt: 6500, redline: 7000 }),
  redline: 7000, upshiftRpm: 6800, downshiftRpm: 3800, idleRpm: 1500,
  gears: [2.92, 2.21, 1.8, 1.52, 1.31, 1.15], finalDrive: 2.9,
  dragC: dragOf(0.4, 2.1),
  aeroK: 1.2, downforceF: 0.35, downforceR: 0.45, susF: 2.4, susZ: 0.32,
  paint: '#f0f0ea', trim: '#1d3f9a', glass: '#2a2f38', rim: '#16181d',
};

// Hyundai i30 N NGTC (BTCC, 2018-19; the class's figures, the brief's): the 2.0 L turbo four
// across the front, 261 kW, 1,280 kg with the driver, FWD, an Xtrac six-speed sequential, NGTC's
// 1,875 mm width, 265/660 R18 slicks. EST: the torque (450 Nm at 3,500-5,500), the 6,500 peak and
// 7,000 limit, the ratios and final drive (the Civvic BTCC's), Cd 0.40 x 2.1 m^2, 58 / 42, the
// 1.68 track, the CG, the grip, downforce and springs (the Civvic BTCC's); no aids.
const I30N_BTCC: RosterRow = {
  id: 'hiyundai-i30n', name: 'Hiyundai i30 N BTCC', kind: 'i30n', cls: 'touring', maker: 'hiyundai',
  rimIn: 18,   // its real rim, inches (what tyres fit)
  cg: 0.45, rideH: 0.07, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1280, lf: 1.113, lr: 1.537, len: 4.455, wid: 1.875, trackWidth: 1.68,
  tyreWidth: 0.265, wheelR: 0.33,
  drive: 1.0, brakeBiasF: 0.65, caF: 115000, caR: 115000, mu: 1.5,
  curve: realCurve({ idle: 1500, low: 0.6, nm: 450, nmFrom: 3500, nmTo: 5500,
    kw: 261, kwAt: 6500, redline: 7000 }),
  redline: 7000, upshiftRpm: 6800, downshiftRpm: 3800, idleRpm: 1500,
  gears: [2.92, 2.21, 1.8, 1.52, 1.31, 1.15], finalDrive: 3.0,
  dragC: dragOf(0.4, 2.1),
  aeroK: 1.2, downforceF: 0.35, downforceR: 0.45, susF: 2.4, susZ: 0.32,
  paint: '#f0f0ea', trim: '#1d3f9a', glass: '#2a2f38', rim: '#16181d',
};

// Ford RS200 Group B (1985-86; the brief's 1.8 L turbo, ~335 kW EST, ~1,000 kg EST, 4WD): the
// mid-mounted four, the transaxle in front of it, the road car's 37 / 63 rear-biased four-wheel
// drive and its 2,540 mm wheelbase. EST: every number - the 7,000 peak and the 8,000 limit, the
// torque (520 Nm at 4,500-5,500), the width on its flares (1.78 m), the 1.50 track, 205/65 R15
// gravel tyres, the five ratios and the final drive (the Group B class's ~200 km/h set), Cd 0.40
// x 1.9 m^2, 49 / 51, the CG, the grip and springs (the Group B Manta's); no aids.
const RS200_GB: RosterRow = {
  id: 'fjord-rs200', name: 'Fjord Arr-Ess 200 Evo', kind: 'rs200', cls: 'rally', maker: 'fjord',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.17, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1000, lf: 1.29, lr: 1.24, len: 4.0, wid: 1.78, trackWidth: 1.5,
  tyreWidth: 0.205, wheelR: tyreR(205, 65, 15),
  drive: 0.37, brakeBiasF: 0.62, caF: 110000, caR: 112000, mu: 1.4,
  curve: realCurve({ idle: 1300, low: 0.5, nm: 520, nmFrom: 4500, nmTo: 5500,
    kw: 335, kwAt: 7000, redline: 8000 }),
  redline: 8000, upshiftRpm: 7700, downshiftRpm: 4600, idleRpm: 1200,
  gears: [2.9, 2.0, 1.55, 1.25, 1.0], finalDrive: 4.77,
  dragC: dragOf(0.4, 1.9),
  susF: 1.15, susZ: 0.44,
  paint: '#f0f0ea', trim: '#1f4e8c', glass: '#2a2f38', rim: '#f0f0ea',
};

// Renault 5 Maxi Turbo (1985, Group B; the brief's 1.5 L turbo, mid-engined, ~260 kW EST,
// ~960 kg EST, RWD): the road Turbo 2's body and 2,430 mm wheelbase with the engine behind the
// seats. EST: every number - the 6,800 peak and the 7,500 limit, the torque (450 Nm at
// 4,500-5,500), the width on its flares (1.78 m), the 1.50 track, 205/65 R15 gravel tyres, the
// five ratios and the final drive (the Group B class's ~200 km/h set), Cd 0.42 x 1.9 m^2, 37 /
// 63, the CG, the grip and springs (the Group B Manta's); no aids.
const CINQ_MAXI: RosterRow = {
  id: 'renolt-cinqt2', name: 'Renolt Cinq Maxi Turbo', kind: 'cinqt2', cls: 'rally',
  maker: 'renolt',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.17, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 960, lf: 1.5309, lr: 0.8991, len: 3.66, wid: 1.78, trackWidth: 1.5,
  tyreWidth: 0.205, wheelR: tyreR(205, 65, 15),
  drive: 0.0, brakeBiasF: 0.62, caF: 110000, caR: 112000, mu: 1.4,
  curve: realCurve({ idle: 1300, low: 0.5, nm: 450, nmFrom: 4500, nmTo: 5500,
    kw: 260, kwAt: 6800, redline: 7500 }),
  redline: 7500, upshiftRpm: 7200, downshiftRpm: 4400, idleRpm: 1200,
  gears: [2.6, 1.8, 1.4, 1.15, 0.96], finalDrive: 4.01,
  dragC: dragOf(0.42, 1.9),
  susF: 1.15, susZ: 0.44,
  paint: '#f0f0ea', trim: '#c8102e', glass: '#2a2f38', rim: '#f0f0ea',
};

// Opel Corsa S1600 (Super 1600, 2002-05; the brief's 1.6 L NA four, ~150 kW EST, ~1,000 kg EST,
// FWD): the 1.6 16-valve across the nose, a sequential box. EST: every number - the power's
// 8,000 rpm and the 8,800 limit, the torque (175 Nm at 6,500-7,500), the width on its flares
// (1.76 m), the 1.54 track, 17/63-17 tyres (the class's), the six ratios and the final drive
// (set for ~185 km/h), Cd 0.36 x 1.9 m^2, 62 / 38, the CG, the grip and springs
// (the Swift S1600's); no aids.
const COARSA_S1600: RosterRow = {
  id: 'coarsa-c', name: 'Vaxhaul Coarsa S1600', kind: 'coarsa', cls: 'rx', maker: 'vaxhaul',
  rimIn: 17,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.17, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1000, lf: 0.947, lr: 1.544, len: 3.817, wid: 1.76, trackWidth: 1.54,
  tyreWidth: 0.17, wheelR: 0.3145,
  drive: 1, brakeBiasF: 0.62, caF: 110000, caR: 112000, mu: 1.43,
  curve: realCurve({ idle: 1300, low: 0.45, nm: 175, nmFrom: 6500, nmTo: 7500,
    kw: 150, kwAt: 8000, redline: 8800 }),
  redline: 8200, upshiftRpm: 7900, downshiftRpm: 4800, idleRpm: 1200,
  gears: [3, 2.2, 1.75, 1.45, 1.22, 1.05], finalDrive: 4.7,
  dragC: dragOf(0.36, 1.9),
  susF: 1.15, susZ: 0.44,
  paint: '#f0f0ea', trim: '#16181d', glass: '#2a2f38', rim: '#f0f0ea',
};

/** Batch 15's race rows, all of them (carlevels.ts rallyRowOf reads a road version's). */
export const BATCH15_RALLY: RosterRow[] = [GTARR_GT3, HURACAN_GT3, VANTAGE_GT3, ASTRA_BTCC,
  I30N_BTCC, RS200_GB, CINQ_MAXI, COARSA_S1600];
