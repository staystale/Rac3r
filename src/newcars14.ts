// newcars14.ts - CAR BATCH 11, THE THIN ROAD CLASSES (owner: road classes need no race-version
// system; future batches pad thin classes): ten real road cars into the Estate 1.5-1.6 L, 2.0 L and
// over 2.0 L, the Lightweight, the Supercar, the Muscle and the SUV over 2.0 L classes: the
// Pugoat 306 Break, the Folksvagon Passatt Variant and the Fjord Mondayo Estate, the Ordi Arr-Ess4
// Avant (the estates), the Lotuss Too-Eleven and the Bak Monno (the lightweights), the Lamburghini
// Diabolo VT and the Freeari F355 (the supercars), the Doge Challenga R/T 383 (the muscle car) and
// the BMV Eks5 3.0d. Not repeated: the roster has the Volvoh 240 / 740 / 850 / V70 estates, the
// Pugoat 406 Estate, the Octayevia and Loggan estates, the Caterpillar Seven, the Aerial Atomm, the
// Fjord Mustung, the Doge Chargah, the Strange Rover and the Showgun. Each behind its own switch
// (core/fixes.ts) until the owner passes it; the estates and the X5 in the UK traffic at their
// share (SHARE_PER_CAR), the rest in none. The figures are published ones where a page gave them
// (each row's comment names it); every number marked EST is a guess and says why. The names are
// PROPOSED 12-08 (NOTES.md register).
import type { RosterRow } from './cars.ts';
import { FIX } from './core/fixes.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';

// a share of the traffic for each licensed car: the Fiester's 0.46 for its 1,270,805
const SHARE_PER_CAR = 0.46 / 1270805;

// Peugeot 306 Break 1.6 (the Phase 2 estate, 1997-2002, five-speed manual, FWD;
// en.wikipedia.org/wiki/Peugeot_306): the 1,587 cc TU5 four across the nose; the estate's 4,338 x
// 1,680 mm, wheelbase 2,580 mm, height 1,415 mm. EST (the page gave no power, weight or figures):
// ~65 kW (88 PS) at 5,600 and 135 Nm, the 6,200 limit, a kerb weight of 1,120 kg with 62 / 38, the
// ratios (3.417 / 1.95 / 1.357 / 1.032 / 0.82) and the final drive (set for ~172 km/h), 185/65 R14
// tyres, the 1.43 track, Cd 0.33 x 2.0 m^2, the CG, the springs; no ABS.
const BREAK306: RosterRow = {
  id: 'pugoat-306est', name: 'Pugoat 306 Break 1.6', kind: 'break306', cls: 'road',
  rimIn: 14,   // its real rim, inches (what tyres fit)
  cg: 0.52, rideH: 0.14, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1120, lf: 0.98, lr: 1.6, len: 4.338, wid: 1.68, trackWidth: 1.43,
  tyreWidth: 0.185, wheelR: tyreR(185, 65, 14),
  drive: 1, brakeBiasF: 0.66, caF: 90000,
  caR: 74000, mu: 1.05,
  curve: realCurve({ idle: 850, low: 0.55, nm: 135, nmFrom: 2800, nmTo: 4200,
    kw: 65, kwAt: 5600, redline: 6200 }),
  redline: 6200, upshiftRpm: 5900, downshiftRpm: 3200, idleRpm: 850,
  gears: [3.417, 1.95, 1.357, 1.032, 0.82], finalDrive: 3.79,
  dragC: dragOf(0.33, 2),
  susF: 1.4, susZ: 0.38,
  paint: '#b9bdc4', trim: '#16181d', glass: '#2a2f38', rim: '#8a9099',
};
// Volkswagen Passat B5.5 Variant 2.0 20v (ALT, 2001-05, five-speed manual, FWD;
// en.wikipedia.org/wiki/Volkswagen_Passat_(B5)): the 2.0 20-valve four across the nose, 96 kW at
// 5,700 and 195 Nm at 3,300; 204 km/h, 0-100 10.3 s; the estate's 4,681 x 1,740 mm, wheelbase 2,703
// mm, height 1,488-1,496 mm; kerb weight 1,365-1,830 kg across the generation. EST (the page gave
// no ratios or weight): a kerb weight of 1,400 kg with 61 / 39, the 6,400 limit, the ratios (3.78 /
// 2.12 / 1.36 / 0.97 / 0.76) and the final drive (set for 204 km/h), 195/65 R15 tyres, the 1.50
// track, Cd 0.30 x 2.1 m^2, the CG, the springs; ABS.
const PASSATT: RosterRow = {
  id: 'folks-passatt20', name: 'Folksvagon Passatt Variant 2.0 20v', kind: 'passatt', cls: 'road',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.55, rideH: 0.14, cyl: 4,
  aids: { abs: true, tcs: false },
  mass: 1400, lf: 1.027, lr: 1.676, len: 4.681, wid: 1.74, trackWidth: 1.5,
  tyreWidth: 0.195, wheelR: tyreR(195, 65, 15),
  drive: 1, brakeBiasF: 0.64, caF: 112000,
  caR: 92000, mu: 1.1,
  curve: realCurve({ idle: 850, low: 0.55, nm: 195, nmFrom: 3300, nmTo: 4500,
    kw: 96, kwAt: 5700, redline: 6400 }),
  redline: 6400, upshiftRpm: 6100, downshiftRpm: 3200, idleRpm: 850,
  gears: [3.78, 2.12, 1.36, 0.97, 0.76], finalDrive: 3.74,
  dragC: dragOf(0.3, 2.1),
  susF: 1.4, susZ: 0.36,
  paint: '#7a7f87', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};
