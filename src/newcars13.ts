// newcars13.ts - CAR BATCH 10, PADDING THE THIN CLASSES (owner rule: future car batches pad thin
// classes - rally, RX and the beginners first; "classes are a career ladder"): ten ROAD cars a
// beginner knows, into the cheapest, slowest bands first and then the bases of rally cars: the
// Folksvagon Beetel 1200 (City tier), the Fyat Uno 1.1, the Renolt Cleo 1.2, the Fyat Pandah 4x4
// and the Toyoter Aygoh (up to 1.2 L), the Nissun Mikra 1.3 and the Fjord Fiestah 1.25 (1.3-1.4
// L), the Fjord Fokuss 1.6 (1.5-1.6 L), the Honder CRX 1.6 VTi (Sports 1.5-1.6 L, a thin class)
// and the Nissun Pulsah GTi-Arr (Hatch over 2.0 L: a Group A rally base). Not repeated: the roster
// already has the Seat Ibeefa, the Fjord Kar, the Honder Jass, the Darcia Sandyro, the Pugoat 106
// and 205, the Citrone Saxo, the Toyoter Yawris, the Vaxhaul Coarsa, the Fiester, the Pollo and the
// Minnie. Each behind its own switch (core/fixes.ts) until the owner passes it, and in the UK
// traffic at its share (SHARE_PER_CAR). The figures are published ones where a page gave them (each
// row's comment names it); every number marked EST is a guess and says why. The names are PROPOSED
// 12-08 (NOTES.md register).
import type { RosterRow } from './cars.ts';
import { FIX } from './core/fixes.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';

// a share of the traffic for each licensed car: the Fiester's 0.46 for its 1,270,805
const SHARE_PER_CAR = 0.46 / 1270805;

