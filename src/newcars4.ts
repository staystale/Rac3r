// newcars4.ts - CAR BATCH 3, RALLY (owner-approved 11-29, the names from the class plan's tables):
// the rally classes' padding - kit cars, Super 1600s, R2 / Rally4, R5 and the Group A and B
// legends - each its real specs and its own crash parts, each behind its own switch until passed.
// Rally cars: no traffic share. ONE CAR, MANY SPECS: none repeats a roster model (the 205 T16 and
// the Escort Cosworth were dropped for that); their classes are carclass.ts's. Figures:
// tools/lib/realfigures.mjs; [E] in a comment is an estimate.
import { FIX } from './core/fixes.ts';
import type { RosterRow } from './cars.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';
import { roadOr } from './roadrows.ts';

// Fiat Seicento Kit Car (Sporting / Abarth, Group A, FIA homologations 5593 / 5595, 1998-2001;
// fiatforum, cars-data, rallycarsforsale): the FIRE four across the front, bored to ~1,146 cc on
// four throttle bodies, 95 kW (128 bhp) at 7,800, a six-speed with an LSD, FWD, ~810 kg; the road
// car 3,337 x 1,508 mm, wheelbase 2,200. The homologation forms are scans not read. EST: the
// torque (135 Nm, a rebuild's dyno, at 6,000-6,500), the 8,500 limit, the kit's width on its
// flares (1.6 m) and track (1.36), 175/65 R14, Cd 0.38 x 1.75 m^2, 63 / 37, the CG, the grip and
// springs (the Saxo kit car's, softer); no aids. DERIVED: the six ratios (the Saxo kit car's,
// the class's typical) and the final drive for the kit car's ~175 km/h (tools/carstats.mjs).
// MEASURED (tools/carstats.mjs): 174 km/h, 0-100 7.8 s.
const SIXCENTO: RosterRow = {
  id: 'sixcento-kit', name: 'Fyat Sixcento Kit', kind: 'sixcento', cls: 'rally',
  rimIn: 14,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.16, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 810, lf: 0.814, lr: 1.386, len: 3.337, wid: 1.6, trackWidth: 1.36,
  tyreWidth: 0.175, wheelR: tyreR(175, 65, 14),
  drive: 1.0, brakeBiasF: 0.65, caF: 88000, caR: 82000, mu: 1.38,
  curve: realCurve({ idle: 1100, low: 0.45, nm: 135, nmFrom: 6000, nmTo: 6500,
    kw: 95, kwAt: 7800, redline: 8500 }),
  redline: 8500, upshiftRpm: 8200, downshiftRpm: 5000, idleRpm: 1100,
  gears: [3.0, 2.2, 1.75, 1.45, 1.22, 1.05], finalDrive: 5.1, dragC: dragOf(0.38, 1.75),
  susF: 1.15, susZ: 0.44,
  // Abarth yellow, black details (the second colour), red details (the third)
  paint: '#f2c81e', trim: '#16181d', glass: '#2a2f38', rim: '#f0f0ea',
};

// Daihatsu Charade GTti (G100), Group A (FIA homologation 5344, 1988-96; class wins 1991-92, the
// 1993 Safari's 5th-7th; ultimatespecs, cars-data, Motor Sport 06/1989): the CB80 993 cc three
// across the front, turbo and intercooler; the road car 74 kW (101 PS) at 6,500, 130 Nm at 3,500,
// red line from 7,500, 800-844 kg, 3,610 x 1,615 mm, wheelbase 2,340, tracks 1,385 / 1,365, 185
// km/h, 0-100 8.2-9.1 s. The rally power not found, the form 5344 a scan not read. EST: 90 kW
// (~120 hp, the research's 115-125) at 6,500, 150 Nm at 4,000-5,000, the 7,500 limit, 840 kg, 1.63
// m wide, 175/65 R14, Cd 0.35 x 1.8 m^2, 64 / 36, the CG, the turbo's spool (no anti-lag), the
// grip and springs; no aids. DERIVED: the five ratios (the Mikra R1's, its class's sister car) and
// the final drive for ~180 km/h (tools/carstats.mjs).
// MEASURED (tools/carstats.mjs): 179 km/h, 0-100 8.0 s.
const SHARADE: RosterRow = {
  id: 'sharade-gtti', name: 'Dyehatsu Sharade GTti', kind: 'sharade', cls: 'rally',
  rimIn: 14,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.17, cyl: 3,
  aids: { abs: false, tcs: false },
  mass: 840, lf: 0.842, lr: 1.498, len: 3.61, wid: 1.63, trackWidth: 1.375,
  tyreWidth: 0.175, wheelR: tyreR(175, 65, 14),
  drive: 1.0, brakeBiasF: 0.65, caF: 88000, caR: 84000, mu: 1.34,
  curve: realCurve({ idle: 950, low: 0.45, nm: 150, nmFrom: 4000, nmTo: 5000,
    kw: 90, kwAt: 6500, redline: 7500 }),
  redline: 7500, upshiftRpm: 7200, downshiftRpm: 3500, idleRpm: 950,
  gears: [3.5, 2.1, 1.5, 1.15, 0.92], finalDrive: 5.0, dragC: dragOf(0.35, 1.8),
  susF: 1.1, susZ: 0.45,
  // white, the works cars' red (the second colour) and blue (the third)
  paint: '#f0f0ea', trim: '#c8342a', glass: '#2a2f38', rim: '#f0f0ea',
};