// Ford Mondeo Estate 2.0 (the 2007-10 car, five-speed manual, FWD;
// auto-data.net/en/ford-mondeo-iii- wagon-2.0-i-16v-145hp-7669): the 2.0 Duratec four across the
// nose, 145 hp (107 kW) at 6,000 and 190 Nm at 4,500; kerb weight 1,402 kg; 4,830 x 1,886 mm,
// wheelbase 2,850 mm, height 1,512 mm, tracks 1,584 / 1,600 mm, 205/55 R16; 210 km/h, 0-100 9.9
// s. EST (the page gave no ratios): the 6,500 limit, a 61 / 39 weight split, the ratios (3.58 /
// 2.05 / 1.39 / 1.03 / 0.81) and the final drive (set for 210 km/h), Cd 0.31 x 2.2 m^2, the CG,
// the springs; ABS, no traction control. The roster's Mondayo (the Mk1 saloon) is a different car.
const MONDAYOEST: RosterRow = {
  id: 'fjord-mondayoest', name: 'Fjord Mondayo Estate 2.0', kind: 'mondayoest', cls: 'road',
  rimIn: 16,   // its real rim, inches (what tyres fit)
  cg: 0.55, rideH: 0.15, cyl: 4,
  aids: { abs: true, tcs: false },
  mass: 1402, lf: 1.083, lr: 1.767, len: 4.83, wid: 1.886, trackWidth: 1.59,
  tyreWidth: 0.205, wheelR: tyreR(205, 55, 16),
  drive: 1, brakeBiasF: 0.64, caF: 112000,
  caR: 93000, mu: 1.1,
  curve: realCurve({ idle: 800, low: 0.55, nm: 190, nmFrom: 3500, nmTo: 5000,
    kw: 107, kwAt: 6000, redline: 6500 }),
  redline: 6500, upshiftRpm: 6200, downshiftRpm: 3200, idleRpm: 800,
  gears: [3.58, 2.05, 1.39, 1.03, 0.81], finalDrive: 3.57,
  dragC: dragOf(0.31, 2.2),
  susF: 1.4, susZ: 0.36,
  paint: '#2a3a6a', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};