// Volkswagen Beetle 1200 (1960s-70s, four-speed manual, RWD;
// en.wikipedia.org/wiki/Volkswagen_Beetle): the 1,192 cc air-cooled flat four behind the rear
// axle, 22 kW (30 PS; the 1965 1200A kept it); kerb weight 730-930 kg, 4,079-4,140 x 1,539-1,585
// mm, wheelbase 2,400-2,420 mm, height 1,500 mm, a fully synchronised four-speed from 1961. EST
// (the page gave none): the power's 3,400 rpm and the torque (80 Nm at 2,000-3,000), the 4,200
// limit, a kerb weight of 800 kg with 40 / 60 front / rear, the ratios (3.80 / 2.06 / 1.26 /
// 0.89) and the final drive (set for ~115 km/h), 165/80 R15 tyres, the 1.31 track, Cd 0.48 x 1.85
// m^2, the CG, the swing-axle springs; no ABS. A City-tier car (the 2CV, the 126 and the
// Trabant's).
const BEETEL: RosterRow = {
  id: 'folks-beetel1200', name: 'Folksvagon Beetel 1200', kind: 'beetel', cls: 'road',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.17, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 800, lf: 1.44, lr: 0.96, len: 4.07, wid: 1.54, trackWidth: 1.31,
  tyreWidth: 0.165, wheelR: tyreR(165, 80, 15),
  drive: 0, brakeBiasF: 0.55, caF: 64000,
  caR: 53000, mu: 0.95,
  curve: realCurve({ idle: 700, low: 0.5, nm: 80, nmFrom: 2000, nmTo: 3000,
    kw: 22, kwAt: 3400, redline: 4200 }),
  redline: 4200, upshiftRpm: 4000, downshiftRpm: 1500, idleRpm: 700,
  gears: [3.8, 2.06, 1.26, 0.89], finalDrive: 3.31,
  dragC: dragOf(0.48, 1.85),
  susF: 1.2, susZ: 0.4,
  paint: '#7aa6c2', trim: '#2a2d34', glass: '#2a2f38', rim: '#8a9099',
};
// Fiat Uno 1.1 (1983-85, five-speed manual, FWD; en.wikipedia.org/wiki/Fiat_Uno): the 1,116 cc four
// across the nose, 40 kW (55 PS) at 5,600 and 86 Nm at 2,900; kerb weight 711-910 kg, 3,645 x
// 1,549 mm, wheelbase 2,362 mm, height 1,405-1,422 mm. EST (the page gave none): the 6,200 limit, a
// kerb weight of 780 kg with 62 / 38 on the front, the ratios (3.909 / 2.056 / 1.28 / 0.935 / 0.76)
// and the final drive (set for ~150 km/h), 145/70 R13 tyres, the 1.33 track, Cd 0.34 x 1.8 m^2, the
// CG, the springs; no ABS.
const UNO: RosterRow = {
  id: 'fyat-uno11', name: 'Fyat Uno 1.1', kind: 'uno', cls: 'road',
  rimIn: 13,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.13, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 780, lf: 0.898, lr: 1.464, len: 3.645, wid: 1.549, trackWidth: 1.33,
  tyreWidth: 0.145, wheelR: tyreR(145, 70, 13),
  drive: 1, brakeBiasF: 0.66, caF: 62000,
  caR: 51000, mu: 1.05,
  curve: realCurve({ idle: 900, low: 0.55, nm: 86, nmFrom: 2500, nmTo: 3500,
    kw: 40, kwAt: 5600, redline: 6200 }),
  redline: 6200, upshiftRpm: 5900, downshiftRpm: 3000, idleRpm: 900,
  gears: [3.909, 2.056, 1.28, 0.935, 0.76], finalDrive: 4.05,
  dragC: dragOf(0.34, 1.8),
  susF: 1.4, susZ: 0.38,
  paint: '#e0c46a', trim: '#16181d', glass: '#2a2f38', rim: '#8a9099',
};
// Renault Clio I 1.2 (1990-97, five-speed manual, FWD; en.wikipedia.org/wiki/Renault_Clio): the E7F
// 1,171 cc four across the nose, 40 kW (54 PS) at 6,000 and 83 Nm at 3,500; kerb weight 930 kg,
// 3,709 x 1,616 mm, wheelbase 2,472 mm, height 1,360 mm. EST (the page gave none): the 6,400 limit,
// the 62 / 38 split, the ratios (3.727 / 2.048 / 1.321 / 0.97 / 0.76) and the final drive (set for
// ~155 km/h), 155/70 R13 tyres, the 1.40 track, Cd 0.35 x 1.8 m^2, the CG, the springs; no ABS.
const CLEO12: RosterRow = {
  id: 'renolt-cleo12', name: 'Renolt Cleo 1.2 RN', kind: 'cleo12', cls: 'road',
  rimIn: 13,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.13, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 930, lf: 0.939, lr: 1.533, len: 3.709, wid: 1.616, trackWidth: 1.4,
  tyreWidth: 0.155, wheelR: tyreR(155, 70, 13),
  drive: 1, brakeBiasF: 0.66, caF: 74000,
  caR: 61000, mu: 1.05,
  curve: realCurve({ idle: 850, low: 0.55, nm: 83, nmFrom: 2800, nmTo: 4000,
    kw: 40, kwAt: 6000, redline: 6400 }),
  redline: 6400, upshiftRpm: 6100, downshiftRpm: 3000, idleRpm: 850,
  gears: [3.727, 2.048, 1.321, 0.97, 0.76], finalDrive: 4.31,
  dragC: dragOf(0.35, 1.8),
  susF: 1.4, susZ: 0.38,
  paint: '#2f7a6a', trim: '#16181d', glass: '#2a2f38', rim: '#8a9099',
};
// Fiat Panda 4x4 (first generation facelift, 1992-95, five-speed manual, 4WD;
// auto-data.net/en/fiat-panda-zaf-141-facelift-1991-1.1-ie-4x4-50hp-6916): the 1.1 ie four across
// the nose, 50 hp (36.8 kW) at 5,250 and 84 Nm at 3,000; kerb weight 800 kg; 3,435 x 1,500 mm,
// wheelbase 2,170 mm, height 1,485 mm, tracks 1,254 / 1,258 mm, 145/70 R13; top speed 130 km/h,
// 0-100 km/h 19.5 s (the same page; 19 s for the 55 hp of 1995-96). The box has an ultra-low first
// gear (en.wikipedia.org/wiki/Fiat_Panda). The drive is taken as 4WD with the system engaged
// (50 / 50, EST: the game has no selector). EST (the page gave none): the 6,000 limit, the ratios
// (a crawler first, then 3.0 / 1.9 / 1.3 / 0.95) and the final drive (set for the 130 km/h), the
// 62 / 38 weight split, Cd 0.42 x 1.7 m^2, the long springs; no ABS.
const PANDAH: RosterRow = {
  id: 'fyat-pandah4x4', name: 'Fyat Pandah 4x4', kind: 'pandah', cls: 'road',
  rimIn: 13,   // its real rim, inches (what tyres fit)
  cg: 0.55, rideH: 0.19, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 800, lf: 0.825, lr: 1.345, len: 3.435, wid: 1.5, trackWidth: 1.256,
  tyreWidth: 0.145, wheelR: tyreR(145, 70, 13),
  drive: 0.5, brakeBiasF: 0.64, caF: 63000,
  caR: 52000, mu: 1.05,
  curve: realCurve({ idle: 900, low: 0.55, nm: 84, nmFrom: 2500, nmTo: 3500,
    kw: 36.8, kwAt: 5250, redline: 6000 }),
  redline: 6000, upshiftRpm: 5700, downshiftRpm: 3000, idleRpm: 900,
  gears: [5.4, 3.0, 1.9, 1.3, 0.95], finalDrive: 4.1,
  dragC: dragOf(0.42, 1.78),
  susF: 1.3, susZ: 0.42,
  paint: '#e8e2d0', trim: '#2a2d34', glass: '#2a2f38', rim: '#8a9099',
};
// Toyota Aygo 1.0 (2005-14, five-speed manual, FWD; no page read, so EST throughout - the 1KR-FE
// 998 cc three across the nose, ~50 kW (68 PS) at 6,000 and 93 Nm at 3,600, ~840 kg, 3,405 x 1,615
// mm, wheelbase 2,340 mm; top speed ~157 km/h, 0-100 ~14.2 s as the makers quote): the 6,500 limit,
// the 62 / 38 split, the ratios (3.545 / 1.913 / 1.31 / 0.973 / 0.804) and the final drive (set
// for ~157 km/h), 155/65 R14 tyres, the 1.40 track, Cd 0.37 x 1.9 m^2, the CG, the springs; ABS.
const AYGOH: RosterRow = {
  id: 'toyoter-aygoh', name: 'Toyoter Aygoh 1.0', kind: 'aygoh', cls: 'road',
  rimIn: 14,   // its real rim, inches (what tyres fit)
  cg: 0.52, rideH: 0.14, cyl: 3,
  aids: { abs: true, tcs: false },
  mass: 840, lf: 0.9, lr: 1.44, len: 3.405, wid: 1.615, trackWidth: 1.4,
  tyreWidth: 0.155, wheelR: tyreR(155, 65, 14),
  drive: 1, brakeBiasF: 0.66, caF: 67000,
  caR: 55000, mu: 1.05,
  curve: realCurve({ idle: 900, low: 0.55, nm: 93, nmFrom: 3000, nmTo: 4200,
    kw: 50, kwAt: 6000, redline: 6500 }),
  redline: 6500, upshiftRpm: 6200, downshiftRpm: 3200, idleRpm: 900,
  gears: [3.545, 1.913, 1.31, 0.973, 0.804], finalDrive: 4.09,
  dragC: dragOf(0.37, 1.9),
  susF: 1.5, susZ: 0.36,
  paint: '#e0602a', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};
