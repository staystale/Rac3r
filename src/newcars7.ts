// newcars7.ts - CAR BATCH 6 (owner 12-06: "more appropriate vehicles that we need to fill in our
// classes"): road cars for the thin road classes - the saloons, the sports cars, the estates, the
// lightweight, the truck, the bus - each its real specs (kerb weights, no driver, as every road
// car), its own crash parts (carbits.ts), its own painter (render/newcarlooks7.ts) and its real
// share of the traffic (the UK licensed count, against the Fiester's 1,270,805 = 0.46, as batch
// 5), each behind its own switch (core/fixes.ts) until the owner passes it. NO REPEATS: none is
// a second copy of a roster model. EST marks a figure no source gave; the names are PROPOSED.
import type { RosterRow } from './cars.ts';
import { FIX } from './core/fixes.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';

// a share of the traffic for each licensed car: the Fiester's 0.46 for its 1,270,805
const SHARE_PER_CAR = 0.46 / 1270805;

// Vauxhall Cavalier Mk3 2.0 GSi 16v (1989-95; Vauxhall's brochure figures, en.wikipedia
// "Vauxhall Cavalier", period road tests - RECALLED published figures, not re-fetched on 12-06):
// the C20XE 1,998 cc four across the front, 110 kW (150 PS) at 6,000, 196 Nm at 4,800; FWD,
// five-speed; ~1,150 kg (the sheets give 1,150-1,230); 4,520 x 1,690, wheelbase 2,600, tracks
// ~1,430; 195/50 R15; Cd 0.29; 215 km/h (134 mph), 0-60 mph ~7.9 s (0-100 ~8.4 s). EST: the 61 / 39
// split, the 6,700 limit (at most the peak's rpm / 0.88), the ratios and final drive (set to
// ~215 km/h at the limit), the frontal area 1.95 m^2, the springs; no ABS (an option).
const CAVALEER: RosterRow = {
  id: 'vaxhaul-cavaleer', name: 'Vaxhaul Cavaleer GSi', kind: 'cavaleer', cls: 'road',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.14, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1150, lf: 1.014, lr: 1.586, len: 4.52, wid: 1.69, trackWidth: 1.43,
  tyreWidth: 0.195, wheelR: tyreR(195, 50, 15),
  drive: 1.0, brakeBiasF: 0.68, caF: 92000, caR: 80000, mu: 1.05,
  curve: realCurve({ idle: 850, low: 0.65, nm: 196, nmFrom: 4400, nmTo: 5200,
    kw: 110, kwAt: 6000, redline: 6700 }),
  redline: 6700, upshiftRpm: 6400, downshiftRpm: 2900, idleRpm: 850,
  gears: [3.54, 2.05, 1.43, 1.1, 0.88], finalDrive: 3.94, dragC: dragOf(0.29, 1.95),
  susF: 1.5, susZ: 0.4,
  // Vauxhall's Power Red, the black grille and sills (the second colour)
  paint: '#a8192b', trim: '#1c1d22', glass: '#2a2f38', rim: '#c9ccd4',
};


// Ford Mondeo Mk1 2.0 Zetec 16v (1993-96; Ford's brochure, en.wikipedia "Ford Mondeo (first
// generation)", period tests - RECALLED published figures, not re-fetched on 12-06): the 1,988 cc
// Zetec four across the front, 100 kW (136 PS) at 5,600, 178 Nm at 4,000; FWD, five-speed MTX-75;
// ~1,240 kg (the sheets give 1,215-1,260); 4,481 x 1,748, wheelbase 2,705, tracks ~1,490;
// 195/60 R15; Cd 0.31; 203 km/h (126 mph), 0-60 mph ~10.2 s (0-100 ~10.6 s). EST: the 61 / 39
// split, the 6,400 limit (at most the peak's rpm / 0.88 = 6,360), the ratios and final drive,
// the frontal area (2.0 m^2; set toward the 203 km/h if the sourced figure holds it too fast),
// the springs; no ABS (an option on the early cars).
const MONDAYO: RosterRow = {
  id: 'fjord-mondayo', name: 'Fjord Mondayo 2.0', kind: 'mondayo', cls: 'road',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.52, rideH: 0.15, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1240, lf: 1.055, lr: 1.65, len: 4.481, wid: 1.748, trackWidth: 1.49,
  tyreWidth: 0.195, wheelR: tyreR(195, 60, 15),
  drive: 1.0, brakeBiasF: 0.68, caF: 94000, caR: 82000, mu: 1.04,
  curve: realCurve({ idle: 800, low: 0.65, nm: 178, nmFrom: 3600, nmTo: 4600,
    kw: 100, kwAt: 5600, redline: 6350 }),
  redline: 6350, upshiftRpm: 6000, downshiftRpm: 2700, idleRpm: 800,
  gears: [3.58, 2.05, 1.37, 1.03, 0.82], finalDrive: 4.06, dragC: dragOf(0.31, 2.0),
  susF: 1.5, susZ: 0.4,
  // Radiant Red, the grey bumper strips (the second colour)
  paint: '#b3262e', trim: '#4a4d54', glass: '#2a2f38', rim: '#c9ccd4',
};


