// newcars33.ts - CAR BATCH 19 CHUNK 6's RALLY ROWS (docs/specs/batch19-plan.md 3.2, 3.3): eight
// race versions of the thin local-rally classes, each a race version of a road car
// (raceversions.ts key '<road id>:<series>'): five Rally4 / R2 / R3 cars of rally / Rally4 / R2
// (the Clio and Corsa Rally4 and the Abarth 500 R3T on new road twins, roadrows33.ts; the 208 R2
// and DeeEss3 R3T on roster road cars) and three Super 1600 kit cars of rally / Kit car 1.5-1.6 L
// (the Clio on a new road twin, the Corsa and Punto on roster road cars). One car, one id: the
// road row in the roster and this race row reached by levels (carlevels.ts rallyLevels,
// rallyBuildSpec) into the class. READ = a figure taken from a page opened for this chunk;
// RECALL = general knowledge; EST = an estimate, as each row says. The names are the register's
// (approved 12-22). Left out of the plan's chunk (no real car of that form found): the Fiesta
// S1600 (its S1600 name is a 2010 road special; the rally Fiesta of the time is another body) and
// the Fabia S1600.
import type { RosterRow } from './cars.ts';
import { rallyRow } from './newcars31.ts';
import { roadOr } from './roadrows.ts';

// the six-speed sequential the Super 1600 kit cars share (the Swift S1600's, the class's typical)
const KIT_SIX = [3.0, 2.2, 1.75, 1.45, 1.22, 1.05];
// the Rally4 / R3T six-speed sequentials (EST, the kit cars' set a little taller in first)
const SEQUENTIAL_SIX = [2.9, 2.1, 1.65, 1.35, 1.15, 1.0];
// the R2 five-speed sequential (the Adam R2's ratios, EST)
const SEQUENTIAL_FIVE = [3.0, 2.15, 1.65, 1.33, 1.1];

// Renault Clio Rally4 (2019-, READ: the maker's brochure and a spec database - the 1.3 turbo
// four, 215 bhp (160 kW), 350 Nm, a six-speed sequential, FWD, 1,080 kg, 4,050 mm, wheelbase
// 2,579, a 6,500 limit): the road car is the new Cleo 1.3 TCe. EST: the power's 5,500 rpm, the
// torque's band (2,800-3,800: 350 Nm there is 147 kW), the width on its flares (1.82 m), the
// 1.52 track, 195/65 R15 gravel tyres, the ratios and a final drive for ~188 km/h, Cd 0.33 x 2.0
// m^2, 62 / 38, the grip.
const CLEO5_RALLY4: RosterRow = rallyRow({
  maker: 'renolt', id: 'renolt-cleo5', name: 'Renolt Cleo Rally4', kind: 'cleo5', cyl: 4,
  mass: 1080, wheelbase: 2.579, frontWeight: 0.62, len: 4.05, wid: 1.82, trackWidth: 1.52,
  tyre: [195, 65, 15], kw: 160, kwAt: 5800, nm: 350, nmFrom: 2800, nmTo: 3800, idle: 1200,
  redline: 6500, gears: SEQUENTIAL_SIX, finalDrive: 3.95, cd: 0.33, area: 2.0, mu: 1.4,
  paint: '#f0f0ea', trim: '#e07b1a', rim: '#16181d',
});

// Opel Corsa Rally4 (2020-, READ: the maker's sheet, a Wikipedia mirror and a trade listing - the
// EB2 1,199 cc three-cylinder turbo, 212 hp (158 kW), 290 Nm, FWD, 1,080 kg minimum, wheelbase
// 2,550): the road car is the new Coarsa 1.2 Turbo (4,060 x 1,765 mm). EST: the power's 5,500
// rpm and the 6,500 limit, the torque's band (3,000-4,300), the five-speed sequential (the maker's
// sheet names none), the width on its flares (1.80 m), the 1.50 track, 195/65 R15 gravel tyres, a
// final drive for ~188 km/h, Cd 0.33 x 2.0 m^2, 62 / 38, the grip.
const COARSAF_RALLY4: RosterRow = rallyRow({
  maker: 'vaxhaul', id: 'coarsa-f', name: 'Vaxhaul Coarsa Rally4', kind: 'coarsaf', cyl: 3,
  mass: 1080, wheelbase: 2.55, frontWeight: 0.62, len: 4.06, wid: 1.8, trackWidth: 1.5,
  tyre: [195, 65, 15], kw: 158, kwAt: 5800, nm: 290, nmFrom: 3000, nmTo: 4300, idle: 1200,
  redline: 6500, gears: SEQUENTIAL_FIVE, finalDrive: 3.64, cd: 0.33, area: 2.0, mu: 1.4,
  paint: '#f0f0ea', trim: '#2b6cb8', rim: '#16181d',
});

