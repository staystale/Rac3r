// roadrows.ts - THE ROAD VERSIONS' ROWS (roadversions.ts): each batch 3 / 4 rally or
// RX car's road car - the same id and body (its painter), its real road figures, a road livery
// (its stock paint; no number, no stripes). The figures: the road versions' research notes (each
// [S]ourced, [E]stimated or [D]erived there), summed up in each row's comment; EST marks the
// estimates.
import type { RosterRow } from './cars.ts';
import { isRoadVersion } from './roadversions.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';
import { BATCH13_ROAD_ROWS, BATCH13_ROAD_TYRE } from './roadrows13.ts';
import { BATCH14_ROAD_ROWS, BATCH14_ROAD_TYRE } from './roadrows14.ts';
import { BATCH15_ROAD_TYRE } from './roadrows15.ts';
import { BATCH16_ROAD_ROWS, BATCH16_ROAD_TYRE } from './roadrows16.ts';
import { BATCH17_ROAD_ROWS, BATCH17_ROAD_TYRE } from './roadrows17.ts';
import { BATCH18_ROAD_ROWS, BATCH18_ROAD_TYRE } from './roadrows18.ts';
import { RX18_ROAD_ROWS, RX18_ROAD_TYRE } from './rxroadrows18.ts';
import { ROAD32_ROWS, ROAD32_TYRE } from './roadrows32.ts';
import { BATCH19_ROAD_ROWS, BATCH19_ROAD_TYRE } from './roadrows31.ts';
import { BATCH19B_ROAD_ROWS, BATCH19B_ROAD_TYRE } from './roadrows33.ts';
import { BATCH19C_ROAD_ROWS, BATCH19C_ROAD_TYRE } from './roadrows34.ts';

// Fiat Seicento Sporting 1.1 (1998-2001; adac, cars-data, fiatforum): the FIRE 1,108 cc four, 40
// kW at 5,000, 88 Nm at 2,750, five-speed 3.909 / 2.158 / 1.480 / 1.121 / 0.829, final 3.867;
// 735 kg; 3,319 x 1,508, wheelbase 2,200, tracks 1,264 / 1,257; 165/55 R13; 150 km/h, 0-100
// 13.5-13.8 s. EST: the 5,600 limit, Cd 0.36 x 1.85 m^2, 62 / 38; no aids (ABS an option).
const ROAD_SIXCENTO_KIT: RosterRow = {
  id: 'sixcento-kit', name: 'Fyat Sixcento Sporting', kind: 'sixcento', cls: 'road', maker: 'fyat',
  rimIn: 13,   // its real rim, inches (what tyres fit)
  cg: 0.53, rideH: 0.15, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 735, lf: 0.836, lr: 1.364, len: 3.319, wid: 1.508, trackWidth: 1.26,
  tyreWidth: 0.165, wheelR: tyreR(165, 55, 13),
  drive: 1.0, brakeBiasF: 0.68, caF: 55000, caR: 48000, mu: 1,
  curve: realCurve({ idle: 850, low: 0.62, nm: 88, nmFrom: 2750, nmTo: 3250,
    kw: 40, kwAt: 5000, redline: 5600 }),
  redline: 5600, upshiftRpm: 5300, downshiftRpm: 2400, idleRpm: 850,
  gears: [3.909, 2.158, 1.48, 1.121, 0.829], finalDrive: 3.867, dragC: dragOf(0.36, 1.85),
  susF: 1.5, susZ: 0.4,
  paint: '#f2c200', trim: '#f2c200', glass: '#2a2f38', rim: '#c9ccd4',
};

// Daihatsu Charade GTti (G100, 1987-92; ultimatespecs, cars-data, carfromjapan): the 993 cc
// turbo three, 74 kW at 6,500, 130 Nm at 3,500, five-speed 3.090 / 1.750 / 1.250 / 0.864 / 0.750
// (the JDM GT-XX's), final 4.642; 810 kg; 3,610 x 1,615, wheelbase 2,340, tracks 1,385 / 1,365;
// 175/60 R14; no ABS; 185 km/h, 0-100 8.2-9.1 s. EST: the 7,000 limit, Cd 0.35 x 1.8 m^2, 62 /
// 38.
const ROAD_SHARADE_GTTI: RosterRow = {
  id: 'sharade-gtti', name: 'Dyehatsu Sharade GTti', kind: 'sharade', cls: 'road',
  maker: 'dyehatsu',
  rimIn: 14,   // its real rim, inches (what tyres fit)
  cg: 0.52, rideH: 0.15, cyl: 3,
  aids: { abs: false, tcs: false },
  mass: 810, lf: 0.889, lr: 1.451, len: 3.61, wid: 1.615, trackWidth: 1.375,
  tyreWidth: 0.175, wheelR: tyreR(175, 60, 14),
  drive: 1.0, brakeBiasF: 0.68, caF: 61000, caR: 53000, mu: 1.02,
  curve: realCurve({ idle: 900, low: 0.5, nm: 130, nmFrom: 3500, nmTo: 4500,
    kw: 74, kwAt: 6500, redline: 7000 }),
  redline: 7000, upshiftRpm: 6700, downshiftRpm: 2900, idleRpm: 900,
  gears: [3.09, 1.75, 1.25, 0.864, 0.75], finalDrive: 4.642, dragC: dragOf(0.35, 1.8),
  susF: 1.5, susZ: 0.4,
  paint: '#f2f2ee', trim: '#f2f2ee', glass: '#2a2f38', rim: '#c9ccd4',
};