// Toyota MR2 Mk1 1.6 (AW11, UK 1984-89; Toyota's UK sheets, en.wikipedia "Toyota MR2", Autocar
// 1985 - RECALLED published figures, not re-fetched on 12-06): the 4A-GE 1,587 cc DOHC 16v four
// across the car behind the seats, 91 kW (122 PS) at 6,600, 142 Nm at 5,000; RWD, five-speed
// (C52); ~1,010 kg (the sheets give 950-1,060); 3,955 x 1,665, wheelbase 2,320, tracks 1,435 /
// 1,460; 185/60 R14 front, 205/60 R14 rear; Cd 0.34; ~195 km/h (121 mph), 0-60 mph ~8.1 s
// (0-100 ~9.2 s). EST: the 43 / 57 split, the 7,500 limit (the peak's rpm / 0.88), the ratios and
// final drive (the AE86's gearing: the same engine), the frontal area 1.78 m^2, the springs; no
// ABS, no driver aids.
const EMARRTOO: RosterRow = {
  id: 'toyoter-emarrtoo', name: 'Toyoter Em-Arr-Too 1.6', kind: 'emarrtoo', cls: 'road',
  rimIn: 14,   // its real rim, inches (what tyres fit; both axles' 14)
  cg: 0.45, rideH: 0.12, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1010, lf: 1.322, lr: 0.998, len: 3.955, wid: 1.665, trackWidth: 1.445,
  // the rear 205/60 R14 drives it: 0.205 wide, 0.58 m across
  tyreWidth: 0.205, wheelR: tyreR(205, 60, 14),
  drive: 0.0, brakeBiasF: 0.6, caF: 70000, caR: 85000, mu: 1.05,
  curve: realCurve({ idle: 900, low: 0.6, nm: 142, nmFrom: 4400, nmTo: 5600,
    kw: 91, kwAt: 6600, redline: 7500 }),
  redline: 7500, upshiftRpm: 7200, downshiftRpm: 3300, idleRpm: 900,
  gears: [3.587, 2.022, 1.384, 1.0, 0.861], finalDrive: 4.312, dragC: dragOf(0.34, 1.78),
  susF: 1.55, susZ: 0.38,
  // white, the black sills and lower flanks (the second colour)
  paint: '#ecebe4', trim: '#1c1d22', glass: '#2a2f38', rim: '#c9ccd4',
};


// Ariel Atom 3 (2007-09, the 245: the K20A; Ariel's figures, en.wikipedia "Ariel Atom", period
// tests - RECALLED published figures, not re-fetched on 12-06; they disagree, EST marks the
// pick): the Honda K20A 1,998 cc four across the car behind the seats, 180 kW (245 PS) at 8,200,
// 208 Nm at 5,500; RWD, six-speed (the Civic Type R's box); ~550 kg; 3,410 mm long on a steel
// tube spaceframe with no body panels, wheelbase ~2,300, tracks ~1,550; 205/45 R16 front, 225/45
// R16 rear; 0-60 mph ~3.4 s (0-100 ~3.7 s); the top 145-150 mph (~233-241 km/h). EST: the 1.83 m
// width, the 42 / 58 split, the 8,600 limit, the final drive (the Type R's 4.76 with its top
// gear), Cd 0.75 x 1.0 m^2 (the open frame's: no source; it reaches 243), the springs; no
// ABS, no driver aids.
const ATOMM: RosterRow = {
  id: 'aerial-atomm', name: 'Aerial Atomm 3', kind: 'atomm', cls: 'road',
  rimIn: 16,   // its real rim, inches (what tyres fit)
  cg: 0.35, rideH: 0.1, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 550, lf: 1.334, lr: 0.966, len: 3.41, wid: 1.83, trackWidth: 1.55,
  // the rear 225/45 R16 drives it: 0.225 wide, 0.61 m across
  tyreWidth: 0.225, wheelR: tyreR(225, 45, 16),
  drive: 0.0, brakeBiasF: 0.6, caF: 62000, caR: 78000, mu: 1.35,
  curve: realCurve({ idle: 1000, low: 0.55, nm: 208, nmFrom: 5500, nmTo: 7000,
    kw: 180, kwAt: 8200, redline: 8600 }),
  redline: 8600, upshiftRpm: 8300, downshiftRpm: 4300, idleRpm: 1000,
  gears: [3.267, 2.13, 1.517, 1.147, 0.921, 0.738], finalDrive: 4.764,
  dragC: dragOf(0.75, 1.0),
  susF: 1.8, susZ: 0.34,
  // the frame's red, silver wheels, black seats and engine
  paint: '#c8261e', trim: '#2a2d34', glass: '#2a2f38', rim: '#c9ccd4',
};


