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

// Vauxhall Cavalier Mk3 2.0i 16V 150 PS (1988-95;
// auto-data.net/en/vauxhall-cavalier-mk-iii-2.0i-16v-150hp-6444, autocar.co.uk "2.0i 16v GSi",
// carsart.net): the C20XE 1,998 cc four across the front, 150 PS (110 kW) at 6,000, 196 Nm at
// 4,600; FWD, five-speed; 1,215 kg (auto-data; Autocar 1,135); 4,432 x 1,706, wheelbase 2,600,
// tracks 1,437 / 1,432; 195/60 R15; Cd 0.29; 217 km/h, 0-100 8.5 s (auto-data; Autocar's top 123
// mph disagrees). EST (no source found): the 61 / 39 split, the 6,700 limit (at most the peak's rpm
// / 0.88), the ratios and final drive (set near the top), the frontal area 1.95 m^2, the springs;
// no ABS (an option).
const CAVALEER: RosterRow = {
  id: 'vaxhaul-cavaleer', name: 'Vaxhaul Cavaleer GSi', kind: 'cavaleer', cls: 'road',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.14, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1215, lf: 1.014, lr: 1.586, len: 4.432, wid: 1.706, trackWidth: 1.435,
  tyreWidth: 0.195, wheelR: tyreR(195, 60, 15),
  drive: 1.0, brakeBiasF: 0.68, caF: 92000, caR: 80000, mu: 1.05,
  curve: realCurve({ idle: 850, low: 0.65, nm: 196, nmFrom: 4200, nmTo: 5000,
    kw: 110, kwAt: 6000, redline: 6700 }),
  redline: 6700, upshiftRpm: 6400, downshiftRpm: 2900, idleRpm: 850,
  gears: [3.54, 2.05, 1.43, 1.1, 0.88], finalDrive: 3.94, dragC: dragOf(0.29, 1.95),
  susF: 1.5, susZ: 0.4,
  // Vauxhall's Power Red, the black grille and sills (the second colour)
  paint: '#a8192b', trim: '#1c1d22', glass: '#2a2f38', rim: '#c9ccd4',
};


// Ford Mondeo Mk1 2.0i 16V 136 PS (1993-96; auto-data.net/en/compare?carId1=7727 (the 4x4 saloon:
// 1,350 kg, 10.1 s), ultimatespecs.com/car-specs/Ford/7219/1994-Ford-Mondeo-1-20i.html (1,277 kg,
// 9.6 s, 175 Nm), parkers.co.uk): the 2.0 four across the front, 136 PS (100 kW) at 6,000, 180 Nm
// at 4,000; FWD, five-speed; 1,277 kg (ultimatespecs; 1,245-1,350 across sources); 4,481 x 1,749,
// wheelbase 2,704, tracks 1,503 / 1,487; 185/65 R14 (auto-data); 203 km/h, 0-100 9.6-10.1 s. EST
// (no source found): the 61 / 39 split, the 6,700 limit (at most the peak's rpm / 0.88), the ratios
// and final drive (MTX-75: not found), Cd 0.31 x 2.0 m^2, the springs; no ABS.
const MONDAYO: RosterRow = {
  id: 'fjord-mondayo', name: 'Fjord Mondayo 2.0', kind: 'mondayo', cls: 'road',
  rimIn: 14,   // its real rim, inches (what tyres fit)
  cg: 0.52, rideH: 0.15, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1277, lf: 1.055, lr: 1.65, len: 4.481, wid: 1.749, trackWidth: 1.495,
  tyreWidth: 0.185, wheelR: tyreR(185, 65, 14),
  drive: 1.0, brakeBiasF: 0.68, caF: 94000, caR: 82000, mu: 1.04,
  curve: realCurve({ idle: 800, low: 0.65, nm: 180, nmFrom: 3600, nmTo: 4400,
    kw: 100, kwAt: 6000, redline: 6700 }),
  redline: 6700, upshiftRpm: 6400, downshiftRpm: 2700, idleRpm: 800,
  gears: [3.58, 2.05, 1.37, 1.03, 0.82], finalDrive: 4.06, dragC: dragOf(0.31, 2.0),
  susF: 1.5, susZ: 0.4,
  // Radiant Red, the grey bumper strips (the second colour)
  paint: '#b3262e', trim: '#4a4d54', glass: '#2a2f38', rim: '#c9ccd4',
};


