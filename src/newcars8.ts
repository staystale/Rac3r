// newcars8.ts - CAR BATCH 6, PART B (owner 12-06: "more appropriate vehicles that we need to fill
// in our classes"): ten real ROAD cars for the thin classes - the Fjord Mustung GT and the Doge
// Chargah R/T (Muscle), the Nissun 350Zed, Toyoter Soopra and Ordi Arr8 / Nissun GT-Arr (the
// fast sports and supercars), the BMV Em5 E39, the Honder Ess2000, the Smurt Roadstar and the
// Mitsubushy Showgun. Each behind its own switch (core/fixes.ts) and in the traffic at its share
// of the UK's licensed cars while on, as batch 5 (newcars6.ts). The figures are the makers'
// published ones as recalled from auto-data, Wikipedia and the period road tests (NOT fetched
// live on 12-06: every number marked EST is a guess, and the licensed counts all are).
// The names are PROPOSED 12-06: the owner approves them (NOTES.md register).
// NO REPEATS: a race / drift / rally version of these is the road car upgraded, later.
import type { RosterRow } from './cars.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';
import { FIX } from './core/fixes.ts';

// a share of the traffic for each licensed car: the Fiester's 0.46 for its 1,270,805
const SHARE_PER_CAR = 0.46 / 1270805;

