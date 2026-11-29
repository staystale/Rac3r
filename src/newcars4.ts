// newcars4.ts - CAR BATCH 3, RALLY (owner-approved 11-29, the names from the class plan's tables):
// the rally classes' padding - kit cars, Super 1600s, R2 / Rally4, R5 and the Group A and B
// legends - each its real specs and its own crash parts, each behind its own switch until passed.
// Rally cars: no traffic share. ONE CAR, MANY SPECS: none repeats a roster model (the 205 T16 and
// the Escort Cosworth were dropped for that). The interim subclasses (until the new classes):
// 1L, 2L, 2L+, Group B. Figures: tools/lib/realfigures.mjs; [E] in a comment is an estimate.
import { FIX } from './core/fixes.ts';
import type { RosterRow } from './cars.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';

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
  id: 'pumah-s1600', name: 'Fjord Pumah S1600', kind: 'pumah', cls: 'rally', sub: '2L',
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
  id: 'meggarn-maxi', name: 'Renolt Meggarn Maxi', kind: 'meggarn', cls: 'rally', sub: '2L',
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
  id: 'coupay-kit', name: 'Hiyundai Coupay Kit', kind: 'coupay', cls: 'rally', sub: '2L',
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
  id: 'flabia-r5', name: 'Skode Flabia R5', kind: 'flabia', cls: 'rally', sub: '2L+',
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
  id: 'delta-integrale', name: 'Lunchia Delta Intergrill', kind: 'delta', cls: 'rally', sub: '2L+',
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
  id: 'lunchia-037', name: 'Lunchia 037', kind: 'l037', cls: 'rally', sub: 'Group B',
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

/** Batch 3's cars in the roster, each behind its own switch, in the list's order. */
export const BATCH3_CARS: RosterRow[] = [
  ...(FIX.pumah ? [PUMAH] : []), ...(FIX.meggarn ? [MEGGARN] : []),
  ...(FIX.coupay ? [COUPAY] : []), ...(FIX.flabia ? [FLABIA] : []),
  ...(FIX.delta ? [DELTA] : []), ...(FIX.lunchia037 ? [L037] : []),
];
