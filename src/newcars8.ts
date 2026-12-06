// newcars8.ts - CAR BATCH 6, PART B (owner 12-06: "more appropriate vehicles that we need to fill
// in our classes"): ten real ROAD cars for the thin classes - the Fjord Mustung GT and the Doge
// Chargah R/T (Muscle), the Nissun 350Zed, Toyoter Soopra and Ordi Arr8 / Nissun GT-Arr (the
// fast sports and supercars), the BMV Em5 E39, the Honder Ess2000, the Smurt Roadstar and the
// Mitsubushy Showgun. Each behind its own switch (core/fixes.ts) and in the traffic at its share
// of the UK's licensed cars while on, as batch 5 (newcars6.ts). The figures are the makers'
// published ones (auto-data, Wikipedia, makers' data, period tests: each row's comment names its
// source; every number marked EST is a guess and says why).
// The names are PROPOSED 12-06: the owner approves them (NOTES.md register).
// NO REPEATS: a race / drift / rally version of these is the road car upgraded, later.
import type { RosterRow } from './cars.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';
import { FIX } from './core/fixes.ts';

// a share of the traffic for each licensed car: the Fiester's 0.46 for its 1,270,805
const SHARE_PER_CAR = 0.46 / 1270805;

// Ford Mustang GT 390 fastback 1968 (4-speed manual; auto-data.net/en/ford-mustang-i-hardtop-
// facelift-1966-6.4-v8-325hp-57488, mustangtek.com / 4speedtoploaders.com (the 390's close-ratio
// Toploader), Car and Driver 1968 via mustangspecs.com/?p=14041): the 6,393 cc FE V8 along the
// front, 325 hp SAE gross (242 kW) at 4,800, 427 lb-ft (579 Nm) at 3,200; RWD; Toploader close
// ratio 2.32 / 1.69 / 1.29 / 1.00; 1,345 kg (auto-data's hardtop; other pages list 1,518-1,608);
// 4,663 x 1,801, wheelbase 2,743; 205/70 R14; 0-60 mph 6.3 s (Car and Driver, automatic); ~127 mph
// (encycarpedia). EST: the net power (0.8 of the gross: 194 kW, 463 Nm), the 3.25 axle (none
// found), 57 / 43, the track (1.476), the 5,400 limit (4th at 5,800 gave 212 km/h), Cd 0.46 x
// 2.0 m^2, the springs; no ABS, no stability control.
const MUSTUNG: RosterRow = {
  id: 'fjord-mustung', name: 'Fjord Mustung GT', kind: 'mustung', cls: 'road',
  rimIn: 14, stockTyre: 'polyglass',   // its real rim; its own factory set (as the Shovelle's)
  cg: 0.5, rideH: 0.14, cyl: 8,
  aids: { abs: false, tcs: false },
  mass: 1345, lf: 1.179, lr: 1.564, len: 4.663, wid: 1.801, trackWidth: 1.476,
  tyreWidth: 0.205, wheelR: tyreR(205, 70, 14),
  drive: 0.0, brakeBiasF: 0.62, caF: 92000, caR: 96000, mu: 1.3,
  curve: realCurve({ idle: 750, low: 0.7, nm: 463, nmFrom: 2800, nmTo: 3600,
    kw: 194, kwAt: 4800, redline: 5400 }),
  redline: 5400, upshiftRpm: 5100, downshiftRpm: 2400, idleRpm: 750,
  gears: [2.32, 1.69, 1.29, 1.0], finalDrive: 3.25, dragC: dragOf(0.46, 2.0),
  susF: 1.3, susZ: 0.38,
  // Highland Green, the black trim and the dark stripe (the second colour)
  paint: '#2f4a35', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Dodge Charger R/T 1969 (440 Magnum V8, A-833 four-speed; ultimatespecs.com Charger R/T (XS29)
// 1969, forabodiesonly.com (the A-833's ratios), Autotrader classics guide): the 7,206 cc V8 along
// the front, 375 hp SAE gross (ultimatespecs: 380 hp / 279 kW) at 4,600, 480 lb-ft (650 Nm) at
// 3,200; RWD; A-833 2.66 / 1.91 / 1.39 / 1.00; 1,670 kg (3,682 lb, the R/T's low end); 5,283 x
// 1,948, wheelbase 2,972; F70-14; 0-60 mph 6.1-6.5 s (fastestlaps, Autotrader). EST: the net power
// (0.8 of the gross: 224 kW, 520 Nm), the 3.23 axle (none found), 57 / 43, the track, the 5,400
// limit, Cd 0.44 x 2.25 m^2, the 215/70 tyre for F70, the springs; no ABS, no stability control.
const CHARGAH: RosterRow = {
  id: 'doge-chargah', name: 'Doge Chargah R/T', kind: 'chargah', cls: 'road',
  rimIn: 14, stockTyre: 'polyglass',   // its real rim; its own factory set (as the Shovelle's)
  cg: 0.5, rideH: 0.14, cyl: 8,
  aids: { abs: false, tcs: false },
  mass: 1670, lf: 1.278, lr: 1.694, len: 5.283, wid: 1.948, trackWidth: 1.5,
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

// Nissan 350Z Z33 (2003-06, six-speed manual; auto-data.net/en/nissan-350z-z33-3.5-i-v6-24v-
// 283hp-568, forum / Tomei final-drive pages, truecar.com): the VQ35DE 3,498 cc V6 along the
// front, 208 kW (283 PS) at 6,200, 352 Nm at 4,800; RWD; 3.794 / 2.324 / 1.624 / 1.271 / 1.0 /
// 0.794, final 3.538; 1,545 kg; 4,310 x 1,816, wheelbase 2,650, track 1,534 / 1,544; 225/50 R18
// front, 245/45 R18 rear; 250 km/h, 0-100 5.9 s. EST: 53 / 47, the torque's band (4,400-5,200),
// the 6,700 limit, Cd 0.30 x 1.98 m^2, the CG, the springs; ABS, no stability control. A drift
// build is its upgrades, later.
const ZED350: RosterRow = {
  id: 'nissun-350zed', name: 'Nissun 350Zed', kind: 'zed350', cls: 'road',
  rimIn: 18,   // its real rim, inches (what tyres fit)
  cg: 0.46, rideH: 0.12, cyl: 6,
  aids: { abs: true, tcs: false },
  mass: 1545, lf: 1.2455, lr: 1.4045, len: 4.31, wid: 1.816, trackWidth: 1.54,
  tyreWidth: 0.245, wheelR: tyreR(245, 45, 18),
  drive: 0.0, brakeBiasF: 0.64, caF: 105000, caR: 100000, mu: 1.22,
  curve: realCurve({ idle: 750, low: 0.62, nm: 352, nmFrom: 4400, nmTo: 5200,
    kw: 208, kwAt: 6200, redline: 6700 }),
  redline: 6700, upshiftRpm: 6400, downshiftRpm: 2900, idleRpm: 750,
  gears: [3.794, 2.324, 1.624, 1.271, 1.0, 0.794], finalDrive: 3.538, dragC: dragOf(0.3, 1.98),
  susF: 1.6, susZ: 0.36,
  // Daytona Blue, the black roof pillars and trim
  paint: '#3a58a8', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Toyota Supra Mk4 3.0 Twin Turbo (Europe 1993-96, six-speed manual; en.wikipedia.org Toyota_
// Supra_(A80), auto-data.net/en/toyota-supra-iv-a80-3.0i-24v-t-turbo-330hp-3454, Getrag V160
// ratios from the Getrag transmission reference and mkivsupra / clublexus): the 2JZ-GTE 2,997 cc
// sequential twin-turbo six along the front, 243 kW (330 PS) at 5,600, 440 Nm at 4,800; RWD;
// 3.827 / 2.360 / 1.685 / 1.312 / 1.0 / 0.793; 1,570 kg, 53 / 47 front; 4,520 x 1,810, wheelbase
// 2,550; 235/45 ZR17 front, 255/40 ZR17 rear; 250 km/h, 0-100 5.1 s. EST: the 3.133 final (a
// clublexus post only), the torque's band, the 6,800 limit, Cd 0.32 x 2.0 m^2, the track (1.54),
// the CG, the springs; ABS, no stability control. Its turbo in physics/turbo.ts.
// PACE (measured 5.6 s against the real 5.1): boost starts as low as 1,800 rpm where it already
// makes 407 Nm (en.wikipedia.org Toyota_Supra_(A80): the sequential twins), so the curve's idle
// share is 0.8 (was 0.5) and its turbo is quick (physics/turbo.ts).
const SOOPRA: RosterRow = {
  id: 'toyoter-soopra', name: 'Toyoter Soopra Mk4 TT', kind: 'soopra', cls: 'road',
  rimIn: 17,   // its real rim, inches (what tyres fit)
  cg: 0.46, rideH: 0.12, cyl: 6,
  aids: { abs: true, tcs: false },
  mass: 1570, lf: 1.1985, lr: 1.3515, len: 4.52, wid: 1.81, trackWidth: 1.54,
  tyreWidth: 0.245, wheelR: tyreR(245, 42, 17),
  drive: 0.0, brakeBiasF: 0.64, caF: 108000, caR: 112000, mu: 1.24,
  curve: realCurve({ idle: 800, low: 0.8, nm: 440, nmFrom: 3600, nmTo: 4800,
    kw: 243, kwAt: 5600, redline: 6800 }),
  redline: 6800, upshiftRpm: 6500, downshiftRpm: 3000, idleRpm: 800,
  gears: [3.827, 2.36, 1.685, 1.312, 1.0, 0.793], finalDrive: 3.133, dragC: dragOf(0.32, 2.0),
  susF: 1.6, susZ: 0.36,
  // Renaissance Red, the black trim; the big rear wing in the body's colour
  paint: '#b8282a', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Mitsubishi Shogun (Pajero) Mk3 3.2 DI-D LWB 5-door (2000-06, five-speed manual, Super Select
// 4WD; auto-data.net Pajero III pages 24527 (5-door) and 15494, evo / topgear for the 4M41): the
// 4M41 3,200 cc common-rail turbo diesel four along the front, 121 kW (165 PS) at 3,800, 373 Nm
// at 2,000; 4WD driven in 4H (centre diff 33 / 67 EST); 2,155 kg (the 5-door automatic's; the
// manual is lighter by an unknown amount); 4,775 x 1,845, wheelbase 2,780, track 1,560; 235/80
// R16; 170 km/h; 0-100 11.5 s (3-door manual), 13.8 s (5-door automatic). EST: the ratios
// 4.005 / 2.226 / 1.377 / 1.0 / 0.851 and final 3.727 (no V5MT1 table found: set for the 170 km/h),
// 53 / 47, the torque's band, the 4,600 limit, Cd 0.45 x 2.9 m^2, the CG, the springs; ABS.
const SHOWGUN: RosterRow = {
  id: 'mitsubushy-showgun', name: 'Mitsubushy Showgun DI-D', kind: 'showgun', cls: 'road',
  rimIn: 16,   // its real rim, inches (what tyres fit)
  cg: 0.72, rideH: 0.22, cyl: 4,
  aids: { abs: true, tcs: false },
  mass: 2155, lf: 1.307, lr: 1.473, len: 4.775, wid: 1.845, trackWidth: 1.56,
  tyreWidth: 0.235, wheelR: tyreR(235, 80, 16),
  drive: 0.33, brakeBiasF: 0.64, caF: 125000, caR: 130000, mu: 0.98,
  curve: realCurve({ idle: 800, low: 0.6, nm: 373, nmFrom: 2000, nmTo: 2800,
    kw: 121, kwAt: 3800, redline: 4600 }),
  redline: 4600, upshiftRpm: 4200, downshiftRpm: 1900, idleRpm: 800,
  gears: [4.005, 2.226, 1.377, 1.0, 0.851], finalDrive: 3.727, dragC: dragOf(0.45, 2.9),
  susF: 1.3, susZ: 0.4,
  // silver, the grey bumpers and arch flares (the second colour)
  paint: '#b9bdc4', trim: '#5b5f66', glass: '#2a2f38', rim: '#9aa0a8',
};

// Audi R8 V10 5.2 FSI (Mk1, 2009-12, six-speed manual quattro; audiworld.com 2010 R8 V10 tech
// sheet (the manual's ratios), en.wikipedia.org Audi_R8_(Type_42)): the 5,204 cc V10 behind the
// seats, 386 kW (525 PS) at 8,000, 530 Nm at 6,500; quattro (15-30 % to the front); 4.373 / 2.709
// / 1.925 / 1.502 / 1.239 / 1.035, final 3.077; 1,620 kg; 4,435 x 1,904 (1,930 over the mirrors),
// wheelbase 2,650, track 1,638 / 1,587 (recalled); 235/35 R19 front, 295/30 R19 rear; 316 km/h,
// 0-100 3.9 s (Wikipedia; Audi's manual figure recalled as 4.1). EST: 44 / 56, the 20 % front
// drive, the torque's band (5,500-6,800), the 8,700 limit, Cd 0.35 x 1.97 m^2, the CG, the
// springs; ABS and stability control. Its V10 is unmapped: today's sound.
// PACE (measured 3.5 s against the real 3.9): mass 1,695 = Audi's 1,620 kg DIN + the 75 kg driver
// the quoted 0-100 is run with (audi-mediacenter 2009 R8 5.2 FSI release: 3.9 s, 1,620 kg); the
// manual's metal gate is a driver's change, 0.40 s (EST: the shared 0.25 is a quick one).
const ARR8: RosterRow = {
  id: 'ordi-arr8', name: 'Ordi Arr8 V10', kind: 'arr8', cls: 'road',
  rimIn: 19,   // its real rim, inches (what tyres fit)
  cg: 0.45, rideH: 0.11, cyl: 10,
  aids: { abs: true, tcs: true },
  mass: 1695, lf: 1.484, lr: 1.166, len: 4.435, wid: 1.904, trackWidth: 1.61,
  shiftTime: 0.4,
  tyreWidth: 0.295, wheelR: tyreR(295, 30, 19),
  drive: 0.2, brakeBiasF: 0.65, caF: 130000, caR: 148000, mu: 1.4,
  curve: realCurve({ idle: 1000, low: 0.6, nm: 530, nmFrom: 5500, nmTo: 6800,
    kw: 386, kwAt: 8000, redline: 8700 }),
  redline: 8700, upshiftRpm: 8400, downshiftRpm: 4200, idleRpm: 1000,
  gears: [4.373, 2.709, 1.925, 1.502, 1.239, 1.035], finalDrive: 3.077, dragC: dragOf(0.35, 1.97),
  aeroK: 1.1, downforceF: 0.2, downforceR: 0.35, susF: 1.8, susZ: 0.38,
  // Ibis White, the black sideblades (the second colour)
  paint: '#e8e8ea', trim: '#16181d', glass: '#2a2f38', rim: '#2a2d34',
};

// Nissan GT-R R35 (2009 model year, six-speed dual-clutch; en.wikipedia.org Nissan_GT-R,
// evo.co.uk GT-R engine and gearbox page, Nissan Japan's tyre sizes): the VR38DETT 3,799 cc
// twin-turbo V6 along the front, 357 kW (485 PS) at 6,400, 588 Nm at 3,200-5,200; ATTESA ET-S AWD
// (100 % rear, up to 50 % front: 20 % here); 1,740 kg, 54 / 46 front; 4,656 x 1,895, wheelbase
// 2,780; Cd 0.27; 255/40 R20 front, 285/35 R20 rear; 0-62 mph 3.5 s (evo). EST: the ratios
// 4.056 / 2.301 / 1.595 / 1.248 / 1.001 / 0.796 and final 3.7 (none found), the track, top speed
// 310 km/h (recalled), the 7,000 limit, the box driven as a fast manual, area 2.1 m^2, the CG,
// the springs; ABS and VDC. Its turbo in physics/turbo.ts. Its V6 is unmapped: today's sound.
// PACE (measured 4.0 s against the real 3.5): the GR6 dual-clutch changes gear in 150-200 ms
// (en.wikipedia.org Nissan_GT-R: 0.175 here, not the shared 0.25 of a manual); its boost is built
// by the launch (physics/turbo.ts: the launch-control hold) and its torque is full from 3,200 rpm.
const GTARR: RosterRow = {
  id: 'nissun-gtarr', name: 'Nissun GT-Arr R35', kind: 'gtarr', cls: 'road',
  rimIn: 20,   // its real rim, inches (what tyres fit)
  cg: 0.46, rideH: 0.12, cyl: 6,
  aids: { abs: true, tcs: true },
  mass: 1740, lf: 1.279, lr: 1.501, len: 4.656, wid: 1.895, trackWidth: 1.595,
  shiftTime: 0.175,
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

// BMW M5 E39 (1998-2003, six-speed manual; en.wikipedia.org BMW_M5 and Getrag_420G_transmission):
// the S62B50 4,941 cc V8 along the front, 294 kW (400 PS) at 6,600, 500 Nm at 3,800; RWD; 4.227 /
// 2.528 / 1.669 / 1.226 / 1.0 / 0.828, final 3.15 (25 % limited slip); 1,795 kg (Wikipedia's kerb
// weight; the EU figure includes a driver); 4,783 x 1,801, wheelbase 2,830; limited to 250 km/h,
// 0-60 mph 4.8 s (BMW). EST: 50 / 50, the track (1.525), the tyres (245/40 ZR18 front, 275/35
// rear: recalled), the 7,000 limit, Cd 0.31 x 2.2 m^2, the CG, the springs; ABS and ASC+T.
const EM5: RosterRow = {
  id: 'bmv-em5', name: 'BMV Em5 E39', kind: 'em5', cls: 'road',
  rimIn: 18,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.13, cyl: 8,
  aids: { abs: true, tcs: true },
  mass: 1795, lf: 1.415, lr: 1.415, len: 4.783, wid: 1.801, trackWidth: 1.525,
  tyreWidth: 0.255, wheelR: tyreR(255, 40, 18),
  drive: 0.0, brakeBiasF: 0.66, caF: 120000, caR: 120000, mu: 1.25,
  curve: realCurve({ idle: 750, low: 0.65, nm: 500, nmFrom: 3800, nmTo: 5000,
    kw: 294, kwAt: 6600, redline: 7000 }),
  redline: 7000, upshiftRpm: 6700, downshiftRpm: 3000, idleRpm: 750,
  gears: [4.227, 2.528, 1.669, 1.226, 1.0, 0.828], finalDrive: 3.15, dragC: dragOf(0.31, 2.2),
  susF: 1.5, susZ: 0.38,
  // Estoril Blue, the black trim
  paint: '#2a3f7a', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Honda S2000 AP1 (1999-2003, six-speed manual; hondanews.com 2002 S2000 specification chart,
// s2000.club/ap1specs.html, en.wikipedia.org Honda_S2000): the F20C 1,997 cc four along the front
// behind the axle, 177 kW (241 PS) at 8,300, 208 Nm at 7,500; RWD; 3.133 / 2.045 / 1.481 / 1.161 /
// 0.971 / 0.811 with the 1.160 secondary reduction and the 4.10 final (= 4.756 overall); 1,274 kg,
// 49 / 51 front; 4,120 x 1,750, wheelbase 2,400, track 1,471 / 1,509; 205/55 R16 front, 225/50 R16
// rear; 8,800 redline, fuel cut 9,000; 0-100 6.2 s and 240 km/h (Honda UK, recalled, not found
// again). EST: the torque's band (5,200-7,800, flat-ish from 4,000: 0.8 at idle), Cd 0.34 x 1.85
// m^2, the CG, the springs; ABS, no stability control (the AP1's).
const ESS2000: RosterRow = {
  id: 'honder-ess2000', name: 'Honder Ess2000', kind: 'ess2000', cls: 'road',
  rimIn: 16,   // its real rim, inches (what tyres fit)
  cg: 0.44, rideH: 0.12, cyl: 4,
  aids: { abs: true, tcs: false },
  mass: 1274, lf: 1.224, lr: 1.176, len: 4.12, wid: 1.75, trackWidth: 1.49,
  tyreWidth: 0.215, wheelR: tyreR(215, 52, 16),
  drive: 0.0, brakeBiasF: 0.62, caF: 92000, caR: 92000, mu: 1.2,
  curve: realCurve({ idle: 900, low: 0.8, nm: 208, nmFrom: 5200, nmTo: 7800,
    kw: 177, kwAt: 8300, redline: 8800 }),
  redline: 8800, upshiftRpm: 8500, downshiftRpm: 5200, idleRpm: 900,
  gears: [3.133, 2.045, 1.481, 1.161, 0.971, 0.811], finalDrive: 4.756, dragC: dragOf(0.34, 1.85),
  susF: 1.65, susZ: 0.34,
  // Silverstone, the black soft top (the second colour)
  paint: '#c5c8cd', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Smart Roadster 0.7 turbo 82 PS (2003-05, six-speed automated manual; auto-data.net/en/smart-
// roadster-cabrio-0.7-i-82hp-14881, zeperfs.com fiche1058): the 698 cc turbo three behind the
// seats, 60 kW (82 PS) at 5,250, 110 Nm at 2,250; RWD; 790 kg; 3,427 x 1,615, wheelbase 2,360;
// 185/55 R15 front (205/50 rear); limited to 175 km/h, 0-100 10.9 s. EST: the ratios 3.9 / 2.35 /
// 1.62 / 1.2 / 0.95 / 0.8 and final 4.4 (the 452's two-ratio final drive: no table found; set for
// 175 km/h), 43 / 57, the track (1.4), the torque's band (2,250-3,500), the 6,200 limit, Cd 0.36 x
// 1.85 m^2, the 195/50 R15 for both ends, the CG; ABS, no stability control; its box driven as a
// manual. Its turbo in physics/turbo.ts. Its three is unmapped: today's sound.
const ROADSTAR: RosterRow = {
  id: 'smurt-roadstar', name: 'Smurt Roadstar', kind: 'roadstar', cls: 'road',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.45, rideH: 0.12, cyl: 3,
  aids: { abs: true, tcs: false },
  mass: 790, lf: 1.345, lr: 1.015, len: 3.427, wid: 1.615, trackWidth: 1.4,
  tyreWidth: 0.195, wheelR: tyreR(195, 50, 15),
  drive: 0.0, brakeBiasF: 0.56, caF: 60000, caR: 76000, mu: 1.08,
  curve: realCurve({ idle: 900, low: 0.55, nm: 110, nmFrom: 2250, nmTo: 3500,
    kw: 60, kwAt: 5250, redline: 6200 }),
  redline: 6200, upshiftRpm: 5900, downshiftRpm: 2600, idleRpm: 900,
  gears: [3.9, 2.35, 1.62, 1.2, 0.95, 0.8], finalDrive: 4.4, dragC: dragOf(0.36, 1.85),
  susF: 1.6, susZ: 0.36,
  // blue, the black soft top and the silver tridion cell (the second colour)
  paint: '#2f6fb0', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

/** One batch-6B car: its row, its switch, its UK licensed count, the generic car it comes off. */
interface Part { row: RosterRow; isOn: boolean; licensed: number; from: string }

// the licensed counts: DfT / DVLA VEH0120 (df_VEH0120_UK.csv from gov.uk, 2025 Q4, licensed; its
// Fiesta is 1,322,273 in this release, the 1,270,805 above is batch 5's earlier one: kept so the
// shares stay comparable), summed over the model rows of the car as built:
// 350Z 3,244 (NISSAN 350); Supra Mk4 TT 145 (SUPRA TURBO 79 + SUPRA TURBO AUTO 66); Shogun
// 3,409 (every DI-D LWB row except the SG, Sport, 4Work, Diamond and Warrior trims: the rows
// carry no year, so it may include a few Mk4 Elegance and Equippe LWBs); R8 V10 Mk1 coupe 240
// (R8 QUATTRO V10 130 + S-A 110); GT-R 262 (GT-R V6 S-A, the launch trim; the later trims are
// not 2009-11); Roadster 82 PS 1,472 (the 80 AUTO, COUPE 80, Light, Speedsilver, Finale and
// Bluewave rows, not the Brabus). EST: the M5 E39 493 and the S2000 AP1 1,048 (howmanyleft.co.uk
// 2025 Q4 licensed by year of manufacture: M5 1998-2003, S2000 1999-2003: DfT has no year); and
// the 1968 Mustang (10) and 1969 Charger (5): DfT / DVLA list pre-1972 cars under no model.
const PARTS: Part[] = [
  { row: MUSTUNG, isOn: FIX.mustung, licensed: 10, from: 'muscle-rwd' },
  { row: CHARGAH, isOn: FIX.chargah, licensed: 5, from: 'muscle-rwd' },
  { row: ZED350, isOn: FIX.zed350, licensed: 3244, from: 'saloon-rwd' },
  { row: SOOPRA, isOn: FIX.soopra, licensed: 145, from: 'saloon-rwd' },
  { row: SHOWGUN, isOn: FIX.showgun, licensed: 3409, from: 'estate-4x4' },
  { row: ARR8, isOn: FIX.arr8, licensed: 240, from: 'lambo-awd' },
  { row: GTARR, isOn: FIX.gtarr, licensed: 262, from: 'lambo-awd' },
  { row: EM5, isOn: FIX.em5, licensed: 493, from: 'saloon-rwd' },
  { row: ESS2000, isOn: FIX.ess2000, licensed: 1048, from: 'hatch-rwd' },
  { row: ROADSTAR, isOn: FIX.roadstar, licensed: 1472, from: 'hatch-rwd' },
];

/** Car batch 6B's rows switched on (newcars.ts NEW_CARS takes them). */
export const BATCH6B_CARS: RosterRow[] = PARTS.filter((car) => car.isOn).map((car) => car.row);

/** Batch 6B's traffic weights (ai/trafficCtx.ts VEH) while its switches are on. */
export const BATCH6B_TRAFFIC: { carId: string; weight: number; from: string }[] = PARTS
  .filter((car) => car.isOn)
  .map((car) => ({ carId: car.row.id, weight: car.licensed * SHARE_PER_CAR, from: car.from }));

/**
 * The traffic weight batch 6B takes off a generic car (0 with its switches off).
 * @param genericId the generic car's roster id
 * @returns the weight
 */
export const batch6bShare = (genericId: string): number => BATCH6B_TRAFFIC
  .filter((car) => car.from === genericId).reduce((sum, car) => sum + car.weight, 0);
