// roadrows18.ts - CAR BATCH 18's ROAD VERSIONS' ROWS (roadversions.ts PAIRS, roadrows.ts takes
// them): the six road twins of the WRC cars (the race rows are in newcars26.ts) - the Citrone See4
// VTS, Mitsubushy Lanced Evo IX, Skode Flabia vRS, Fjord Focust RS, Toyoter GR Yawris and Hiyundai
// i20 Coupay: the same id and body (its painter), its road figures, a road livery (its stock
// paint; no number, no stripes). The figures are RECALL (no page was opened) and EST where a
// comment says so: the power, torque, mass and size are the cars' published ones as remembered,
// the ratios and final drives are guesses set for each car's published top speed at its limiter.
import type { RosterRow } from './cars.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';

// Citroen C4 Coupe VTS (2004-10, the 2.0 16V EW10J4S, five-speed manual, FWD): the 1,997 cc four
// across the nose, 132 kW (180 PS) at 7,000 and 202 Nm at 4,750; 1,290 kg; 4,274 x 1,770 mm,
// wheelbase 2,608; 215/45 R17; ~225 km/h, 0-100 ~8 s. EST: the ratios (3.46 / 1.87 / 1.28 / 0.97
// / 0.76) and the 4.88 final drive, the 7,300 limit, track 1,520, Cd 0.31 x 2.1 m^2, 60 / 40.
const SEE4_ROAD: RosterRow = {
  id: 'citrone-see4', name: 'Citrone See4 VTS', kind: 'see4', cls: 'road', maker: 'citrone',
  rimIn: 17,   // its real rim, inches (what tyres fit)
  cg: 0.53, rideH: 0.13, cyl: 4,
  aids: { abs: true, tcs: true },
  mass: 1290, lf: 1.0432, lr: 1.5648, len: 4.274, wid: 1.77, trackWidth: 1.52,
  tyreWidth: 0.215, wheelR: tyreR(215, 45, 17),
  drive: 1, brakeBiasF: 0.67, caF: 88000, caR: 76000, mu: 1.1,
  curve: realCurve({ idle: 850, low: 0.6, nm: 202, nmFrom: 4000, nmTo: 5500,
    kw: 132, kwAt: 7000, redline: 7300 }),
  redline: 7300, upshiftRpm: 7000, downshiftRpm: 3200, idleRpm: 850,
  gears: [3.46, 1.87, 1.28, 0.97, 0.76], finalDrive: 4.884,
  dragC: dragOf(0.31, 2.1),
  susF: 1.5, susZ: 0.38,
  paint: '#a8aeb8', trim: '#a8aeb8', glass: '#2a2f38', rim: '#c9ccd4',
};

