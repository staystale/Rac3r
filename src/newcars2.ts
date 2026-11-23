// newcars2.ts - CAR BATCH 1 (owner 11-22: forty cars before sound and Story, in batches of ten;
// the names approved): the UK's everyday cars, each its real specs, its own crash parts and its
// real share of the traffic, each behind its own switch until passed. ONE CAR, MANY SPECS: the
// road car is the car; its race / rally versions come later as its upgrades (the Fjord Fiester RX
// is the Fiester's).
import { FIX } from './core/fixes.ts';
import type { RosterRow } from './cars.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';

// Ford Fiesta Mk7 (2008-17) 1.25 Duratec 82 PS five-door, five-speed manual (auto-data.net, Top
// Gear's spec, Honest John): the 1.25 four across the front, 60 kW at 6,000, 114 Nm at 4,100, FWD,
// 3,950 x 1,722 mm, wheelbase 2,489, track 1,473 / 1,460, ABS; 168 km/h, 0-100 13.3 s. Conflicting:
// the kerb weight (970-1,109 kg by year and trim: 1,055 taken, Honest John's 5-door Zetec) and the
// power's rpm (Top Gear 5,800). EST: the 6,500 limit, the ratios and final drive (the iB5's, to its
// 168 near the power peak in fifth), 195/50 R15 (the Zetec's), Cd 0.33 x 2.05 m^2, 61 / 39, the
// CG, the tyres' grip and stiffness (everyday tyres), the springs; no stability control. MEASURED
// (tools/carstats.mjs, the PC): 166 km/h, 0-100 13.6 s.
const FIESTER: RosterRow = {
  id: 'fiester-mk7', name: 'Fjord Fiester', kind: 'fiester7', cls: 'road', sub: 'Hatch',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.52, rideH: 0.14, cyl: 4,
  aids: { abs: true, tcs: false },
  mass: 1055, lf: 0.971, lr: 1.518, len: 3.95, wid: 1.722, trackWidth: 1.47,
  tyreWidth: 0.195, wheelR: tyreR(195, 50, 15),
  drive: 1.0, brakeBiasF: 0.65, caF: 85000, caR: 80000, mu: 1.12,
  curve: realCurve({ idle: 800, low: 0.65, nm: 114, nmFrom: 4100, nmTo: 4500,
    kw: 60, kwAt: 6000, redline: 6500 }),
  redline: 6500, upshiftRpm: 6200, downshiftRpm: 2400, idleRpm: 800,
  gears: [3.583, 1.926, 1.281, 0.951, 0.756], finalDrive: 4.067, dragC: dragOf(0.33, 2.05),
  susF: 1.35, susZ: 0.4,
  // Race Red, the roof in the paint's darker red, black details, silver wheels
  paint: '#c8102e', trim: '#a50d26', glass: '#2a2f38', rim: '#c9ccd4',
};

// Vauxhall Corsa C (2000-06) 1.2 16V 75 PS five-door, five-speed manual (auto-data.net, Top Gear's
// spec, VehicleScore): the 1.2 four across the front, 55 kW at 5,600, 110 Nm at 4,000, FWD; Top
// Gear's SXi 5-door manual 106 mph (171 km/h), 0-62 12.0 s. Conflicting: the kerb weight (943-1,117
// kg by trim: 999 taken, auto-data's), the top speed and 0-100 (auto-data 175 km/h, 11.8 s: Top
// Gear's taken). the size 3,817 x 1,646, wheelbase 2,491 (auto-data, checked). EST: the 6,300
// limit, the torque's band, the ratios and final drive (the F13's; 4.18 to its 0-100), 175/65 R14,
// Cd 0.29 x 1.94 m^2 (set to reach its 171), 62 / 38, the CG, the tyres, the springs; no stability
// control. MEASURED (tools/carstats.mjs): 171 km/h, 0-100 12.8 s (the real 12.0: 7 % slow).
const COARSA: RosterRow = {
  id: 'coarsa-c', name: 'Vaxhaul Coarsa', kind: 'coarsa', cls: 'road', sub: 'Hatch',
  rimIn: 14,   // its real rim, inches (what tyres fit)
  cg: 0.53, rideH: 0.14, cyl: 4,
  aids: { abs: true, tcs: false },
  mass: 999, lf: 0.947, lr: 1.544, len: 3.817, wid: 1.646, trackWidth: 1.42,
  tyreWidth: 0.175, wheelR: tyreR(175, 65, 14),
  drive: 1.0, brakeBiasF: 0.65, caF: 82000, caR: 78000, mu: 1.1,
  curve: realCurve({ idle: 800, low: 0.8, nm: 110, nmFrom: 3400, nmTo: 4800,
    kw: 55, kwAt: 5600, redline: 6300 }),
  redline: 6300, upshiftRpm: 6000, downshiftRpm: 2300, idleRpm: 800,
  gears: [3.727, 2.136, 1.414, 1.121, 0.892], finalDrive: 4.18, dragC: dragOf(0.29, 1.94),
  susF: 1.3, susZ: 0.4,
  // Star Silver, the roof in the paint's darker grey, the black rubbing strips, silver wheels
  paint: '#b9bdc4', trim: '#9ea3ab', glass: '#2a2f38', rim: '#c9ccd4',
};