// Opel / Vauxhall Adam R2 (opelpost, Opel press, autorai, auto-data): the 1.6 16v (A16XER-based)
// across the front, 140 kW (190 PS) at 7,750, 190 Nm at 6,200, a five-speed Sadev sequential and
// an LSD, FWD, 1,030 kg (the R2 minimum); the road Adam 3,698 x 1,720 mm, wheelbase 2,311, tracks
// 1,472 / 1,464; 15 in gravel rims. Conflicting: 136-140 kW (140, the maker's). EST: the 8,500
// limit, the torque's band, 195/65 R15, Cd 0.36 x 1.95 m^2, 63 / 37, the CG, the grip and
// springs; no aids. DERIVED: the five ratios (an R2's typical spread) and the final drive for the
// R2's ~190 km/h (tools/carstats.mjs).
// MEASURED (tools/carstats.mjs): 188 km/h, 0-100 6.5 s.
const ADUMB: RosterRow = {
  id: 'adumb-r2', name: 'Vaxhaul Adumb R2', kind: 'adumb', cls: 'rally',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.17, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1030, lf: 0.855, lr: 1.456, len: 3.698, wid: 1.72, trackWidth: 1.468,
  tyreWidth: 0.195, wheelR: tyreR(195, 65, 15),
  drive: 1.0, brakeBiasF: 0.65, caF: 95000, caR: 88000, mu: 1.4,
  curve: realCurve({ idle: 1200, low: 0.5, nm: 190, nmFrom: 5500, nmTo: 6200,
    kw: 140, kwAt: 7750, redline: 8500 }),
  redline: 8500, upshiftRpm: 8200, downshiftRpm: 4800, idleRpm: 1200,
  gears: [3.0, 2.15, 1.65, 1.33, 1.1], finalDrive: 4.9, dragC: dragOf(0.36, 1.95),
  susF: 1.15, susZ: 0.44,
  // ADAC yellow, a black roof (the second colour) and black details (the third)
  paint: '#f2c81e', trim: '#16181d', glass: '#2a2f38', rim: '#16181d',
};

// Peugeot 208 Rally4 (Stellantis, RallySport Magazine): the 1,199 cc PureTech three, turbo,
// across the front, 153 kW (208 hp) at 5,450, 290 Nm at 3,000, a five-speed Sadev sequential and
// an LSD, FWD, 1,080 kg (the minimum), the road 208 II's 4,055 x 1,745-1,765 mm, wheelbase 2,540,
// tracks 1,500; gravel 17/65-15 on 6x15. Conflicting: 153-156 kW (153). EST: the 6,800 limit, the
// torque's band (3,000-4,500), 175/70 R15 (its ~625 mm), Cd 0.36 x 2.0 m^2, 62 / 38, the CG, the
// turbo's spool (no anti-lag), the grip and springs; no aids. DERIVED: the five ratios (the
// Adam R2's) and the final drive for ~190 km/h (tools/carstats.mjs).
// MEASURED (tools/carstats.mjs): 189 km/h, 0-100 5.8 s.
const PUGOAT208: RosterRow = {
  id: 'pugoat-208r4', name: 'Pugoat 208 Rally4', kind: 'pugoat208', cls: 'rally',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.17, cyl: 3,
  aids: { abs: false, tcs: false },
  mass: 1080, lf: 0.965, lr: 1.575, len: 4.055, wid: 1.765, trackWidth: 1.5,
  tyreWidth: 0.175, wheelR: tyreR(175, 70, 15),
  drive: 1.0, brakeBiasF: 0.65, caF: 100000, caR: 92000, mu: 1.42,
  curve: realCurve({ idle: 1100, low: 0.6, nm: 290, nmFrom: 3000, nmTo: 4500,
    kw: 153, kwAt: 5450, redline: 6800 }),
  redline: 6800, upshiftRpm: 6500, downshiftRpm: 3000, idleRpm: 1100,
  gears: [3.0, 2.15, 1.65, 1.33, 1.1], finalDrive: 3.85, dragC: dragOf(0.36, 2.0),
  susF: 1.15, susZ: 0.44,
  // Peugeot Sport: black, a dark grey roof (the second colour), the green-yellow (the third)
  paint: '#1c1d22', trim: '#5a5f68', glass: '#2a2f38', rim: '#16181d',
};