// Audi RS 4 Avant B5 (2000-01, six-speed manual, quattro; en.wikipedia.org/wiki/Audi_RS_4): the 2.7
// V6 biturbo along the nose, 280 kW (380 PS; the page prints 7,000 rpm for the peak, taken from the
// 6,100 the engine is rated at) and 440 Nm at 6,000 (flat from ~2,500); kerb weight 1,620 kg;
// 4,525 x 1,799 mm, wheelbase 2,607 mm, height 1,386 mm; 255/35 ZR18; 250 km/h (limited), 0-100 4.9
// s; the box 3.500 / 1.889 / 1.320 / 1.034 / 0.806 / 0.684 and the 4.111 final; a Torsen centre
// differential, 50 / 50 by default. EST (not on the page): the 7,000 limit, a 62 / 38 weight split,
// Cd 0.32 x 2.15 m^2, the CG, the stiff springs; ABS. Its turbo in physics/turbo.ts (two small
// K03s, EST).
const RS4: RosterRow = {
  id: 'ordi-arrs4avant', name: 'Ordi Arr-Ess4 Avant', kind: 'rs4', cls: 'road',
  rimIn: 18,   // its real rim, inches (what tyres fit)
  cg: 0.52, rideH: 0.11, cyl: 6,
  aids: { abs: true, tcs: false },
  mass: 1620, lf: 0.99, lr: 1.617, len: 4.525, wid: 1.799, trackWidth: 1.52,
  tyreWidth: 0.255, wheelR: tyreR(255, 35, 18),
  drive: 0.5, brakeBiasF: 0.62, caF: 130000,
  caR: 107000, mu: 1.2,
  curve: realCurve({ idle: 850, low: 0.5, nm: 440, nmFrom: 2500, nmTo: 6000,
    kw: 280, kwAt: 6100, redline: 7000 }),
  redline: 7000, upshiftRpm: 6700, downshiftRpm: 3800, idleRpm: 850,
  gears: [3.5, 1.889, 1.32, 1.034, 0.806, 0.684], finalDrive: 4.111,
  dragC: dragOf(0.32, 2.15),
  susF: 1.9, susZ: 0.32,
  paint: '#2a3f7a', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};
// Lotus 2-Eleven Supercharged (2007-11, six-speed manual, RWD;
// en.wikipedia.org/wiki/Lotus_2-Eleven): the 1.8 Toyota 2ZZ-GE four with an Eaton M62
// supercharger and intercooler behind the seats, 188 kW (255 PS) at 8,000 and 242 Nm at 7,000;
// kerb weight 670 kg; 3,822 x 1,735 mm, wheelbase 2,300 mm, height 1,112 mm; 241 km/h (150 mph),
// 0-60 mph 3.8 s. EST (the page gave none): the 8,500 limit, a 40 / 60 weight split, the ratios
// (3.54 / 2.08 / 1.48 / 1.17 / 0.96 / 0.82) and the final drive (set for 241 km/h), 215/45 R16
// tyres, the 1.46 track, Cd 0.55 x 1.0 m^2 (open), the CG, the stiff springs; no ABS. A
// supercharger counts as a turbo (physics/turbo.ts, EST).
const ELEVEN: RosterRow = {
  id: 'lotuss-eleven', name: 'Lotuss Too-Eleven', kind: 'eleven', cls: 'road',
  rimIn: 16,   // its real rim, inches (what tyres fit)
  cg: 0.4, rideH: 0.09, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 670, lf: 1.38, lr: 0.92, len: 3.822, wid: 1.735, trackWidth: 1.46,
  tyreWidth: 0.215, wheelR: tyreR(215, 45, 16),
  drive: 0, brakeBiasF: 0.55, caF: 54000,
  caR: 44000, mu: 1.3,
  curve: realCurve({ idle: 1000, low: 0.55, nm: 242, nmFrom: 5000, nmTo: 7000,
    kw: 188, kwAt: 8000, redline: 8500 }),
  redline: 8500, upshiftRpm: 8100, downshiftRpm: 4500, idleRpm: 1000,
  gears: [3.54, 2.08, 1.48, 1.17, 0.96, 0.82], finalDrive: 3.89,
  dragC: dragOf(0.7, 1.2),
  susF: 2.2, susZ: 0.3,
  paint: '#d9d227', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};