// Volvo FH 460 4x2 tractor unit (2nd generation, 2012-; Volvo Trucks' brochure, en.wikipedia
// "Volvo FH" - RECALLED published figures, not re-fetched on 12-06): the D13K460 12.8 L six at
// the front under the cab, 338 kW (460 hp) at 1,400-1,800, 2,300 Nm at 1,000-1,400; the 12-speed
// I-Shift (AT2412C: 14.94 .. 1.00, treated as a manual here as the Scanyah's Opticruise); RWD
// on twin rear wheels, the 4x2 (the Scanyah's layout: one drive axle); 4x2 Globetrotter ~7,600 kg
// empty (the sheets give 7,300-8,000); 315/70 R22.5; ABS, EBS and traction control; the UK / EU
// lorry limiter 90 km/h (physics/limiter.ts). EST: ~6.0 x 2.5 m (the cab and chassis as the
// Scanyah's), the wheelbase 3,800, 35 / 65 with no trailer, the 2,100 limit, the final drive
// (2.85: ~1,350 rpm at 90 in top), Cd 0.6 x 9.5 m^2, the CG 1.1 m, the springs. 4x2, not the 6x2:
// the Scanyah's own layout, no steering rear axle to model.
const FH460: RosterRow = {
  id: 'volvoh-fh460', name: 'Volvoh FH 460', kind: 'fh460', cls: 'road',
  rimIn: 22,   // its real rim, inches (what tyres fit)
  cg: 1.1, rideH: 0.3, cyl: 6,
  aids: { abs: true, tcs: true },
  mass: 7600, lf: 1.33, lr: 2.47, len: 6.0, wid: 2.5, trackWidth: 2.05, trackR: 1.83,
  // 315/70 R22.5: 1.01 m across, 0.315 m wide
  tyreWidth: 0.315, wheelR: tyreR(315, 70, 22.5),
  drive: 0.0, brakeBiasF: 0.45, caF: 260000, caR: 420000, mu: 0.85,
  curve: realCurve({ idle: 600, low: 0.75, nm: 2300, nmFrom: 1000, nmTo: 1400,
    kw: 338, kwAt: 1800, redline: 2100 }),
  redline: 2100, upshiftRpm: 1900, downshiftRpm: 1100, idleRpm: 600,
  gears: [14.94, 11.73, 9.04, 7.09, 5.54, 4.35, 3.44, 2.7, 2.08, 1.63, 1.28, 1.0],
  finalDrive: 2.85, dragC: dragOf(0.6, 9.5),
  susF: 1.3, susZ: 0.35,
  // Volvo's blue cab, the roof the second colour, black details
  paint: '#1f4e8c', trim: '#dfe1dc', glass: '#2a2f38', rim: '#c9ccd4',
};