// Toyota MR2 Mk1 1.6 16V (AW11, 1984-89; auto-data.net/en/toyota-mr-2-w1-1.6-16v-aw11-124hp-3903,
// carsales.com.au, encycarpedia.com): the 4A-GE 1,587 cc DOHC four across the car behind the seats,
// 124 PS (91 kW) at 6,600, 142 Nm at 5,000; RWD, five-speed; 1,003 kg (auto-data; other sources
// 1,050-1,100); 3,925 x 1,665, wheelbase 2,320, tracks 1,440 / 1,440; 185/60 R14 on all four
// (auto-data); 200 km/h, 0-100 8.1 s (auto-data). EST (no source found): the 43 / 57 split, the
// 7,500 limit (the peak's rpm / 0.88), the ratios and final drive (the AE86's gearing: the same
// engine), Cd 0.34 x 1.78 m^2, the springs; no ABS, no driver aids.
const EMARRTOO: RosterRow = {
  id: 'toyoter-emarrtoo', name: 'Toyoter Em-Arr-Too 1.6', kind: 'emarrtoo', cls: 'road',
  rimIn: 14,   // its real rim, inches (what tyres fit)
  cg: 0.45, rideH: 0.12, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1003, lf: 1.322, lr: 0.998, len: 3.925, wid: 1.665, trackWidth: 1.44,
  tyreWidth: 0.185, wheelR: tyreR(185, 60, 14),
  drive: 0.0, brakeBiasF: 0.6, caF: 70000, caR: 85000, mu: 1.05,
  curve: realCurve({ idle: 900, low: 0.6, nm: 142, nmFrom: 4400, nmTo: 5600,
    kw: 91, kwAt: 6600, redline: 7500 }),
  redline: 7500, upshiftRpm: 7200, downshiftRpm: 3300, idleRpm: 900,
  gears: [3.587, 2.022, 1.384, 1.0, 0.861], finalDrive: 4.312, dragC: dragOf(0.34, 1.78),
  susF: 1.55, susZ: 0.38,
  // white, the black sills and lower flanks (the second colour)
  paint: '#ecebe4', trim: '#1c1d22', glass: '#2a2f38', rim: '#c9ccd4',
};


