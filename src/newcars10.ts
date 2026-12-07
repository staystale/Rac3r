// newcars10.ts - CAR BATCH 9, ROAD BASE CARS OF THE TOURING, RALLY, RX AND GROUP B CARS (owner
// 12-07: ten road cars whose race versions are famous, the race spec each one's upgrade target -
// a comment only, never a second car: NOTES.md ONE CAR, MANY SPECS): the Ordi Kwattro 2.1 Turbo,
// the Em-Gee Metrow Turbo, the Fjord Arr-Ess 200, the BMV Em3 E30 (the thin sports and the thin
// saloon classes first), the Alpha Romero 155 Twin Spark, the Honder Accorde 2.0, the Nissun
// Primerah 2.0 GT, the Vaxhaul Vectrah 2.0 (the saloons), the Renolt Lagoona 2.0 16V and the
// Citrone Xsarah VTS (two 2.0 hatches). Already in the roster, so not repeated: the Subaroo WRZ
// (Impreza WRX), the Mitsubushy Lanced Evo VI, the Lunchia Delta Intergrill, the Toyoter Silica
// GT-Fore (the Celica GT-Four), the Fjord Sierrah and Escourt, the Pugoat 205, 306 Maxxi and the
// Pumah (a pair with its road version). Each behind its own switch (core/fixes.ts) until the
// owner passes it, and in the UK traffic at its share of the licensed cars as batch 5 to 7
// (SHARE_PER_CAR). The figures are published ones where a page gave them (each row's comment names
// it); every number marked EST is a guess and says why. The names are PROPOSED 12-07 (NOTES.md
// register).
import type { RosterRow } from './cars.ts';
import { FIX } from './core/fixes.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';

// a share of the traffic for each licensed car: the Fiester's 0.46 for its 1,270,805
const SHARE_PER_CAR = 0.46 / 1270805;