// BAC Mono (2011-15, six-speed Hewland sequential, RWD; en.wikipedia.org/wiki/BAC_Mono): the 2.3
// Cosworth-Ford four behind the single central seat, 209 kW (280 bhp) at 7,700; kerb weight 540 kg;
// 3,952 x 1,800 mm, wheelbase 2,565 mm, height 1,110 mm; 274 km/h (170 mph), 0-62 mph 2.8 s. EST
// (the page gave none): the torque (296 Nm at 5,000-7,000), the 8,200 limit, a 40 / 60 weight
// split, the ratios (2.92 / 2.05 / 1.58 / 1.28 / 1.07 / 0.92) and the final drive (set for 274
// km/h), 265/40 R17 tyres, the 1.50 track, Cd 0.6 x 1.0 m^2 (open), the CG, the stiff springs; no
// ABS.
const MONNO: RosterRow = {
  id: 'bak-monno', name: 'Bak Monno', kind: 'monno', cls: 'road',
  rimIn: 17,   // its real rim, inches (what tyres fit)
  cg: 0.35, rideH: 0.08, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 540, lf: 1.539, lr: 1.026, len: 3.952, wid: 1.8, trackWidth: 1.5,
  tyreWidth: 0.265, wheelR: tyreR(265, 40, 17),
  drive: 0, brakeBiasF: 0.55, caF: 43000,
  caR: 36000, mu: 1.6,
  curve: realCurve({ idle: 1200, low: 0.55, nm: 296, nmFrom: 5000, nmTo: 7000,
    kw: 209, kwAt: 7700, redline: 8200 }),
  redline: 8200, upshiftRpm: 7800, downshiftRpm: 4500, idleRpm: 1200,
  gears: [2.92, 2.05, 1.58, 1.28, 1.07, 0.92], finalDrive: 3.15,
  dragC: dragOf(0.6, 1),
  susF: 2.4, susZ: 0.28,
  paint: '#cfd2d6', trim: '#16181d', glass: '#2a2f38', rim: '#16181d',
};
// Lamborghini Diablo VT (1993-98, five-speed manual, viscous four-wheel drive;
// en.wikipedia.org/wiki/Lamborghini_Diablo): the 5.7 V12 behind the seats, kerb weight 1,625 kg
// with 43 / 57 front / rear, up to 25% of the torque to the front under slip; 4,460 x 2,040 mm,
// wheelbase 2,650 mm, height 1,105-1,115 mm. EST (the page gave no VT power or figures): ~362 kW
// (492 PS) at 7,000, 580 Nm at 5,200, the 7,500 limit, 325 km/h and 0-100 4.5 s from memory, the
// ratios (2.31 / 1.49 / 1.08 / 0.85 / 0.70) and the final drive (set for 325 km/h), 335/35 R17
// rear tyres (all four drawn alike), the 1.54 track, Cd 0.31 x 1.95 m^2, the CG, the springs; no
// ABS.
const DIABOLO: RosterRow = {
  id: 'lamburghini-diabolo', name: 'Lamburghini Diabolo VT', kind: 'diabolo', cls: 'road',
  rimIn: 17,   // its real rim, inches (what tyres fit)
  cg: 0.42, rideH: 0.1, cyl: 12,
  aids: { abs: false, tcs: false },
  mass: 1625, lf: 1.5105, lr: 1.1395, len: 4.46, wid: 2.04, trackWidth: 1.54,
  tyreWidth: 0.335, wheelR: tyreR(335, 35, 17),
  drive: 0.25, brakeBiasF: 0.6, caF: 130000,
  caR: 107000, mu: 1.2,
  curve: realCurve({ idle: 1000, low: 0.55, nm: 580, nmFrom: 4000, nmTo: 6200,
    kw: 362, kwAt: 7000, redline: 7500 }),
  redline: 7500, upshiftRpm: 7100, downshiftRpm: 4000, idleRpm: 1000,
  gears: [2.31, 1.49, 1.08, 0.85, 0.7], finalDrive: 3.28,
  dragC: dragOf(0.31, 1.95),
  susF: 1.8, susZ: 0.32,
  paint: '#d9b21c', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};