// Peugeot 208 R2 (208 I, 2012-, READ: Autoblog, CarAdvice and a spec sheet - the 1.6 VTi 16v NA
// four with new cams and exhaust, 185 bhp (138 kW) at 7,000, 190 Nm, a five-speed sequential, FWD,
// 1,029 kg (one source), 64 / 36): the road car is the roster's 208 GTi (the 208 I: 3,962 x 1,739
// mm, wheelbase 2,538). EST: the 7,800 limit, the torque's band (5,000-6,000), the width on its
// flares (1.76 m), the 1.50 track, 195/65 R15 gravel tyres, a 4.46 final drive for ~185 km/h, Cd
// 0.32 x 1.95 m^2, the grip.
const GTI208_R2: RosterRow = rallyRow({
  maker: 'pugoat', id: 'pugoat-208gti:rally', name: 'Pugoat 208 R2', kind: 'gti208', cyl: 4,
  mass: 1029, wheelbase: 2.538, frontWeight: 0.64, len: 3.962, wid: 1.76, trackWidth: 1.5,
  tyre: [195, 65, 15], kw: 138, kwAt: 7000, nm: 190, nmFrom: 5000, nmTo: 6000, idle: 1200,
  redline: 7800, gears: SEQUENTIAL_FIVE, finalDrive: 4.46, cd: 0.32, area: 1.95, mu: 1.4,
  paint: '#f0f0ea', trim: '#c8102e', rim: '#16181d',
});

// Citroen DS3 R3T (2010-, READ: a spec sheet - the 1,598 cc THP turbo four, 210 bhp (157 kW) at
// 4,750-5,100, 350 Nm at 3,000, a six-speed sequential, FWD, 1,230 kg minimum, 3,948 x 1,715 mm,
// wheelbase 2,465, tracks 1,520 / 1,490, 64 / 36): the road car is the roster's DeeEss3 Racing.
// EST: the power's 4,900 rpm, the 6,500 limit, the torque's band (3,000-4,000), the width on its
// flares (1.74 m), 205/65 R15 gravel tyres, a final drive for ~185 km/h, Cd 0.36 x 2.0 m^2, the
// grip.
const DS3_R3T: RosterRow = rallyRow({
  maker: 'citrone', id: 'citrone-ds3rx:rally', name: 'Citrone DeeEss3 R3', kind: 'ds3rx', cyl: 4,
  mass: 1230, wheelbase: 2.465, frontWeight: 0.64, len: 3.948, wid: 1.74, trackWidth: 1.52,
  tyre: [205, 65, 15], kw: 157, kwAt: 4900, nm: 350, nmFrom: 3000, nmTo: 4000, idle: 1200,
  redline: 5600, gears: SEQUENTIAL_SIX, finalDrive: 3.5, cd: 0.36, area: 2.0, mu: 1.4,
  paint: '#f0f0ea', trim: '#c8102e', rim: '#16181d',
});

// Abarth 500 R3T (2009-, READ: Autocar, Car and a spec sheet - the 1,368 cc T-Jet turbo four, 180
// bhp (132 kW) at 5,500, 300 Nm at 3,000, a six-speed sequential, FWD, 1,080 kg minimum, 3,657 x
// 1,627 mm, wheelbase 2,300): the road car is the new Fyat 500 Abarth. EST: the 6,500 limit, the
// torque's band (3,000-4,000), the width on its flares (1.68 m), the 1.43 track, 195/65 R15
// gravel tyres, a final drive for ~175 km/h, Cd 0.36 x 1.9 m^2, 62 / 38, the grip.
const ABARTH500_R3T: RosterRow = rallyRow({
  maker: 'fyat', id: 'fyat-500abarth', name: 'Fyat 500 Abarth R3T', kind: 'abarth500', cyl: 4,
  mass: 1080, wheelbase: 2.3, frontWeight: 0.62, len: 3.657, wid: 1.68, trackWidth: 1.43,
  tyre: [195, 65, 15], kw: 132, kwAt: 5500, nm: 300, nmFrom: 3000, nmTo: 4000, idle: 1200,
  redline: 6200, gears: SEQUENTIAL_SIX, finalDrive: 3.9, cd: 0.36, area: 1.9, mu: 1.4,
  paint: '#f0f0ea', trim: '#c8102e', rim: '#16181d',
});

