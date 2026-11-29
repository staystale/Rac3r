// newcars6.ts - CAR BATCH 5, BEGINNERS (owner 11-29: the padding plan's batch 5): the slowest
// road cars - the old city cars, the everyday hatches, the kei roadsters and the little Jimny -
// each its real specs (the research: the cars folder's research-batch5.md; kerb weights, no
// driver, as every road car), its own crash parts (carbits.ts), its own painter
// (render/beginnerlooks.ts) and its real share of the traffic (the UK's licensed count, DfT / DVLA
// VEH0120 / VEH0124, 2025 Q4, against the Fiester's 1,270,805 = 0.46). Each behind its own switch
// (core/fixes.ts). NO REPEATS: none is a second copy of a roster model.
import type { RosterRow } from './cars.ts';
import { FIX } from './core/fixes.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';

// a share of the traffic for each licensed car: the Fiester's 0.46 for its 1,270,805
const SHARE_PER_CAR = 0.46 / 1270805;

// Citroen 2CV6 Special (1979-90; ultimatespecs, Autocar 1975 test): the 602 cc air-cooled flat
// twin along the front ahead of the axle, 21 kW (29 PS) at 5,750, 39 Nm at 3,000; FWD, four-speed
// 5.20 / 2.65 / 1.78 / 1.31, final 4.125 (Autocar); 585 kg, 59.1 / 40.9 (Autocar, measured);
// 3,830 x 1,480, wheelbase 2,400, track 1,260; 125 R15; Cd 0.51; 115 km/h, 0-100 35 s. EST: the
// 6,500 limit (at most the peak's rpm / 0.88), the area (1.72 m^2: set toward its 115 km/h - the
// derived 2.01 held it to 102 on its sourced gearing), the soft springs.
const TWOCV: RosterRow = {
  id: 'citrone-2cv', name: 'Citrone Too-See-Vee', kind: 'twocv', cls: 'road', sub: 'Hatch',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.6, rideH: 0.2, cyl: 2,
  aids: { abs: false, tcs: false },
  mass: 585, lf: 0.982, lr: 1.418, len: 3.83, wid: 1.48, trackWidth: 1.26,
  tyreWidth: 0.125, wheelR: tyreR(125, 80, 15),
  drive: 1.0, brakeBiasF: 0.68, caF: 47000, caR: 40000, mu: 0.95,
  curve: realCurve({ idle: 800, low: 0.65, nm: 39, nmFrom: 2800, nmTo: 3500,
    kw: 21, kwAt: 5750, redline: 6500 }),
  redline: 6500, upshiftRpm: 6200, downshiftRpm: 2600, idleRpm: 800,
  gears: [5.2, 2.65, 1.78, 1.31], finalDrive: 4.125, dragC: dragOf(0.51, 1.72),
  susF: 1.25, susZ: 0.35,
  // the Special's red, the canvas roof black (the second colour)
  paint: '#b8282a', trim: '#1c1d22', glass: '#2a2f38', rim: '#c9ccd4',
};

// Fiat 126 650 (1977-87, the UK De Ville; ultimatespecs, en.wikipedia): the 652 cc air-cooled
// upright twin in the tail, 18 kW (24 PS) at 4,500, 41 Nm at 3,000; RWD, four-speed; 600 kg;
// 3,054 x 1,378, wheelbase 1,840; 135 R12; 105 km/h, 0-100 48 s (weak). EST: the ratios (the
// 500 / 126 box, unverified), the track (the BIS's 1.15), 40 / 60, the 5,100 limit, Cd 0.45.
const FYAT126: RosterRow = {
  id: 'fyat-126', name: 'Fyat 126', kind: 'fyat126', cls: 'road', sub: 'Hatch',
  rimIn: 12,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.15, cyl: 2,
  aids: { abs: false, tcs: false },
  mass: 600, lf: 1.104, lr: 0.736, len: 3.054, wid: 1.378, trackWidth: 1.15,
  tyreWidth: 0.135, wheelR: tyreR(135, 80, 12),
  drive: 0.0, brakeBiasF: 0.6, caF: 45000, caR: 50000, mu: 0.95,
  curve: realCurve({ idle: 800, low: 0.65, nm: 41, nmFrom: 2600, nmTo: 3400,
    kw: 18, kwAt: 4500, redline: 5100 }),
  redline: 5100, upshiftRpm: 4900, downshiftRpm: 2200, idleRpm: 800,
  gears: [3.25, 2.067, 1.3, 0.872], finalDrive: 4.875, dragC: dragOf(0.45, 1.53),
  susF: 1.4, susZ: 0.38,
  paint: '#e3c64a', trim: '#2a2d34', glass: '#2a2f38', rim: '#c9ccd4',
};