// Volkswagen Polo Mk5 (6R, 2009-14) 1.2 60 PS five-door, five-speed manual (auto-data.net,
// encyCARpedia, cars-data.com, Top Gear): the 1,198 cc THREE across the front, 44 kW, 108 Nm at
// 3,000, FWD; 157 km/h, 0-100 16.1 s. Conflicting: the kerb weight (1,017-1,092 kg: 1,067 taken,
// the middle source) and the top speed (161 in one German listing). EST: the power's rpm (5,200),
// the size (3,970 x 1,682, wheelbase 2,470: auto-data, checked), the 5,800 limit, the ratios and
// final drive, 175/70 R14 (the S's), Cd 0.28 x 1.95 m^2 (set to reach its 157), 62 / 38, the CG,
// the tyres, the springs; no stability control. MEASURED (carstats): 156 km/h, 0-100 15.8 s.
const POLLO: RosterRow = {
  id: 'pollo-6r', name: 'Folksvagon Pollo', kind: 'pollo', cls: 'road', sub: 'Hatch',
  rimIn: 14,   // its real rim, inches (what tyres fit)
  cg: 0.53, rideH: 0.14, cyl: 3,
  aids: { abs: true, tcs: false },
  mass: 1067, lf: 0.939, lr: 1.531, len: 3.97, wid: 1.682, trackWidth: 1.45,
  tyreWidth: 0.175, wheelR: tyreR(175, 70, 14),
  drive: 1.0, brakeBiasF: 0.65, caF: 82000, caR: 78000, mu: 1.1,
  curve: realCurve({ idle: 800, low: 0.7, nm: 108, nmFrom: 3000, nmTo: 4000,
    kw: 44, kwAt: 5200, redline: 5800 }),
  redline: 5800, upshiftRpm: 5500, downshiftRpm: 2000, idleRpm: 800,
  gears: [3.455, 1.944, 1.286, 0.969, 0.805], finalDrive: 4.235, dragC: dragOf(0.28, 1.95),
  susF: 1.3, susZ: 0.4,
  // Candy White, the roof in the paint, black mirrors and details, steel wheels' trims
  paint: '#eceeea', trim: '#e1e3df', glass: '#2a2f38', rim: '#b9bdc4',
};