// Volvo 850 T-5R estate (1995; Volvo's brochure, en.wikipedia "Volvo 850", period tests -
// RECALLED published figures, not re-fetched on 12-06): the B5234T5 2,319 cc five-cylinder turbo
// across the front, 177 kW (240 PS) at 5,200, 330 Nm; FWD, five-speed manual (the M56; the
// UK car had it - the US car was automatic only); ~1,520 kg (the estate; the saloon ~1,470);
// 4,710 x 1,760, wheelbase 2,660, tracks ~1,500; 225/45 R17; Cd 0.32; ABS and TRACS; ~245 km/h
// (the saloon's 250; 0-100 6.7 saloon). EST: the torque's band (2,400-4,800), the 5,900 limit
// (the peak's rpm / 0.88), the ratios and final drive (set to ~245 km/h near the peak), the
// frontal area 2.15 m^2, the 61 / 39 split, the springs. Five cylinders: no baked engine sound
// family (the sounds' i4 / v8 / diesel only), so it keeps today's live voice.
const V850: RosterRow = {
  id: 'volvoh-850t5r', name: 'Volvoh 850 T-5 Arr Estate', kind: 'v850', cls: 'road',
  rimIn: 17,   // its real rim, inches (what tyres fit)
  cg: 0.55, rideH: 0.14, cyl: 5,
  aids: { abs: true, tcs: true },
  mass: 1520, lf: 1.037, lr: 1.623, len: 4.71, wid: 1.76, trackWidth: 1.5,
  tyreWidth: 0.225, wheelR: tyreR(225, 45, 17),
  drive: 1.0, brakeBiasF: 0.68, caF: 105000, caR: 92000, mu: 1.1,
  curve: realCurve({ idle: 800, low: 0.6, nm: 330, nmFrom: 2400, nmTo: 4800,
    kw: 177, kwAt: 5200, redline: 5900 }),
  redline: 5900, upshiftRpm: 5600, downshiftRpm: 2600, idleRpm: 800,
  gears: [3.38, 1.88, 1.27, 0.94, 0.74], finalDrive: 3.55, dragC: dragOf(0.32, 2.15),
  susF: 1.5, susZ: 0.4,
  // Black Stone, the dark grey trim (the second colour)
  paint: '#16181d', trim: '#2a2d34', glass: '#2a2f38', rim: '#c9ccd4',
};


// Peugeot 406 Estate 2.0 16v (1996-2004; Peugeot's UK sheets, en.wikipedia "Peugeot 406" -
// RECALLED published figures, not re-fetched on 12-06): the EW10J4 1,997 cc DOHC 16v four across
// the front, 99 kW (135 PS) at 5,500, 190 Nm at 4,100; FWD, five-speed; ~1,350 kg (the estate;
// the sheets give 1,300-1,380); 4,685 x 1,765, wheelbase 2,700, tracks ~1,510; 195/65 R15; Cd
// 0.32; ABS; ~200 km/h (124 mph), 0-100 ~10.9 s. EST: the torque's band, the 6,200 limit (the
// peak's rpm / 0.88), the ratios and final drive (set to ~200 km/h near the peak), the frontal
// area 2.1 m^2, the 61 / 39 split, the springs. The 2.0 8v (110 PS) is the same car's slower
// engine: not built (one car, one engine; a swap is an upgrade).
const P406: RosterRow = {
  id: 'pugoat-406est', name: 'Pugoat 406 Estate 2.0', kind: 'p406', cls: 'road',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.54, rideH: 0.15, cyl: 4,
  aids: { abs: true, tcs: false },
  mass: 1350, lf: 1.053, lr: 1.647, len: 4.685, wid: 1.765, trackWidth: 1.51,
  tyreWidth: 0.195, wheelR: tyreR(195, 65, 15),
  drive: 1.0, brakeBiasF: 0.68, caF: 95000, caR: 84000, mu: 1.03,
  curve: realCurve({ idle: 800, low: 0.62, nm: 190, nmFrom: 3600, nmTo: 4600,
    kw: 99, kwAt: 5500, redline: 6200 }),
  redline: 6200, upshiftRpm: 5900, downshiftRpm: 2700, idleRpm: 800,
  gears: [3.42, 1.87, 1.28, 0.97, 0.76], finalDrive: 4.25, dragC: dragOf(0.32, 2.1),
  susF: 1.5, susZ: 0.4,
  // Pugoat's Dark Grey metallic, the black grille and trim (the second colour)
  paint: '#6b7078', trim: '#1c1d22', glass: '#2a2f38', rim: '#c9ccd4',
};