// Ariel Atom 3 245 (2007-13; zeperfs.com/fiche1702-ariel-atom-iii.htm,
// en.wikipedia.org/wiki/Ariel_Atom, evo.co.uk, lapmeta.com/it/model/449/ariel-atom-3): the Honda
// 2.0 i-VTEC four (K20Z4 per Wikipedia and carandclassic: the Civic Type R's, not the K20A) across
// the car behind the seats, 245 PS (180 kW) at 8,200, 210 Nm (154 lb ft at 6,100); RWD, six-speed;
// 520 kg DIN (zeperfs; its EU 595 and Wikipedia's 612 for the family disagree); 3,410 x 1,890
// (Wikipedia, the Atom family), wheelbase 2,345 (Wikipedia, the family) on a steel tube spaceframe
// with no body panels; 195/50 R15 front, 225/40 R16 rear (zeperfs); top 240 km/h (zeperfs'
// manufacturer figure, lapmeta 241), 0-60 mph 3.2 s (lapmeta; 0-100 ~3.4 s). EST (no source found):
// the tracks (1.55), the 42 / 58 split, the 8,600 limit, the ratios (the Type R's) and final drive,
// Cd 0.75 x 1.0 m^2 (the open frame's: no source), the springs; no ABS, no driver aids.
// PACE (measured 3.8 s against the real 3.4): the Type R's close-ratio box with the Atom's modified
// ratios and a short, flat-shifted change, 0.12 s (EST: no source gives a shift time; the shared
// 0.25 cost it two slow changes in 0-100 where it is traction-limited, not power-limited).
const ATOMM: RosterRow = {
  id: 'aerial-atomm', name: 'Aerial Atomm 3', kind: 'atomm', cls: 'road',
  rimIn: 16,   // its real rim, inches (what tyres fit)
  cg: 0.35, rideH: 0.1, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 520, lf: 1.36, lr: 0.985, len: 3.41, wid: 1.89, trackWidth: 1.55,
  shiftTime: 0.12,
  // the rear 225/40 R16 drives it: 0.225 wide, 0.586 m across
  tyreWidth: 0.225, wheelR: tyreR(225, 40, 16),
  drive: 0.0, brakeBiasF: 0.6, caF: 62000, caR: 78000, mu: 1.35,
  curve: realCurve({ idle: 1000, low: 0.55, nm: 210, nmFrom: 5500, nmTo: 7000,
    kw: 180, kwAt: 8200, redline: 8600 }),
  redline: 8600, upshiftRpm: 8300, downshiftRpm: 4300, idleRpm: 1000,
  gears: [3.267, 2.13, 1.517, 1.147, 0.921, 0.738], finalDrive: 4.764,
  dragC: dragOf(0.75, 1.0),
  susF: 1.8, susZ: 0.34,
  // the frame's red, silver wheels, black seats and engine
  paint: '#c8261e', trim: '#2a2d34', glass: '#2a2f38', rim: '#c9ccd4',
};


// Volvo FH 460 4x2 tractor unit (2nd generation, 2012-;
// volvotrucks.co.uk/en-gb/trucks/models/volvo-fh/specifications.html, stpi.it.volvo.com ModelRange
// PDFs, truckscout24.com dealer listings): the D13 460 hp 12.8 L six at the front under the cab,
// 338 kW (460 hp) at 1,404-1,700, 2,300 Nm at 945-1,400; the I-Shift 12-speed (ratios not published
// on the page: EST from the AT2412 family, treated as a manual here as the Scanyah's); RWD on twin
// rear wheels, the 4x2 (the Scanyah's layout); rear axle ratios 2.06-4.11 listed (2.85 picked);
// empty weight 8,173 kg (a 2023 4x2 listing: tare 8,172-8,472); wheelbase 3,800 and 315/70 R22.5
// (dealer listings); ABS, EBS and traction control; the UK / EU lorry limiter 90 km/h
// (physics/limiter.ts). EST: ~6.0 x 2.5 m (the cab and chassis as the Scanyah's), 35 / 65 with no
// trailer, the 2,100 limit, Cd 0.6 x 9.5 m^2, the CG 1.1 m, the springs.
const FH460: RosterRow = {
  id: 'volvoh-fh460', name: 'Volvoh FH 460', kind: 'fh460', cls: 'road',
  rimIn: 22,   // its real rim, inches (what tyres fit)
  cg: 1.1, rideH: 0.3, cyl: 6,
  aids: { abs: true, tcs: true },
  mass: 8170, lf: 1.33, lr: 2.47, len: 6.0, wid: 2.5, trackWidth: 2.05, trackR: 1.83,
  // 315/70 R22.5: 1.01 m across, 0.315 m wide
  tyreWidth: 0.315, wheelR: tyreR(315, 70, 22.5),
  drive: 0.0, brakeBiasF: 0.45, caF: 260000, caR: 420000, mu: 0.85,
  curve: realCurve({ idle: 600, low: 0.75, nm: 2300, nmFrom: 1000, nmTo: 1400,
    kw: 338, kwAt: 1600, redline: 2100 }),
  redline: 2100, upshiftRpm: 1900, downshiftRpm: 1100, idleRpm: 600,
  gears: [14.94, 11.73, 9.04, 7.09, 5.54, 4.35, 3.44, 2.7, 2.08, 1.63, 1.28, 1.0],
  finalDrive: 2.85, dragC: dragOf(0.6, 9.5),
  susF: 1.3, susZ: 0.35,
  // Volvo's blue cab, the roof the second colour, black details
  paint: '#1f4e8c', trim: '#dfe1dc', glass: '#2a2f38', rim: '#c9ccd4',
};