// Vauxhall Astra J (2009-15) 1.6 16V 115 PS five-door, five-speed manual (auto-data.net's Opel
// Astra J 1.6 115 hp, 2009): the A16XER four across the front, 85 kW at 6,000, 155 Nm at 4,000,
// FWD, 1,298 kg; 188 km/h, 0-100 11.7 s (the 2012 facelift 1,313 kg, the same times). EST: the
// size (4,419 x 1,814, wheelbase 2,685: auto-data, checked), the 6,500 limit, the torque's
// band, the ratios and final drive (the F17's), 205/55 R16, Cd 0.30 x 2.13 m^2 (set to reach its
// 188), 60 / 40, the CG, the tyres, the springs; ESP not fitted to the base cars (none). MEASURED
// (tools/carstats.mjs): 187 km/h, 0-100 11.6 s.
const ASHTRAY: RosterRow = {
  id: 'ashtray-j', name: 'Vaxhaul Ashtray', kind: 'ashtray', cls: 'road', sub: 'Hatch',
  rimIn: 16,   // its real rim, inches (what tyres fit)
  cg: 0.54, rideH: 0.14, cyl: 4,
  aids: { abs: true, tcs: false },
  mass: 1298, lf: 1.074, lr: 1.611, len: 4.419, wid: 1.814, trackWidth: 1.55,
  tyreWidth: 0.205, wheelR: tyreR(205, 55, 16),
  drive: 1.0, brakeBiasF: 0.65, caF: 90000, caR: 85000, mu: 1.12,
  curve: realCurve({ idle: 800, low: 0.7, nm: 155, nmFrom: 3600, nmTo: 4600,
    kw: 85, kwAt: 6000, redline: 6500 }),
  redline: 6500, upshiftRpm: 6200, downshiftRpm: 2400, idleRpm: 800,
  gears: [3.727, 1.962, 1.323, 0.947, 0.76], finalDrive: 3.94, dragC: dragOf(0.3, 2.13),
  susF: 1.3, susZ: 0.4,
  // Power Red, the roof in the paint's darker red, black details, silver wheels
  paint: '#b3121e', trim: '#930f19', glass: '#2a2f38', rim: '#c9ccd4',
};

// Nissan Qashqai J11 (2014-21) 1.5 dCi 110 PS, six-speed manual, FWD (auto-data.net, Top Gear's
// spec): the 1,461 cc diesel four across the front, 81 kW, 260 Nm; 182 km/h, 0-100 11.9 s.
// Conflicting: the kerb weight (1,310-1,446 kg by trim and year: 1,418 taken, Top Gear's) and the
// size (Top Gear 4,330 long, wheelbase 2,630; auto-data's facelift 4,394 x 1,806: the pre-facelift
// 4,377 x 1,806, wheelbase 2,646 taken: auto-data, checked). EST: the power's and torque's rpm
// (4,000 and 1,750), the 4,500 limit, the ratios and final drive, 215/60 R17 (the Acenta's), Cd
// 0.29 x 2.24 m^2 (set to reach its 182), 60 / 40, the CG and ride height (a crossover's), the
// tyres, the springs; ESP fitted. MEASURED (tools/carstats.mjs): 182 km/h, 0-100 11.6 s.
const CASHCOW: RosterRow = {
  id: 'cashcow-j11', name: 'Nissun Cashcow', kind: 'cashcow', cls: 'road', sub: 'SUV',
  rimIn: 17,   // its real rim, inches (what tyres fit)
  cg: 0.62, rideH: 0.18, cyl: 4,
  aids: { abs: true, tcs: true },
  mass: 1418, lf: 1.058, lr: 1.588, len: 4.377, wid: 1.806, trackWidth: 1.56,
  tyreWidth: 0.215, wheelR: tyreR(215, 60, 17),
  drive: 1.0, brakeBiasF: 0.65, caF: 92000, caR: 87000, mu: 1.1,
  curve: realCurve({ idle: 800, low: 0.55, nm: 260, nmFrom: 1750, nmTo: 2500,
    kw: 81, kwAt: 4000, redline: 4500 }),
  redline: 4500, upshiftRpm: 4100, downshiftRpm: 1500, idleRpm: 800,
  gears: [3.727, 1.947, 1.323, 0.975, 0.763, 0.638], finalDrive: 4.21,
  dragC: dragOf(0.29, 2.24), susF: 1.25, susZ: 0.42,
  // Pearl White, the roof in the paint, black cladding and details, silver wheels
  paint: '#eceeea', trim: '#e1e3df', glass: '#2a2f38', rim: '#c9ccd4',
};