// Dacia Logan MCV 1.6 (2007-12, the UK car; Dacia UK's sheets, en.wikipedia "Dacia Logan",
// auto-data - RECALLED published figures, not re-fetched on 12-06): the K7M 1,598 cc 8-valve four
// across the front, 63 kW (85 PS) at 5,500, 128 Nm at 3,000; FWD, five-speed (JH); ~1,105 kg (the
// sheets give 1,090-1,150); 4,492 x 1,735, wheelbase 2,905, tracks ~1,490; 185/65 R15; ABS (the
// UK cars); ~170 km/h, 0-100 ~12.0 s. EST: the torque's band, the 6,000 limit, the ratios and
// final drive (the Sandero Mk1's gearbox family: a placeholder, set to ~170 km/h), Cd 0.36 x
// 2.35 m^2, the 60 / 40 split, the springs. The 1.4 and the 1.5 dCi are the same car's other
// engines: not built.
const LOGGAN: RosterRow = {
  id: 'darcia-loggan', name: 'Darcia Loggan MCV 1.6', kind: 'loggan', cls: 'road',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.56, rideH: 0.16, cyl: 4,
  aids: { abs: true, tcs: false },
  mass: 1105, lf: 1.162, lr: 1.743, len: 4.492, wid: 1.735, trackWidth: 1.49,
  tyreWidth: 0.185, wheelR: tyreR(185, 65, 15),
  drive: 1.0, brakeBiasF: 0.68, caF: 78000, caR: 66000, mu: 1.0,
  curve: realCurve({ idle: 750, low: 0.65, nm: 128, nmFrom: 2800, nmTo: 4000,
    kw: 63, kwAt: 5500, redline: 6000 }),
  redline: 6000, upshiftRpm: 5700, downshiftRpm: 2500, idleRpm: 750,
  gears: [3.727, 2.048, 1.393, 1.029, 0.795], finalDrive: 4.0, dragC: dragOf(0.36, 2.35),
  susF: 1.45, susZ: 0.4,
  // Glacier White, the black grille and trim (the second colour)
  paint: '#e8e8e4', trim: '#22252b', glass: '#2a2f38', rim: '#9aa0a8',
};


// Nissan Juke F15 1.6 117 PS (2010-19; Nissan UK's sheets, en.wikipedia "Nissan Juke", auto-data
// - RECALLED published figures, not re-fetched on 12-06): the HR16DE 1,598 cc four across the
// front, 86 kW (117 PS) at 6,000, 158 Nm at 4,000; FWD, five-speed manual; ~1,170 kg (the sheets
// give 1,163-1,190); 4,135 x 1,765, wheelbase 2,530, tracks ~1,535; 205/60 R16; ABS and ESP; Cd
// ~0.35; 171 km/h, 0-62 mph 11.0 s (0-100 ~11.1 s). EST: the torque's band, the 6,500 limit, the
// ratios and final drive (a placeholder family, set toward 171 km/h), the frontal area 2.4 m^2,
// the 62 / 38 split, the springs.
const JOOK: RosterRow = {
  id: 'nissun-jook', name: 'Nissun Jook 1.6', kind: 'jook', cls: 'road',
  rimIn: 16,   // its real rim, inches (what tyres fit)
  cg: 0.58, rideH: 0.18, cyl: 4,
  aids: { abs: true, tcs: true },
  mass: 1170, lf: 0.961, lr: 1.569, len: 4.135, wid: 1.765, trackWidth: 1.535,
  tyreWidth: 0.205, wheelR: tyreR(205, 60, 16),
  drive: 1.0, brakeBiasF: 0.68, caF: 92000, caR: 80000, mu: 1.02,
  curve: realCurve({ idle: 750, low: 0.62, nm: 158, nmFrom: 3600, nmTo: 4800,
    kw: 86, kwAt: 6000, redline: 6500 }),
  redline: 6500, upshiftRpm: 6200, downshiftRpm: 2700, idleRpm: 750,
  gears: [3.727, 2.0, 1.36, 1.03, 0.82], finalDrive: 4.07, dragC: dragOf(0.35, 2.4),
  susF: 1.5, susZ: 0.42,
  // Fire Orange, the black arch cladding and sills (the second colour)
  paint: '#d9731a', trim: '#1c1d22', glass: '#2a2f38', rim: '#c9ccd4',
};