// Suzuki Swift S1600, JWRC (suzuki-cup.at): the 1,598.5 cc 16v four across the front (81.0 x 77.5,
// 12.9:1), 160 kW (218 hp) at 8,750, 186 Nm at 7,250, a six-speed sequential, FWD, 1,000 kg
// without crew and fuel, 3,695 x 1,805 mm, wheelbase 2,390, tracks 1,596 / 1,590, gravel 195/70
// R15 on 15x6. EST: the 9,300 limit, the torque's band, Cd 0.38 x 1.9 m^2, 62 / 38, the CG, the
// grip and springs (the Saxo kit car's); no aids. DERIVED: the six ratios (the Saxo kit car's, the
// class's typical) and the final drive for the S1600's ~195 km/h (tools/carstats.mjs).
// MEASURED (tools/carstats.mjs): 194 km/h, 0-100 6.2 s.
const SWIFF: RosterRow = {
  id: 'swiff-s1600', name: 'Suzooki Swiff S1600', kind: 'swiff', cls: 'rally',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.48, rideH: 0.16, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1000, lf: 0.908, lr: 1.482, len: 3.695, wid: 1.805, trackWidth: 1.593,
  tyreWidth: 0.195, wheelR: tyreR(195, 70, 15),
  drive: 1.0, brakeBiasF: 0.65, caF: 100000, caR: 90000, mu: 1.43,
  curve: realCurve({ idle: 1300, low: 0.45, nm: 186, nmFrom: 6500, nmTo: 7250,
    kw: 160, kwAt: 8750, redline: 9300 }),
  redline: 9300, upshiftRpm: 9000, downshiftRpm: 5500, idleRpm: 1300,
  gears: [3.0, 2.2, 1.75, 1.45, 1.22, 1.05], finalDrive: 5.6, dragC: dragOf(0.38, 1.9),
  susF: 1.15, susZ: 0.44,
  // Suzuki Sport: white, blue on the roof and flanks (the second colour), yellow (the third)
  paint: '#f0f0ea', trim: '#1d3f9a', glass: '#2a2f38', rim: '#f0f0ea',
};

// Ford Puma S1600 (2000-02; racing-puma.co.uk, tech-racingcars): the 1596 cc Zetec-SE 16v across
// the front, 149 kW (200 bhp) at 9,000, a six-speed Hewland sequential, FWD with a viscous LSD,
// 3,984 x 1,802 mm, wheelbase 2,446. Conflicting: the weight (880 kg one sheet, 900-950 another,
// the S1600 rule's 980 - taken). EST: the torque (185 Nm at 7,500-8,000), the 9,500 limit, the
// ratios and final drive (the Saxo kit car's), 195/65 R15 gravel tyres (~630 mm), Cd 0.38 x 1.9
// m^2, 62 / 38, the track, the CG, the tyres' grip and stiffness and the springs (the Saxo kit
// car's); no aids.
// DERIVED (tools/carstats.mjs): the final drive 5.4 for the S1600 class's ~195 km/h - 199 km/h,
// 0-100 6.3 s.
const PUMAH: RosterRow = {
  id: 'pumah-s1600', name: 'Fjord Pumah S1600', kind: 'pumah', cls: 'rally',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.48, rideH: 0.16, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 980, lf: 0.929, lr: 1.517, len: 3.984, wid: 1.802, trackWidth: 1.62,
  tyreWidth: 0.195, wheelR: tyreR(195, 65, 15),
  drive: 1.0, brakeBiasF: 0.65, caF: 100000, caR: 90000, mu: 1.43,
  curve: realCurve({ idle: 1300, low: 0.45, nm: 185, nmFrom: 7500, nmTo: 8000,
    kw: 149, kwAt: 9000, redline: 9500 }),
  redline: 9500, upshiftRpm: 9200, downshiftRpm: 5500, idleRpm: 1300,
  gears: [3.0, 2.2, 1.75, 1.45, 1.22, 1.05], finalDrive: 5.4, dragC: dragOf(0.38, 1.9),
  susF: 1.15, susZ: 0.44,
  // white, Ford blue on the roof and the flanks' stripe (the second colour), black details
  paint: '#f0f0ea', trim: '#1d3f9a', glass: '#2a2f38', rim: '#f0f0ea',
};