// Trabant 601 saloon (en.wikipedia, auto-data): the 594.5 cc air-cooled two-stroke twin across
// the front, 19.1 kW (26 PS) at 4,200, 54 Nm at 3,000; FWD, four-speed 4.08 / 2.32 / 1.52 /
// 1.103, final 4.33; 615 kg; 3,555 x 1,505, wheelbase 2,020, tracks 1,206 / 1,255; 145/80 SR13;
// 100 km/h. EST: 60 / 40, the 4,700 limit, Cd 0.45, 0-100 ~35 s; the two-tone roof.
const TRABUNT: RosterRow = {
  id: 'trabunt-601', name: 'Trabunt 601', kind: 'trabunt', cls: 'road', sub: 'Hatch',
  rimIn: 13,   // its real rim, inches (what tyres fit)
  cg: 0.55, rideH: 0.17, cyl: 2,
  aids: { abs: false, tcs: false },
  mass: 615, lf: 0.808, lr: 1.212, len: 3.555, wid: 1.505, trackWidth: 1.23,
  tyreWidth: 0.145, wheelR: tyreR(145, 80, 13),
  drive: 1.0, brakeBiasF: 0.66, caF: 48000, caR: 41000, mu: 0.95,
  curve: realCurve({ idle: 800, low: 0.7, nm: 54, nmFrom: 2600, nmTo: 3400,
    kw: 19.1, kwAt: 4200, redline: 4700 }),
  redline: 4700, upshiftRpm: 4500, downshiftRpm: 2200, idleRpm: 800,
  gears: [4.08, 2.32, 1.52, 1.103], finalDrive: 4.33, dragC: dragOf(0.45, 1.84),
  susF: 1.35, susZ: 0.38,
  // pastel blue, the white roof (the second colour)
  paint: '#8fb4c8', trim: '#ecebe4', glass: '#2a2f38', rim: '#c9ccd4',
};

// Ford Ka Mk1 1.3 70 PS (2002-08; auto-data, cars-data): the 1,299 cc OHV four across the front,
// 51 kW at 5,500, 106 Nm at 3,000; FWD, five-speed; 890 kg; 3,620 x 1,639, wheelbase 2,448,
// tracks 1,395 / 1,411; 165/60 R14; 167 km/h, 0-100 14.1 s. EST: 62 / 38, the 6,000 limit, the
// ratios (a placeholder 0.76 top and 4.06 final, unverified), Cd 0.35, ABS (optional: off).
const KAR: RosterRow = {
  id: 'fjord-kar', name: 'Fjord Kar', kind: 'kar', cls: 'road', sub: 'Hatch',
  rimIn: 14,   // its real rim, inches (what tyres fit)
  cg: 0.52, rideH: 0.14, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 890, lf: 0.93, lr: 1.518, len: 3.62, wid: 1.639, trackWidth: 1.4,
  tyreWidth: 0.165, wheelR: tyreR(165, 60, 14),
  drive: 1.0, brakeBiasF: 0.68, caF: 70000, caR: 60000, mu: 1.0,
  curve: realCurve({ idle: 800, low: 0.65, nm: 106, nmFrom: 2600, nmTo: 3500,
    kw: 51, kwAt: 5500, redline: 6000 }),
  redline: 6000, upshiftRpm: 5700, downshiftRpm: 2500, idleRpm: 800,
  gears: [3.58, 1.93, 1.28, 0.95, 0.76], finalDrive: 4.06, dragC: dragOf(0.35, 1.93),
  susF: 1.45, susZ: 0.4,
  // red, the unpainted grey bumpers and arch trims (the second colour)
  paint: '#c8102e', trim: '#5b5f66', glass: '#2a2f38', rim: '#c9ccd4',
};