// Mitsubishi Lancer Evolution IX (2005-07, the 4G63 2.0 turbo, five-speed manual, four-wheel
// drive; the Evo VI's sibling): the 1,997 cc turbo four, 206 kW (280 PS) at 6,500 and 392 Nm at
// 3,000-4,500; 1,400 kg; 4,490 x 1,770 mm, wheelbase 2,625, track 1,520; 235/45 R17; ~250 km/h
// (limited), 0-100 ~5.5 s. EST: the ratios (the Evo VI's 2.785 / 1.95 / 1.407 / 1.031 / 0.742)
// and its 4.529 final drive, the 7,000 limit, the 50 / 50 centre diff, Cd 0.35 x 2.1 m^2, 58 / 42.
const EVO9_ROAD: RosterRow = {
  id: 'lanced-evo9', name: 'Mitsubushy Lanced Evo IX', kind: 'evo9', cls: 'road',
  maker: 'mitsubushy',
  rimIn: 17,   // its real rim, inches (what tyres fit)
  cg: 0.53, rideH: 0.14, cyl: 4,
  aids: { abs: true, tcs: false },
  mass: 1400, lf: 1.1025, lr: 1.5225, len: 4.49, wid: 1.77, trackWidth: 1.52,
  tyreWidth: 0.235, wheelR: tyreR(235, 45, 17),
  drive: 0.5, brakeBiasF: 0.65, caF: 108000, caR: 112000, mu: 1.28,
  curve: realCurve({ idle: 850, low: 0.5, nm: 392, nmFrom: 3000, nmTo: 4500,
    kw: 206, kwAt: 6500, redline: 7000 }),
  redline: 7000, upshiftRpm: 6700, downshiftRpm: 2900, idleRpm: 850,
  gears: [2.785, 1.95, 1.407, 1.031, 0.742], finalDrive: 4.533,
  dragC: dragOf(0.35, 2.1),
  susF: 1.4, susZ: 0.38,
  paint: '#c8102e', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Skoda Fabia vRS (6Y, 2003-07, the 1.9 TDI PD 130, six-speed manual, FWD): the 1,896 cc
// turbodiesel four across the nose, 96 kW (130 PS) at 4,000 and 310 Nm at 1,900-2,400; 1,215 kg;
// 3,992 x 1,646 mm, wheelbase 2,462; 205/45 R16; ~205 km/h, 0-100 ~9.6 s. EST: the ratios (3.78 /
// 2.12 / 1.36 / 0.97 / 0.76 / 0.62) and the 3.91 final drive, the 4,600 limit, track 1,430, Cd
// 0.33 x 1.95 m^2, 61 / 39.
const FLABIA_VRS_ROAD: RosterRow = {
  id: 'flabia-vrs', name: 'Skode Flabia vRS', kind: 'flabia1', cls: 'road', maker: 'skode',
  rimIn: 16,   // its real rim, inches (what tyres fit)
  cg: 0.53, rideH: 0.14, cyl: 4,
  aids: { abs: true, tcs: false },
  mass: 1215, lf: 0.9602, lr: 1.5018, len: 3.992, wid: 1.646, trackWidth: 1.43,
  tyreWidth: 0.205, wheelR: tyreR(205, 45, 16),
  drive: 1, brakeBiasF: 0.68, caF: 80000, caR: 70000, mu: 1.05,
  curve: realCurve({ idle: 850, low: 0.7, nm: 310, nmFrom: 1900, nmTo: 2400,
    kw: 96, kwAt: 4000, redline: 4600 }),
  redline: 4600, upshiftRpm: 4300, downshiftRpm: 1800, idleRpm: 850,
  gears: [3.78, 2.12, 1.36, 0.97, 0.76, 0.62], finalDrive: 3.913,
  dragC: dragOf(0.33, 1.95),
  susF: 1.5, susZ: 0.4,
  paint: '#d8d8d4', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Ford Focus RS (Mk2, 2009-10, the 2.5 Duratec five-cylinder turbo, six-speed manual, FWD): the
// 2,522 cc turbo five across the nose, 224 kW (305 PS) at 6,500 and 440 Nm at 2,300-4,500;
// 1,467 kg; 4,358 x 1,823 mm, wheelbase 2,640, track 1,560; 235/35 R19; 263 km/h, 0-100 5.9 s.
// EST: the ratios (3.58 / 2.04 / 1.35 / 1.03 / 0.81 / 0.69) and the 4.44 final drive, the 6,800
// limit, Cd 0.35 x 2.2 m^2, 62 / 38.
const FOCUST_RS_ROAD: RosterRow = {
  id: 'focust-rs', name: 'Fjord Focust RS', kind: 'focusrs', cls: 'road', maker: 'fjord',
  rimIn: 19,   // its real rim, inches (what tyres fit)
  cg: 0.54, rideH: 0.12, cyl: 5,
  aids: { abs: true, tcs: true },
  mass: 1467, lf: 1.0032, lr: 1.6368, len: 4.358, wid: 1.823, trackWidth: 1.56,
  tyreWidth: 0.235, wheelR: tyreR(235, 35, 19),
  drive: 1, brakeBiasF: 0.66, caF: 112000, caR: 92000, mu: 1.3,
  curve: realCurve({ idle: 850, low: 0.6, nm: 440, nmFrom: 2300, nmTo: 4500,
    kw: 224, kwAt: 6500, redline: 6800 }),
  redline: 6800, upshiftRpm: 6500, downshiftRpm: 2800, idleRpm: 850,
  gears: [3.58, 2.04, 1.35, 1.03, 0.81, 0.69], finalDrive: 4.437,
  dragC: dragOf(0.35, 2.2),
  susF: 1.5, susZ: 0.36,
  paint: '#2b6cb8', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Toyota GR Yaris (2020-, the G16E-GTS 1.6 three-cylinder turbo, six-speed manual, GR-Four
// four-wheel drive): the 1,618 cc turbo three, 200 kW (272 PS) at 6,500 and 370 Nm at 3,000-4,600;
// 1,280 kg; 3,995 x 1,805 mm, wheelbase 2,558, track 1,540; 225/40 R18; 230 km/h (limited), 0-100
// 5.5 s. EST: the ratios (3.70 / 2.10 / 1.45 / 1.10 / 0.88 / 0.73) and the 4.72 final drive, the
// 6,800 limit, the 60 / 40 front / rear split, Cd 0.35 x 2.0 m^2, 58 / 42.
const YAWRIS_GR_ROAD: RosterRow = {
  id: 'yawris-gr', name: 'Toyoter GR Yawris', kind: 'gryaris', cls: 'road', maker: 'toyoter',
  rimIn: 18,   // its real rim, inches (what tyres fit)
  cg: 0.52, rideH: 0.13, cyl: 3,
  aids: { abs: true, tcs: true },
  mass: 1280, lf: 1.0744, lr: 1.4836, len: 3.995, wid: 1.805, trackWidth: 1.54,
  tyreWidth: 0.225, wheelR: tyreR(225, 40, 18),
  drive: 0.6, brakeBiasF: 0.65, caF: 96000, caR: 84000, mu: 1.28,
  curve: realCurve({ idle: 900, low: 0.6, nm: 370, nmFrom: 3000, nmTo: 4600,
    kw: 200, kwAt: 6500, redline: 6800 }),
  redline: 6800, upshiftRpm: 6500, downshiftRpm: 2900, idleRpm: 900,
  gears: [3.7, 2.1, 1.45, 1.1, 0.88, 0.73], finalDrive: 4.723,
  dragC: dragOf(0.35, 2),
  susF: 1.5, susZ: 0.36,
  paint: '#f0f0ea', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Hyundai i20 Coupe (PB, 2015-18, the 1.0 T-GDI, five-speed manual, FWD): the 998 cc turbo three
// across the nose, 74 kW (100 PS) at 4,500-6,000 (4,500 taken) and 172 Nm at 1,500-4,000; 1,100
// kg; 3,995 x 1,734 mm, wheelbase 2,570; 195/55 R16; ~188 km/h, 0-100 ~11 s. EST: the ratios
// (3.62 / 1.96 / 1.29 / 0.95 / 0.78) and the 4.65 final drive, the 6,000 limit, track 1,510, Cd
// 0.33 x 2.05 m^2, 61 / 39.
const I20C_ROAD: RosterRow = {
  id: 'hiyundai-i20c', name: 'Hiyundai i20 Coupay', kind: 'i20c', cls: 'road', maker: 'hiyundai',
  rimIn: 16,   // its real rim, inches (what tyres fit)
  cg: 0.54, rideH: 0.14, cyl: 3,
  aids: { abs: true, tcs: true },
  mass: 1100, lf: 1.0023, lr: 1.5677, len: 3.995, wid: 1.734, trackWidth: 1.51,
  tyreWidth: 0.195, wheelR: tyreR(195, 55, 16),
  drive: 1, brakeBiasF: 0.67, caF: 80000, caR: 68000, mu: 1.02,
  curve: realCurve({ idle: 800, low: 0.5, nm: 172, nmFrom: 1500, nmTo: 4000,
    kw: 74, kwAt: 4500, redline: 6000 }),
  redline: 6000, upshiftRpm: 5700, downshiftRpm: 2500, idleRpm: 800,
  gears: [3.62, 1.96, 1.29, 0.95, 0.78], finalDrive: 4.65,
  dragC: dragOf(0.33, 2.05),
  susF: 1.5, susZ: 0.4,
  paint: '#c8102e', trim: '#c8102e', glass: '#2a2f38', rim: '#c9ccd4',
};

// Subaru Impreza Turbo 2000 (GC8, 1993-96, the EJ20 2.0 turbo flat-four, five-speed manual, four-
// wheel drive; the UK car): 155 kW (208 PS) at 5,600 and 280 Nm at 4,000; 1,235 kg; 4,330 x 1,690
// mm, wheelbase 2,520, track 1,460; 205/50 R16; 223 km/h, 0-100 5.8 s. EST: the ratios (3.454 /
// 2.062 / 1.448 / 1.088 / 0.78) and the 4.37 final drive, the 6,800 limit, the 50 / 50 centre
// diff, Cd 0.36 x 1.9 m^2, 59 / 41, ABS fitted.
const GC8_ROAD: RosterRow = {
  id: 'imprezah-gc8', name: 'Subaroo Impreza Turbo 2000', kind: 'gc8', cls: 'road',
  maker: 'subaroo',
  rimIn: 16,   // its real rim, inches (what tyres fit)
  cg: 0.52, rideH: 0.15, cyl: 4,
  aids: { abs: true, tcs: false },
  mass: 1235, lf: 1.0332, lr: 1.4868, len: 4.33, wid: 1.69, trackWidth: 1.46,
  tyreWidth: 0.205, wheelR: tyreR(205, 50, 16),
  drive: 0.5, brakeBiasF: 0.65, caF: 100000, caR: 104000, mu: 1.2,
  curve: realCurve({ idle: 850, low: 0.5, nm: 280, nmFrom: 3500, nmTo: 4500,
    kw: 155, kwAt: 5600, redline: 6800 }),
  redline: 6800, upshiftRpm: 6500, downshiftRpm: 2900, idleRpm: 850,
  gears: [3.454, 2.062, 1.448, 1.088, 0.78], finalDrive: 4.374,
  dragC: dragOf(0.36, 1.9),
  susF: 1.4, susZ: 0.38,
  paint: '#1d3f9a', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Ford Escort RS Cosworth (1992-96, the YBT 2.0 turbo four, five-speed manual, four-wheel drive):
// 167 kW (227 PS) at 6,250 and 304 Nm at 3,500; 1,275 kg; 4,214 x 1,716 mm, wheelbase 2,525, track
// 1,445; 205/50 ZR16; 232 km/h, 0-100 6.2 s. EST: the ratios (3.36 / 1.81 / 1.26 / 1.0 / 0.83) and
// the 3.95 final drive, the 7,000 limit, the Ferguson centre diff's 34 / 66 front / rear split,
// Cd 0.36 x 1.95 m^2, 58 / 42, ABS fitted.
const COSWORTH_ROAD: RosterRow = {
  id: 'escourt-cossie', name: 'Fjord Escourt RS Cosworth', kind: 'escosworth', cls: 'road',
  maker: 'fjord',
  rimIn: 16,   // its real rim, inches (what tyres fit)
  cg: 0.52, rideH: 0.13, cyl: 4,
  aids: { abs: true, tcs: false },
  mass: 1275, lf: 1.0605, lr: 1.4645, len: 4.214, wid: 1.716, trackWidth: 1.445,
  tyreWidth: 0.205, wheelR: tyreR(205, 50, 16),
  drive: 0.34, brakeBiasF: 0.65, caF: 102000, caR: 106000, mu: 1.2,
  curve: realCurve({ idle: 850, low: 0.5, nm: 304, nmFrom: 3500, nmTo: 4800,
    kw: 167, kwAt: 6250, redline: 7000 }),
  redline: 7000, upshiftRpm: 6700, downshiftRpm: 3000, idleRpm: 850,
  gears: [3.36, 1.81, 1.26, 1, 0.83], finalDrive: 3.951,
  dragC: dragOf(0.36, 1.95),
  susF: 1.4, susZ: 0.36,
  paint: '#1f4e8c', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Volkswagen Polo GTI (6C, 2014-17, the 1.8 TSI, six-speed manual, FWD): the 1,798 cc turbo four
// across the nose, 141 kW (192 PS) at 5,400-6,200 (5,500 taken) and 320 Nm at 1,450-4,200;
// 1,197 kg; 3,972 x 1,682 mm, wheelbase 2,470, track 1,463; 215/45 R16; 236 km/h, 0-100 6.7 s.
// EST: the ratios (3.77 / 2.12 / 1.36 / 0.98 / 0.79 / 0.65) and the 4.65 final drive, the 6,500
// limit, Cd 0.32 x 2.0 m^2, 60 / 40, ESP fitted.
const POLO_GTI_ROAD: RosterRow = {
  id: 'pollo-gti6c', name: 'Folksvagon Pollo GTEye', kind: 'pollogti', cls: 'road',
  maker: 'folksvagon',
  rimIn: 16,   // its real rim, inches (what tyres fit)
  cg: 0.53, rideH: 0.13, cyl: 4,
  aids: { abs: true, tcs: true },
  mass: 1197, lf: 0.988, lr: 1.482, len: 3.972, wid: 1.682, trackWidth: 1.463,
  tyreWidth: 0.215, wheelR: tyreR(215, 45, 16),
  drive: 1, brakeBiasF: 0.66, caF: 90000, caR: 78000, mu: 1.15,
  curve: realCurve({ idle: 800, low: 0.6, nm: 320, nmFrom: 1450, nmTo: 4200,
    kw: 141, kwAt: 5500, redline: 6500 }),
  redline: 6500, upshiftRpm: 6200, downshiftRpm: 2600, idleRpm: 800,
  gears: [3.77, 2.12, 1.36, 0.98, 0.79, 0.65], finalDrive: 4.651,
  dragC: dragOf(0.32, 2),
  susF: 1.5, susZ: 0.38,
  paint: '#c8102e', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// BMW 330i (G20, 2019-, the B48 2.0 turbo four, eight-speed automatic, rear-wheel drive): 190 kW
// (258 PS) at 5,000-6,500 (5,500 taken) and 400 Nm at 1,550-4,400; 1,570 kg; 4,709 x 1,827 mm,
// wheelbase 2,851, track 1,583; 225/45 R18; 250 km/h (limited), 0-100 5.8 s. EST: the ZF ratios
// (4.71 / 3.14 / 2.11 / 1.67 / 1.29 / 1.0 / 0.84 / 0.67) and the 3.15 final drive, the 6,500
// limit, Cd 0.26 x 2.2 m^2, 50 / 50, ESP fitted.
const G20_ROAD: RosterRow = {
  id: 'bmv-g20', name: 'BMV 3 Serious (G20)', kind: 'g20', cls: 'road', maker: 'bmv',
  rimIn: 18,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.13, cyl: 4,
  aids: { abs: true, tcs: true },
  mass: 1570, lf: 1.4255, lr: 1.4255, len: 4.709, wid: 1.827,
  trackWidth: 1.583,
  tyreWidth: 0.225, wheelR: tyreR(225, 45, 18),
  drive: 0, brakeBiasF: 0.62, caF: 100000, caR: 104000, mu: 1.28,
  curve: realCurve({ idle: 800, low: 0.6, nm: 400, nmFrom: 1550, nmTo: 4400,
    kw: 190, kwAt: 5500, redline: 6500 }),
  redline: 6500, upshiftRpm: 6200, downshiftRpm: 2600, idleRpm: 800,
  gears: [4.714, 3.143, 2.106, 1.667, 1.285, 1, 0.839, 0.667], finalDrive: 3.15,
  dragC: dragOf(0.26, 2.2),
  susF: 1.5, susZ: 0.34,
  paint: '#a8aeb8', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Honda Civic Tourer 1.8 i-VTEC (2014-17, six-speed manual, FWD): the 1,798 cc four across the
// nose, 104 kW (142 PS) at 6,500 and 172 Nm at 4,300; 1,325 kg; 4,535 x 1,770 mm, wheelbase
// 2,595, track 1,530; 215/50 R17; 203 km/h, 0-100 9.4 s. EST: the ratios (3.55 / 1.95 / 1.29 /
// 0.97 / 0.78 / 0.64) and the final drive, the 6,800 limit, Cd 0.30 x 2.15 m^2, 61 / 39, ESP
// fitted.
const TOURER_ROAD: RosterRow = {
  id: 'civvic-tourer', name: 'Honder Civvic Tourer', kind: 'tourer', cls: 'road', maker: 'honder',
  rimIn: 17,   // its real rim, inches (what tyres fit)
  cg: 0.54, rideH: 0.14, cyl: 4,
  aids: { abs: true, tcs: true },
  mass: 1325, lf: 1.0121, lr: 1.583, len: 4.535, wid: 1.77,
  trackWidth: 1.53,
  tyreWidth: 0.215, wheelR: tyreR(215, 50, 17),
  drive: 1, brakeBiasF: 0.66, caF: 84000, caR: 72000, mu: 1.1,
  curve: realCurve({ idle: 800, low: 0.6, nm: 172, nmFrom: 3500, nmTo: 5200,
    kw: 104, kwAt: 6500, redline: 6800 }),
  redline: 6800, upshiftRpm: 6500, downshiftRpm: 2700, idleRpm: 800,
  gears: [3.55, 1.95, 1.29, 0.97, 0.78, 0.64], finalDrive: 4.5,
  dragC: dragOf(0.3, 2.15),
  susF: 1.5, susZ: 0.4,
  paint: '#e6e8ec', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Subaru Levorg 1.6 GT (2015-, the 1.6 DIT turbo flat-four, CVT with its stepped ratios,
// symmetrical four-wheel drive): 125 kW (170 PS) at 4,800-5,600 (5,000 taken) and 250 Nm at
// 1,800-4,800; 1,500 kg; 4,690 x 1,780 mm, wheelbase 2,650, track 1,530; 225/45 R17; 210 km/h,
// 0-100 8.9 s. EST: six steps stand in for the CVT (3.60 / 2.10 / 1.40 / 1.05 / 0.85 / 0.70) with
// the final drive, the 6,000 limit, the 50 / 50 split, Cd 0.30 x 2.2 m^2, 58 / 42.
const LEVORG_ROAD: RosterRow = {
  id: 'levvorg-gt', name: 'Subaroo Levvorg GT', kind: 'levvorg', cls: 'road', maker: 'subaroo',
  rimIn: 17,   // its real rim, inches (what tyres fit)
  cg: 0.55, rideH: 0.15, cyl: 4,
  aids: { abs: true, tcs: true },
  mass: 1500, lf: 1.113, lr: 1.537, len: 4.69, wid: 1.78,
  trackWidth: 1.53,
  tyreWidth: 0.225, wheelR: tyreR(225, 45, 17),
  drive: 0.5, brakeBiasF: 0.65, caF: 92000, caR: 88000, mu: 1.15,
  curve: realCurve({ idle: 800, low: 0.6, nm: 250, nmFrom: 1800, nmTo: 4800,
    kw: 125, kwAt: 5000, redline: 6000 }),
  redline: 6000, upshiftRpm: 5700, downshiftRpm: 2400, idleRpm: 800,
  gears: [3.6, 2.1, 1.4, 1.05, 0.85, 0.7], finalDrive: 4.5,
  dragC: dragOf(0.3, 2.2),
  susF: 1.5, susZ: 0.4,
  paint: '#1d3f9a', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Toyota Avensis 2.0 Valvematic (T27, 2009-18, six-speed manual, FWD): the 1,987 cc four across
// the nose, 112 kW (152 PS) at 6,200 and 196 Nm at 4,000; 1,420 kg; 4,765 x 1,810 mm, wheelbase
// 2,700, track 1,545; 215/55 R17; 205 km/h, 0-100 9.3 s. EST: the ratios (3.54 / 1.91 / 1.28 /
// 0.97 / 0.8 / 0.65) and the final drive, the 6,500 limit, Cd 0.28 x 2.2 m^2, 61 / 39, ESP
// fitted.
const AVENSIS_ROAD: RosterRow = {
  id: 'avensiss-t27', name: 'Toyoter Avensiss', kind: 'avensiss', cls: 'road', maker: 'toyoter',
  rimIn: 17,   // its real rim, inches (what tyres fit)
  cg: 0.54, rideH: 0.14, cyl: 4,
  aids: { abs: true, tcs: true },
  mass: 1420, lf: 1.053, lr: 1.647, len: 4.765, wid: 1.81,
  trackWidth: 1.545,
  tyreWidth: 0.215, wheelR: tyreR(215, 55, 17),
  drive: 1, brakeBiasF: 0.67, caF: 92000, caR: 80000, mu: 1.05,
  curve: realCurve({ idle: 800, low: 0.6, nm: 196, nmFrom: 3500, nmTo: 5200,
    kw: 112, kwAt: 6200, redline: 6500 }),
  redline: 6500, upshiftRpm: 6200, downshiftRpm: 2600, idleRpm: 800,
  gears: [3.54, 1.91, 1.28, 0.97, 0.8, 0.65], finalDrive: 4.2,
  dragC: dragOf(0.28, 2.2),
  susF: 1.5, susZ: 0.4,
  paint: '#2a2d34', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// MG6 GT 1.8 T (2011-16, five-speed manual, FWD): the 1,796 cc turbo four across the nose, 118 kW
// (160 PS) at 5,500 and 215 Nm at 2,000-4,500 (a turbo's plateau taken); 1,420 kg; 4,652 x 1,820
// mm, wheelbase 2,705, track 1,560; 215/50 R17; 199 km/h, 0-100 8.4 s. EST: the ratios (3.58 /
// 1.95 / 1.28 / 0.95 / 0.76) and the final drive, the 6,300 limit, Cd 0.31 x 2.2 m^2, 61 / 39,
// ESP fitted.
const MG6_ROAD: RosterRow = {
  id: 'emgee-six', name: 'Em-Gee Six', kind: 'emgee6', cls: 'road', maker: 'emgee',
  rimIn: 17,   // its real rim, inches (what tyres fit)
  cg: 0.54, rideH: 0.14, cyl: 4,
  aids: { abs: true, tcs: true },
  mass: 1420, lf: 1.055, lr: 1.6501, len: 4.652, wid: 1.82,
  trackWidth: 1.56,
  tyreWidth: 0.215, wheelR: tyreR(215, 50, 17),
  drive: 1, brakeBiasF: 0.67, caF: 92000, caR: 80000, mu: 1.07,
  curve: realCurve({ idle: 800, low: 0.6, nm: 215, nmFrom: 2000, nmTo: 4500,
    kw: 118, kwAt: 5500, redline: 6300 }),
  redline: 6300, upshiftRpm: 6000, downshiftRpm: 2500, idleRpm: 800,
  gears: [3.58, 1.95, 1.28, 0.95, 0.76], finalDrive: 4.4,
  dragC: dragOf(0.31, 2.2),
  susF: 1.5, susZ: 0.4,
  paint: '#c8102e', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Mercedes-Benz A 250 (W176, 2013-18, the M270 2.0 turbo four, seven-speed dual-clutch, FWD): 155
// kW (211 PS) at 5,500 and 350 Nm at 1,200-4,000; 1,430 kg; 4,292 x 1,780 mm, wheelbase 2,699,
// track 1,543; 225/45 R17; 240 km/h, 0-100 6.6 s. EST: six steps stand in for the seven (3.90 /
// 2.30 / 1.55 / 1.15 / 0.90 / 0.72) and the final drive, the 6,500 limit, Cd 0.28 x 2.2 m^2, 60 /
// 40, ESP fitted.
const AYE_ROAD: RosterRow = {
  id: 'mershady-aye', name: 'Mershady Aye-Class', kind: 'ayeclass', cls: 'road', maker: 'mershady',
  rimIn: 17,   // its real rim, inches (what tyres fit)
  cg: 0.54, rideH: 0.14, cyl: 4,
  aids: { abs: true, tcs: true },
  mass: 1430, lf: 1.0796, lr: 1.6194, len: 4.292, wid: 1.78,
  trackWidth: 1.543,
  tyreWidth: 0.225, wheelR: tyreR(225, 45, 17),
  drive: 1, brakeBiasF: 0.66, caF: 96000, caR: 84000, mu: 1.18,
  curve: realCurve({ idle: 800, low: 0.6, nm: 350, nmFrom: 1200, nmTo: 4000,
    kw: 155, kwAt: 5500, redline: 6500 }),
  redline: 6500, upshiftRpm: 6200, downshiftRpm: 2600, idleRpm: 800,
  gears: [3.9, 2.3, 1.55, 1.15, 0.9, 0.72], finalDrive: 4.2,
  dragC: dragOf(0.28, 2.2),
  susF: 1.5, susZ: 0.38,
  paint: '#a8aeb8', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Bentley Continental GT (2018-, the 4.0 V8 twin-turbo, eight-speed dual-clutch, four-wheel drive
// with a rear bias): 404 kW (550 PS) at 6,000 and 770 Nm at 2,000-4,500; 2,244 kg; 4,850 x 1,954
// mm, wheelbase 2,851, track 1,660; 275/35 R21; 318 km/h, 0-100 4.0 s. EST: the ratios (4.71 /
// 3.14 / 2.11 / 1.67 / 1.29 / 1.0 / 0.84 / 0.67), the final drive, the 6,500 limit, the 38 / 62
// drive split, Cd 0.30 x 2.4 m^2, 53 / 47, ESP fitted.
const CONTI_ROAD: RosterRow = {
  id: 'bentlee-contigt', name: 'Bentlee Continentle GT', kind: 'contigt', cls: 'road',
  maker: 'bentlee',
  rimIn: 21,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.12, cyl: 8,
  aids: { abs: true, tcs: true },
  mass: 2244, lf: 1.34, lr: 1.511, len: 4.85, wid: 1.954,
  trackWidth: 1.66,
  tyreWidth: 0.275, wheelR: tyreR(275, 35, 21),
  drive: 0.38, brakeBiasF: 0.62, caF: 130000, caR: 150000, mu: 1.3,
  curve: realCurve({ idle: 850, low: 0.6, nm: 770, nmFrom: 2000, nmTo: 4500,
    kw: 404, kwAt: 6000, redline: 6500 }),
  redline: 6500, upshiftRpm: 6200, downshiftRpm: 2600, idleRpm: 850,
  gears: [4.714, 3.143, 2.106, 1.667, 1.285, 1, 0.839, 0.667], finalDrive: 2.8,
  dragC: dragOf(0.3, 2.4),
  susF: 1.6, susZ: 0.32,
  paint: '#1f4e8c', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Ferrari 488 GTB (2015-19, the 3.9 V8 twin-turbo amidships, seven-speed dual-clutch, rear-wheel
// drive): 492 kW (670 PS) at 8,000 and 760 Nm at 3,000; 1,475 kg; 4,568 x 1,952 mm, wheelbase
// 2,650, track 1,690; 305/30 R20 (rear); 330 km/h, 0-100 3.0 s. EST: the ratios (3.08 / 2.19 /
// 1.63 / 1.29 / 1.03 / 0.84 / 0.69) and the final drive, the 8,200 limit, Cd 0.33 x 2.0 m^2, 42 /
// 58, ESP fitted.
const F488_ROAD: RosterRow = {
  id: 'freeari-488', name: 'Freeari 488 GTB', kind: 'f488', cls: 'road', maker: 'freeari',
  rimIn: 20,   // its real rim, inches (what tyres fit)
  cg: 0.46, rideH: 0.1, cyl: 8,
  aids: { abs: true, tcs: true },
  mass: 1475, lf: 1.5105, lr: 1.1395, len: 4.568, wid: 1.952,
  trackWidth: 1.69,
  tyreWidth: 0.305, wheelR: tyreR(305, 30, 20),
  drive: 0, brakeBiasF: 0.6, caF: 118000, caR: 165000, mu: 1.4,
  curve: realCurve({ idle: 850, low: 0.6, nm: 760, nmFrom: 3000, nmTo: 5500,
    kw: 492, kwAt: 8000, redline: 8200 }),
  redline: 8200, upshiftRpm: 7900, downshiftRpm: 3300, idleRpm: 850,
  gears: [3.08, 2.19, 1.63, 1.29, 1.03, 0.84, 0.69], finalDrive: 4.45,
  dragC: dragOf(0.33, 2),
  susF: 1.6, susZ: 0.3,
  paint: '#c8102e', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Honda NSX (2016-, the 3.5 V6 twin-turbo and three electric motors amidships, nine-speed
// dual-clutch, four-wheel drive; the hybrid system's figures stand in for the engine's): 427 kW
// (581 PS) system at 6,500 and 646 Nm; 1,725 kg; 4,490 x 1,940 mm, wheelbase 2,630, track 1,640;
// 305/30 R20 (rear); 307 km/h, 0-100 2.9 s. EST: six steps stand in for the nine (3.6 / 2.4 /
// 1.75 / 1.35 / 1.1 / 0.9) and the final drive, the 7,500 limit, Cd 0.33 x 2.0 m^2, 42 / 58.
const NSX_ROAD: RosterRow = {
  id: 'honder-nsx', name: 'Honder NSX', kind: 'nsx', cls: 'road', maker: 'honder',
  rimIn: 20,   // its real rim, inches (what tyres fit)
  cg: 0.47, rideH: 0.11, cyl: 6,
  aids: { abs: true, tcs: true },
  mass: 1725, lf: 1.4728, lr: 1.1572, len: 4.49, wid: 1.94,
  trackWidth: 1.64,
  tyreWidth: 0.305, wheelR: tyreR(305, 30, 20),
  drive: 0.4, brakeBiasF: 0.62, caF: 125000, caR: 160000, mu: 1.35,
  curve: realCurve({ idle: 850, low: 0.6, nm: 646, nmFrom: 2000, nmTo: 5500,
    kw: 427, kwAt: 6500, redline: 7500 }),
  redline: 7500, upshiftRpm: 7200, downshiftRpm: 3000, idleRpm: 850,
  gears: [3.6, 2.4, 1.75, 1.35, 1.1, 0.9], finalDrive: 3.6,
  dragC: dragOf(0.33, 2),
  susF: 1.6, susZ: 0.3,
  paint: '#f0f0ea', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Chevrolet Corvette Z06 (C8, 2023-, the 5.5 flat-plane V8 amidships, eight-speed dual-clutch,
// rear-wheel drive): 480 kW (670 PS) at 8,400 and 623 Nm at 6,300; 1,560 kg; 4,685 x 1,970 mm,
// wheelbase 2,722, track 1,670; 345/25 R21 (rear); 315 km/h, 0-100 2.6 s. EST: the ratios (3.62 /
// 2.4 / 1.75 / 1.35 / 1.08 / 0.89 / 0.75 / 0.64) and the final drive, the 8,600 limit, Cd 0.34 x
// 2.1 m^2, 40 / 60, ESP fitted.
const Z06_ROAD: RosterRow = {
  id: 'chevvy-z06', name: 'Chevvy Corvett Z06', kind: 'z06', cls: 'road', maker: 'chevvy',
  rimIn: 21,   // its real rim, inches (what tyres fit)
  cg: 0.47, rideH: 0.11, cyl: 8,
  aids: { abs: true, tcs: true },
  mass: 1560, lf: 1.6332, lr: 1.0888, len: 4.685, wid: 1.97,
  trackWidth: 1.67,
  tyreWidth: 0.345, wheelR: tyreR(345, 25, 21),
  drive: 0, brakeBiasF: 0.6, caF: 120000, caR: 165000, mu: 1.4,
  curve: realCurve({ idle: 850, low: 0.6, nm: 600, nmFrom: 4500, nmTo: 6300,
    kw: 480, kwAt: 8400, redline: 8600 }),
  redline: 8600, upshiftRpm: 8300, downshiftRpm: 3400, idleRpm: 850,
  gears: [3.62, 2.4, 1.75, 1.35, 1.08, 0.89, 0.75, 0.64], finalDrive: 4.5,
  dragC: dragOf(0.34, 2.1),
  susF: 1.6, susZ: 0.3,
  paint: '#f2c200', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

/** Batch 18's road rows. */
export const BATCH18_ROAD_ROWS: RosterRow[] = [SEE4_ROAD, EVO9_ROAD, FLABIA_VRS_ROAD,
  FOCUST_RS_ROAD, YAWRIS_GR_ROAD, I20C_ROAD, GC8_ROAD, COSWORTH_ROAD, POLO_GTI_ROAD, G20_ROAD,
  TOURER_ROAD, LEVORG_ROAD, AVENSIS_ROAD, MG6_ROAD, AYE_ROAD, CONTI_ROAD, F488_ROAD, NSX_ROAD,
  Z06_ROAD];

type Tyre = { wF: number; wR: number; dia: number; rim: number };

/** Each road version's tyres as drawn (m: front and rear widths, the diameter, the rim). */
export const BATCH18_ROAD_TYRE: Record<string, Tyre> = {
  'citrone-see4': { wF: 0.215, wR: 0.215, dia: 0.6252, rim: 0.432 },
  'lanced-evo9': { wF: 0.235, wR: 0.235, dia: 0.6432, rim: 0.432 },
  'flabia-vrs': { wF: 0.205, wR: 0.205, dia: 0.5908, rim: 0.406 },
  'focust-rs': { wF: 0.235, wR: 0.235, dia: 0.647, rim: 0.483 },
  'yawris-gr': { wF: 0.225, wR: 0.225, dia: 0.6372, rim: 0.457 },
  'hiyundai-i20c': { wF: 0.195, wR: 0.195, dia: 0.621, rim: 0.406 },
  'imprezah-gc8': { wF: 0.205, wR: 0.205, dia: 0.6114, rim: 0.406 },
  'escourt-cossie': { wF: 0.205, wR: 0.205, dia: 0.6114, rim: 0.406 },
  'pollo-gti6c': { wF: 0.215, wR: 0.215, dia: 0.5998, rim: 0.406 },
  'bmv-g20': { wF: 0.225, wR: 0.225, dia: 0.6597, rim: 0.457 },
  'civvic-tourer': { wF: 0.215, wR: 0.215, dia: 0.6468, rim: 0.432 },
  'levvorg-gt': { wF: 0.225, wR: 0.225, dia: 0.6343, rim: 0.432 },
  'avensiss-t27': { wF: 0.215, wR: 0.215, dia: 0.6683, rim: 0.432 },
  'emgee-six': { wF: 0.215, wR: 0.215, dia: 0.6468, rim: 0.432 },
  'bentlee-contigt': { wF: 0.275, wR: 0.275, dia: 0.7259, rim: 0.533 },
  'freeari-488': { wF: 0.305, wR: 0.305, dia: 0.691, rim: 0.508 },
  'honder-nsx': { wF: 0.305, wR: 0.305, dia: 0.691, rim: 0.508 },
  'chevvy-z06': { wF: 0.345, wR: 0.345, dia: 0.7059, rim: 0.533 },
  'mershady-aye': { wF: 0.225, wR: 0.225, dia: 0.6343, rim: 0.432 },
};