// Ferrari F355 Berlinetta (1994-99, six-speed manual, RWD; en.wikipedia.org/wiki/Ferrari_F355): the
// 3.5 five-valve V8 behind the seats, 279 kW (380 PS) at 8,250 and 363 Nm at 6,000; kerb weight
// 1,483-1,497 kg; 4,249 x 1,900 mm, wheelbase 2,451 mm, height 1,171 mm; 225/40 ZR18 front, 265/40
// ZR18 rear; 295 km/h claimed (288 in independent tests), 0-100 4.7 s. EST (the page gave none):
// the 8,500 limit, a 42 / 58 weight split, the ratios (3.15 / 2.18 / 1.6 / 1.27 / 1.04 / 0.85) and
// the final drive (set for 295 km/h), the 1.55 track, Cd 0.34 x 1.85 m^2, the CG, the springs; ABS.
const F355: RosterRow = {
  id: 'freeari-f355', name: 'Freeari F355 Berlinetta', kind: 'f355', cls: 'road',
  rimIn: 18,   // its real rim, inches (what tyres fit)
  cg: 0.43, rideH: 0.1, cyl: 8,
  aids: { abs: true, tcs: false },
  mass: 1490, lf: 1.4216, lr: 1.0294, len: 4.249, wid: 1.9, trackWidth: 1.55,
  tyreWidth: 0.265, wheelR: tyreR(265, 40, 18),
  drive: 0, brakeBiasF: 0.6, caF: 119000,
  caR: 98000, mu: 1.35,
  curve: realCurve({ idle: 1000, low: 0.55, nm: 363, nmFrom: 5000, nmTo: 7000,
    kw: 279, kwAt: 8250, redline: 8500 }),
  redline: 8500, upshiftRpm: 8100, downshiftRpm: 4500, idleRpm: 1000,
  gears: [3.15, 2.18, 1.6, 1.27, 1.04, 0.85], finalDrive: 3.53,
  dragC: dragOf(0.34, 1.85),
  susF: 1.9, susZ: 0.32,
  paint: '#c42a22', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};
