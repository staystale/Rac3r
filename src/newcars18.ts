// newcars18.ts - CAR BATCH 13, THE PLAIN ROAD CARS (the pairs are newcars19.ts): the Seat Leeon 2.0
// TSI (the Leon Cupra 290) and the Hiyundai i30 N Fastback in the Hatch over 2.0 L, the
// Mershady-AMG
// GT S, the Aston Martyr Vantage and the MacLaren 720S in the Supercar class, the Mershady 190E
// 2.5-16 Evo II (the Saloon over 2.0 L) and the Renolt Cinq Turbo 2. Their GT3 / BTCC versions
// are a later job (no series gate exists). Not built: the Fjord RS200 (the roster has it), the
// Renolt Cleo V (another Clio) and the Subaroo 22B (another Impreza). Each behind its own switch
// (core/fixes.ts) until the owner passes it; every one in the UK traffic at its licensed share
// (SHARE_PER_CAR; the Cinq Turbo 2's count is an EST). The figures are published ones where a
// page gave them (each row's comment names it); every number marked EST is a guess and says why.
// The names are PROPOSED (NOTES.md register).
import type { RosterRow } from './cars.ts';
import { FIX } from './core/fixes.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';

// a share of the traffic for each licensed car: the Fiester's 0.46 for its 1,270,805
const SHARE_PER_CAR = 0.46 / 1270805;