// Alexander Dennis Enviro400 (2005-; Alexander Dennis' brochures, en.wikipedia "Alexander Dennis
// Enviro400" - RECALLED published figures, not re-fetched on 12-06; buses publish no 0-100): the
// 10.5 m two-axle double-deck on a Dennis Trident chassis with the Cummins ISBe 6.7 six (Euro 5)
// at the REAR, ~186 kW (250 hp) at 2,300, ~1,000 Nm at 1,300-1,700, a ZF Ecolife six-speed
// automatic (driven here as a manual), RWD on twin rear wheels; 10.5 x 2.55 x ~4.3 m, 275/70
// R22.5. EST: the 11,200 kg empty weight (the sheets give ~10,500-11,500), the wheelbase 5,900
// and the 38 / 62 empty bus split (rear engine), the tracks, the 2,600 limit, the ratios and
// final drive (to ~100 km/h in top), the 100 km/h limiter (UK coaches are limited to 100; the
// buses' own is an operator setting), Cd 0.7 x 8.5 m^2, the CG 1.4 m, the springs; ABS and ESC.
const ENVIRO: RosterRow = {
  id: 'adl-enviro400', name: 'Alexandar Dennys Envyro 400', kind: 'envyro', cls: 'road',
  rimIn: 22,   // its real rim, inches (what tyres fit)
  cg: 1.4, rideH: 0.25, cyl: 6,
  aids: { abs: true, tcs: true },
  mass: 11200, lf: 3.66, lr: 2.24, len: 10.5, wid: 2.55, trackWidth: 2.1, trackR: 1.85,
  // 275/70 R22.5: 0.96 m across, 0.275 m wide
  tyreWidth: 0.275, wheelR: tyreR(275, 70, 22.5),
  drive: 0.0, brakeBiasF: 0.5, caF: 270000, caR: 430000, mu: 0.85,
  curve: realCurve({ idle: 650, low: 0.7, nm: 1000, nmFrom: 1300, nmTo: 1700,
    kw: 186, kwAt: 2300, redline: 2600 }),
  redline: 2600, upshiftRpm: 2300, downshiftRpm: 1200, idleRpm: 650,
  gears: [3.49, 1.86, 1.41, 1.0, 0.75, 0.65], finalDrive: 5.0, dragC: dragOf(0.7, 8.5),
  susF: 1.2, susZ: 0.35,
  // a regional blue, the roof the second colour, a gold band (the third)
  paint: '#2d5ea3', trim: '#e8e8e4', glass: '#2a2f38', rim: '#16181d',
};


/** One batch-6 car: its row, its switch, its UK licensed count and the generic car it comes off. */
interface Batch6Car { row: RosterRow; isOn: boolean; licensed: number; from: string;
  // a traffic weight set outright (the bus: a share of the Routemonster's, no licensed count)
  weight?: number }

// the cars, in the order they were built; each its switch (core/fixes.ts)
const BATCH6: Batch6Car[] = [
  { row: CAVALEER, isOn: FIX.cavaleer, licensed: 300, from: 'saloon-rwd' },
  { row: MONDAYO, isOn: FIX.mondayo, licensed: 600, from: 'saloon-rwd' },
  { row: EMARRTOO, isOn: FIX.emarrtoo, licensed: 700, from: 'hatch-rwd' },
  { row: ATOMM, isOn: FIX.atomm, licensed: 350, from: 'hatch-rwd' },
  { row: FH460, isOn: FIX.fh460, licensed: 0, from: 'none' },
  { row: V850, isOn: FIX.v850, licensed: 250, from: 'estate-4x4' },
  { row: P406, isOn: FIX.p406, licensed: 2200, from: 'estate-4x4' },
  { row: LOGGAN, isOn: FIX.loggan, licensed: 3500, from: 'estate-4x4' },
  { row: JOOK, isOn: FIX.jook, licensed: 70000, from: 'estate-4x4' },
  { row: ENVIRO, isOn: FIX.envyro, licensed: 0, weight: 0.05, from: 'routemonster' },
];

/** Car batch 6's rows that are switched on (newcars.ts NEW_CARS takes them). */
export const BATCH6_CARS: RosterRow[] = BATCH6.filter((car) => car.isOn).map((car) => car.row);

/** Batch 6's traffic weights (ai/trafficCtx.ts VEH), each off its generic car's. */
export const BATCH6_TRAFFIC: { carId: string; weight: number; from: string }[] = BATCH6
  .filter((car) => car.isOn && (car.licensed > 0 || car.weight))
  .map((car) => ({ carId: car.row.id, weight: car.weight ?? car.licensed * SHARE_PER_CAR,
    from: car.from }));

/**
 * The traffic weight batch 6 takes off a generic car.
 * @param genericId the generic car's roster id
 * @returns the weight
 */
export const batch6Share = (genericId: string): number => BATCH6_TRAFFIC
  .filter((car) => car.from === genericId).reduce((sum, car) => sum + car.weight, 0);