// Nissan Micra K11 1.3 (1992-2002, five-speed manual, FWD; en.wikipedia.org/wiki/Nissan_Micra): the
// CG13DE 1.3 four across the nose, 55 kW (75 PS), the K11's 3,695-3,746 x 1,585-1,595 mm, wheelbase
// 2,360 mm, height 1,430-1,440 mm, 175/60 R13 on the Super S. EST (the page gave none): the power's
// 6,000 rpm and the torque (108 Nm at 3,500-4,500), the 6,500 limit, a kerb weight of 850 kg with
// 62 / 38, the ratios (3.545 / 1.947 / 1.296 / 0.971 / 0.756) and the final drive (set for ~165
// km/h), 155/65 R13 tyres (the standard ones), the 1.38 track, Cd 0.35 x 1.8 m^2, the CG, the
// springs; no ABS.
const MIKRA13: RosterRow = {
  id: 'nissun-mikra13', name: 'Nissun Mikra 1.3 (K11)', kind: 'mikra13', cls: 'road',
  rimIn: 13,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.14, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 850, lf: 0.9, lr: 1.46, len: 3.745, wid: 1.585, trackWidth: 1.38,
  tyreWidth: 0.155, wheelR: tyreR(155, 65, 13),
  drive: 1, brakeBiasF: 0.66, caF: 68000,
  caR: 56000, mu: 1.05,
  curve: realCurve({ idle: 850, low: 0.55, nm: 108, nmFrom: 3500, nmTo: 4500,
    kw: 55, kwAt: 6000, redline: 6500 }),
  redline: 6500, upshiftRpm: 6200, downshiftRpm: 3200, idleRpm: 850,
  gears: [3.545, 1.947, 1.296, 0.971, 0.756], finalDrive: 3.95,
  dragC: dragOf(0.35, 1.8),
  susF: 1.4, susZ: 0.38,
  paint: '#c8cacc', trim: '#16181d', glass: '#2a2f38', rim: '#8a9099',
};
// Ford Fiesta Mk4 1.25 Zetec (1995-2002, five-speed manual, FWD; no page read, so EST throughout -
// the Zetec-SE 1,242 cc four across the nose, ~55 kW (75 PS) at 5,500 and 110 Nm at 4,000, ~960
// kg, 3,832 x 1,634 mm, wheelbase 2,446 mm; ~168 km/h, ~13.2 s): the 6,200 limit, the 62 / 38
// split, the ratios (3.58 / 1.93 / 1.28 / 0.95 / 0.76) and the final drive (set for ~168 km/h),
// 165/65 R13 tyres, the 1.42 track, Cd 0.35 x 1.9 m^2, the CG, the springs; no ABS. Its newer
// cousin is the roster's Fiester (the Mk7).
const FIESTAH: RosterRow = {
  id: 'fjord-fiestah', name: 'Fjord Fiestah 1.25 Zetec', kind: 'fiestah', cls: 'road',
  rimIn: 13,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.13, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 960, lf: 0.93, lr: 1.516, len: 3.832, wid: 1.634, trackWidth: 1.42,
  tyreWidth: 0.165, wheelR: tyreR(165, 65, 13),
  drive: 1, brakeBiasF: 0.66, caF: 77000,
  caR: 63000, mu: 1.05,
  curve: realCurve({ idle: 850, low: 0.55, nm: 110, nmFrom: 3500, nmTo: 4500,
    kw: 55, kwAt: 5500, redline: 6200 }),
  redline: 6200, upshiftRpm: 5900, downshiftRpm: 3200, idleRpm: 850,
  gears: [3.58, 1.93, 1.28, 0.95, 0.76], finalDrive: 3.63,
  dragC: dragOf(0.35, 1.9),
  susF: 1.4, susZ: 0.38,
  paint: '#2a6a46', trim: '#16181d', glass: '#2a2f38', rim: '#8a9099',
};
// Ford Focus Mk1 1.6 Zetec (1998-2004, five-speed IB5 manual, FWD;
// en.wikipedia.org/wiki/Ford_Focus_ (first_generation)): the 1.6 four across the nose, 74 kW (100
// PS) and 145 Nm; kerb weight 1,150- 1,364 kg by model, 4,175 x 1,700 mm hatchback, wheelbase
// 2,615 mm, height 1,440 mm; top speed 185 km/h (115 mph), 0-62 mph 10.9 s. EST (the page gave
// none): the power's 6,000 rpm and the torque's band (3,500-4,500), the 6,500 limit, a kerb
// weight of 1,180 kg with 62 / 38, the ratios (3.58 / 2.05 / 1.39 / 1.04 / 0.81) and the final
// drive (set for 185 km/h), 195/60 R15 tyres, the 1.48 track, Cd 0.33 x 2.0 m^2, the CG, the
// springs; ABS, no traction control.
const FOKUSS: RosterRow = {
  id: 'fjord-fokuss', name: 'Fjord Fokuss 1.6 Zetec', kind: 'fokuss', cls: 'road',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.53, rideH: 0.14, cyl: 4,
  aids: { abs: true, tcs: false },
  mass: 1180, lf: 1, lr: 1.615, len: 4.175, wid: 1.7, trackWidth: 1.48,
  tyreWidth: 0.195, wheelR: tyreR(195, 60, 15),
  drive: 1, brakeBiasF: 0.64, caF: 94000,
  caR: 78000, mu: 1.1,
  curve: realCurve({ idle: 850, low: 0.55, nm: 145, nmFrom: 3500, nmTo: 4500,
    kw: 74, kwAt: 6000, redline: 6500 }),
  redline: 6500, upshiftRpm: 6200, downshiftRpm: 3200, idleRpm: 850,
  gears: [3.58, 2.05, 1.39, 1.04, 0.81], finalDrive: 3.81,
  dragC: dragOf(0.33, 2),
  susF: 1.5, susZ: 0.36,
  paint: '#b9bdc4', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};