// Renault Megane Maxi (1996-99; fr.wikipedia, diariomotor, all-andorra): the F7R 1,995 cc 16v
// across the front (Sodemo), 209 kW (285 hp), 260 Nm, "nearly 10,000 rpm", a sequential box (six on
// some, seven on others), FWD, 960 kg, 3,952 x 1,823 mm (a fan sheet's wheelbase 2,470); 240 km/h.
// Conflicting: 275-300 hp (285), the power's rpm (8,200-8,400: 8,300). EST: the torque's band
// (6,500-7,000), the 9,000 limit, six ratios and the final drive, 205/65 R15 gravel tyres, Cd 0.36
// x 1.95 m^2, 62 / 38, the track, the CG, the grip and springs (the 306 Maxi's); no aids.
// DERIVED (tools/carstats.mjs): the final drive 4.3 for its published 240 km/h - 240 km/h, 0-100
// 4.7 s.
const MEGGARN: RosterRow = {
  id: 'meggarn-maxi', name: 'Renolt Meggarn Maxi', kind: 'meggarn', cls: 'rally',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.48, rideH: 0.16, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 960, lf: 0.939, lr: 1.531, len: 3.952, wid: 1.823, trackWidth: 1.64,
  tyreWidth: 0.205, wheelR: tyreR(205, 65, 15),
  drive: 1.0, brakeBiasF: 0.65, caF: 109440, caR: 96000, mu: 1.43,
  curve: realCurve({ idle: 1200, low: 0.5, nm: 260, nmFrom: 6500, nmTo: 7000,
    kw: 209, kwAt: 8300, redline: 9000 }),
  redline: 9000, upshiftRpm: 8700, downshiftRpm: 5000, idleRpm: 1200,
  gears: [3.0, 2.2, 1.75, 1.45, 1.22, 1.05], finalDrive: 4.3, dragC: dragOf(0.36, 1.95),
  susF: 1.15, susZ: 0.44,
  // Diac yellow, a blue roof and band (the second colour), white details (the third)
  paint: '#f2c81e', trim: '#1d3f9a', glass: '#2a2f38', rim: '#f0f0ea',
};

// Hyundai Coupe Kit / Evo 2 (1998-2000; tech-racingcars, the AA's road test 05/1999): the Beta
// G4GF 1,973 cc 16v across the front, 198 kW (265 hp) at 7,700, 250 Nm at 7,100, a six-speed
// X-trac sequential, FWD, 950 kg (1,000 from 2000), 4,340 x 1,770 mm, wheelbase 2,475, tracks
// 1,465 / 1,450, 7x15-16 in rims. EST: the 8,500 limit, the torque's band, the ratios and final
// drive, 205/60 R15 gravel tyres, Cd 0.34 x 1.9 m^2 (the fastback), 62 / 38, the CG, the grip and
// springs (the 306 Maxi's); no aids.
// DERIVED (tools/carstats.mjs): the final drive 4.5 for the 2.0 kit cars' ~210 km/h - 212 km/h,
// 0-100 5.0 s.
const COUPAY: RosterRow = {
  id: 'coupay-kit', name: 'Hiyundai Coupay Kit', kind: 'coupay', cls: 'rally',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.47, rideH: 0.16, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 950, lf: 0.94, lr: 1.535, len: 4.34, wid: 1.77, trackWidth: 1.458,
  tyreWidth: 0.205, wheelR: tyreR(205, 60, 15),
  drive: 1.0, brakeBiasF: 0.65, caF: 109440, caR: 96000, mu: 1.43,
  curve: realCurve({ idle: 1200, low: 0.5, nm: 250, nmFrom: 6500, nmTo: 7100,
    kw: 198, kwAt: 7700, redline: 8500 }),
  redline: 8500, upshiftRpm: 8200, downshiftRpm: 4800, idleRpm: 1200,
  gears: [3.0, 2.2, 1.75, 1.45, 1.22, 1.05], finalDrive: 4.5, dragC: dragOf(0.34, 1.9),
  susF: 1.15, susZ: 0.44,
  // white, Hyundai blue on the roof and flanks (the second colour), Castrol green (the third)
  paint: '#f0f0ea', trim: '#123a7a', glass: '#2a2f38', rim: '#f0f0ea',
};