// Opel / Vauxhall Adam S 1.4 Turbo (2014-19; adac, auto-motor-und-sport, cars-data): 1,364 cc
// turbo four, 110 kW at 5,000, 220 Nm at 3,000, six-speed 3.82 / 2.16 / 1.48 / 1.07 / 0.88 /
// 0.74, final 4.18; 1,103 kg; 3,708 x 1,720, wheelbase 2,311, tracks 1,472 / 1,464; 215/45 R17;
// ABS, ESP; 210 km/h, 0-100 8.5 s. EST: the 5,600 limit, Cd 0.34 x 2.07 m^2, 62 / 38.
const ROAD_ADUMB_R2: RosterRow = {
  id: 'adumb-r2', name: 'Vaxhaul Adumb S', kind: 'adumb', cls: 'road', maker: 'vaxhaul',
  rimIn: 17,   // its real rim, inches (what tyres fit)
  cg: 0.53, rideH: 0.14, cyl: 4,
  aids: { abs: true, tcs: true },
  mass: 1103, lf: 0.878, lr: 1.433, len: 3.708, wid: 1.72, trackWidth: 1.468,
  tyreWidth: 0.215, wheelR: tyreR(215, 45, 17),
  drive: 1.0, brakeBiasF: 0.68, caF: 83000, caR: 72000, mu: 1.08,
  curve: realCurve({ idle: 800, low: 0.5, nm: 220, nmFrom: 2750, nmTo: 4500,
    kw: 110, kwAt: 5000, redline: 5600 }),
  redline: 5600, upshiftRpm: 5300, downshiftRpm: 2400, idleRpm: 800,
  gears: [3.82, 2.16, 1.48, 1.07, 0.88, 0.74], finalDrive: 4.18, dragC: dragOf(0.34, 2.07),
  susF: 1.5, susZ: 0.4,
  paint: '#c8102e', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Peugeot 208 II 1.2 PureTech 130 (2019-; Peugeot sheet 02/2019, auto-data, km77): the 1,199 cc
// turbo three, 96 kW at 5,500, 230 Nm at 1,750; 4,055 x 1,745, wheelbase 2,540, tracks 1,500 /
// 1,500; 195/55 R16; Cd x A 0.647 m^2; 208 km/h, 0-100 8.7 s (the EAT8: the 130 is listed only
// as an automatic). EST: a six-speed manual (3.42 / 1.95 / 1.30 / 0.97 / 0.78 / 0.66, final
// 4.53: no ratios found), 1,134 kg (the 130 EAT8's 1,165 less the 100's manual saving), the
// 6,000 limit, 62 / 38; ABS, ESC.
const ROAD_PUGOAT_208R4: RosterRow = {
  id: 'pugoat-208r4', name: 'Pugoat 208', kind: 'pugoat208', cls: 'road', maker: 'pugoat',
  rimIn: 16,   // its real rim, inches (what tyres fit)
  cg: 0.53, rideH: 0.14, cyl: 3,
  aids: { abs: true, tcs: true },
  mass: 1134, lf: 0.965, lr: 1.575, len: 4.055, wid: 1.745, trackWidth: 1.5,
  tyreWidth: 0.195, wheelR: tyreR(195, 55, 16),
  drive: 1.0, brakeBiasF: 0.68, caF: 85000, caR: 74000, mu: 1.05,
  curve: realCurve({ idle: 800, low: 0.5, nm: 230, nmFrom: 1750, nmTo: 4000,
    kw: 96, kwAt: 5500, redline: 6000 }),
  redline: 6000, upshiftRpm: 5700, downshiftRpm: 2500, idleRpm: 800,
  gears: [3.42, 1.95, 1.3, 0.97, 0.78, 0.66], finalDrive: 4.53, dragC: dragOf(0.31, 2.1),
  susF: 1.5, susZ: 0.4,
  paint: '#f3c300', trim: '#f3c300', glass: '#2a2f38', rim: '#c9ccd4',
};

// Suzuki Swift Sport ZC31S (2005-10; adac, suzuki.co.jp, km77): the M16A 1,586 cc four, 92 kW at
// 6,800, 148 Nm at 4,800, five-speed 3.250 / 1.904 / 1.407 / 1.064 / 0.885, final 4.388 (from
// 2007); 1,030 kg; 3,765 x 1,690, wheelbase 2,380, tracks 1,460 / 1,470; 195/45 R17; ABS, ESP;
// 200 km/h, 0-100 8.9 s. EST: 2nd-5th of the early set, the 7,200 limit, Cd 0.33 x 2.08 m^2, 62
// / 38.
const ROAD_SWIFF_S1600: RosterRow = {
  id: 'swiff-s1600', name: 'Suzooki Swiff Sport', kind: 'swiff', cls: 'road', maker: 'suzooki',
  rimIn: 17,   // its real rim, inches (what tyres fit)
  cg: 0.53, rideH: 0.14, cyl: 4,
  aids: { abs: true, tcs: true },
  mass: 1030, lf: 0.904, lr: 1.476, len: 3.765, wid: 1.69, trackWidth: 1.465,
  tyreWidth: 0.195, wheelR: tyreR(195, 45, 17),
  drive: 1.0, brakeBiasF: 0.68, caF: 77000, caR: 67000, mu: 1.06,
  curve: realCurve({ idle: 800, low: 0.6, nm: 148, nmFrom: 4800, nmTo: 5600,
    kw: 92, kwAt: 6800, redline: 7200 }),
  redline: 7200, upshiftRpm: 6900, downshiftRpm: 3000, idleRpm: 800,
  gears: [3.25, 1.904, 1.407, 1.064, 0.885], finalDrive: 4.388, dragC: dragOf(0.33, 2.08),
  susF: 1.5, susZ: 0.4,
  paint: '#f2c200', trim: '#f2c200', glass: '#2a2f38', rim: '#c9ccd4',
};

// Ford Puma 1.7 (1997-2002; adac, km77, auto-data, ZSOC): the 1,679 cc four, 92 kW at 6,300, 157
// Nm at 4,500, five-speed 3.15 / 1.93 / 1.41 / 1.11 / 0.88, final 3.82; 1,040 kg; 3,984 x 1,674,
// wheelbase 2,446, tracks 1,450 / 1,411; 195/50 R15; Cd 0.35; ABS, traction control; 203 km/h,
// 0-100 9.2 s. EST: the 6,800 limit, 1.85 m^2, 62 / 38.
const ROAD_PUMAH_S1600: RosterRow = {
  id: 'pumah-s1600', name: 'Fjord Pumah', kind: 'pumah', cls: 'road', maker: 'fjord',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.52, rideH: 0.14, cyl: 4,
  aids: { abs: true, tcs: true },
  mass: 1040, lf: 0.929, lr: 1.517, len: 3.984, wid: 1.674, trackWidth: 1.43,
  tyreWidth: 0.195, wheelR: tyreR(195, 50, 15),
  drive: 1.0, brakeBiasF: 0.68, caF: 78000, caR: 68000, mu: 1.05,
  curve: realCurve({ idle: 800, low: 0.6, nm: 157, nmFrom: 4500, nmTo: 5200,
    kw: 92, kwAt: 6300, redline: 6800 }),
  redline: 6800, upshiftRpm: 6500, downshiftRpm: 2900, idleRpm: 800,
  gears: [3.15, 1.93, 1.41, 1.11, 0.88], finalDrive: 3.82, dragC: dragOf(0.35, 1.85),
  susF: 1.5, susZ: 0.4,
  paint: '#b3121d', trim: '#b3121d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Renault Megane Coupe 2.0 16V (Mk1, 1996-99; auto-data, ultimatespecs, cars-data): the F7R
// 1,998 cc four, 110 kW at 6,000, 185 Nm at 4,500; 1,095 kg; 3,931 x 1,696, wheelbase 2,468,
// tracks 1,450 / 1,404; 195/50 R16; Cd 0.33; ABS, no traction control; 215 km/h, 0-100 8.6 s.
// EST: the five ratios and final (the JC5 box's Clio 172 set, 3.091 / 1.864 / 1.321 / 1.029 /
// 0.795, 3.867: none found), the 6,500 limit, 1.9 m^2, 62 / 38.
const ROAD_MEGGARN_MAXI: RosterRow = {
  id: 'meggarn-maxi', name: 'Renolt Meggarn Coupe', kind: 'meggarn', cls: 'road', maker: 'renolt',
  rimIn: 16,   // its real rim, inches (what tyres fit)
  cg: 0.52, rideH: 0.14, cyl: 4,
  aids: { abs: true, tcs: false },
  mass: 1095, lf: 0.938, lr: 1.53, len: 3.931, wid: 1.696, trackWidth: 1.427,
  tyreWidth: 0.195, wheelR: tyreR(195, 50, 16),
  drive: 1.0, brakeBiasF: 0.68, caF: 82000, caR: 71000, mu: 1.05,
  curve: realCurve({ idle: 800, low: 0.6, nm: 185, nmFrom: 4500, nmTo: 5200,
    kw: 110, kwAt: 6000, redline: 6500 }),
  redline: 6500, upshiftRpm: 6200, downshiftRpm: 2700, idleRpm: 800,
  gears: [3.091, 1.864, 1.321, 1.029, 0.795], finalDrive: 3.867, dragC: dragOf(0.33, 1.9),
  susF: 1.5, susZ: 0.4,
  paint: '#c8102e', trim: '#c8102e', glass: '#2a2f38', rim: '#c9ccd4',
};

// Hyundai Coupe 2.0 (RD2, 1999-2001; adac, auto-motor-und-sport, km77): the Beta 1,975 cc four,
// 102 kW at 6,000, 182 Nm at 4,900, five-speed 3.31 / 1.95 / 1.39 / 1.06 / 0.84, final 3.84;
// 1,175 kg; 4,345 x 1,730, wheelbase 2,475, tracks 1,465 / 1,450; 205/50 R15; Cd 0.33; ABS, no
// traction control; 200 km/h, 0-100 8.6 s. EST: the 6,500 limit, 1.85 m^2, 62 / 38.
const ROAD_COUPAY_KIT: RosterRow = {
  id: 'coupay-kit', name: 'Hiyundai Coupay', kind: 'coupay', cls: 'road', maker: 'hiyundai',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.51, rideH: 0.14, cyl: 4,
  aids: { abs: true, tcs: false },
  mass: 1175, lf: 0.941, lr: 1.535, len: 4.345, wid: 1.73, trackWidth: 1.458,
  tyreWidth: 0.205, wheelR: tyreR(205, 50, 15),
  drive: 1.0, brakeBiasF: 0.68, caF: 88000, caR: 76000, mu: 1.05,
  curve: realCurve({ idle: 800, low: 0.6, nm: 182, nmFrom: 4500, nmTo: 5200,
    kw: 102, kwAt: 6000, redline: 6500 }),
  redline: 6500, upshiftRpm: 6200, downshiftRpm: 2700, idleRpm: 800,
  gears: [3.31, 1.95, 1.39, 1.06, 0.84], finalDrive: 3.84, dragC: dragOf(0.33, 1.85),
  susF: 1.5, susZ: 0.4,
  paint: '#f5c400', trim: '#f5c400', glass: '#2a2f38', rim: '#c9ccd4',
};

// Skoda Fabia III 1.0 TSI 110 (2018; Skoda technical data 08/2018, adac): the 999 cc turbo
// three, 81 kW at 5,000-5,500, 200 Nm at 2,000-3,500, six-speed 3.77 / 1.96 / 1.28 / 0.97 / 0.78
// / 0.64, final 3.625; 1,057 kg; 3,997 x 1,732, wheelbase 2,470, tracks 1,457 / 1,451; 185/60
// R15; Cd 0.334; ABS, ESC; 195 km/h, 0-100 9.6 s. EST: the 5,900 limit, 2.1 m^2, 62 / 38.
const ROAD_FLABIA_R5: RosterRow = {
  id: 'flabia-r5', name: 'Skode Flabia', kind: 'flabia', cls: 'road', maker: 'skode',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.54, rideH: 0.15, cyl: 3,
  aids: { abs: true, tcs: true },
  mass: 1057, lf: 0.939, lr: 1.531, len: 3.997, wid: 1.732, trackWidth: 1.454,
  tyreWidth: 0.185, wheelR: tyreR(185, 60, 15),
  drive: 1.0, brakeBiasF: 0.68, caF: 79000, caR: 69000, mu: 1.03,
  curve: realCurve({ idle: 800, low: 0.5, nm: 200, nmFrom: 2000, nmTo: 3500,
    kw: 81, kwAt: 5250, redline: 5900 }),
  redline: 5900, upshiftRpm: 5600, downshiftRpm: 2500, idleRpm: 800,
  gears: [3.77, 1.96, 1.28, 0.97, 0.78, 0.64], finalDrive: 3.625, dragC: dragOf(0.334, 2.1),
  susF: 1.5, susZ: 0.4,
  paint: '#c8102e', trim: '#c8102e', glass: '#2a2f38', rim: '#c9ccd4',
};

// Lancia Delta HF Integrale Evoluzione (Evo 1, 1991-92; wikipedia, rallycars, ultimatespecs):
// the 1,995 cc turbo four, 154 kW at 5,750, 304 Nm at 3,500, five-speed 3.500 / 2.176 / 1.523 /
// 1.156 / 0.916, final 3.111; permanent 4WD, 47 / 53 front to rear; 1,300 kg; 3,900 x 1,770,
// wheelbase 2,480, tracks 1,502 / 1,500; 205/50 R15; 220 km/h, 0-100 5.7 s. EST: the 6,400
// limit, Cd 0.38 x 2.0 m^2, 60 / 40; ABS (by market), no traction control.
const ROAD_DELTA_INTEGRALE: RosterRow = {
  id: 'delta-integrale', name: 'Lunchia Delta Intergrill', kind: 'delta', cls: 'road',
  maker: 'lunchia',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.52, rideH: 0.14, cyl: 4,
  aids: { abs: true, tcs: false },
  mass: 1300, lf: 0.992, lr: 1.488, len: 3.9, wid: 1.77, trackWidth: 1.5,
  tyreWidth: 0.205, wheelR: tyreR(205, 50, 15),
  drive: 0.47, brakeBiasF: 0.65, caF: 98000, caR: 85000, mu: 1.08,
  curve: realCurve({ idle: 850, low: 0.45, nm: 304, nmFrom: 3500, nmTo: 4500,
    kw: 154, kwAt: 5750, redline: 6400 }),
  redline: 6400, upshiftRpm: 6100, downshiftRpm: 2700, idleRpm: 850,
  gears: [3.5, 2.176, 1.523, 1.156, 0.916], finalDrive: 3.111, dragC: dragOf(0.38, 2),
  susF: 1.5, susZ: 0.4,
  paint: '#b5121b', trim: '#b5121b', glass: '#2a2f38', rim: '#c9ccd4',
};

// Lancia 037 Stradale (1982; wikipedia, auto-data, supercars.net): the 1,995 cc supercharged
// four amidships, 151 kW at 7,000, 226 Nm at 5,000, ZF five-speed 2.417 / 1.611 / 1.136 / 0.846
// / 0.704, final 5.25, RWD with a limited slip; 1,170 kg; 3,915 x 1,850, wheelbase 2,440, tracks
// 1,508 / 1,490; 205/55 R16 and 225/50 R16; all red; 220 km/h, 0-100 7.0 s. EST: the 7,600
// limit, Cd 0.36 x 1.75 m^2, 40 / 60; no aids.
const ROAD_LUNCHIA_037: RosterRow = {
  id: 'lunchia-037', name: 'Lunchia 037 Stradale', kind: 'l037', cls: 'road', maker: 'lunchia',
  rimIn: 16,   // its real rim, inches (what tyres fit)
  cg: 0.46, rideH: 0.13, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1170, lf: 1.464, lr: 0.976, len: 3.915, wid: 1.85, trackWidth: 1.5,
  tyreWidth: 0.215, wheelR: tyreR(215, 50, 16),
  drive: 0.0, brakeBiasF: 0.58, caF: 80000, caR: 91000, mu: 1.08,
  curve: realCurve({ idle: 950, low: 0.5, nm: 226, nmFrom: 5000, nmTo: 5800,
    kw: 151, kwAt: 7000, redline: 7600 }),
  redline: 7600, upshiftRpm: 7300, downshiftRpm: 3200, idleRpm: 950,
  gears: [2.417, 1.611, 1.136, 0.846, 0.704], finalDrive: 5.25, dragC: dragOf(0.36, 1.75),
  susF: 1.5, susZ: 0.4,
  paint: '#c0101a', trim: '#c0101a', glass: '#2a2f38', rim: '#c9ccd4',
};

// Audi S1 quattro (8X, 2014-18; adac, auto-motor-und-sport, auto-data, Audi): the EA888 1,984 cc
// turbo four, 170 kW at 6,000, 370 Nm at 1,600-3,000, six-speed 3.357 / 2.087 / 1.481 / 1.088 /
// 1.097 / 0.912 on two finals (3.944 for 1-4, 3.087 for 5-6: here 5th and 6th scaled to the one
// final, D); 4WD (a Haldex rear clutch); 1,315 kg; 3,975 x 1,740, wheelbase 2,469, tracks 1,474
// / 1,452; 215/40 R17; Cd 0.34 x 2.04 m^2; ABS, ESP; 250 km/h (limited), 0-100 5.8 s. EST: the
// 6,600 limit, 59 / 41, the clutch's front bias.
const ROAD_ORDI_S1RX: RosterRow = {
  id: 'ordi-s1rx', name: 'Ordi Ess1 Kwattro', kind: 's1rx', cls: 'road', maker: 'ordi',
  rimIn: 17,   // its real rim, inches (what tyres fit)
  cg: 0.52, rideH: 0.13, cyl: 4,
  aids: { abs: true, tcs: true },
  mass: 1315, lf: 1.012, lr: 1.457, len: 3.975, wid: 1.74, trackWidth: 1.463,
  tyreWidth: 0.215, wheelR: tyreR(215, 40, 17),
  drive: 0.6, brakeBiasF: 0.65, caF: 99000, caR: 85000, mu: 1.1,
  curve: realCurve({ idle: 800, low: 0.5, nm: 370, nmFrom: 1600, nmTo: 3000,
    kw: 170, kwAt: 6000, redline: 6600 }),
  redline: 6600, upshiftRpm: 6300, downshiftRpm: 2800, idleRpm: 800,
  gears: [3.357, 2.087, 1.481, 1.088, 0.859, 0.714], finalDrive: 3.944, dragC: dragOf(0.34, 2.04),
  susF: 1.5, susZ: 0.4,
  paint: '#f2c200', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Citroen DS3 Racing (2011-12; Citroen UK sheet, auto-motor-und-sport, km77): the 1,598 cc THP
// turbo four, 152 kW at 6,000, 275 Nm at 2,000-4,500, six-speed 3.54 / 1.92 / 1.32 / 1.03 / 0.82
// / 0.68, final 3.56; FWD; 1,165 kg; 3,962 x 1,717, wheelbase 2,464, tracks 1,488 / 1,491;
// 215/40 R18; ABS, ESP; black with the Sport orange roof; 235 km/h, 0-100 6.5 s. EST: the 6,500
// limit, Cd 0.32 x 2.05 m^2, 62 / 38.
const ROAD_CITRONE_DS3RX: RosterRow = {
  id: 'citrone-ds3rx', name: 'Citrone DeeEss3 Racing', kind: 'ds3rx', cls: 'road', maker: 'citrone',
  rimIn: 18,   // its real rim, inches (what tyres fit)
  cg: 0.52, rideH: 0.13, cyl: 4,
  aids: { abs: true, tcs: true },
  mass: 1165, lf: 0.936, lr: 1.528, len: 3.962, wid: 1.717, trackWidth: 1.49,
  tyreWidth: 0.215, wheelR: tyreR(215, 40, 18),
  drive: 1.0, brakeBiasF: 0.68, caF: 87000, caR: 76000, mu: 1.1,
  curve: realCurve({ idle: 800, low: 0.5, nm: 275, nmFrom: 2000, nmTo: 4500,
    kw: 152, kwAt: 6000, redline: 6500 }),
  redline: 6500, upshiftRpm: 6200, downshiftRpm: 2700, idleRpm: 800,
  gears: [3.54, 1.92, 1.32, 1.03, 0.82, 0.68], finalDrive: 3.56, dragC: dragOf(0.32, 2.05),
  susF: 1.5, susZ: 0.4,
  paint: '#121214', trim: '#e8731c', glass: '#2a2f38', rim: '#c9ccd4',
};

// Volvo C30 T5 manual (2007-12; Volvo spec 12/2009, adac): the 2,521 cc turbo five, 169 kW at
// 5,000, 320 Nm at 1,500-5,000, six-speed 3.385 / 1.905 / 1.267 / 0.949 / 0.775 / 0.652, final
// 3.77; FWD; 1,347 kg; 4,252 x 1,782, wheelbase 2,640, tracks 1,535 / 1,531; 205/50 R17; ABS,
// DSTC; 240 km/h, 0-100 6.7 s. EST: Cd 0.31 (Volvo's two figures unassigned) x 2.15 m^2, the
// 5,600 limit, 63 / 37.
const ROAD_VOLVOH_C30RX: RosterRow = {
  id: 'volvoh-c30rx', name: 'Volvoh See30 T5', kind: 'c30rx', cls: 'road', maker: 'volvoh',
  rimIn: 17,   // its real rim, inches (what tyres fit)
  cg: 0.53, rideH: 0.14, cyl: 5,
  aids: { abs: true, tcs: true },
  mass: 1347, lf: 0.977, lr: 1.663, len: 4.252, wid: 1.782, trackWidth: 1.533,
  tyreWidth: 0.205, wheelR: tyreR(205, 50, 17),
  drive: 1.0, brakeBiasF: 0.68, caF: 101000, caR: 88000, mu: 1.08,
  curve: realCurve({ idle: 800, low: 0.55, nm: 320, nmFrom: 1500, nmTo: 5000,
    kw: 169, kwAt: 5000, redline: 5600 }),
  redline: 5600, upshiftRpm: 5300, downshiftRpm: 2400, idleRpm: 800,
  gears: [3.385, 1.905, 1.267, 0.949, 0.775, 0.652], finalDrive: 3.77, dragC: dragOf(0.31, 2.15),
  susF: 1.5, susZ: 0.4,
  paint: '#9e1b22', trim: '#9e1b22', glass: '#2a2f38', rim: '#c9ccd4',
};

// Citroen C2 VTS 1.6 16V (2004-09; adac, auto-data, automobile-sportive): the 1,587 cc four, 90
// kW at 6,500, 143 Nm at 3,750, the 7,200 cut, five-speed 3.417 / 1.950 / 1.367 / 1.054 / 0.854
// (from the tooth counts), final 4.286; 1,084 kg; 3,666 x 1,659, wheelbase 2,315, tracks 1,439;
// 195/45 R16; Cd 0.31; ABS, ESP; 202 km/h, 0-100 8.3 s. EST: the final (4.286 or 3.765), 1.95
// m^2, 62 / 38.
const ROAD_CITRONE_C2S16: RosterRow = {
  id: 'citrone-c2s16', name: 'Citrone See2 VTS', kind: 'c2s16', cls: 'road', maker: 'citrone',
  rimIn: 16,   // its real rim, inches (what tyres fit)
  cg: 0.53, rideH: 0.14, cyl: 4,
  aids: { abs: true, tcs: true },
  mass: 1084, lf: 0.88, lr: 1.435, len: 3.666, wid: 1.659, trackWidth: 1.439,
  tyreWidth: 0.195, wheelR: tyreR(195, 45, 16),
  drive: 1.0, brakeBiasF: 0.68, caF: 81000, caR: 70000, mu: 1.05,
  curve: realCurve({ idle: 800, low: 0.6, nm: 143, nmFrom: 3750, nmTo: 5000,
    kw: 90, kwAt: 6500, redline: 7200 }),
  redline: 7200, upshiftRpm: 6900, downshiftRpm: 3000, idleRpm: 800,
  gears: [3.417, 1.95, 1.367, 1.054, 0.854], finalDrive: 4.286, dragC: dragOf(0.31, 1.95),
  susF: 1.5, susZ: 0.4,
  paint: '#b3121f', trim: '#b3121f', glass: '#2a2f38', rim: '#c9ccd4',
};

// Lada Kalina Sport 1.6 (2008-13; zr.ru, drom): the 1,596 cc four, 72 kW at 5,600, 145 Nm at
// 4,000, five-speed 3.636 / 1.950 / 1.357 / 0.941 / 0.784, final 3.9; 1,080 kg; 3,905 x 1,700,
// wheelbase 2,475, tracks 1,440 / 1,405; 195/50 R15; no ABS; 190 km/h, 0-100 10.5 s. EST: the
// 6,200 limit, Cd 0.36 x 2.0 m^2, 61 / 39.
const ROAD_LARDER_KALINA: RosterRow = {
  id: 'larder-kalina', name: 'Larder Kalina Sport', kind: 'kalina', cls: 'road', maker: 'larder',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.54, rideH: 0.15, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1080, lf: 0.965, lr: 1.51, len: 3.905, wid: 1.7, trackWidth: 1.423,
  tyreWidth: 0.195, wheelR: tyreR(195, 50, 15),
  drive: 1.0, brakeBiasF: 0.68, caF: 81000, caR: 70000, mu: 1,
  curve: realCurve({ idle: 850, low: 0.6, nm: 145, nmFrom: 4000, nmTo: 4600,
    kw: 72, kwAt: 5600, redline: 6200 }),
  redline: 6200, upshiftRpm: 5900, downshiftRpm: 2600, idleRpm: 850,
  gears: [3.636, 1.95, 1.357, 0.941, 0.784], finalDrive: 3.9, dragC: dragOf(0.36, 2),
  susF: 1.5, susZ: 0.4,
  paint: '#f2f2ee', trim: '#f2f2ee', glass: '#2a2f38', rim: '#c9ccd4',
};

// Fiat Punto HGT 1.8 16V (1999-2003; carenthusiast, auto-data, adac): the 1,747 cc four, 96 kW
// at 6,300, 164 Nm at 4,300, five-speed 3.909 / 2.238 / 1.520 / 1.156 / 0.872, final 3.867;
// 1,040 kg; 3,800 x 1,660, wheelbase 2,460, tracks 1,410 / 1,397; 185/55 R15; Cd 0.32; ABS; 205
// km/h, 0-100 8.6 s. EST: the 6,900 limit, 2.06 m^2, 62 / 38; no traction control.
const ROAD_FYAT_PUNTOS16: RosterRow = {
  id: 'fyat-puntos16', name: 'Fyat Puntoh HGT', kind: 'puntos16', cls: 'road', maker: 'fyat',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.53, rideH: 0.14, cyl: 4,
  aids: { abs: true, tcs: false },
  mass: 1040, lf: 0.935, lr: 1.525, len: 3.8, wid: 1.66, trackWidth: 1.404,
  tyreWidth: 0.185, wheelR: tyreR(185, 55, 15),
  drive: 1.0, brakeBiasF: 0.68, caF: 78000, caR: 68000, mu: 1.04,
  curve: realCurve({ idle: 800, low: 0.6, nm: 164, nmFrom: 4300, nmTo: 5200,
    kw: 96, kwAt: 6300, redline: 6900 }),
  redline: 6900, upshiftRpm: 6600, downshiftRpm: 2900, idleRpm: 800,
  gears: [3.909, 2.238, 1.52, 1.156, 0.872], finalDrive: 3.867, dragC: dragOf(0.32, 2.06),
  susF: 1.5, susZ: 0.4,
  paint: '#f2c200', trim: '#f2c200', glass: '#2a2f38', rim: '#c9ccd4',
};

// Volvo 240 GL 2.3 (B230F, 1987-93; Volvo SE service manual, adac): the 2,316 cc four along the
// front, 85 kW at 5,400, 185 Nm at 2,700, the M47 five-speed 4.03 / 2.16 / 1.37 / 1.00 / 0.83,
// final 3.31 (the US manual's; the EU pairing not found); RWD; 4,790 x 1,710, wheelbase 2,640,
// tracks 1,430 / 1,360; 185/65 R14; Cd 0.47; no aids; 175 km/h, 0-100 11.5 s. EST: 1,275 kg, the
// 5,900 limit, 2.05 m^2, 53 / 47.
const ROAD_VOLVOH_240FOLK: RosterRow = {
  id: 'volvoh-240folk', name: 'Volvoh 240 GL', kind: 'folk240', cls: 'road', maker: 'volvoh',
  rimIn: 14,   // its real rim, inches (what tyres fit)
  cg: 0.56, rideH: 0.16, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1275, lf: 1.241, lr: 1.399, len: 4.79, wid: 1.71, trackWidth: 1.395,
  tyreWidth: 0.185, wheelR: tyreR(185, 65, 14),
  drive: 0.0, brakeBiasF: 0.64, caF: 87000, caR: 99000, mu: 1,
  curve: realCurve({ idle: 800, low: 0.65, nm: 185, nmFrom: 2700, nmTo: 3500,
    kw: 85, kwAt: 5400, redline: 5900 }),
  redline: 5900, upshiftRpm: 5600, downshiftRpm: 2500, idleRpm: 800,
  gears: [4.03, 2.16, 1.37, 1, 0.83], finalDrive: 3.31, dragC: dragOf(0.47, 2.05),
  susF: 1.5, susZ: 0.4,
  paint: '#9e1b22', trim: '#9e1b22', glass: '#2a2f38', rim: '#c9ccd4',
};

// Saab 900 2.0i 16v (classic three-door, 1985-93; adac, auto-data, Saab 1987 owner's manual):
// the B202 1,985 cc four, 93 kW at 6,000, 173 Nm at 3,000, five-speed totals 3.80 / 2.15 / 1.44
// / 1.04 / 0.84 (gearbox x primary), final 3.67; FWD; 4,687 x 1,690, wheelbase 2,517, tracks
// 1,430 / 1,440; 185/65 R15; no traction control; 180 km/h, 0-100 11.5 s. EST: 1,200 kg, the
// 6,400 limit, Cd 0.36 x 2.02 m^2, 60 / 40; no ABS (an option).
const ROAD_SARB_900FOLK: RosterRow = {
  id: 'sarb-900folk', name: 'Sarb 900 16v', kind: 'folk900', cls: 'road', maker: 'sarb',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.55, rideH: 0.16, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1200, lf: 1.007, lr: 1.51, len: 4.687, wid: 1.69, trackWidth: 1.435,
  tyreWidth: 0.185, wheelR: tyreR(185, 65, 15),
  drive: 1.0, brakeBiasF: 0.68, caF: 90000, caR: 78000, mu: 1,
  curve: realCurve({ idle: 850, low: 0.62, nm: 173, nmFrom: 3000, nmTo: 4000,
    kw: 93, kwAt: 6000, redline: 6400 }),
  redline: 6400, upshiftRpm: 6100, downshiftRpm: 2700, idleRpm: 850,
  gears: [3.8, 2.15, 1.44, 1.04, 0.84], finalDrive: 3.67, dragC: dragOf(0.36, 2.02),
  susF: 1.5, susZ: 0.4,
  paint: '#7a1420', trim: '#7a1420', glass: '#2a2f38', rim: '#c9ccd4',
};

// Volvo 740 GL 2.3 (B230F, 1989-92; adac, Volvo SE manual, 1985 US manual): the 2,316 cc four
// along the front, 85 kW at 5,400, 185 Nm at 2,700, the M47 five-speed 4.03 / 2.16 / 1.37 / 1.00
// / 0.83, final 3.54; RWD; 4,810 x 1,750, wheelbase 2,770, tracks 1,470 / 1,460; 185/65 R15; no
// aids; 181 km/h, 0-100 11.6 s. EST: 1,260 kg, the ratios (the 240's M47), the 5,900 limit, Cd
// 0.42 x 2.07 m^2, 52 / 48.
const ROAD_VOLVOH_740FOLK: RosterRow = {
  id: 'volvoh-740folk', name: 'Volvoh 740 GL', kind: 'folk740', cls: 'road', maker: 'volvoh',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.56, rideH: 0.16, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1260, lf: 1.33, lr: 1.44, len: 4.81, wid: 1.75, trackWidth: 1.465,
  tyreWidth: 0.185, wheelR: tyreR(185, 65, 15),
  drive: 0.0, brakeBiasF: 0.64, caF: 86000, caR: 98000, mu: 1,
  curve: realCurve({ idle: 800, low: 0.65, nm: 185, nmFrom: 2700, nmTo: 3500,
    kw: 85, kwAt: 5400, redline: 5900 }),
  redline: 5900, upshiftRpm: 5600, downshiftRpm: 2500, idleRpm: 800,
  gears: [4.03, 2.16, 1.37, 1, 0.83], finalDrive: 3.54, dragC: dragOf(0.42, 2.07),
  susF: 1.5, susZ: 0.4,
  paint: '#1e2b45', trim: '#1e2b45', glass: '#2a2f38', rim: '#c9ccd4',
};

/** The road rows by id. */
const ROAD_ROWS: Record<string, RosterRow> = Object.fromEntries([
  ROAD_SIXCENTO_KIT, ROAD_SHARADE_GTTI, ROAD_ADUMB_R2, ROAD_PUGOAT_208R4, ROAD_SWIFF_S1600,
  ROAD_PUMAH_S1600, ROAD_MEGGARN_MAXI, ROAD_COUPAY_KIT, ROAD_FLABIA_R5, ROAD_DELTA_INTEGRALE,
  ROAD_LUNCHIA_037, ROAD_ORDI_S1RX, ROAD_CITRONE_DS3RX, ROAD_VOLVOH_C30RX, ROAD_CITRONE_C2S16,
  ROAD_LARDER_KALINA, ROAD_FYAT_PUNTOS16, ROAD_VOLVOH_240FOLK, ROAD_SARB_900FOLK,
  ROAD_VOLVOH_740FOLK, ...BATCH13_ROAD_ROWS, ...BATCH14_ROAD_ROWS, ...BATCH16_ROAD_ROWS,
  ...BATCH17_ROAD_ROWS, ...BATCH18_ROAD_ROWS,
  ...RX18_ROAD_ROWS, ...BATCH19_ROAD_ROWS, ...BATCH19B_ROAD_ROWS, ...ROAD32_ROWS,
  ...BATCH19C_ROAD_ROWS,
].map((row) => [row.id, row]));

// each road version's tyres as drawn (m: front and rear widths, the diameter, the rim; carpaint.ts
// TYRE_LOOK's form): its road set, not the rally car's
const ROAD_TYRE_LOOK: Record<string, { wF: number; wR: number; dia: number; rim: number }> = {
'sixcento-kit': { wF: 0.165, wR: 0.165, dia: 0.512, rim: 0.33 },
  'sharade-gtti': { wF: 0.175, wR: 0.175, dia: 0.566, rim: 0.356 },
  'adumb-r2': { wF: 0.215, wR: 0.215, dia: 0.625, rim: 0.432 },
  'pugoat-208r4': { wF: 0.195, wR: 0.195, dia: 0.621, rim: 0.406 },
  'swiff-s1600': { wF: 0.195, wR: 0.195, dia: 0.607, rim: 0.432 },
  'pumah-s1600': { wF: 0.195, wR: 0.195, dia: 0.576, rim: 0.381 },
  'meggarn-maxi': { wF: 0.195, wR: 0.195, dia: 0.601, rim: 0.406 },
  'coupay-kit': { wF: 0.205, wR: 0.205, dia: 0.586, rim: 0.381 },
  'flabia-r5': { wF: 0.185, wR: 0.185, dia: 0.603, rim: 0.381 },
  'delta-integrale': { wF: 0.205, wR: 0.205, dia: 0.586, rim: 0.381 },
  'lunchia-037': { wF: 0.215, wR: 0.215, dia: 0.621, rim: 0.406 },
  'ordi-s1rx': { wF: 0.215, wR: 0.215, dia: 0.604, rim: 0.432 },
  'citrone-ds3rx': { wF: 0.215, wR: 0.215, dia: 0.629, rim: 0.457 },
  'volvoh-c30rx': { wF: 0.205, wR: 0.205, dia: 0.637, rim: 0.432 },
  'citrone-c2s16': { wF: 0.195, wR: 0.195, dia: 0.582, rim: 0.406 },
  'larder-kalina': { wF: 0.195, wR: 0.195, dia: 0.576, rim: 0.381 },
  'fyat-puntos16': { wF: 0.185, wR: 0.185, dia: 0.585, rim: 0.381 },
  'volvoh-240folk': { wF: 0.185, wR: 0.185, dia: 0.596, rim: 0.356 },
  'sarb-900folk': { wF: 0.185, wR: 0.185, dia: 0.622, rim: 0.381 },
  'volvoh-740folk': { wF: 0.185, wR: 0.185, dia: 0.622, rim: 0.381 },
  ...BATCH13_ROAD_TYRE, ...BATCH14_ROAD_TYRE, ...BATCH15_ROAD_TYRE,
  ...BATCH16_ROAD_TYRE, ...BATCH17_ROAD_TYRE, ...BATCH18_ROAD_TYRE,
  ...RX18_ROAD_TYRE, ...BATCH19_ROAD_TYRE, ...BATCH19B_ROAD_TYRE, ...ROAD32_TYRE,
  ...BATCH19C_ROAD_TYRE,
};

/**
 * A batch row as the roster takes it: its road version's row when the car is run as one.
 * @param row the rally / RX row
 * @returns the row to use
 */
export const roadOr = (row: RosterRow): RosterRow =>
  (isRoadVersion(row.id) && ROAD_ROWS[row.id]) || row;

/**
 * A road version's tyres as drawn, or null when the car is not one (render/cars.ts tyreBox).
 * @param carId the roster id
 * @returns the tyre look, or null
 */
export const roadTyreLook = (carId: string) =>
  (isRoadVersion(carId) ? ROAD_TYRE_LOOK[String(carId).split('#')[0]] ?? null : null);