// Audi Quattro 2.1 Turbo (Ur-Quattro, 1980-91, five-speed manual, permanent 4WD;
// auto-data.net/en/audi-quattro-typ-85-2.1-turbo-200hp-4902, en.wikipedia.org/wiki/Audi_Quattro,
// supercars.net/blog/1980-audi-quattro for the ratios): the 2,144 cc inline-five turbo along the
// nose, 147 kW (200 PS) at 5,500, 285 Nm at 3,500; 3.60 / 2.13 / 1.36 / 0.97 / 0.78, final 3.89;
// 1,290 kg, 60 / 40 front (a 1981 Autocar test); 4,404 x 1,723, wheelbase 2,524, track 1,416 /
// 1,494; 205/60 R15; Cd 0.39; 221 km/h, 0-100 7.3 s (Wikipedia 7.1). EST: the 50 / 50 centre
// split (the Torsen of 1987 on; no page gave a share), the 6,500 limit, the frontal area 1.9 m^2,
// the springs; no ABS. Its turbo in physics/turbo.ts (a big laggy KKK, EST). Its race versions are
// the 1982 / 84 WRC Quattros (Group 4 and Group B; the Ordi Sport Kwattro S1 is already its own
// car in the roster): the upgrade target, later.
const KWATTRO: RosterRow = {
  id: 'ordi-kwattro', name: 'Ordi Kwattro 2.1 Turbo', kind: 'kwattro', cls: 'road',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.14, cyl: 5,
  aids: { abs: false, tcs: false },
  mass: 1290, lf: 1.01, lr: 1.514, len: 4.404, wid: 1.723, trackWidth: 1.455,
  tyreWidth: 0.205, wheelR: tyreR(205, 60, 15),
  drive: 0.5, brakeBiasF: 0.64, caF: 96000, caR: 80000, mu: 1.1,
  curve: realCurve({ idle: 900, low: 0.5, nm: 285, nmFrom: 3500, nmTo: 4500,
    kw: 147, kwAt: 5500, redline: 6500 }),
  redline: 6500, upshiftRpm: 6200, downshiftRpm: 3200, idleRpm: 900,
  gears: [3.6, 2.13, 1.36, 0.97, 0.78], finalDrive: 3.89, dragC: dragOf(0.39, 1.9),
  susF: 1.5, susZ: 0.38,
  // Alpine white, the black trim and the flared arches' dark edge
  paint: '#e4e5e8', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// MG Metro Turbo (1982-89, four-speed manual, FWD; ultimatespecs.com/car-specs/MG/389/MG-Metro-
// Turbo.html, en.wikipedia.org/wiki/MG_Metro, motorsportmagazine.com July 1983 test): the 1,275 cc
// A-Plus four across the nose with a Garrett T3 turbo and a single SU, 69 kW (94 PS) at 6,130
// (ultimatespecs 66 kW), 115 Nm at 2,650; 840 kg; 3,403 x 1,546, wheelbase 2,250; 165/60 R13; 180
// km/h, 0-100 9.9 s (Autocar 9.4). EST (no page gave them): the ratios 3.8 / 2.25 / 1.5 / 1.0
// and the 3.55 final (set for 180 km/h and the 9.9 s; the A-Plus box's real ratios not found),
// the track 1.33,
// 62 / 38, the 6,800 limit, Cd 0.38 x 1.75 m^2, the springs; no ABS. Its turbo in
// physics/turbo.ts. Its race cousin is the MG Metro 6R4 (Group B, 3rd on the 1985 RAC Rally,
// Wikipedia: a separate purpose-built car, not this one's version): the upgrade target is a
// Metro turbo rally build, later.
const METRO: RosterRow = {
  id: 'emgee-metro', name: 'Em-Gee Metrow Turbo', kind: 'metro', cls: 'road',
  rimIn: 13,   // its real rim, inches (what tyres fit)
  cg: 0.45, rideH: 0.13, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 840, lf: 0.855, lr: 1.395, len: 3.403, wid: 1.546, trackWidth: 1.33,
  tyreWidth: 0.165, wheelR: tyreR(165, 60, 13),
  drive: 1.0, brakeBiasF: 0.68, caF: 62000, caR: 54000, mu: 1.05,
  curve: realCurve({ idle: 900, low: 0.5, nm: 115, nmFrom: 2650, nmTo: 5800,
    kw: 69, kwAt: 6130, redline: 6800 }),
  redline: 6800, upshiftRpm: 6400, downshiftRpm: 3400, idleRpm: 900,
  gears: [3.8, 2.25, 1.5, 1.0], finalDrive: 3.55, dragC: dragOf(0.38, 1.75),
  susF: 1.6, susZ: 0.34,
  // Flame red, the black trim and the MG's silver side stripe (the second colour)
  paint: '#b3262a', trim: '#c9ccd4', glass: '#2a2f38', rim: '#c9ccd4',
};

// Ford RS200 (road car, 200 built 1984-86; supercars.net/blog/1984-ford-rs200,
// evo.co.uk/ford/rs200,
// en.wikipedia.org/wiki/Ford_RS200): the 1,803 cc Cosworth BDT four, mid-mounted, turbo, 184 kW
// (250 hp) at 6,500, 291 Nm (215 lb ft) at 4,500; permanent 4WD, 37 % front (supercars.net; evo
// 33 / 67), the five-speed box at the front; 1,180 kg, 49 / 51; 4,000 x 1,753, wheelbase 2,530,
// track 1,501 / 1,496; 225/50 R16; Ford claimed 241 km/h (independent ~225), 0-60 mph 5.0 s (evo)
// to ~6 (supercars.net). EST: the ratios 3.23 / 2.14 / 1.68 / 1.36 / 1.14 are the Wikipedia
// page's (rally car?) and give 145 km/h at the limit with its 4.375 final, so the final here is
// 3.25 (set for ~225 km/h), the 7,500 limit, Cd 0.40 x 1.9 m^2, the springs; no ABS. Its turbo
// (a big Garrett, laggy: EST) in physics/turbo.ts. Its race versions are the Group B RS200 (3rd
// at the 1986 Swedish Rally) and the RS200 E2 that won the 1991 European rallycross (Schanche:
// Wikipedia, evo): the upgrade target, later.
const RS200: RosterRow = {
  id: 'fjord-rs200', name: 'Fjord Arr-Ess 200', kind: 'rs200', cls: 'road',
  rimIn: 16,   // its real rim, inches (what tyres fit)
  cg: 0.44, rideH: 0.12, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1180, lf: 1.29, lr: 1.24, len: 4.0, wid: 1.753, trackWidth: 1.5,
  tyreWidth: 0.225, wheelR: tyreR(225, 50, 16),
  drive: 0.37, brakeBiasF: 0.58, caF: 90000, caR: 100000, mu: 1.25,
  curve: realCurve({ idle: 1000, low: 0.45, nm: 291, nmFrom: 4000, nmTo: 5200,
    kw: 184, kwAt: 6500, redline: 7500 }),
  redline: 7500, upshiftRpm: 7200, downshiftRpm: 3800, idleRpm: 1000,
  gears: [3.23, 2.14, 1.68, 1.36, 1.14], finalDrive: 3.25, dragC: dragOf(0.4, 1.9),
  aeroK: 1.1, downforceF: 0.1, downforceR: 0.2, susF: 1.8, susZ: 0.36,
  // Diamond white, the blue and red Ford stripes (the second colour)
  paint: '#e8e8ea', trim: '#1f4e8c', glass: '#2a2f38', rim: '#2a2d34',
};

// BMW M3 E30 (1986-91, five-speed Getrag 265, RWD, limited slip; the 195 PS cat car;
// auto-motor-und-sport.de/test/bmw-m3-e30/technische-daten, auto-data.net/en/bmw-m3-coupe-e30-
// 2.3-195hp-cat-9886, en.wikipedia.org/wiki/BMW_M3): the S14 2,302 cc 16-valve four along the
// front, 143 kW (195 PS) at 6,750, 230 Nm at 4,750, limit 7,250 (Wikipedia, the S14 range); 3.72 /
// 2.40 / 1.77 / 1.26 / 1.0, final 3.25; 1,200 kg; 4,345 x 1,680, wheelbase 2,562, track 1,412 /
// 1,424; 205/55 R15; Cd 0.33; 230 km/h, 0-100 6.8 s (auto-data; BMW 6.7). EST: 50 / 50, the
// frontal area 1.8 m^2, the springs; no ABS. Its race versions are the DTM / WTCC champion Group A
// M3 (1987, 89) and the Spa and Nurburgring 24 h winners (Wikipedia): the upgrade target, later.
const EM3E30: RosterRow = {
  id: 'bmv-em3e30', name: 'BMV Em3 E30', kind: 'em3e30', cls: 'road',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.45, rideH: 0.12, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1200, lf: 1.281, lr: 1.281, len: 4.345, wid: 1.68, trackWidth: 1.418,
  tyreWidth: 0.205, wheelR: tyreR(205, 55, 15),
  drive: 0.0, brakeBiasF: 0.62, caF: 88000, caR: 88000, mu: 1.2,
  curve: realCurve({ idle: 900, low: 0.6, nm: 230, nmFrom: 4000, nmTo: 5800,
    kw: 143, kwAt: 6750, redline: 7250 }),
  redline: 7250, upshiftRpm: 7000, downshiftRpm: 4000, idleRpm: 900,
  gears: [3.72, 2.4, 1.77, 1.26, 1.0], finalDrive: 3.25, dragC: dragOf(0.33, 1.8),
  susF: 1.7, susZ: 0.34,
  // Lachssilber, the black trim and the boot's high spoiler (the second colour)
  paint: '#c8cbd0', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Alfa Romeo 155 2.0 Twin Spark 16V (1995-98, five-speed manual, FWD; en.wikipedia.org/wiki/Alfa_
// Romeo_155, ultimatespecs.com/car-specs/Alfa-Romeo/26/Alfa-Romeo-155-20-16v-TS.html, auto-data.net
// 155 pages for the size): the 1,970 cc 16-valve four across the nose, 110 kW (150 PS) at 6,200,
// 187 Nm at 4,000; 3.545 / 2.267 / 1.542 / 1.156 / 0.943 and final 3.353 (a Japanese catalogue's
// 155, engine unnamed: indicative); 1,300 kg; 4,443 x 1,700, wheelbase 2,540, track 1,477 / 1,411;
// 205/50 R15; Cd 0.29; 208 km/h, 0-100 9.0 s. EST: the 6,800 limit, 62 / 38, the frontal area
// 1.95 m^2, the springs; no ABS. Its race version is the DTM 155 V6 TI (1993 champion, Larini: a
// 4WD V6 special: Wikipedia): the upgrade target, later.
const ALFA155: RosterRow = {
  id: 'alpha-155ts', name: 'Alpha Romero 155 Twin Spark', kind: 'alfa155', cls: 'road',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.13, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1300, lf: 0.965, lr: 1.575, len: 4.443, wid: 1.7, trackWidth: 1.444,
  tyreWidth: 0.205, wheelR: tyreR(205, 50, 15),
  drive: 1.0, brakeBiasF: 0.7, caF: 94000, caR: 78000, mu: 1.1,
  curve: realCurve({ idle: 850, low: 0.6, nm: 187, nmFrom: 3500, nmTo: 5200,
    kw: 110, kwAt: 6200, redline: 6800 }),
  redline: 6800, upshiftRpm: 6500, downshiftRpm: 3400, idleRpm: 850,
  gears: [3.545, 2.267, 1.542, 1.156, 0.943], finalDrive: 3.353, dragC: dragOf(0.29, 1.95),
  susF: 1.6, susZ: 0.36,
  // Alfa red, the black trim
  paint: '#b01f26', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Honda Accord 2.0i (6th generation, 1998-2002, UK saloon, five-speed manual, FWD;
// en.wikipedia.org/wiki/Honda_Accord_(sixth_generation),
// auto-data.net/en/honda-accord-vi-hatchback-
// 2.0i-16v-147hp-12066, hondanews.com 1998 Accord Coupe sheet for the ratios): the F20B 1,997 cc
// SOHC 16-valve four across the nose, 108 kW (147 hp) at 6,000, 184 Nm at 4,800; 3.285 / 1.777 /
// 1.193 / 0.903 / 0.685 and final 4.062 (the US 2.3's: indicative); 1,400 kg (auto-data's
// hatchback; the
// sources give 1,235 - 1,400); 4,595 x 1,750, wheelbase 2,670, track 1,495 / 1,504; 195/60 R15;
// 210 km/h,
// 0-100 10.6 s (the hatchback, auto-data). EST: the 6,800 limit, 62 / 38, Cd 0.30 x 2.0 m^2 (none
// found), the springs; ABS. Its race version is the BTCC Accord (the 1990s Super Touring: recalled,
// not sourced): the upgrade target, later.
const ACCORD: RosterRow = {
  id: 'honder-accord', name: 'Honder Accorde 2.0i', kind: 'accord', cls: 'road',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.14, cyl: 4,
  aids: { abs: true, tcs: false },
  mass: 1400, lf: 1.015, lr: 1.655, len: 4.595, wid: 1.75, trackWidth: 1.5,
  tyreWidth: 0.195, wheelR: tyreR(195, 60, 15),
  drive: 1.0, brakeBiasF: 0.68, caF: 92000, caR: 78000, mu: 1.08,
  curve: realCurve({ idle: 800, low: 0.65, nm: 184, nmFrom: 3500, nmTo: 5600,
    kw: 108, kwAt: 6000, redline: 6800 }),
  redline: 6800, upshiftRpm: 6500, downshiftRpm: 3400, idleRpm: 800,
  gears: [3.285, 1.777, 1.193, 0.903, 0.685], finalDrive: 4.062, dragC: dragOf(0.3, 2.0),
  susF: 1.5, susZ: 0.38,
  // Nighthawk black pearl, the black trim
  paint: '#2c3036', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Nissan Primera 2.0 GT (P10, 1990-96, five-speed manual, FWD; auto-data.net/en/nissan-primera-
// p10-2.0-gt-150hp-639, zeperfs.com/en/fiche1891-nissan-primera-2-0e-gt.htm, nissanbook.ru P10
// transmission page): the SR20DE 1,998 cc 16-valve four across the nose, 110 kW (150 PS) at 6,100
// (a listing says 6,400), 181 Nm at 4,800 (disputed); 3.0625 / 1.8261 / 1.2069 / 0.9268 / 0.7556,
// final 4.1765; 1,249 kg; 4,400 x 1,700, wheelbase 2,550, track 1,470 / 1,460; 195/60 R14; 220
// km/h, 0-100 8.4 s. EST: the 7,000 limit, 60 / 40, Cd 0.30 x 1.9 m^2, the springs; no ABS. Its
// race version is the BTCC Primera (Janspeed 1991; the RML Super Touring cars that won the 1998 and
// 1999 manufacturers' titles: sportcal, supertouringregister): the upgrade target, later.
const PRIMERA: RosterRow = {
  id: 'nissun-primerah', name: 'Nissun Primerah 2.0 GT', kind: 'primerah', cls: 'road',
  rimIn: 14,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.13, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1249, lf: 1.02, lr: 1.53, len: 4.4, wid: 1.7, trackWidth: 1.465,
  tyreWidth: 0.195, wheelR: tyreR(195, 60, 14),
  drive: 1.0, brakeBiasF: 0.68, caF: 90000, caR: 76000, mu: 1.08,
  curve: realCurve({ idle: 850, low: 0.65, nm: 181, nmFrom: 3800, nmTo: 5600,
    kw: 110, kwAt: 6100, redline: 7000 }),
  redline: 7000, upshiftRpm: 6700, downshiftRpm: 3600, idleRpm: 850,
  gears: [3.0625, 1.8261, 1.2069, 0.9268, 0.7556], finalDrive: 4.1765, dragC: dragOf(0.3, 1.9),
  susF: 1.6, susZ: 0.36,
  // Granite blue, the black trim
  paint: '#3b4f78', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Vauxhall Vectra B 2.0 16V (1995-2002, five-speed manual, FWD; auto-data.net/en/vauxhall-vectra-b-
// 2.0i-16v-136hp-6335 and the 1999 facelift page 26126, en.wikipedia.org/wiki/Opel_Vectra): the
// X20XEV 1,998 cc 16-valve four across the nose, 100 kW (136 PS) at 5,600, 188 Nm at 3,400; 1,345
// kg; 4,495 x 1,710, wheelbase 2,637, track 1,464 / 1,467; 195/65 R15; Cd 0.30; 215 km/h, 0-100
// 10 s (auto-data calculated; Wikipedia 210). EST (none found): the ratios 3.545 / 1.947 / 1.28 /
// 0.926 / 0.707 and the 3.94 final (set for ~215 km/h; the only F23 data found is a 2.2's), the
// 6,500 limit, 60 / 40, the frontal area 2.0 m^2, the springs; no ABS. Its race version is the
// Super Touring Vectra (BTCC and the German STW; Alzen 3rd in 1997-98, 2nd 1999: Wikipedia): the
// upgrade target, later.
const VECTRA: RosterRow = {
  id: 'vaxhaul-vectrah', name: 'Vaxhaul Vectrah 2.0', kind: 'vectrah', cls: 'road',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.14, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1345, lf: 1.055, lr: 1.582, len: 4.495, wid: 1.71, trackWidth: 1.466,
  tyreWidth: 0.195, wheelR: tyreR(195, 65, 15),
  drive: 1.0, brakeBiasF: 0.68, caF: 90000, caR: 76000, mu: 1.06,
  curve: realCurve({ idle: 800, low: 0.65, nm: 188, nmFrom: 3000, nmTo: 4800,
    kw: 100, kwAt: 5600, redline: 6500 }),
  redline: 6500, upshiftRpm: 6200, downshiftRpm: 3200, idleRpm: 800,
  gears: [3.545, 1.947, 1.28, 0.926, 0.707], finalDrive: 3.94, dragC: dragOf(0.3, 2.0),
  susF: 1.5, susZ: 0.38,
  // Arden blue, the black trim
  paint: '#2f5fa0', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Renault Laguna I 2.0 16V (1994-2001, five-speed manual, FWD, five-door liftback;
// auto-data.net/en/renault-laguna-2.0-i-16v-140hp-10340, en.wikipedia.org/wiki/Renault_Laguna,
// zeperfs.com fiche586, planeterenault.com forum for the ratios): the F4R 1,998 cc 16-valve four
// across the nose, 103 kW (140 PS) at 5,500, 188 Nm at 3,750; 3.364 / 1.864 / 1.322 / 1.029 /
// 0.821, final 4.067 (a forum's inversions of the box's tooth ratios: EST-grade); 1,280 kg; 4,508 x
// 1,752, wheelbase 2,670, track 1,481 / 1,472; 195/60 R15; 205 km/h, 0-100 9.8 s. EST: the 6,300
// limit, 61 / 39, Cd 0.30 x 2.0 m^2 (none found), the springs; no ABS. Its race version is the
// Laguna Super Touring (BTCC 1996, German STW: Wikipedia, dates unconfirmed): the upgrade target,
// later.
const LAGUNA: RosterRow = {
  id: 'renolt-lagoona', name: 'Renolt Lagoona 2.0 16V', kind: 'lagoona', cls: 'road',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.14, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1280, lf: 1.041, lr: 1.629, len: 4.508, wid: 1.752, trackWidth: 1.476,
  tyreWidth: 0.195, wheelR: tyreR(195, 60, 15),
  drive: 1.0, brakeBiasF: 0.68, caF: 90000, caR: 76000, mu: 1.06,
  curve: realCurve({ idle: 800, low: 0.65, nm: 188, nmFrom: 3500, nmTo: 5000,
    kw: 103, kwAt: 5500, redline: 6300 }),
  redline: 6300, upshiftRpm: 6000, downshiftRpm: 3200, idleRpm: 800,
  gears: [3.364, 1.864, 1.322, 1.029, 0.821], finalDrive: 4.067, dragC: dragOf(0.3, 2.0),
  susF: 1.5, susZ: 0.38,
  // Pearl green, the black trim
  paint: '#3f6a58', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Citroen Xsara VTS 2.0 16V (1998-2004, 3-door, five-speed manual, FWD; cars-data.com Xsara coupe
// 2.0i 16V 167hp VTS, zeperfs.com/en/fiche140-citroen-xsara-vts.htm; the ratios from a forum
// post's tooth counts, 205gtidrivers.com topic 69530): the 1,998 cc 16-valve four across the nose,
// 123 kW (167 PS) at 6,500, 193 Nm at 5,500; 2.92 / 1.86 / 1.28 / 0.95 / 0.74, final 4.42; 1,165
// kg; 4,188 x 1,705, wheelbase 2,540; 195/55 R15; 220 km/h, 0-100 8.0 s. EST (no page gave them):
// the track 1.44 (the 306 platform's), the 7,000 limit, 62 / 38, Cd 0.32 x 1.95 m^2, the springs;
// ABS. Its race version is the Xsara Kit Car / WRC (Loeb's 2004-06 titles: general knowledge, no
// page): the upgrade target, later.
const XSARA: RosterRow = {
  id: 'citrone-xsarah', name: 'Citrone Xsarah VTS', kind: 'xsarah', cls: 'road',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.46, rideH: 0.13, cyl: 4,
  aids: { abs: true, tcs: false },
  mass: 1165, lf: 0.965, lr: 1.575, len: 4.188, wid: 1.705, trackWidth: 1.44,
  tyreWidth: 0.195, wheelR: tyreR(195, 55, 15),
  drive: 1.0, brakeBiasF: 0.7, caF: 86000, caR: 72000, mu: 1.12,
  curve: realCurve({ idle: 850, low: 0.6, nm: 193, nmFrom: 4000, nmTo: 6000,
    kw: 123, kwAt: 6500, redline: 7000 }),
  redline: 7000, upshiftRpm: 6700, downshiftRpm: 3600, idleRpm: 850,
  gears: [2.92, 1.86, 1.28, 0.95, 0.74], finalDrive: 4.42, dragC: dragOf(0.32, 1.95),
  susF: 1.6, susZ: 0.36,
  // Rouge Lucifer, the black trim and the bonnet's power bulge
  paint: '#b8262b', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

/** One batch-9 car: its row, its switch, its UK licensed count and the generic car it comes off. */
interface Batch9Car { row: RosterRow; isOn: boolean; licensed: number; from: string }

// the licensed counts (UK; no model-level DfT VEH0120 was available offline, so each is a
// DVLA-derived aggregator's or EST): the Quattro 374 licensed (rarityradar.pages.dev, the whole
// model), the Metro Turbo 29 (howmanyleft.co.uk), the RS200 9 (rarityradar), the E30 M3 88
// (howmanyleft
// 1986-91 builds: includes the Evo cars and cabriolets), the 155 39 (howrareismycar: all 155s still
// on the road), the Primera GT 82 (howrareismycar: all GTs), the Xsara VTS 16V 16 (howrareismycar).
// EST, none found: the Accord 2.0i 6th generation 120 (all Accords 418 licensed, split by build
// year not generation), the Vectra B 2.0 16V 300 and the Laguna I 2.0 16V 150 (only whole-model
// or trim counts of other trims).
const CARS: Batch9Car[] = [
  { row: KWATTRO, isOn: FIX.kwattro, licensed: 374, from: 'saloon-rwd' },
  { row: METRO, isOn: FIX.metro, licensed: 29, from: 'hatch-rwd' },
  { row: RS200, isOn: FIX.rs200, licensed: 9, from: 'hatch-rwd' },
  { row: EM3E30, isOn: FIX.em3e30, licensed: 88, from: 'saloon-rwd' },
  { row: ALFA155, isOn: FIX.alfa155, licensed: 39, from: 'saloon-rwd' },
  { row: ACCORD, isOn: FIX.accord, licensed: 120, from: 'saloon-rwd' },
  { row: PRIMERA, isOn: FIX.primerah, licensed: 82, from: 'saloon-rwd' },
  { row: VECTRA, isOn: FIX.vectrah, licensed: 300, from: 'saloon-rwd' },
  { row: LAGUNA, isOn: FIX.lagoona, licensed: 150, from: 'hatch-rwd' },
  { row: XSARA, isOn: FIX.xsarah, licensed: 16, from: 'hatch-rwd' },
];

/** Car batch 9's rows that are switched on (newcars.ts NEW_CARS takes them). */
export const BATCH9_CARS: RosterRow[] = CARS.filter((car) => car.isOn).map((car) => car.row);

/** Batch 9's traffic weights (ai/trafficCtx.ts VEH), each off its generic car's. */
export const BATCH9_TRAFFIC: { carId: string; weight: number; from: string }[] = CARS
  .filter((car) => car.isOn && car.licensed > 0)
  .map((car) => ({ carId: car.row.id, weight: car.licensed * SHARE_PER_CAR, from: car.from }));

/**
 * The traffic weight batch 9 takes off a generic car.
 * @param genericId the generic car's roster id
 * @returns the weight
 */
export const batch9Share = (genericId: string): number => BATCH9_TRAFFIC
  .filter((car) => car.from === genericId).reduce((sum, car) => sum + car.weight, 0);