// Toyota Yaris Mk2 (XP90, 2005-11) 1.0 VVT-i 69 PS five-door, five-speed manual (auto-data.net,
// thecarspec, autohints): the 998 cc THREE across the front, 51 kW, 93 Nm at 3,600 (3,800 in one
// listing), FWD, 980 kg; 155 km/h, 0-100 15.7 s, 3,750 long. EST: the power's rpm (6,000), the
// width and wheelbase (1,695, 2,460: auto-data, checked), the 6,500 limit, the ratios and final
// drive, 175/65 R14, Cd 0.31 x 2.1 m^2, 62 / 38, the CG, the tyres, the springs; no stability
// control. MEASURED (tools/carstats.mjs): 156 km/h, 0-100 15.3 s.
const YAWRIS: RosterRow = {
  id: 'yawris-xp90', name: 'Toyoter Yawris', kind: 'yawris', cls: 'road', sub: 'Hatch',
  rimIn: 14,   // its real rim, inches (what tyres fit)
  cg: 0.55, rideH: 0.14, cyl: 3,
  aids: { abs: true, tcs: false },
  mass: 980, lf: 0.935, lr: 1.525, len: 3.75, wid: 1.695, trackWidth: 1.46,
  tyreWidth: 0.175, wheelR: tyreR(175, 65, 14),
  drive: 1.0, brakeBiasF: 0.65, caF: 80000, caR: 76000, mu: 1.1,
  curve: realCurve({ idle: 800, low: 0.7, nm: 93, nmFrom: 3600, nmTo: 4400,
    kw: 51, kwAt: 6000, redline: 6500 }),
  redline: 6500, upshiftRpm: 6200, downshiftRpm: 2300, idleRpm: 800,
  gears: [3.545, 1.904, 1.31, 1.031, 0.815], finalDrive: 4.312, dragC: dragOf(0.31, 2.1),
  susF: 1.3, susZ: 0.4,
  // Silver Metallic, the roof in the paint's darker grey, black details, steel wheels' trims
  paint: '#b9bdc4', trim: '#9ea3ab', glass: '#2a2f38', rim: '#b9bdc4',
};

// Peugeot 106 phase 2 (1996-2003) 1.1i 60 PS three-door, five-speed manual (auto-data.net's 106
// II 1.1 i 60 hp, Parkers, Wikipedia): the 1.1 four across the front, 44 kW at 5,500, 91 Nm at
// 2,600, FWD, 815 kg; 165 km/h, 0-100 15.4 s; 3,678 x 1,594. Conflicting: auto-data's entry runs
// 1996-2000 (Wikipedia's TU1JP 60 PS 2000-03), Parkers' 0-60 mph 13.6-14.9 s by trim; the
// wheelbase 2,385 (auto-data; 2,387 Wikipedia). EST: the 6,000 limit, the torque's low end, the
// ratios and final drive (3.8, to its 165), 165/65 R13, Cd 0.28 x 1.72 m^2 (set to reach its
// 165), 63 / 37, the CG, the tyres, the springs; ABS, no stability control. MEASURED: 163
// km/h, 0-100 14.1 s (auto-data's 15.4; Parkers' 0-60 mph 13.6-14.9 s = ~14.3-15.6 s to 100).
const PUGOAT106: RosterRow = {
  id: 'pugoat-106', name: 'Pugoat 106', kind: 'pugoat106', cls: 'road', sub: 'Hatch',
  rimIn: 13,   // its real rim, inches (what tyres fit)
  cg: 0.52, rideH: 0.14, cyl: 4,
  aids: { abs: true, tcs: false },
  mass: 815, lf: 0.882, lr: 1.503, len: 3.678, wid: 1.594, trackWidth: 1.37,
  tyreWidth: 0.165, wheelR: tyreR(165, 65, 13),
  drive: 1.0, brakeBiasF: 0.65, caF: 75000, caR: 72000, mu: 1.08,
  curve: realCurve({ idle: 800, low: 0.65, nm: 91, nmFrom: 2600, nmTo: 3800,
    kw: 44, kwAt: 5500, redline: 6000 }),
  redline: 6000, upshiftRpm: 5700, downshiftRpm: 2100, idleRpm: 800,
  gears: [3.417, 1.81, 1.276, 0.975, 0.767], finalDrive: 3.8, dragC: dragOf(0.28, 1.72),
  susF: 1.3, susZ: 0.4,
  // Cherry Red, the roof in the paint's darker red, black details, steel wheels' trims
  paint: '#a3152a', trim: '#851122', glass: '#2a2f38', rim: '#b9bdc4',
};