// Ford Mustang GT fastback 1968 (390 cu in FE V8, Toploader four-speed; en.wikipedia, the 1968
// Ford brochure, Car and Driver / Motor Trend 1968): 6,391 cc V8 along the front, 335 hp SAE
// gross (250 kW) at 4,800, 427 lb-ft (579 Nm) at 3,200; RWD; 2.78 / 1.93 / 1.36 / 1.00, 3.25
// axle; ~1,460 kg, 57 / 43 front; 4,663 x 1,732, wheelbase 2,743, track 1,476; E70-14; ~190
// km/h (120 mph), 0-60 mph ~7.4 s. EST: the net power (0.8 of the gross, as the muscle cars
// reach the road: 200 kW, 465 Nm), the 5,400 limit (the big-block runs out of breath: 4th at
//  5,800 rpm gave 212 km/h), Cd 0.46 x 2.0 m^2, the tyre (205/70 R14 for
// E70), the springs; no ABS, no stability control (a 1968 car).
const MUSTUNG: RosterRow = {
  id: 'fjord-mustung', name: 'Fjord Mustung GT', kind: 'mustung', cls: 'road',
  rimIn: 14, stockTyre: 'polyglass',   // its real rim; its own factory set (as the Shovelle's)
  cg: 0.5, rideH: 0.14, cyl: 8,
  aids: { abs: false, tcs: false },
  mass: 1460, lf: 1.179, lr: 1.564, len: 4.663, wid: 1.732, trackWidth: 1.476,
  tyreWidth: 0.205, wheelR: tyreR(205, 70, 14),
  drive: 0.0, brakeBiasF: 0.62, caF: 92000, caR: 96000, mu: 1.3,
  curve: realCurve({ idle: 750, low: 0.7, nm: 465, nmFrom: 2800, nmTo: 3600,
    kw: 200, kwAt: 4800, redline: 5400 }),
  redline: 5400, upshiftRpm: 5100, downshiftRpm: 2400, idleRpm: 750,
  gears: [2.78, 1.93, 1.36, 1.0], finalDrive: 3.25, dragC: dragOf(0.46, 2.0),
  susF: 1.3, susZ: 0.38,
  // Highland Green, the black trim and the dark stripe (the second colour)
  paint: '#2f4a35', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Dodge Charger R/T 1969 (440 Magnum V8, A-833 four-speed; en.wikipedia, Mopar's 1969 brochure,
// Car Life 1969): 7,206 cc V8 along the front, 375 hp SAE gross (280 kW) at 4,600, 480 lb-ft
// (650 Nm) at 3,200; RWD; 2.66 / 1.91 / 1.39 / 1.00, 3.23 axle; ~1,656 kg (3,650 lb), 57 / 43
// front; 5,283 x 1,946, wheelbase 2,972, track 1,516 / 1,491; F70-14; ~200 km/h, 0-60 mph ~6.6 s.
// EST: the net power (0.8 of the gross: 224 kW, 520 Nm), the 5,400 limit, Cd 0.44 x 2.25 m^2,
// the 215/70 tyre for F70, the springs; no ABS, no stability control.
const CHARGAH: RosterRow = {
  id: 'doge-chargah', name: 'Doge Chargah R/T', kind: 'chargah', cls: 'road',
  rimIn: 14, stockTyre: 'polyglass',   // its real rim; its own factory set (as the Shovelle's)
  cg: 0.5, rideH: 0.14, cyl: 8,
  aids: { abs: false, tcs: false },
  mass: 1656, lf: 1.278, lr: 1.694, len: 5.283, wid: 1.946, trackWidth: 1.5,
  tyreWidth: 0.215, wheelR: tyreR(215, 70, 14),
  drive: 0.0, brakeBiasF: 0.62, caF: 104000, caR: 110000, mu: 1.3,
  curve: realCurve({ idle: 750, low: 0.7, nm: 520, nmFrom: 3000, nmTo: 3800,
    kw: 224, kwAt: 4600, redline: 5400 }),
  redline: 5400, upshiftRpm: 5000, downshiftRpm: 2300, idleRpm: 750,
  gears: [2.66, 1.91, 1.39, 1.0], finalDrive: 3.23, dragC: dragOf(0.44, 2.25),
  susF: 1.3, susZ: 0.38,
  // Hemi Orange, the black vinyl roof and trim
  paint: '#d4561a', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Nissan 350Z Z33 (UK 2003-06, six-speed manual; auto-data, en.wikipedia, Nissan UK): the VQ35DE
// 3,498 cc V6 along the front, 206 kW (280 PS) at 6,200, 363 Nm at 4,800; RWD; 3.794 / 2.324 /
// 1.624 / 1.271 / 1.0 / 0.794, final 3.538; ~1,445 kg, 53 / 47 front; 4,310 x 1,815, wheelbase
// 2,650, track 1,540; 225/50 R17 front, 235/50 R17 rear; limited to 250 km/h, 0-100 5.9 s.
// EST: 1,445 kg, the torque's band (4,400-5,200), the 6,700 limit, Cd 0.30 x 1.98 m^2, the CG,
// the springs; ABS, no stability control. A drift build is its upgrades, later.
const ZED350: RosterRow = {
  id: 'nissun-350zed', name: 'Nissun 350Zed', kind: 'zed350', cls: 'road',
  rimIn: 17,   // its real rim, inches (what tyres fit)
  cg: 0.46, rideH: 0.12, cyl: 6,
  aids: { abs: true, tcs: false },
  mass: 1445, lf: 1.2455, lr: 1.4045, len: 4.31, wid: 1.815, trackWidth: 1.54,
  tyreWidth: 0.235, wheelR: tyreR(235, 50, 17),
  drive: 0.0, brakeBiasF: 0.64, caF: 105000, caR: 100000, mu: 1.22,
  curve: realCurve({ idle: 750, low: 0.62, nm: 363, nmFrom: 4400, nmTo: 5200,
    kw: 206, kwAt: 6200, redline: 6700 }),
  redline: 6700, upshiftRpm: 6400, downshiftRpm: 2900, idleRpm: 750,
  gears: [3.794, 2.324, 1.624, 1.271, 1.0, 0.794], finalDrive: 3.538, dragC: dragOf(0.3, 1.98),
  susF: 1.6, susZ: 0.36,
  // Daytona Blue, the black roof pillars and trim
  paint: '#3a58a8', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Toyota Supra Mk4 3.0 Twin Turbo (UK 1993-96, six-speed manual; en.wikipedia, auto-data,
// Autocar / Motor 1993): the 2JZ-GTE 2,997 cc sequential-twin-turbo straight six along the
// front, 240 kW (326 PS) at 5,600, 440 Nm at 4,000; RWD; Getrag six-speed 3.827 / 2.360 / 1.685
// / 1.312 / 1.0 / 0.793, final 3.133; ~1,510 kg, 52 / 48 front; 4,515 x 1,810, wheelbase 2,550,
// track 1,540; 235/45 ZR17 front, 255/40 ZR17 rear; limited to 250 km/h, 0-60 mph ~4.6-5.0 s
// (0-100 ~5.2). EST: the torque's band (3,600-4,800), the 6,800 limit, Cd 0.32 x 2.0 m^2, the
// CG, the springs; ABS, no stability control. Its turbo in physics/turbo.ts.
const SOOPRA: RosterRow = {
  id: 'toyoter-soopra', name: 'Toyoter Soopra Mk4 TT', kind: 'soopra', cls: 'road',
  rimIn: 17,   // its real rim, inches (what tyres fit)
  cg: 0.46, rideH: 0.12, cyl: 6,
  aids: { abs: true, tcs: false },
  mass: 1510, lf: 1.224, lr: 1.326, len: 4.515, wid: 1.81, trackWidth: 1.54,
  tyreWidth: 0.245, wheelR: tyreR(245, 42, 17),
  drive: 0.0, brakeBiasF: 0.64, caF: 108000, caR: 112000, mu: 1.24,
  curve: realCurve({ idle: 800, low: 0.5, nm: 440, nmFrom: 3600, nmTo: 4800,
    kw: 240, kwAt: 5600, redline: 6800 }),
  redline: 6800, upshiftRpm: 6500, downshiftRpm: 3000, idleRpm: 800,
  gears: [3.827, 2.36, 1.685, 1.312, 1.0, 0.793], finalDrive: 3.133, dragC: dragOf(0.32, 2.0),
  susF: 1.6, susZ: 0.36,
  // Renaissance Red, the black trim; the big rear wing in the body's colour
  paint: '#b8282a', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Mitsubishi Shogun Mk3 3.2 DI-D LWB (UK 2000-06, five-speed manual; auto-data, en.wikipedia,
// What Car? 2003): the 4M41 3,200 cc common-rail turbo diesel four along the front, 121 kW
// (165 PS) at 3,800, 373 Nm at 2,000; Super Select full-time 4WD (centre diff 33 / 67, driven
// in 4H); ~2,150 kg, 53 / 47 front; 4,900 x 1,895, wheelbase 2,725, track 1,570; 265/65 R17;
// 175 km/h, 0-100 ~12.5 s. EST: the ratios 4.005 / 2.226 / 1.377 / 1.0 / 0.851 and the final
// 3.727 (none found; the top speed's gearing), the torque's band (2,000-2,800), the 4,600 limit,
// the weight, Cd 0.45 x 2.9 m^2, the CG, the springs; ABS, no stability control.
const SHOWGUN: RosterRow = {
  id: 'mitsubushy-showgun', name: 'Mitsubushy Showgun DI-D', kind: 'showgun', cls: 'road',
  rimIn: 17,   // its real rim, inches (what tyres fit)
  cg: 0.72, rideH: 0.22, cyl: 4,
  aids: { abs: true, tcs: false },
  mass: 2150, lf: 1.281, lr: 1.444, len: 4.9, wid: 1.895, trackWidth: 1.57,
  tyreWidth: 0.265, wheelR: tyreR(265, 65, 17),
  drive: 0.33, brakeBiasF: 0.64, caF: 125000, caR: 130000, mu: 0.98,
  curve: realCurve({ idle: 800, low: 0.6, nm: 373, nmFrom: 2000, nmTo: 2800,
    kw: 121, kwAt: 3800, redline: 4600 }),
  redline: 4600, upshiftRpm: 4200, downshiftRpm: 1900, idleRpm: 800,
  gears: [4.005, 2.226, 1.377, 1.0, 0.851], finalDrive: 3.727, dragC: dragOf(0.45, 2.9),
  susF: 1.3, susZ: 0.4,
  // silver, the grey bumpers and arch flares (the second colour)
  paint: '#b9bdc4', trim: '#5b5f66', glass: '#2a2f38', rim: '#9aa0a8',
};

// Audi R8 V10 5.2 FSI (Mk1, 2009-12, six-speed manual quattro; audi.com press data, auto-data,
// en.wikipedia): the 5,204 cc V10 behind the seats, 386 kW (525 PS) at 8,000, 530 Nm at 6,500;
// quattro (viscous: 15-30 % to the front); ~1,620 kg, 44 / 56 front; 4,431 x 1,904, wheelbase
// 2,650, track 1,638 / 1,587; 235/35 R19 front, 295/30 R19 rear; 316 km/h, 0-100 4.1 s (the
// R tronic 3.9). EST: the ratios 3.45 / 2.25 / 1.65 / 1.30 / 1.05 / 0.88 and final 3.65 (none
// found), the 20 % front drive, the torque's band (5,500-6,800), the 8,700 limit, Cd 0.35 x 1.97
// m^2, the CG, the springs; ABS and stability control. Its V10 is unmapped: today's sound.
const ARR8: RosterRow = {
  id: 'ordi-arr8', name: 'Ordi Arr8 V10', kind: 'arr8', cls: 'road',
  rimIn: 19,   // its real rim, inches (what tyres fit)
  cg: 0.45, rideH: 0.11, cyl: 10,
  aids: { abs: true, tcs: true },
  mass: 1620, lf: 1.484, lr: 1.166, len: 4.431, wid: 1.904, trackWidth: 1.61,
  tyreWidth: 0.295, wheelR: tyreR(295, 30, 19),
  drive: 0.2, brakeBiasF: 0.65, caF: 130000, caR: 148000, mu: 1.4,
  curve: realCurve({ idle: 1000, low: 0.6, nm: 530, nmFrom: 5500, nmTo: 6800,
    kw: 386, kwAt: 8000, redline: 8700 }),
  redline: 8700, upshiftRpm: 8400, downshiftRpm: 4200, idleRpm: 1000,
  gears: [3.45, 2.25, 1.65, 1.3, 1.05, 0.88], finalDrive: 3.65, dragC: dragOf(0.35, 1.97),
  aeroK: 1.1, downforceF: 0.2, downforceR: 0.35, susF: 1.8, susZ: 0.38,
  // Ibis White, the black sideblades (the second colour)
  paint: '#e8e8ea', trim: '#16181d', glass: '#2a2f38', rim: '#2a2d34',
};

// Nissan GT-R R35 (2009-11, MY09 / MY10, six-speed dual-clutch; Nissan UK press, auto-data,
// en.wikipedia): the VR38DETT 3,799 cc twin-turbo V6 along the front, 357 kW (485 PS) at 6,400,
// 588 Nm at 3,200-5,200; ATTESA ET-S AWD (rear-driven, up to half to the front: 20 % here); 1,740
// kg, 54 / 46 front; 4,650 x 1,895, wheelbase 2,780, track 1,590 / 1,600; 255/40 R20 front,
// 285/35 R20 rear; 310 km/h, 0-100 ~3.8 s (tests 3.4-3.6). EST: the 20 % front drive, the 7,000
// limit, the box driven as a fast manual (the model has no dual-clutch), Cd 0.27 x 2.1 m^2, the
// CG, the springs; ABS and VDC. Its turbo in physics/turbo.ts. Its V6 is unmapped: today's
// sound.
const GTARR: RosterRow = {
  id: 'nissun-gtarr', name: 'Nissun GT-Arr R35', kind: 'gtarr', cls: 'road',
  rimIn: 20,   // its real rim, inches (what tyres fit)
  cg: 0.46, rideH: 0.12, cyl: 6,
  aids: { abs: true, tcs: true },
  mass: 1740, lf: 1.279, lr: 1.501, len: 4.65, wid: 1.895, trackWidth: 1.595,
  tyreWidth: 0.285, wheelR: tyreR(285, 35, 20),
  drive: 0.2, brakeBiasF: 0.65, caF: 132000, caR: 142000, mu: 1.38,
  curve: realCurve({ idle: 800, low: 0.5, nm: 588, nmFrom: 3200, nmTo: 5200,
    kw: 357, kwAt: 6400, redline: 7000 }),
  redline: 7000, upshiftRpm: 6700, downshiftRpm: 3200, idleRpm: 800,
  gears: [4.056, 2.301, 1.595, 1.248, 1.001, 0.796], finalDrive: 3.7, dragC: dragOf(0.27, 2.1),
  aeroK: 1.1, downforceF: 0.1, downforceR: 0.3, susF: 1.7, susZ: 0.36,
  // Ultimate Silver, the black trim
  paint: '#aeb2b9', trim: '#16181d', glass: '#2a2f38', rim: '#2a2d34',
};

// BMW M5 E39 (1998-2003, six-speed manual; auto-data, en.wikipedia, BMW AG): the S62B50 4,941 cc
// V8 along the front, 294 kW (400 PS) at 6,600, 500 Nm at 3,800; RWD; Getrag 4.23 / 2.51 / 1.67
// / 1.23 / 1.0 / 0.83, final 3.15; ~1,720 kg (1,795 with a driver, EU); 4,775 x 1,800, wheelbase
// 2,830, track 1,525; 245/40 ZR18 front, 275/35 ZR18 rear; limited to 250 km/h, 0-100 4.8 s.
// EST: 50 / 50, the 7,000 limit, Cd 0.31 x 2.2 m^2, the CG, the springs; ABS and ASC+T.
const EM5: RosterRow = {
  id: 'bmv-em5', name: 'BMV Em5 E39', kind: 'em5', cls: 'road',
  rimIn: 18,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.13, cyl: 8,
  aids: { abs: true, tcs: true },
  mass: 1720, lf: 1.415, lr: 1.415, len: 4.775, wid: 1.8, trackWidth: 1.525,
  tyreWidth: 0.255, wheelR: tyreR(255, 40, 18),
  drive: 0.0, brakeBiasF: 0.66, caF: 120000, caR: 120000, mu: 1.25,
  curve: realCurve({ idle: 750, low: 0.65, nm: 500, nmFrom: 3800, nmTo: 5000,
    kw: 294, kwAt: 6600, redline: 7000 }),
  redline: 7000, upshiftRpm: 6700, downshiftRpm: 3000, idleRpm: 750,
  gears: [4.23, 2.51, 1.67, 1.23, 1.0, 0.83], finalDrive: 3.15, dragC: dragOf(0.31, 2.2),
  susF: 1.5, susZ: 0.38,
  // Estoril Blue, the black trim
  paint: '#2a3f7a', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Honda S2000 AP1 (1999-2003, UK 2.0, six-speed manual; auto-data, en.wikipedia, Honda UK): the
// F20C 1,997 cc four along the front behind the axle, 177 kW (240 PS) at 8,300, 208 Nm at 7,500;
// RWD; 3.133 / 2.045 / 1.481 / 1.161 / 0.943 / 0.763, final 4.1; ~1,260 kg, 50 / 50; 4,135 x
// 1,750, wheelbase 2,400, track 1,470 / 1,510; 205/55 R16 front, 225/50 R16 rear; 240 km/h, 0-100
// 6.2 s. EST: the torque's band (5,200-7,800, flat-ish from 4,000: 0.8 at idle), the 9,000 limit,
//  Cd 0.34 x 1.85 m^2, the CG, the
// springs; ABS, no stability control (the AP1's).
const ESS2000: RosterRow = {
  id: 'honder-ess2000', name: 'Honder Ess2000', kind: 'ess2000', cls: 'road',
  rimIn: 16,   // its real rim, inches (what tyres fit)
  cg: 0.44, rideH: 0.12, cyl: 4,
  aids: { abs: true, tcs: false },
  mass: 1260, lf: 1.2, lr: 1.2, len: 4.135, wid: 1.75, trackWidth: 1.49,
  tyreWidth: 0.215, wheelR: tyreR(215, 52, 16),
  drive: 0.0, brakeBiasF: 0.62, caF: 92000, caR: 92000, mu: 1.2,
  curve: realCurve({ idle: 900, low: 0.8, nm: 208, nmFrom: 5200, nmTo: 7800,
    kw: 177, kwAt: 8300, redline: 9000 }),
  redline: 9000, upshiftRpm: 8600, downshiftRpm: 5200, idleRpm: 900,
  gears: [3.133, 2.045, 1.481, 1.161, 0.943, 0.763], finalDrive: 4.1, dragC: dragOf(0.34, 1.85),
  susF: 1.65, susZ: 0.34,
  // Silverstone, the black soft top (the second colour)
  paint: '#c5c8cd', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Smart Roadster 0.7 turbo 82 PS (2003-05, six-speed automated manual; en.wikipedia, auto-data,
// Auto Express): the 698 cc turbo three behind the seats, 60 kW (82 PS) at 5,250, 132 Nm at
// ~3,500; RWD; ~830 kg, 43 / 57 front; 3,427 x 1,620, wheelbase 2,360; 165/55 R15 front, 205/50
// R15 rear; limited to 175 km/h, 0-100 10.9 s. EST: the ratios 3.9 / 2.35 / 1.62 / 1.2 / 0.95 /
// 0.8 and final 4.4 (none found; the top speed's gearing), the torque's band (2,200-4,000), the
// 6,200 limit, the track (1.4), Cd 0.36 x 1.85 m^2, the 195/50 R15 for both ends, the CG; ABS,
// no stability control; its box driven as a manual. Its turbo in physics/turbo.ts. Its three
// is unmapped: today's sound.
const ROADSTAR: RosterRow = {
  id: 'smurt-roadstar', name: 'Smurt Roadstar', kind: 'roadstar', cls: 'road',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.45, rideH: 0.12, cyl: 3,
  aids: { abs: true, tcs: false },
  mass: 830, lf: 1.345, lr: 1.015, len: 3.427, wid: 1.62, trackWidth: 1.4,
  tyreWidth: 0.195, wheelR: tyreR(195, 50, 15),
  drive: 0.0, brakeBiasF: 0.56, caF: 60000, caR: 76000, mu: 1.08,
  curve: realCurve({ idle: 900, low: 0.55, nm: 132, nmFrom: 2200, nmTo: 4000,
    kw: 60, kwAt: 5250, redline: 6200 }),
  redline: 6200, upshiftRpm: 5900, downshiftRpm: 2600, idleRpm: 900,
  gears: [3.9, 2.35, 1.62, 1.2, 0.95, 0.8], finalDrive: 4.4, dragC: dragOf(0.36, 1.85),
  susF: 1.6, susZ: 0.36,
  // blue, the black soft top and the silver tridion cell (the second colour)
  paint: '#2f6fb0', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

/** One batch-6B car: its row, its switch, its UK licensed count (EST) and the car it stands for. */
interface Part { row: RosterRow; isOn: boolean; licensed: number }

// the licensed counts: ESTIMATES (DfT / DVLA VEH0120 2025 Q4 was not reachable on 12-06; the
// foreman fills the real ones in): the classic Mustang GT 390 and Charger R/T 1969 a handful
// each, the others the UK's modest numbers of these models
const PARTS: Part[] = [
  { row: MUSTUNG, isOn: FIX.mustung, licensed: 10 },
  { row: CHARGAH, isOn: FIX.chargah, licensed: 5 },
  { row: ZED350, isOn: FIX.zed350, licensed: 4000 },
  { row: SOOPRA, isOn: FIX.soopra, licensed: 450 },
  { row: SHOWGUN, isOn: FIX.showgun, licensed: 6000 },
  { row: ARR8, isOn: FIX.arr8, licensed: 700 },
  { row: GTARR, isOn: FIX.gtarr, licensed: 900 },
  { row: EM5, isOn: FIX.em5, licensed: 1200 },
  { row: ESS2000, isOn: FIX.ess2000, licensed: 2000 },
  { row: ROADSTAR, isOn: FIX.roadstar, licensed: 2500 },
];

/** Car batch 6B's rows switched on (newcars.ts NEW_CARS takes them). */
export const BATCH6B_CARS: RosterRow[] = PARTS.filter((car) => car.isOn).map((car) => car.row);

/** Batch 6B's traffic weights (ai/trafficCtx.ts VEH) while its switches are on. */
export const BATCH6B_TRAFFIC: { carId: string; weight: number }[] = PARTS
  .filter((car) => car.isOn)
  .map((car) => ({ carId: car.row.id, weight: car.licensed * SHARE_PER_CAR }));