// Honda CR-X 1.6i-VT (1992-97, five-speed manual, FWD; en.wikipedia.org/wiki/Honda_CR-X): the B16A
// VTEC 1.6 four across the nose, the European 1.6i-VT's 110 kW (150 PS; the Japanese SiR 118 kW).
// EST (the page gave no figures for the car): the power's 6,400 rpm and the torque (155 Nm at
// 5,000-6,000), the 7,800 limit, a kerb weight of 1,000 kg with 62 / 38, 3,990 x 1,695 mm,
// wheelbase 2,370 mm, height 1,250 mm, the ratios (3.23 / 2.105 / 1.458 / 1.107 / 0.848) and the
// final drive (set for ~205 km/h), 195/55 R15 tyres, the 1.46 track, Cd 0.34 x 1.9 m^2, the CG,
// the stiff springs; no ABS. ~205 km/h, ~8.3 s (EST, from memory). Its race version (the Group A /
// N CRX) is the upgrade target, later.
const CREX: RosterRow = {
  id: 'honder-crex', name: 'Honder CRX 1.6 VTi', kind: 'crex', cls: 'road',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.43, rideH: 0.11, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1000, lf: 0.95, lr: 1.42, len: 3.99, wid: 1.695, trackWidth: 1.46,
  tyreWidth: 0.195, wheelR: tyreR(195, 55, 15),
  drive: 1, brakeBiasF: 0.62, caF: 80000,
  caR: 66000, mu: 1.2,
  curve: realCurve({ idle: 900, low: 0.6, nm: 155, nmFrom: 5000, nmTo: 6000,
    kw: 110, kwAt: 6400, redline: 7800 }),
  redline: 7800, upshiftRpm: 7400, downshiftRpm: 4500, idleRpm: 900,
  gears: [3.23, 2.105, 1.458, 1.107, 0.848], finalDrive: 4.5,
  dragC: dragOf(0.34, 1.9),
  susF: 2, susZ: 0.32,
  paint: '#c42a22', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};