// Kia Sportage QL (2016-21) 1.6 GDi 132 PS 2WD, six-speed manual (auto-data.net, autodata1, ADAC):
// the 1.6 GDi four across the front, 97 kW at 6,300, 161 Nm at 4,850, FWD; 182 km/h, 0-100 11.5 s;
// 4,480 x 1,855, wheelbase 2,670. Conflicting: the kerb weight (1,322-1,396 kg by trim, 2016-18;
// the facelift 1,415-1,543: 1,360 EST, the first range's middle). EST: the 6,700 limit, the ratios
// and final drive, 225/60 R17, Cd 0.33 x 2.55 m^2, 60 / 40, the CG and ride height (an SUV's), the
// tyres, the springs; ESP fitted. MEASURED (tools/carstats.mjs): 181 km/h, 0-100 11.6 s.
const SPORTSAGE: RosterRow = {
  id: 'sportsage-ql', name: 'Kiya Sportsage', kind: 'sportsage', cls: 'road', sub: 'SUV',
  rimIn: 17,   // its real rim, inches (what tyres fit)
  cg: 0.63, rideH: 0.19, cyl: 4,
  aids: { abs: true, tcs: true },
  mass: 1360, lf: 1.068, lr: 1.602, len: 4.48, wid: 1.855, trackWidth: 1.6,
  tyreWidth: 0.225, wheelR: tyreR(225, 60, 17),
  drive: 1.0, brakeBiasF: 0.65, caF: 94000, caR: 89000, mu: 1.1,
  curve: realCurve({ idle: 800, low: 0.65, nm: 161, nmFrom: 4000, nmTo: 5200,
    kw: 97, kwAt: 6300, redline: 6700 }),
  redline: 6700, upshiftRpm: 6400, downshiftRpm: 2500, idleRpm: 800,
  gears: [3.769, 2.045, 1.27, 0.964, 0.774, 0.652], finalDrive: 4.4,
  dragC: dragOf(0.33, 2.55), susF: 1.25, susZ: 0.42,
  // Sparkling Silver, the roof in the paint's darker grey, black details, silver wheels
  paint: '#b9bdc4', trim: '#9ea3ab', glass: '#2a2f38', rim: '#c9ccd4',
};

// Skoda Octavia Mk3 Estate (Combi, 2013-17) 1.6 TDI 110 PS, five-speed manual, FWD (auto-data.net):
// the 1.6 TDI four across the front, 81 kW, 250 Nm, 1,252 kg; 194 km/h, 0-100 10.8 s; 4,659 long.
// EST: the rpms (81 kW at 3,200-4,000, 250 Nm at 1,500-3,000: the EA288's), the width and wheelbase
// (1,814, 2,686: auto-data, checked), the 4,800 limit, the torque's low end, the ratios and
// final drive (3.6), 205/55 R16, Cd 0.29 x 2.15 m^2 (set to reach its 194), 60 / 40, the CG, the
// tyres, the springs; ESP fitted. MEASURED (tools/carstats.mjs): 196 km/h, 0-100 9.7 s - 10 %
// QUICK of its 10.8 whatever the low end's shape (the model's diesel has no turbo lag: reported).
const OCTAYEVIA: RosterRow = {
  id: 'octayevia-mk3', name: 'Skode Octayevia', kind: 'octayevia', cls: 'road', sub: 'Estate',
  rimIn: 16,   // its real rim, inches (what tyres fit)
  cg: 0.55, rideH: 0.14, cyl: 4,
  aids: { abs: true, tcs: true },
  mass: 1252, lf: 1.074, lr: 1.612, len: 4.659, wid: 1.814, trackWidth: 1.54,
  tyreWidth: 0.205, wheelR: tyreR(205, 55, 16),
  drive: 1.0, brakeBiasF: 0.65, caF: 92000, caR: 87000, mu: 1.12,
  curve: realCurve({ idle: 800, low: 0.35, nm: 250, nmFrom: 1750, nmTo: 3000,
    kw: 81, kwAt: 3600, redline: 4800 }),
  redline: 4800, upshiftRpm: 4300, downshiftRpm: 1500, idleRpm: 800,
  gears: [3.778, 2.118, 1.36, 0.971, 0.756], finalDrive: 3.6, dragC: dragOf(0.29, 2.15),
  susF: 1.3, susZ: 0.4,
  // Moon White, the roof in the paint, its rails silver (the third colour), silver wheels
  paint: '#e6e8e4', trim: '#d9dbd7', glass: '#2a2f38', rim: '#c9ccd4',
};