// Skoda Fabia R5 (2015-19; skoda-motorsport, diariomotor): the EA888-based 1,620 cc turbo across
// the front with its 32 mm restrictor, 210 kW at 4,900, 420 Nm at 4,750, the 7,500 limit, a five-
// speed sequential, four-wheel drive with front and rear LSDs and no centre diff (~50 / 50), 1,230
// kg (the minimum), 3,994 x 1,820 mm, gravel 7x15 in; ~200 km/h. Conflicting: 205 / 210 kW (210).
// EST: the wheelbase (2,470, the road Fabia III's), the track (1.60), the torque's band, the ratios
// and final drive, 205/65 R15, Cd 0.42 x 2.0 m^2 (the wing), 58 / 42, the CG, the turbo's spool
// (physics/turbo.ts: anti-lag), the grip and springs; no aids. The drive 0.45 (a fixed split rides
// a little rear-ward under power: EST).
// DERIVED (tools/carstats.mjs): the final drive 4.1 for its ~200 km/h - 199 km/h, 0-100 3.9 s.
const FLABIA: RosterRow = {
  id: 'flabia-r5', name: 'Skode Flabia R5', kind: 'flabia', cls: 'rally',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.17, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1230, lf: 1.037, lr: 1.433, len: 3.994, wid: 1.82, trackWidth: 1.6,
  tyreWidth: 0.205, wheelR: tyreR(205, 65, 15),
  drive: 0.45, brakeBiasF: 0.62, caF: 110000, caR: 112000, mu: 1.43,
  curve: realCurve({ idle: 1500, low: 0.55, nm: 420, nmFrom: 3500, nmTo: 4750,
    kw: 210, kwAt: 4900, redline: 7500 }),
  redline: 7500, upshiftRpm: 7000, downshiftRpm: 4000, idleRpm: 1500,
  gears: [2.85, 2.06, 1.62, 1.33, 1.13], finalDrive: 4.1, dragC: dragOf(0.42, 2.0),
  susF: 1.15, susZ: 0.44,
  // white, Skoda green on the roof and the flanks (the second colour), black details (the third)
  paint: '#f0f0ea', trim: '#4ba82e', glass: '#2a2f38', rim: '#f0f0ea',
};

// Lancia Delta HF Integrale Evoluzione, Group A (1992; tech-racingcars, ultimatecarpage): the
// 1,995 cc 16v across the front, a Garrett turbo and intercooler on its restrictor, 246 kW (330
// bhp) at 7,000, 535 Nm at 4,000, a six-speed ZF / Abarth box 3.182 2.286 1.706 1.350 1.130 0.960,
// final 4.272 (1993), four-wheel drive (centre epicyclic + viscous, Torsen rear: up to 40 / 60),
// 1,100 kg, 3,900 x 1,770 mm, wheelbase 2,480, tracks 1,575 / 1,565, gravel 185/660-16.
// Conflicting: 300-365 bhp (330). EST: the 7,500 limit, the torque's band, 185/70 R16 (its 660
// mm), Cd 0.40 x 1.95 m^2, 60 / 40, the CG, the turbo's spool (anti-lag), the grip and springs;
// no aids. The drive 0.4 (the 40 / 60 split).
// MEASURED (tools/carstats.mjs, its sourced ratios): 229 km/h, 0-100 3.6 s.
const DELTA: RosterRow = {
  id: 'delta-integrale', name: 'Lunchia Delta Intergrill', kind: 'delta', cls: 'rally',
  rimIn: 16,   // its real rim, inches (what tyres fit)
  cg: 0.52, rideH: 0.17, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1100, lf: 0.992, lr: 1.488, len: 3.9, wid: 1.77, trackWidth: 1.57,
  tyreWidth: 0.185, wheelR: tyreR(185, 70, 16),
  drive: 0.4, brakeBiasF: 0.62, caF: 100000, caR: 104000, mu: 1.4,
  curve: realCurve({ idle: 1200, low: 0.45, nm: 535, nmFrom: 4000, nmTo: 4500,
    kw: 246, kwAt: 7000, redline: 7500 }),
  redline: 7500, upshiftRpm: 7200, downshiftRpm: 4000, idleRpm: 1200,
  gears: [3.182, 2.286, 1.706, 1.35, 1.13, 0.96], finalDrive: 4.272, dragC: dragOf(0.4, 1.95),
  susF: 1.15, susZ: 0.44,
  // Martini: white, the dark blue band (the second colour), the red stripe (the third)
  paint: '#f0f0ea', trim: '#1b2f6b', glass: '#2a2f38', rim: '#f0f0ea',
};