// Honda Jazz Mk1 1.4 i-DSI manual (2002-08; auto-data): the L13A 1,339 cc four across the front,
// 61 kW (83 PS) at 5,700, 119 Nm at 2,800; FWD, five-speed; 980 kg; 3,830 x 1,675, wheelbase
// 2,450, tracks 1,460 / 1,445; 185/55 R15; ABS; 170 km/h, 0-100 12.0 s. EST: 61 / 39, the 6,200
// limit, the ratios and final drive (none found), Cd 0.33.
const JASS: RosterRow = {
  id: 'honder-jass', name: 'Honder Jass', kind: 'jass', cls: 'road', sub: 'Hatch',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.56, rideH: 0.15, cyl: 4,
  aids: { abs: true, tcs: false },
  mass: 980, lf: 0.956, lr: 1.494, len: 3.83, wid: 1.675, trackWidth: 1.45,
  tyreWidth: 0.185, wheelR: tyreR(185, 55, 15),
  drive: 1.0, brakeBiasF: 0.68, caF: 76000, caR: 64000, mu: 1.02,
  curve: realCurve({ idle: 750, low: 0.68, nm: 119, nmFrom: 2600, nmTo: 3400,
    kw: 61, kwAt: 5700, redline: 6200 }),
  redline: 6200, upshiftRpm: 5900, downshiftRpm: 2500, idleRpm: 750,
  gears: [3.14, 1.84, 1.25, 0.97, 0.78], finalDrive: 4.29, dragC: dragOf(0.33, 2.17),
  susF: 1.5, susZ: 0.4,
  paint: '#b9bdc4', trim: '#2a2d34', glass: '#2a2f38', rim: '#c9ccd4',
};

// Dacia Sandero Mk1 1.4 MPI (2008-10, never sold new in the UK; auto-data, renaultbook.ru): the
// K7J 1,390 cc four across the front, 55 kW (75 PS) at 5,500, 112 Nm at 3,000; FWD, five-speed
// 3.727 / 2.043 / 1.393 / 1.029 / 0.795, final 4.214; 975 kg; 4,020 x 1,746, wheelbase 2,588,
// tracks 1,480 / 1,469; 185/65 R15; Cd 0.36; ABS; 161 km/h, 0-100 13.0 s. EST: 62 / 38, the 6,000
// limit.
const SANDYRO: RosterRow = {
  id: 'darcia-sandyro', name: 'Darcia Sandyro', kind: 'sandyro', cls: 'road', sub: 'Hatch',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.55, rideH: 0.16, cyl: 4,
  aids: { abs: true, tcs: false },
  mass: 975, lf: 0.983, lr: 1.605, len: 4.02, wid: 1.746, trackWidth: 1.475,
  tyreWidth: 0.185, wheelR: tyreR(185, 65, 15),
  drive: 1.0, brakeBiasF: 0.68, caF: 76000, caR: 64000, mu: 1.0,
  curve: realCurve({ idle: 750, low: 0.65, nm: 112, nmFrom: 2700, nmTo: 3500,
    kw: 55, kwAt: 5500, redline: 6000 }),
  redline: 6000, upshiftRpm: 5700, downshiftRpm: 2500, idleRpm: 750,
  gears: [3.727, 2.043, 1.393, 1.029, 0.795], finalDrive: 4.214, dragC: dragOf(0.36, 2.28),
  susF: 1.45, susZ: 0.4,
  paint: '#3c6fa8', trim: '#22252b', glass: '#2a2f38', rim: '#9aa0a8',
};