// Nissan Pulsar GTI-R (N14, 1990-94, five-speed manual, ATTESA four-wheel drive;
// gtir-registry.com/threads/nissan-gti-r-specifications.372, en.wikipedia.org/wiki/Nissan_Pulsar):
// the SR20DET 2.0 turbo four across the nose (a Garrett TB2804, 0.73 bar), 169 kW (230 PS) at 6,400
// and 284 Nm at 4,800; kerb weight 1,220 kg (RA); 3,975 x 1,690 mm, wheelbase 2,430 mm, height
// 1,410 mm, tracks 1,446 / 1,421 mm; 195/55 R14 tyres; the RA box 3.285 / 1.850 / 1.272 / 0.954 /
// 0.740 and the 4.125 final drive; 232 km/h (the maker's claim), 0-100 5.4 s (Wikipedia; the
// registry says "5 seconds"). The Group A rally homologation base. The 7,500 limit is the cluster's
// redline forum posters quote (no manual found). EST (no source): a 50 / 50 drive split (ATTESA's
// split not stated), the 62 / 38 weight split, Cd 0.34 x 2.05 m^2, the CG, the springs; ABS,
// no traction control. Its turbo in physics/turbo.ts (a small single, EST). Its rally version is
// the upgrade target, later.
const PULSAH: RosterRow = {
  id: 'nissun-pulsah', name: 'Nissun Pulsah GTi-Arr', kind: 'pulsah', cls: 'road',
  rimIn: 14,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.13, cyl: 4,
  aids: { abs: true, tcs: false },
  mass: 1220, lf: 0.923, lr: 1.507, len: 3.975, wid: 1.69, trackWidth: 1.434,
  tyreWidth: 0.195, wheelR: tyreR(195, 55, 14),
  drive: 0.5, brakeBiasF: 0.64, caF: 98000,
  caR: 81000, mu: 1.15,
  curve: realCurve({ idle: 900, low: 0.5, nm: 284, nmFrom: 3800, nmTo: 5000,
    kw: 169, kwAt: 6400, redline: 7500 }),
  redline: 7500, upshiftRpm: 7200, downshiftRpm: 3800, idleRpm: 900,
  gears: [3.285, 1.85, 1.272, 0.954, 0.74], finalDrive: 4.125,
  dragC: dragOf(0.34, 2.05),
  susF: 1.8, susZ: 0.34,
  paint: '#e4e5e8', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

/** One batch-10 car: its row, its switch, its UK licensed count, the generic car it comes off. */
interface Batch10Car { row: RosterRow; isOn: boolean; licensed: number; from: string }

// the licensed counts (GB; no model-level DfT VEH0120 was available offline, so ALL are EST by
// each model's UK sales and age): Beetle ~15,000 (many SORN), Uno ~1,500, Clio I ~12,000, Panda 4x4
// I ~2,000, Aygo (all) ~330,000, Micra K11 ~20,000, Fiesta Mk4 ~15,000, Focus Mk1 ~100,000, CRX
// ~400, Pulsar GTI-R ~150.
const CARS: Batch10Car[] = [
  { row: BEETEL, isOn: FIX.beetel, licensed: 15000, from: 'hatch-fwd' },
  { row: UNO, isOn: FIX.uno, licensed: 1500, from: 'hatch-fwd' },
  { row: CLEO12, isOn: FIX.cleo12, licensed: 12000, from: 'hatch-fwd' },
  { row: PANDAH, isOn: FIX.pandah, licensed: 2000, from: 'hatch-fwd' },
  { row: AYGOH, isOn: FIX.aygoh, licensed: 330000, from: 'hatch-fwd' },
  { row: MIKRA13, isOn: FIX.mikra13, licensed: 20000, from: 'hatch-fwd' },
  { row: FIESTAH, isOn: FIX.fiestah, licensed: 15000, from: 'hatch-fwd' },
  { row: FOKUSS, isOn: FIX.fokuss, licensed: 100000, from: 'hatch-fwd' },
  { row: CREX, isOn: FIX.crex, licensed: 400, from: 'hatch-fwd' },
  { row: PULSAH, isOn: FIX.pulsah, licensed: 150, from: 'hatch-fwd' },
];

/** Car batch 10's rows that are switched on (newcars.ts NEW_CARS takes them). */
export const BATCH10_CARS: RosterRow[] = CARS.filter((car) => car.isOn).map((car) => car.row);

/** Batch 10's traffic weights (ai/trafficCtx.ts VEH), each off its generic car's. */
export const BATCH10_TRAFFIC: { carId: string; weight: number; from: string }[] = CARS
  .filter((car) => car.isOn && car.licensed > 0)
  .map((car) => ({ carId: car.row.id, weight: car.licensed * SHARE_PER_CAR, from: car.from }));

/**
 * The traffic weight batch 10 takes off a generic car.
 * @param genericId the generic car's roster id
 * @returns the weight
 */
export const batch10Share = (genericId: string): number => BATCH10_TRAFFIC
  .filter((car) => car.from === genericId).reduce((sum, car) => sum + car.weight, 0);