// Volvo 850 T-5R estate (1995-96; auto-data.net/en/volvo-850-combi-lw-2.3-t5-r-240hp-9200,
// cars-data.com, ultimatespecs.com Volvo 850 T-5 R, parkers.co.uk): the 2,319 cc five-cylinder
// turbo across the front, 240 PS (177 kW) at 5,600, 330 Nm at 3,000; FWD, five-speed manual; 1,451
// kg; 4,709 x 1,761, wheelbase 2,670, tracks 1,520 / 1,470; 205/45 R17; 245 km/h, 0-100 6.9 s
// (auto-data; cars-data 7.0; parkers' 250 bhp / 0-60 6.5 s disagrees). EST (no source found): the
// torque's band (2,500-4,500), the 6,300 limit (the peak's rpm / 0.88), the ratios and final drive
// (set to ~245 km/h), Cd 0.32 x 2.15 m^2, the 61 / 39 split, the springs, ABS and traction control
// (TRACS) on. Five cylinders: no baked engine sound family (i4 / v8 / diesel only), so it keeps
// today's live voice.
const V850: RosterRow = {
  id: 'volvoh-850t5r', name: 'Volvoh 850 T-5 Arr Estate', kind: 'v850', cls: 'road',
  rimIn: 17,   // its real rim, inches (what tyres fit)
  cg: 0.55, rideH: 0.14, cyl: 5,
  aids: { abs: true, tcs: true },
  mass: 1451, lf: 1.041, lr: 1.629, len: 4.709, wid: 1.761, trackWidth: 1.495,
  tyreWidth: 0.205, wheelR: tyreR(205, 45, 17),
  drive: 1.0, brakeBiasF: 0.68, caF: 105000, caR: 92000, mu: 1.1,
  curve: realCurve({ idle: 800, low: 0.6, nm: 330, nmFrom: 2500, nmTo: 4500,
    kw: 177, kwAt: 5600, redline: 6300 }),
  redline: 6300, upshiftRpm: 6000, downshiftRpm: 2600, idleRpm: 800,
  gears: [3.38, 1.88, 1.27, 0.94, 0.74], finalDrive: 3.55, dragC: dragOf(0.32, 2.15),
  susF: 1.5, susZ: 0.4,
  // Black Stone, the dark grey trim (the second colour)
  paint: '#16181d', trim: '#2a2d34', glass: '#2a2f38', rim: '#c9ccd4',
};


// Peugeot 406 Break 2.0 16V 135 PS (Phase II 1999-2004;
// auto-data.net/en/peugeot-406-break-8-2.0-16v-135hp-5316, autodata1.com, ultimatespecs.com,
// cars-data.com): the EW10J4 1,997 cc DOHC 16v four across the front, 136 PS (100 kW) at 6,000, 190
// Nm at 4,100; FWD, five-speed; 1,420 kg; 4,736 x 1,760, wheelbase 2,700, tracks 1,500 / 1,480;
// 195/65 R15; 203 km/h, 0-100 10.9 s (auto-data). EST (no source found): the torque's band, the
// 6,600 limit (the peak's rpm / 0.88), the ratios and final drive (set to ~203 km/h), Cd 0.32 x 2.1
// m^2, the 61 / 39 split, the springs; ABS on. The 2.0 8v (110 PS) is the same car's slower engine:
// not built (one car, one engine; a swap is an upgrade).
const P406: RosterRow = {
  id: 'pugoat-406est', name: 'Pugoat 406 Estate 2.0', kind: 'p406', cls: 'road',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.54, rideH: 0.15, cyl: 4,
  aids: { abs: true, tcs: false },
  mass: 1420, lf: 1.053, lr: 1.647, len: 4.736, wid: 1.76, trackWidth: 1.49,
  tyreWidth: 0.195, wheelR: tyreR(195, 65, 15),
  drive: 1.0, brakeBiasF: 0.68, caF: 95000, caR: 84000, mu: 1.03,
  curve: realCurve({ idle: 800, low: 0.62, nm: 190, nmFrom: 3600, nmTo: 4600,
    kw: 100, kwAt: 6000, redline: 6600 }),
  redline: 6600, upshiftRpm: 6300, downshiftRpm: 2700, idleRpm: 800,
  gears: [3.42, 1.87, 1.28, 0.97, 0.76], finalDrive: 4.25, dragC: dragOf(0.32, 2.1),
  susF: 1.5, susZ: 0.4,
  // Pugoat's Dark Grey metallic, the black grille and trim (the second colour)
  paint: '#6b7078', trim: '#1c1d22', glass: '#2a2f38', rim: '#c9ccd4',
};