// Dodge Challenger R/T 383 Magnum (1970, four-speed manual, RWD;
// ultimatespecs.com/car-specs/Dodge/133162/..., en.wikipedia.org/wiki/Dodge_Challenger): the
// 6,277 cc V8 along the nose, 250 kW (335 hp gross) at 5,200 and 576 Nm (424 lb-ft) at 3,400;
// kerb weight 1,655 kg; 4,859 x 1,933 mm, wheelbase 2,794 mm, height 1,293 mm, tracks 1,516 /
// 1,565 mm, F70-14 tyres (taken as 225/70 R14); about 135 mph and 6.8 s to 60 mph
// (encycarpedia.com, unlabelled). EST: the 5,800 limit, a 56 / 44 weight split, the box (the
// A-833's 2.66 / 1.91 / 1.39 / 1.00) and the 3.55 axle a 4-speed car's listing quotes, set for
// ~217 km/h, Cd 0.40 x 2.1 m^2, the CG, the soft springs and bias-belted tyres' grip; no ABS. The
// gross rating is the page's figure.
const CHALLENGA: RosterRow = {
  id: 'doge-challenga383', name: 'Doge Challenga R/T 383', kind: 'challenga', cls: 'road',
  rimIn: 14,   // its real rim, inches (what tyres fit)
  cg: 0.55, rideH: 0.14, cyl: 8,
  aids: { abs: false, tcs: false },
  mass: 1655, lf: 1.229, lr: 1.565, len: 4.859, wid: 1.933, trackWidth: 1.59,
  tyreWidth: 0.225, wheelR: tyreR(225, 70, 14),
  drive: 0, brakeBiasF: 0.62, caF: 132000,
  caR: 109000, mu: 1.05,
  curve: realCurve({ idle: 800, low: 0.6, nm: 576, nmFrom: 3000, nmTo: 4200,
    kw: 250, kwAt: 5200, redline: 5800 }),
  redline: 5800, upshiftRpm: 5500, downshiftRpm: 3000, idleRpm: 800,
  gears: [2.66, 1.91, 1.39, 1], finalDrive: 3.55,
  dragC: dragOf(0.4, 2.1),
  susF: 0.9, susZ: 0.42,
  paint: '#e8731a', trim: '#16181d', glass: '#2a2f38', rim: '#8a9099',
};
// BMW X5 3.0d (E53, 2003-06, six-speed manual, four-wheel drive;
// en.wikipedia.org/wiki/BMW_X5_(E53)): the M57 3.0 turbo diesel six along the nose, 160 kW (218
// PS), 0-100 8.3 s (manual); 4,666 x 1,872 mm, height 1,707-1,760 mm, wheelbase 2,819 mm; the X5
// sends 62% of the torque to the rear. EST (the page gave no rpm, torque or weight): the power's
// 4,000 rpm and 500 Nm at 2,000-3,000, the 4,800 limit, a kerb weight of 2,065 kg with 50 / 50,
// the ratios (4.20 / 2.49 / 1.66 / 1.24 / 1.0 / 0.83) and the final drive (set for ~210 km/h),
// 235/65 R17 tyres, the 1.60 track, Cd 0.36 x 2.9 m^2, the CG, the springs; ABS and stability
// control.
const EKS5: RosterRow = {
  id: 'bmv-eks5d', name: 'BMV Eks5 3.0d', kind: 'eks5', cls: 'road',
  rimIn: 17,   // its real rim, inches (what tyres fit)
  cg: 0.75, rideH: 0.2, cyl: 6,
  aids: { abs: true, tcs: true },
  mass: 2065, lf: 1.41, lr: 1.41, len: 4.666, wid: 1.872, trackWidth: 1.6,
  tyreWidth: 0.235, wheelR: tyreR(235, 65, 17),
  drive: 0.38, brakeBiasF: 0.62, caF: 165000,
  caR: 136000, mu: 1,
  curve: realCurve({ idle: 750, low: 0.55, nm: 500, nmFrom: 2000, nmTo: 3000,
    kw: 160, kwAt: 4000, redline: 4800 }),
  redline: 4800, upshiftRpm: 4400, downshiftRpm: 1800, idleRpm: 750,
  gears: [4.2, 2.49, 1.66, 1.24, 1, 0.83], finalDrive: 2.71,
  dragC: dragOf(0.36, 2.9),
  susF: 1.2, susZ: 0.42,
  paint: '#2a2d34', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

/** One batch-11 car: its row, its switch, its UK licensed count, the generic car it comes off. */
interface Batch11Car { row: RosterRow; isOn: boolean; licensed: number; from: string }

// the licensed counts (GB; no model-level DfT VEH0120 was available offline, so ALL are EST by
// each model's UK sales and age): 306 Break ~6,000, Passat B5.5 estate ~15,000, Mondeo Mk4 estate
// ~60,000, RS4 B5 ~300, X5 E53 ~30,000; the supercars, lightweights and the Challenger none.
const CARS: Batch11Car[] = [
  { row: BREAK306, isOn: FIX.break306, licensed: 6000, from: 'estate-4x4' },
  { row: PASSATT, isOn: FIX.passatt, licensed: 15000, from: 'estate-4x4' },
  { row: MONDAYOEST, isOn: FIX.mondayoest, licensed: 60000, from: 'estate-4x4' },
  { row: RS4, isOn: FIX.rs4, licensed: 300, from: 'estate-4x4' },
  { row: ELEVEN, isOn: FIX.eleven, licensed: 0, from: 'none' },
  { row: MONNO, isOn: FIX.monno, licensed: 0, from: 'none' },
  { row: DIABOLO, isOn: FIX.diabolo, licensed: 0, from: 'none' },
  { row: F355, isOn: FIX.f355, licensed: 0, from: 'none' },
  { row: CHALLENGA, isOn: FIX.challenga, licensed: 0, from: 'none' },
  { row: EKS5, isOn: FIX.eks5, licensed: 30000, from: 'estate-4x4' },
];

/** Car batch 11's rows that are switched on (newcars.ts NEW_CARS takes them). */
export const BATCH11_CARS: RosterRow[] = CARS.filter((car) => car.isOn).map((car) => car.row);

/** Batch 11's traffic weights (ai/trafficCtx.ts VEH), each off its generic car's. */
export const BATCH11_TRAFFIC: { carId: string; weight: number; from: string }[] = CARS
  .filter((car) => car.isOn && car.licensed > 0)
  .map((car) => ({ carId: car.row.id, weight: car.licensed * SHARE_PER_CAR, from: car.from }));

/**
 * The traffic weight batch 11 takes off a generic car.
 * @param genericId the generic car's roster id
 * @returns the weight
 */
export const batch11Share = (genericId: string): number => BATCH11_TRAFFIC
  .filter((car) => car.from === genericId).reduce((sum, car) => sum + car.weight, 0);