// SEAT Leon Cupra 290 (5F, 2015-16, six-speed manual, FWD; auto-data.net Leon III Cupra 2.0 TSI
// 290hp, en.wikipedia.org/wiki/SEAT_Le%C3%B3n): the 1,984 cc EA888 turbo four across the nose, 213
// kW (290 PS) at 5,900-6,400 (6,100 taken) and 350 Nm at 1,700-5,800; 4,271 x 1,816 (1,975 with the
// mirrors) x 1,435 mm, wheelbase 2,631, track 1,536 / 1,510; 225/40 R18; 250 km/h limited, 0-100
// 5.9 s (the maker's claims). EST (no page had them): a kerb weight of 1,320 kg with 62 / 38,
// the 6,800 limit, the ratios (3.62 / 1.95 / 1.27 / 0.96 / 0.78 / 0.65) and the final drive (set
// for 250 km/h), Cd 0.32 x 2.2 m^2, the CG, the springs, ESP fitted. The page's 300 PS car is
// not this one.
const LEEON: RosterRow = {
  id: 'seat-leeon', name: 'Seat Leeon 2.0 TSI', kind: 'leeon', cls: 'road',
  rimIn: 18,   // its real rim, inches (what tyres fit)
  cg: 0.53, rideH: 0.12, cyl: 4,
  aids: { abs: true, tcs: true },
  mass: 1320, lf: 0.9998, lr: 1.6312, len: 4.271, wid: 1.816,
  trackWidth: 1.536, trackR: 1.51,
  tyreWidth: 0.225, wheelR: tyreR(225, 40, 18),
  drive: 1, brakeBiasF: 0.65, caF: 106000, caR: 87000, mu: 1.3,
  curve: realCurve({ idle: 800, low: 0.6, nm: 350, nmFrom: 1700, nmTo: 5800,
    kw: 213, kwAt: 6100, redline: 6800 }),
  redline: 6800, upshiftRpm: 6500, downshiftRpm: 3000, idleRpm: 800,
  gears: [3.62, 1.95, 1.27, 0.96, 0.78, 0.65], finalDrive: 3.83,
  dragC: dragOf(0.32, 2.2),
  susF: 1.5, susZ: 0.38,
  paint: '#b9bdc4', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Hyundai i30 Fastback N Performance (PD, 2018-, six-speed manual, FWD, the Fastback because it
// is the body that raced in the BTCC; en.wikipedia.org/wiki/Hyundai_i30_N, auto-data.net i30 III N
// Performance 275hp 30086 and Fastback 34461): the 1,999 cc turbo four across the nose, 202 kW (275
// PS) at 6,000 and 353 Nm at 1,500-4,700; 4,455 x 1,795 x 1,418 mm, wheelbase 2,650; 250 km/h,
// 0-100 6.1 s. The kerb weight (1,441-1,520 kg across the Fastback; auto-data) and the 1,573 /
// 1,564
// track (a Hyundai sheet seen only as a search snippet) are not from a full page. EST: a kerb
// weight
// of 1,480 kg with 62 / 38, the 235/35 R19 of the Performance pack, the 6,500 limit, the ratios
// (3.615 / 1.95 / 1.36 / 1.05 / 0.86 / 0.69) and the final drive (set for 250 km/h), Cd 0.30 x 2.2
// m^2, the CG, the springs, ESP fitted; the e-LSD is not modelled.
const I30N: RosterRow = {
  id: 'hiyundai-i30n', name: 'Hiyundai i30 N Fastback', kind: 'i30n', cls: 'road',
  rimIn: 19,   // its real rim, inches (what tyres fit)
  cg: 0.52, rideH: 0.12, cyl: 4,
  aids: { abs: true, tcs: true },
  mass: 1480, lf: 1.007, lr: 1.643, len: 4.455, wid: 1.795,
  trackWidth: 1.573, trackR: 1.564,
  tyreWidth: 0.235, wheelR: tyreR(235, 35, 19),
  drive: 1, brakeBiasF: 0.65, caF: 118000, caR: 98000, mu: 1.3,
  curve: realCurve({ idle: 800, low: 0.6, nm: 353, nmFrom: 1500, nmTo: 4700,
    kw: 202, kwAt: 6000, redline: 6500 }),
  redline: 6500, upshiftRpm: 6200, downshiftRpm: 3000, idleRpm: 800,
  gears: [3.615, 1.95, 1.36, 1.05, 0.86, 0.69], finalDrive: 3.61,
  dragC: dragOf(0.3, 2.2),
  susF: 1.5, susZ: 0.38,
  paint: '#2b6cb8', trim: '#16181d', glass: '#2a2f38', rim: '#2a2d34',
};

// Mercedes-AMG GT S (C190, 2015-, seven-speed dual-clutch, RWD;
// en.wikipedia.org/wiki/Mercedes-AMG_GT,
// auto-data.net GT S): the 3,982 cc V8 biturbo ahead of the cabin, 375 kW (510 PS) at 6,250 and
// 650 Nm at 1,750-4,750; kerb weight 1,554-1,645 kg across the range (the variant not given: 1,600
// taken, EST); 4,546 x 1,939 x 1,288 mm, wheelbase 2,630, track 1,680 / 1,651; 265/35 R19 front,
// 295/30 R20 rear (the 19-inch size taken, the rear drawn wider); 310 km/h, 0-100 3.8 s; the
// gear ratios 3.40 / 2.19 / 1.63 / 1.29 / 1.03 / 0.84 / 0.63 (MBUSA 2018 sheet, seen as a
// search snippet only). EST: the 47 / 53 weight split, the 7,000 limit, the final drive (set for
// 310 km/h), Cd 0.36 x 1.95 m^2, the CG, the grip, the springs, ABS and ESP fitted. The GT3 car
// has another engine (a 6.2 NA): not this row.
const AMGGT: RosterRow = {
  id: 'mershady-amggt', name: 'Mershady-AMG GT S', kind: 'amggt', cls: 'road',
  rimIn: 19,   // its real rim, inches (what tyres fit)
  cg: 0.45, rideH: 0.1, cyl: 8,
  aids: { abs: true, tcs: true },
  mass: 1600, lf: 1.3939, lr: 1.2361, len: 4.546, wid: 1.939,
  trackWidth: 1.68, trackR: 1.651,
  tyreWidth: 0.265, wheelR: tyreR(265, 35, 19),
  drive: 0, brakeBiasF: 0.6, caF: 128000, caR: 106000, mu: 1.5,
  curve: realCurve({ idle: 900, low: 0.5, nm: 650, nmFrom: 1750, nmTo: 4750,
    kw: 375, kwAt: 6250, redline: 7000 }),
  redline: 7000, upshiftRpm: 6700, downshiftRpm: 3500, idleRpm: 900,
  gears: [3.4, 2.19, 1.63, 1.29, 1.03, 0.84, 0.63], finalDrive: 3.43,
  dragC: dragOf(0.36, 1.95),
  susF: 1.9, susZ: 0.32,
  paint: '#8a9099', trim: '#16181d', glass: '#2a2f38', rim: '#2a2d34',
};

// Aston Martin Vantage (2018-, ZF eight-speed automatic, RWD with an electronic diff;
// en.wikipedia.org/wiki/Aston_Martin_Vantage_(2018), ultimatespecs.com Vantage 2019): the AMG 3,982
// cc V8 biturbo ahead of the cabin, 375 kW (510 PS) at 6,000 and 685 Nm at 2,000-5,000; 1,630 kg
// kerb (1,530 dry; the kerb taken, as the AMG GT's); 4,465 x 1,942 x 1,272 mm, wheelbase 2,704;
// 255/40 R20 front, 295/35 R20 rear; the final drive 2.93; 314 km/h, 0-100 3.6 s. EST (not on the
// pages): the 49 / 51 weight split, the track (1.66 / 1.62), the 7,000 limit, the ratios (the ZF
// 8HP's upper gears, 1.667 down to 0.667; 1st to 5th shortened to 3.4 / 2.4 / 1.8 / 1.45 / 1.15,
// which the maker's 3.6 s needs: the ZF set's 4.696 first measured 4.4 s), Cd 0.34 x 2.0 m^2,
// the CG, the grip, the springs, ABS and
// ESP fitted. The GT3 car (a 535 hp race build) is not this row.
const VANTAGE: RosterRow = {
  id: 'aston-vantage', name: 'Aston Martyr Vantage', kind: 'vantage', cls: 'road',
  rimIn: 20,   // its real rim, inches (what tyres fit)
  cg: 0.45, rideH: 0.1, cyl: 8,
  aids: { abs: true, tcs: true },
  mass: 1630, lf: 1.379, lr: 1.325, len: 4.465, wid: 1.942,
  trackWidth: 1.66, trackR: 1.62,
  tyreWidth: 0.255, wheelR: tyreR(255, 40, 20),
  drive: 0, brakeBiasF: 0.6, caF: 130000, caR: 108000, mu: 1.5,
  curve: realCurve({ idle: 900, low: 0.5, nm: 685, nmFrom: 2000, nmTo: 5000,
    kw: 375, kwAt: 6000, redline: 7000 }),
  redline: 7000, upshiftRpm: 6900, downshiftRpm: 3500, idleRpm: 900,
  gears: [3.4, 2.4, 1.8, 1.45, 1.15, 1, 0.84, 0.67], finalDrive: 2.93,
  dragC: dragOf(0.34, 2),
  susF: 1.9, susZ: 0.32,
  paint: '#2d5a3d', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// McLaren 720S (2017-, seven-speed dual-clutch, RWD; en.wikipedia.org/wiki/McLaren_720S): the
// 3,994 cc M840T V8 biturbo behind the seats, 530 kW (720 PS) at 7,500 and 770 Nm at 5,500; 1,419
// kg (the page does not say which); 4,544 x 1,196 mm (2,161 wide WITH the mirrors), wheelbase
// 2,670; 341 km/h, 0-100 ~2.9 s. EST (the page gave none): the 1.93 width without mirrors (the
// maker's figure, not on the page), the 1.64 / 1.60 track, 245/35 R19 front and 305/30 R20 rear
// (from memory), the torque's band (5,000-6,500), the 8,000 limit, the ratios, the final drive
// 4.13 (the 8,000 limit at 341 km/h in 7th), the grip 1.65 (a 100-0 of 30 m, as its road
// tests), the 42 / 58 split, Cd 0.33 x 1.9 m^2, the CG, the grip, the springs, ABS and
// ESP fitted. At 373 kW/t it is above the Supercar class's 289 top: kept in it, no class made.
const S720: RosterRow = {
  id: 'maclaren-720s', name: 'MacLaren 720S', kind: 's720', cls: 'road',
  rimIn: 19,   // its real rim, inches (what tyres fit)
  cg: 0.4, rideH: 0.09, cyl: 8,
  aids: { abs: true, tcs: true },
  mass: 1419, lf: 1.5486, lr: 1.1214, len: 4.544, wid: 1.93,
  trackWidth: 1.64, trackR: 1.6,
  tyreWidth: 0.245, wheelR: tyreR(245, 35, 19),
  drive: 0, brakeBiasF: 0.58, caF: 114000, caR: 94000, mu: 1.65,
  curve: realCurve({ idle: 1000, low: 0.45, nm: 770, nmFrom: 5000, nmTo: 6500,
    kw: 530, kwAt: 7500, redline: 8000 }),
  redline: 8000, upshiftRpm: 7700, downshiftRpm: 4500, idleRpm: 1000,
  gears: [3.9, 2.55, 1.85, 1.4, 1.1, 0.88, 0.7], finalDrive: 4.13,
  dragC: dragOf(0.33, 1.9),
  susF: 1.9, susZ: 0.32,
  paint: '#e8731a', trim: '#16181d', glass: '#2a2f38', rim: '#2a2d34',
};

// Mercedes-Benz 190 E 2.5-16 Evolution II (W201, 1990, 502 built, five-speed manual, RWD; sold
// already modified: the Evo II's body kit and wing, 17-inch wheels; mb190e16v.com/technics,
// ultimatespecs.com 190 E 2.5-16 Evolution II, en.wikipedia.org/wiki/Mercedes-Benz_W201): the 2,463
// cc 16-valve four, 173 kW (235 PS) at 7,200, 245 Nm at 5,000, a 7,700 limit; 1,340 kg; 4,540 x
// 1,720 x 1,342 mm, wheelbase 2,664; 245/40 ZR17; ratios 4.08 / 2.52 / 1.77 / 1.26 / 1.00 and the
// final drive 3.46; 250 km/h, 0-100 7.1 s; Cd 0.29. EST (not on the pages): the track (1.43),
// the torque's band, the 55 / 45 split, the 1.95 m^2, the CG and the springs; ABS was an option
// only: none here, no traction control. Its UK traffic count is the base 2.5-16's (47 licensed,
// 2022: the Evo II's own is 0-2).
const W190: RosterRow = {
  id: 'mershady-190e', name: 'Mershady 190E 2.5-16 Evo II', kind: 'w190', cls: 'road',
  rimIn: 17,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.11, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1340, lf: 1.1988, lr: 1.4652, len: 4.54, wid: 1.72,
  trackWidth: 1.43,
  tyreWidth: 0.245, wheelR: tyreR(245, 40, 17),
  drive: 0, brakeBiasF: 0.62, caF: 107000, caR: 88000, mu: 1.25,
  curve: realCurve({ idle: 900, low: 0.6, nm: 245, nmFrom: 4500, nmTo: 5500,
    kw: 173, kwAt: 7200, redline: 7700 }),
  redline: 7700, upshiftRpm: 7400, downshiftRpm: 4000, idleRpm: 900,
  gears: [4.08, 2.52, 1.77, 1.26, 1], finalDrive: 3.46,
  dragC: dragOf(0.29, 1.95),
  susF: 1.7, susZ: 0.34,
  paint: '#1b1f2a', trim: '#16181d', glass: '#2a2f38', rim: '#2a2d34',
};

// Renault 5 Turbo 2 (1983-86, 3,167 built, five-speed manual, the engine behind the driver, RWD;
// sold already modified: the Turbo's own body and arches; en.wikipedia.org/wiki/Renault_5_Turbo,
// ultimatespecs.com Renault 5 Turbo 2, autozine.org R5_Turbo): the 1,397 cc Cleon-Fonte four with a
// Garrett T3 turbo, 118 kW (160 PS) at 6,000, 220 Nm at 3,250; 970 kg (Encycarpedia 1,050); 3,660 x
// 1,750 x 1,320 mm, wheelbase 2,430; 195/55 R13 front, 225/55 R14 rear (ultimatespecs; autozine
// gives 190/55 HR 340 and 220/55 VR 365 TRX); 200-203 km/h, 0-100 6.9-7.7 s (7.0 taken). EST (no
// page had them): the track (1.42 / 1.50, the rear arches 11 cm wider each side per autozine),
// the 4,500 end of the torque's band, the 6,500 limit, the ratios (3.82 / 2.23 / 1.48 / 1.03 /
// 0.79) and the final drive (set for 200 km/h), the 37 / 63 split, Cd 0.42 x 1.95 m^2 (set to
// reach the
// 200-203), the CG
// and the springs; no ABS. Its UK traffic count is an EST of 20 (no page had the Turbo 2's).
const CINQT2: RosterRow = {
  id: 'renolt-cinqt2', name: 'Renolt Cinq Turbo 2', kind: 'cinqt2', cls: 'road',
  rimIn: 13,   // its real rim, inches (what tyres fit)
  cg: 0.45, rideH: 0.12, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 970, lf: 1.5309, lr: 0.8991, len: 3.66, wid: 1.75,
  trackWidth: 1.42, trackR: 1.5,
  tyreWidth: 0.195, wheelR: tyreR(195, 55, 13),
  drive: 0, brakeBiasF: 0.6, caF: 78000, caR: 64000, mu: 1.1,
  curve: realCurve({ idle: 900, low: 0.4, nm: 220, nmFrom: 3250, nmTo: 4500,
    kw: 118, kwAt: 6000, redline: 6500 }),
  redline: 6500, upshiftRpm: 6200, downshiftRpm: 3500, idleRpm: 900,
  gears: [3.82, 2.23, 1.48, 1.03, 0.79], finalDrive: 3.31,
  dragC: dragOf(0.42, 1.95),
  susF: 1.4, susZ: 0.38,
  paint: '#9aa0a8', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

/** One batch-13 car: its row, its switch, its UK licensed count, the generic car it comes off. */
interface Batch13Car { row: RosterRow; isOn: boolean; licensed: number; from: string }

// the licensed counts (GB, DVLA data via howrareismycar.co.uk / rarityradar.pages.dev, 2025 Q2-Q4,
// every model of the name): Leon 197,211 (Q4), i30 107,194 (Q2), AMG GT 183 (Q4), Vantage 6,879
// (Q4, every Vantage), 720S 520 (Q4), 190E 2.5-16 47 (2022, the base car: the Evo II has 0-2).
// The Cinq Turbo 2's 20 is an EST (no page had it).
const CARS: Batch13Car[] = [
  { row: LEEON, isOn: FIX.leeon, licensed: 197211, from: 'hatch-fwd' },
  { row: I30N, isOn: FIX.i30n, licensed: 107194, from: 'hatch-fwd' },
  { row: AMGGT, isOn: FIX.amggt, licensed: 183, from: 'lambo-awd' },
  { row: VANTAGE, isOn: FIX.vantage, licensed: 6879, from: 'lambo-awd' },
  { row: S720, isOn: FIX.s720, licensed: 520, from: 'lambo-awd' },
  { row: W190, isOn: FIX.w190evo2, licensed: 47, from: 'saloon-rwd' },
  { row: CINQT2, isOn: FIX.cinq2, licensed: 20, from: 'hatch-rwd' },
];

/** Car batch 13's plain road cars that are switched on (newcars.ts NEW_CARS takes them). */
export const BATCH13_CARS: RosterRow[] = CARS.filter((car) => car.isOn).map((car) => car.row);

/** Batch 13's traffic weights (ai/trafficCtx.ts VEH), each off its generic car's. */
export const BATCH13_TRAFFIC: { carId: string; weight: number; from: string }[] = CARS
  .filter((car) => car.isOn && car.licensed > 0)
  .map((car) => ({ carId: car.row.id, weight: car.licensed * SHARE_PER_CAR, from: car.from }));

/**
 * The traffic weight batch 13 takes off a generic car.
 * @param genericId the generic car's roster id
 * @returns the weight
 */
export const batch13Share = (genericId: string): number => BATCH13_TRAFFIC
  .filter((car) => car.from === genericId).reduce((sum, car) => sum + car.weight, 0);