// Lancia 037 Rally, Evo 2 (1984; Wikipedia, lanciarally037.com): the 2,111 cc 16v four along the
// car behind the seats, the Abarth Volumex Roots supercharger (1.0 bar, water injection), ~239 kW
// (310-325 bhp) at 8,000, 333 Nm at 5,500, a ZF five-speed 2.417 1.611 1.136 0.846 0.704, final
// 5.25, RWD with a 40 % ZF-Abarth diff, 960-980 kg, 3,915 x 1,850 mm, wheelbase 2,440, tracks
// 1,508 / 1,490, tarmac 205/50 R15 front, 265/40 R18 rear; ~175 km/h on the standard ratios.
// Conflicting: the ratios (another sheet's 1.875-1.000), the wheelbase (2,240 once: a misprint).
// EST: 970 kg, the 8,500 limit, the torque's band, Cd 0.38 x 1.8 m^2, 40 / 60, the CG, the grip
// and springs; no aids. Supercharged: no turbo lag.
// The ratios: lanciarally037.com's close set (1.875-1.000), the one its ~175 km/h goes with
// (the Wikipedia set, 2.417-0.704 on 5.25, gave 277 km/h here); DERIVED (tools/carstats.mjs):
// the final drive 6.1 for that 175 - 177 km/h, 0-100 3.8 s.
const L037: RosterRow = {
  id: 'lunchia-037', name: 'Lunchia 037', kind: 'l037', cls: 'rally',
  rimIn: 18,   // its real rim, inches (what tyres fit)
  cg: 0.45, rideH: 0.14, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 970, lf: 1.464, lr: 0.976, len: 3.915, wid: 1.85, trackWidth: 1.5,
  tyreWidth: 0.265, wheelR: tyreR(265, 40, 18),
  drive: 0.0, brakeBiasF: 0.56, caF: 95000, caR: 115000, mu: 1.42,
  curve: realCurve({ idle: 1200, low: 0.55, nm: 333, nmFrom: 5000, nmTo: 5500,
    kw: 239, kwAt: 8000, redline: 8500 }),
  redline: 8500, upshiftRpm: 8200, downshiftRpm: 4500, idleRpm: 1200,
  gears: [1.875, 1.555, 1.3, 1.125, 1.0], finalDrive: 6.1, dragC: dragOf(0.38, 1.8),
  susF: 1.15, susZ: 0.44,
  // Martini: white, the dark blue band (the second colour), the red stripe (the third)
  paint: '#f0f0ea', trim: '#1b2f6b', glass: '#2a2f38', rim: '#f0f0ea',
};

/** Batch 3's rally rows, all of them (?roadversions: carlevels.ts anchors the road cars'
 * climb). */
export const BATCH3_RALLY: RosterRow[] = [SIXCENTO, SHARADE, ADUMB, PUGOAT208, SWIFF, PUMAH,
  MEGGARN, COUPAY, FLABIA, DELTA, L037];

/** Batch 3's cars in the roster, each behind its own switch, in the list's order (?roadversions:
 * each its road version). */
export const BATCH3_CARS: RosterRow[] = [
  ...(FIX.sixcento ? [SIXCENTO] : []), ...(FIX.sharade ? [SHARADE] : []),
  ...(FIX.adumb ? [ADUMB] : []), ...(FIX.pugoat208 ? [PUGOAT208] : []),
  ...(FIX.swiff ? [SWIFF] : []),
  ...(FIX.pumah ? [PUMAH] : []), ...(FIX.meggarn ? [MEGGARN] : []),
  ...(FIX.coupay ? [COUPAY] : []), ...(FIX.flabia ? [FLABIA] : []),
  ...(FIX.delta ? [DELTA] : []), ...(FIX.lunchia037 ? [L037] : []),
].map(roadOr);