// Kia cee'd ED 1.6 CVVT five-door (2007-09; auto-data, carbaze): the G4FC 1,591 cc four across
// the front, 90 kW (122 PS) at 6,200, 154 Nm; FWD, five-speed (0.84 top, 4.41 final); 1,263 kg;
// 4,235 x 1,790, wheelbase 2,650, tracks 1,546 / 1,544; Cd 0.33 (weak); ABS; 192 km/h, 0-100
// 10.8 s. EST: the torque's band from ~4,200 (auto-data's 5,200 looks high), the lower ratios,
// 205/55 R16 (the UK 1.6's), 61 / 39, the 6,800 limit, stability control (standard on most UK
// trims: on).
const KIYASEED: RosterRow = {
  id: 'kiya-seed', name: 'Kiya Seed', kind: 'kiyaseed', cls: 'road', sub: 'Hatch',
  rimIn: 16,   // its real rim, inches (what tyres fit)
  cg: 0.53, rideH: 0.15, cyl: 4,
  aids: { abs: true, tcs: true },
  mass: 1263, lf: 1.034, lr: 1.616, len: 4.235, wid: 1.79, trackWidth: 1.545,
  tyreWidth: 0.205, wheelR: tyreR(205, 55, 16),
  drive: 1.0, brakeBiasF: 0.68, caF: 95000, caR: 82000, mu: 1.05,
  curve: realCurve({ idle: 750, low: 0.62, nm: 154, nmFrom: 4000, nmTo: 5200,
    kw: 90, kwAt: 6200, redline: 6800 }),
  redline: 6800, upshiftRpm: 6500, downshiftRpm: 2800, idleRpm: 750,
  gears: [3.62, 1.95, 1.37, 1.03, 0.84], finalDrive: 4.41, dragC: dragOf(0.33, 2.25),
  susF: 1.5, susZ: 0.4,
  paint: '#22252b', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Mazda3 BK 1.6 hatch, manual (2003-06; auto-data): the MZR Z6 1,598 cc four across the front,
// 77 kW (105 PS) at 6,000, 145 Nm at 4,000; FWD, five-speed; 1,185 kg; 4,420 x 1,755, wheelbase
// 2,640, tracks 1,530 / 1,515; 205/55 R16; Cd 0.34; ABS; 182 km/h, 0-100 11.0 s. EST: the
// ratios and final drive (none found for the manual), 61 / 39, the 6,500 limit.
const MADZAFREE: RosterRow = {
  id: 'madza-free', name: 'Madza Free', kind: 'madzafree', cls: 'road', sub: 'Hatch',
  rimIn: 16,   // its real rim, inches (what tyres fit)
  cg: 0.52, rideH: 0.15, cyl: 4,
  aids: { abs: true, tcs: false },
  mass: 1185, lf: 1.03, lr: 1.61, len: 4.42, wid: 1.755, trackWidth: 1.52,
  tyreWidth: 0.205, wheelR: tyreR(205, 55, 16),
  drive: 1.0, brakeBiasF: 0.68, caF: 90000, caR: 78000, mu: 1.04,
  curve: realCurve({ idle: 750, low: 0.62, nm: 145, nmFrom: 3600, nmTo: 4600,
    kw: 77, kwAt: 6000, redline: 6500 }),
  redline: 6500, upshiftRpm: 6200, downshiftRpm: 2700, idleRpm: 750,
  gears: [3.42, 1.84, 1.29, 0.97, 0.76], finalDrive: 4.1, dragC: dragOf(0.34, 2.19),
  susF: 1.5, susZ: 0.4,
  paint: '#9c2a2a', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Suzuki Cappuccino EA11R (the UK car, 1993-95; en.wikipedia, carfromjapan, Autocar): the F6A
// 657 cc turbo triple along the front behind the axle, 47 kW (64 PS) at 6,500, 85 Nm at 4,000;
// RWD, five-speed 3.478 / 2.02 / 1.352 / 1.0 / 0.79, final 5.125; 725 kg, 50 / 50 (claimed);
// 3,295 x 1,395, wheelbase 2,060; 165/65 R14; limited to 137 km/h (85 mph: physics/limiter.ts);
// 0-60 mph 11.3 s (Autocar, measured; claims 8.0-8.2). EST: the track (1.205), the 7,300 limit
// (at most the peak's rpm / 0.88), Cd 0.38; no ABS (the BA option's).
const CAPUCHINO: RosterRow = {
  id: 'suzooki-capuchino', name: 'Suzooki Capuchino', kind: 'capuchino', cls: 'road',
  sub: 'Sports', rimIn: 14,   // its real rim, inches (what tyres fit)
  cg: 0.45, rideH: 0.13, cyl: 3,
  aids: { abs: false, tcs: false },
  mass: 725, lf: 1.03, lr: 1.03, len: 3.295, wid: 1.395, trackWidth: 1.205,
  tyreWidth: 0.165, wheelR: tyreR(165, 65, 14),
  drive: 0.0, brakeBiasF: 0.64, caF: 60000, caR: 62000, mu: 1.02,
  curve: realCurve({ idle: 900, low: 0.5, nm: 85, nmFrom: 3600, nmTo: 4600,
    kw: 47, kwAt: 6500, redline: 7300 }),
  redline: 7300, upshiftRpm: 7000, downshiftRpm: 3200, idleRpm: 900,
  gears: [3.478, 2.02, 1.352, 1.0, 0.79], finalDrive: 5.125, dragC: dragOf(0.38, 1.41),
  susF: 1.55, susZ: 0.38,
  // red, the hard top's panels a deeper red (the second colour)
  paint: '#c8102e', trim: '#9c1020', glass: '#2a2f38', rim: '#c9ccd4',
};

// Honda Beat PP1 (1991-96, Japan only; en.wikipedia, tc-v, goo-net): the E07A 656 cc triple
// across the car behind the seats, a throttle a cylinder, 47 kW (64 PS) at 8,100, 60 Nm at 7,000;
// RWD, five-speed 3.428 / 2.166 / 1.576 / 1.172 / 0.941, final 5.714; 760 kg; 3,295 x 1,395,
// wheelbase 2,280, tracks 1,210; 155/65 R13 front, 165/60 R14 rear; limited to 135 km/h; 0-100
// 13.3 s (weak). EST: 43 / 57, the 8,500 limit, Cd 0.38, no ABS.
const BEET: RosterRow = {
  id: 'honder-beet', name: 'Honder Beet', kind: 'beet', cls: 'road', sub: 'Sports',
  rimIn: 14,   // its real rim, inches (what tyres fit; 13 at the front)
  cg: 0.45, rideH: 0.13, cyl: 3,
  aids: { abs: false, tcs: false },
  mass: 760, lf: 1.3, lr: 0.98, len: 3.295, wid: 1.395, trackWidth: 1.21,
  tyreWidth: 0.165, wheelR: tyreR(165, 60, 14),
  drive: 0.0, brakeBiasF: 0.6, caF: 58000, caR: 66000, mu: 1.02,
  curve: realCurve({ idle: 1000, low: 0.55, nm: 60, nmFrom: 6500, nmTo: 7400,
    kw: 47, kwAt: 8100, redline: 8500 }),
  redline: 8500, upshiftRpm: 8200, downshiftRpm: 4500, idleRpm: 1000,
  gears: [3.428, 2.166, 1.576, 1.172, 0.941], finalDrive: 5.714, dragC: dragOf(0.38, 1.39),
  susF: 1.55, susZ: 0.38,
  // Carnival Yellow, the soft top black (the second colour)
  paint: '#f2c51a', trim: '#1c1d22', glass: '#2a2f38', rim: '#c9ccd4',
};

// Daihatsu Copen L880K (UK 2003-07: the kei car's own engine, its kei class; en.wikipedia,
// tc-v, Auto Express): the JB-DET 659 cc turbo four across the front, 50 kW (68 PS, UK), 100 Nm
// (UK; Japan 110 at 3,200); FWD, five-speed; 830 kg (Active Top); 3,395 x 1,475, wheelbase 2,230,
// tracks 1,300 / 1,290; 165/50 R15; ABS; 170 km/h, 0-60 mph 11.7 s (Auto Express, measured); the
// Active Top closed. EST: the power's 6,400, the 7,200 limit, the ratios and final drive (none
// found), 63 / 37, Cd 0.38. (The 2007-10 1.3 is a 1.3: not a kei car.)
const COPENN: RosterRow = {
  id: 'dyehatsu-copenn', name: 'Dyehatsu Copenn', kind: 'copenn', cls: 'road', sub: 'Sports',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.47, rideH: 0.11, cyl: 4,
  aids: { abs: true, tcs: false },
  mass: 830, lf: 0.825, lr: 1.405, len: 3.395, wid: 1.475, trackWidth: 1.295,
  tyreWidth: 0.165, wheelR: tyreR(165, 50, 15),
  drive: 1.0, brakeBiasF: 0.68, caF: 64000, caR: 55000, mu: 1.02,
  curve: realCurve({ idle: 900, low: 0.5, nm: 100, nmFrom: 3200, nmTo: 4400,
    kw: 50, kwAt: 6400, redline: 7200 }),
  redline: 7200, upshiftRpm: 6900, downshiftRpm: 3200, idleRpm: 900,
  gears: [3.27, 1.95, 1.31, 0.97, 0.78], finalDrive: 4.5, dragC: dragOf(0.38, 1.56),
  susF: 1.55, susZ: 0.38,
  paint: '#2f5d3a', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Suzuki Jimny JB43 1.3 VVT (2005-18; auto-data, en.wikipedia, goo-net): the M13A 1,328 cc four
// along the front, 63 kW (85 PS) at 6,000, 110 Nm at 4,100; on a ladder frame, PART-TIME 4WD
// (rear-drive, 4H and 4L by buttons: driven here as 4H, both axles locked together - its
// off-road class), five-speed 3.652 / 1.947 / 1.423 / 1.0 / 0.864, final 4.09; 1,060 kg (the low
// end); 3,665 x 1,600, wheelbase 2,250, tracks 1,355 / 1,365, 190 mm clearance; 205/70 R15; ABS;
// 140 km/h, 0-100 14.1 s. EST: 52 / 48, the 6,500 limit, Cd 0.50.
const JIMMINY: RosterRow = {
  id: 'suzooki-jimminy', name: 'Suzooki Jimminy', kind: 'jimminy', cls: 'offroad', sub: '4x4',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.62, rideH: 0.19, cyl: 4,
  aids: { abs: true, tcs: false },
  mass: 1060, lf: 1.08, lr: 1.17, len: 3.665, wid: 1.6, trackWidth: 1.36,
  tyreWidth: 0.205, wheelR: tyreR(205, 70, 15),
  drive: 0.5, brakeBiasF: 0.66, caF: 70000, caR: 70000, mu: 0.98,
  curve: realCurve({ idle: 800, low: 0.65, nm: 110, nmFrom: 3600, nmTo: 4600,
    kw: 63, kwAt: 6000, redline: 6500 }),
  redline: 6500, upshiftRpm: 6200, downshiftRpm: 2700, idleRpm: 800,
  gears: [3.652, 1.947, 1.423, 1.0, 0.864], finalDrive: 4.09, dragC: dragOf(0.5, 2.32),
  susF: 1.4, susZ: 0.38,
  // silver, the black arch flares and bumpers (the second colour)
  paint: '#b9bdc4', trim: '#22252b', glass: '#2a2f38', rim: '#9aa0a8',
};

/** One batch-5 car: its row, its switch, its UK licensed count and the generic car it comes off. */
interface Beginner { row: RosterRow; isOn: boolean; licensed: number; from: string }

// the licensed counts (DfT / DVLA, 2025 Q4; research-batch5.md): every car of that model or
// generation. EST where DVLA has no line: the Trabant's 69 with an MOT, the Beat's ~187 in the MOT
// data; the Sandero Mk1 was never sold new in the UK (15 first used 2008-12, early Mk2s or imports)
const BEGINNERS: Beginner[] = [
  { row: TWOCV, isOn: FIX.twocv, licensed: 2566, from: 'hatch-fwd' },
  { row: FYAT126, isOn: FIX.fyat126, licensed: 252, from: 'hatch-rwd' },
  { row: TRABUNT, isOn: FIX.trabunt, licensed: 69, from: 'hatch-fwd' },
  { row: KAR, isOn: FIX.kar, licensed: 9558, from: 'hatch-fwd' },
  { row: JASS, isOn: FIX.jass, licensed: 74930, from: 'hatch-fwd' },
  { row: SANDYRO, isOn: FIX.sandyro, licensed: 15, from: 'hatch-fwd' },
  { row: KIYASEED, isOn: FIX.kiyaseed, licensed: 21826, from: 'hatch-fwd' },
  { row: MADZAFREE, isOn: FIX.madzafree, licensed: 12790, from: 'hatch-fwd' },
  { row: CAPUCHINO, isOn: FIX.capuchino, licensed: 122, from: 'hatch-rwd' },
  { row: BEET, isOn: FIX.beet, licensed: 187, from: 'hatch-rwd' },
  { row: COPENN, isOn: FIX.copenn, licensed: 965, from: 'hatch-fwd' },
  { row: JIMMINY, isOn: FIX.jimminy, licensed: 17851, from: 'estate-4x4' },
];

/** Car batch 5's rows switched on (newcars.ts NEW_CARS takes them). */
export const BATCH5_CARS: RosterRow[] = BEGINNERS.filter((car) => car.isOn)
  .map((car) => car.row);

/** Batch 5's traffic weights (ai/trafficCtx.ts VEH), each off its generic car's. */
export const BATCH5_TRAFFIC: { carId: string; weight: number; from: string }[] = BEGINNERS
  .filter((car) => car.isOn)
  .map((car) => ({ carId: car.row.id, weight: car.licensed * SHARE_PER_CAR, from: car.from }));

/**
 * The traffic weight batch 5 takes off a generic car (0 with its switches off).
 * @param genericId the generic car's roster id
 * @returns the weight
 */
export const batch5Share = (genericId: string): number => BATCH5_TRAFFIC
  .filter((car) => car.from === genericId).reduce((sum, car) => sum + car.weight, 0);