// Renault Clio S1600 (Clio II, 2002-05, READ: a 2004 Renault sheet as quoted and a club forum -
// the 1,598 cc 16v four, 220 hp (162 kW) at 8,750, 200 Nm at 7,750, ~1,000 kg without the
// driver; the S1600 rule's 980 kg floor): the road car is the new Cleo 1.6 16V (the roster's Cleo
// 1.2 RN is the Clio I, another body). EST: the 9,300 limit, the torque's band (6,500-7,750), the
// width on its flares (1.76 m), the 1.55 track, 195/65 R15 gravel tyres, the Swift S1600's
// six-speed and a final drive for ~195 km/h, Cd 0.36 x 1.9 m^2, 62 / 38, the grip.
const CLEO2_S1600: RosterRow = rallyRow({
  maker: 'renolt', id: 'renolt-cleo2', name: 'Renolt Cleo S1600', kind: 'cleo2', cyl: 4,
  mass: 1000, wheelbase: 2.472, frontWeight: 0.62, len: 3.773, wid: 1.76, trackWidth: 1.55,
  tyre: [195, 65, 15], kw: 162, kwAt: 8750, nm: 200, nmFrom: 6500, nmTo: 7750, idle: 1300,
  redline: 9300, gears: KIT_SIX, finalDrive: 5.4, cd: 0.36, area: 1.9, mu: 1.43,
  paint: '#f0f0ea', trim: '#f2c81e', rim: '#16181d',
});

// Opel Corsa S1600 (Corsa C, 2002-05, READ: only that the car existed - the eWRC car list and the
// S1600 rule: 1,640 cc NA four, 980 kg floor, 230 hp ceiling; no sheet found, so every figure of
// the row is the existing Corsa S1600 rallycross row's EST): the 1.6 16v, 150 kW at 8,000, 175
// Nm at 6,500-7,500, the 8,800 limit, 1,000 kg, 3,817 x 1.76 m, wheelbase 2,491, the 1.54
// track. EST: 195/65 R15 gravel tyres (the class's), the Swift S1600's six-speed and a final drive
// for ~190 km/h, Cd 0.36 x 1.9 m^2, 62 / 38.
const COARSA_S1600: RosterRow = rallyRow({
  maker: 'vaxhaul', id: 'coarsa-c:kit', name: 'Vaxhaul Coarsa S1600 Rally', kind: 'coarsa',
  cyl: 4, mass: 1000, wheelbase: 2.491, frontWeight: 0.62, len: 3.817, wid: 1.76,
  trackWidth: 1.54, tyre: [195, 65, 15], kw: 150, kwAt: 8000, nm: 175, nmFrom: 6500,
  nmTo: 7500, idle: 1300, redline: 8800, gears: KIT_SIX, finalDrive: 5.1, cd: 0.36, area: 1.9,
  mu: 1.43, paint: '#f0f0ea', trim: '#c8102e', rim: '#16181d',
});

// Fiat Punto S1600 (Punto II, 2001-05, READ: the maker's sheet and the FIA form - the 1,597 cc
// 16v NA four from the 1.8 HGT's block, 215 bhp (158 kW) at 8,250, 190 Nm, a six-speed
// sequential, FWD, 1,000 kg, 3,800 x 1,782 mm, wheelbase 2,460, the same car as the rallycross
// row): the road car is the roster's Puntoh HGT. EST: the torque's band (6,500-7,300), the 9,000
// limit, the 1.58 track, 195/65 R15 gravel tyres (the class's), a final drive for ~195 km/h, Cd
// 0.38 x 1.95 m^2, 62 / 38, the grip.
const PUNTOS16_KIT: RosterRow = rallyRow({
  maker: 'fyat', id: 'fyat-puntos16:kit', name: 'Fyat Puntoh S1600 Rally', kind: 'puntos16',
  cyl: 4, mass: 1000, wheelbase: 2.46, frontWeight: 0.6, len: 3.8, wid: 1.782, trackWidth: 1.58,
  tyre: [195, 65, 15], kw: 158, kwAt: 8250, nm: 188, nmFrom: 6500, nmTo: 7300, idle: 1300,
  redline: 9000, gears: KIT_SIX, finalDrive: 5.2, cd: 0.38, area: 1.95, mu: 1.43,
  paint: '#f2f2ee', trim: '#1f6a3a', rim: '#16181d',
});

/** Batch 19 chunk 6's rally rows, all of them (carlevels.ts rallyRowOf reads a version's). */
export const BATCH19B_RALLY: RosterRow[] = [CLEO5_RALLY4, COARSAF_RALLY4, GTI208_R2, DS3_R3T,
  ABARTH500_R3T, CLEO2_S1600, COARSA_S1600, PUNTOS16_KIT];

/** The four new road twins in the roster: each its road version (roadrows33.ts). */
export const BATCH19B_RALLY_PAIR_CARS: RosterRow[] = [CLEO5_RALLY4, COARSAF_RALLY4,
  ABARTH500_R3T, CLEO2_S1600].map(roadOr);