// Dacia Logan MCV 1.6 MPI 8V 84 PS (2008 facelift, 2010-13;
// auto-data.net/en/dacia-logan-i-mcv-facelift-2008-1.6-mpi-8v-84hp-46182, cars-data.com): the K7M
// 1,598 cc 8-valve four across the front, 84 PS (62 kW) at 5,250, 135 Nm at 3,000; FWD, five-speed;
// 1,165 kg; 4,473 x 1,740, wheelbase 2,905, tracks 1,469 / 1,466; 185/65 R15; Cd 0.36; 163 km/h,
// 0-100 14.3 s (auto-data). EST (no source found): the torque's band, the 5,900 limit (the peak's
// rpm / 0.88), the ratios and final drive (the Sandero Mk1's gearbox family: a placeholder), the
// frontal area 2.35 m^2, the 60 / 40 split, the springs; ABS on. The 1.4 and the 1.5 dCi are the
// same car's other engines: not built.
const LOGGAN: RosterRow = {
  id: 'darcia-loggan', name: 'Darcia Loggan MCV 1.6', kind: 'loggan', cls: 'road',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.56, rideH: 0.16, cyl: 4,
  aids: { abs: true, tcs: false },
  mass: 1165, lf: 1.162, lr: 1.743, len: 4.473, wid: 1.74, trackWidth: 1.468,
  tyreWidth: 0.185, wheelR: tyreR(185, 65, 15),
  drive: 1.0, brakeBiasF: 0.68, caF: 78000, caR: 66000, mu: 1.0,
  curve: realCurve({ idle: 750, low: 0.65, nm: 135, nmFrom: 2800, nmTo: 4000,
    kw: 62, kwAt: 5250, redline: 5900 }),
  redline: 5900, upshiftRpm: 5600, downshiftRpm: 2500, idleRpm: 750,
  gears: [3.727, 2.048, 1.393, 1.029, 0.795], finalDrive: 4.0, dragC: dragOf(0.36, 2.35),
  susF: 1.45, susZ: 0.4,
  // Glacier White, the black grille and trim (the second colour)
  paint: '#e8e8e4', trim: '#22252b', glass: '#2a2f38', rim: '#9aa0a8',
};