// Mercedes Sprinter W906 313 CDI (2009-13) panel van, the medium wheelbase, high roof, six-speed
// manual, RWD (autoscout24's 906.633 sheets; cars-data.com): the OM651 2.1 four along the front,
// 95 kW, 305 Nm (300 in one list); 145-151 km/h by variant (147 EST), no published 0-100; kerb
// 2,020-2,309 kg by body. Mercedes UK's 2011 brochure: 5,910 x 1,993, the 3,665 wheelbase, the
// high roof 2,820; the MWB high roof 3.5 t's payload 1,175-1,240 - kerb ~2,260-2,325 with a
// 75 kg driver (2,200 taken, without); the ECO Gear six-speed (5.08 to 0.68, 4th direct:
// mbamg), the 4.182 axle (standard), 235/65 R16 C, 95 kW at 3,800, 305 Nm at 1,200-2,400. EST:
// the 2nd, 3rd and 5th ratios, Cd 0.34 x 4.6 m^2 (set to reach the sources' 145-151), an empty
// van's 57 / 43, its CG, the springs. MEASURED (tools/carstats.mjs): 145 km/h, 0-100 16.9 s.
const SPRINTAH: RosterRow = {
  id: 'sprintah-w906', name: 'Mershady Sprintah', kind: 'sprintah', cls: 'road', sub: 'Van',
  rimIn: 16,   // its real rim, inches (what tyres fit)
  cg: 0.85, rideH: 0.18, cyl: 4,
  aids: { abs: true, tcs: true },
  mass: 2200, lf: 1.576, lr: 2.089, len: 5.91, wid: 1.993, trackWidth: 1.71,
  tyreWidth: 0.235, wheelR: tyreR(235, 65, 16),
  drive: 0.0, brakeBiasF: 0.66, caF: 125000, caR: 100000, mu: 0.9,
  curve: realCurve({ idle: 800, low: 0.55, nm: 305, nmFrom: 1200, nmTo: 2400,
    kw: 95, kwAt: 3800, redline: 4600 }),
  redline: 4600, upshiftRpm: 4200, downshiftRpm: 1500, idleRpm: 800,
  gears: [5.08, 2.61, 1.52, 1.0, 0.79, 0.68], finalDrive: 4.182, dragC: dragOf(0.34, 4.6),
  susF: 1.3, susZ: 0.4,
  // the white van: black bumpers and trim (the second colour), the silver star (the third)
  paint: '#f2f2ee', trim: '#2a2d34', glass: '#2a2f38', rim: '#5a5f69',
};

/** Batch 1's cars in the roster, each behind its switch, in the list's order. */
export const BATCH1_CARS: RosterRow[] = [...(FIX.fiester7 ? [FIESTER] : []),
  ...(FIX.coarsa ? [COARSA] : []), ...(FIX.pollo ? [POLLO] : []),
  ...(FIX.ashtray ? [ASHTRAY] : []), ...(FIX.cashcow ? [CASHCOW] : []),
  ...(FIX.yawris ? [YAWRIS] : []), ...(FIX.pugoat106 ? [PUGOAT106] : []),
  ...(FIX.sportsage ? [SPORTSAGE] : []), ...(FIX.octayevia ? [OCTAYEVIA] : []),
  ...(FIX.sprintah ? [SPRINTAH] : [])];