// Nissan Juke F15 1.6 117 PS (2010-19; auto-data.net/en/nissan-juke-i-1.6-117hp-17839,
// cars-data.com, ultimatespecs.com): the HR16DE 1,598 cc four across the front, 117 PS (86 kW) at
// 6,000, 158 Nm at 4,000; FWD, five-speed manual; 1,213 kg; 4,135 x 1,765, wheelbase 2,530; 205/60
// R16; 170 km/h (cars-data 178), 0-100 11.5 s (auto-data; 11.0-11.1 cars-data). EST (no source
// found): the tracks (1,535), the torque's band, the 6,500 limit, the ratios and final drive (a
// placeholder family), Cd 0.35 x 2.4 m^2, the 62 / 38 split, the springs; ABS and ESP on.
const JOOK: RosterRow = {
  id: 'nissun-jook', name: 'Nissun Jook 1.6', kind: 'jook', cls: 'road',
  rimIn: 16,   // its real rim, inches (what tyres fit)
  cg: 0.58, rideH: 0.18, cyl: 4,
  aids: { abs: true, tcs: true },
  mass: 1213, lf: 0.961, lr: 1.569, len: 4.135, wid: 1.765, trackWidth: 1.535,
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


// Alexander Dennis Enviro400 (2005-;
// alexander-dennis.com/site-content/uploads/2023/06/Enviro400-2025-03.pdf,
// en.wikipedia.org/wiki/Alexander_Dennis_Enviro400 and ADL_Enviro400_MMC; buses publish no 0-100):
// the 10.5 m two-axle double-deck (length 10.5 / 10.9 / 11.5 m on wheelbases 5.4 / 5.8 / 6.4 m: 5.8
// picked, 18,000 kg gross), the Cummins B6.7 six (187 kW (250 PS), 1,000 Nm, Euro VI; the older
// ISBe 6.7 is the same size) at the REAR, a Voith DIWA automatic and ZF AV133 drive axle (ADL's
// sheet; driven here as a manual), RWD on twin rear wheels; ~11,000 kg empty (Wikipedia's MMC page:
// 11 tonnes). EST (no source found): the power's and torque's rpm, the ratios and final drive (to
// ~100 km/h in top), 275/70 R22.5, 2.55 x ~4.3 m, the 38 / 62 empty split (rear engine), the
// tracks, the 2,600 limit, the 100 km/h limiter (UK coaches are limited to 100; the buses' own is
// an operator setting), Cd 0.7 x 8.5 m^2, the CG 1.4 m, the springs; ABS and ESC.
const ENVIRO: RosterRow = {
  id: 'adl-enviro400', name: 'Alexandar Dennys Envyro 400', kind: 'envyro', cls: 'road',
  rimIn: 22,   // its real rim, inches (what tyres fit)
  cg: 1.4, rideH: 0.25, cyl: 6,
  aids: { abs: true, tcs: true },
  mass: 11000, lf: 3.596, lr: 2.204, len: 10.5, wid: 2.55, trackWidth: 2.1, trackR: 1.85,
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

// the cars, in the order they were built; each its switch (core/fixes.ts). The licensed counts:
// Cavalier GSi - howmanyleft.co.uk/vehicle/vauxhall_cavalier_gsi, 2026 Q2: 0 licensed, 1 SORN (5
// used so it can appear); MR2 - howmanyleft.co.uk/vehicle/toyota_mr2, 2026 Q2: 1,881 licensed,
// every generation (the Mk1's 280 is ~15 % EST); Atom - howrareismycar.co.uk/ariel/atom: 202 with
// an MOT, every Atom (the Atom 3's 100 EST); 850 T5-R -
// howrareismycar.co.uk/volvo/850/models.aspx: 30 + 17 + 5 taxed; Mondeo Mk1 2.0, 406 Estate 2.0,
// Logan MCV 1.6 (Honest John: 14,232 MCVs licensed in 2019, the 1.6's share EST) and Juke 1.6: NO
// per-model licensed count found - EST (to replace from DfT VEH0120 / DVLA); the lorry is not in
// the traffic as the Scanyah is not; the bus takes 0.05 of the Routemonster's 0.07 (EST: the
// buses' share is the Routemonster's)
const BATCH6: Batch6Car[] = [
  { row: CAVALEER, isOn: FIX.cavaleer, licensed: 5, from: 'saloon-rwd' },
  { row: MONDAYO, isOn: FIX.mondayo, licensed: 600, from: 'saloon-rwd' },
  { row: EMARRTOO, isOn: FIX.emarrtoo, licensed: 280, from: 'hatch-rwd' },
  { row: ATOMM, isOn: FIX.atomm, licensed: 100, from: 'hatch-rwd' },
  { row: FH460, isOn: FIX.fh460, licensed: 0, from: 'none' },
  { row: V850, isOn: FIX.v850, licensed: 52, from: 'estate-4x4' },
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
