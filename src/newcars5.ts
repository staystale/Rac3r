// newcars5.ts - CAR BATCH 4, RALLYCROSS (owner 11-29: the padding plan's batch 4): the RX
// Supercars, the Super 1600s, the RX Lite and three folkrace beginner cars, each its real specs
// (the research: the cars folder's research-batch4.md; FIA Appendix J Art. 279 sets the RX
// weights WITH the driver - 1300 kg a 2.0 turbo Supercar, 1000 kg a Super 1600), its own crash
// parts (carbits.ts) and its own painter (render/rxcarlooks.ts). Each behind its own switch
// (core/fixes.ts). No gear ratios were found for any of them: every box is EST, its final drive
// set for the car's top speed at its limit. NO REPEATS: none is a second copy of a roster model.
import type { RosterRow } from './cars.ts';
import { FIX } from './core/fixes.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';

// an RX Supercar's six-speed sequential (Sadev), EST: no ratios published
const RX_SIX = [2.6, 2.0, 1.62, 1.35, 1.15, 1.0];
// a Super 1600's six-speed sequential (Sadev / Hewland), EST: the Saxo kit car's close box
const S1600_SIX = [3.0, 2.2, 1.75, 1.45, 1.22, 1.05];
// Volvo's M47 five-speed (240 / 740), EST from memory
const VOLVO_M47 = [4.03, 2.16, 1.37, 1.0, 0.83];

// Audi S1 EKS RX quattro, the 2016-17 World RX car (audi-mediacenter 2017; evo 10/2016): the 2.0
// TFSI four across the front, 45 mm restrictor, 412 kW (560 PS), ~750 Nm, anti-lag; 1300 kg with
// the driver (Audi); 4WD, Sadev six-speed sequential; 210 km/h, 0-100 1.9 s (the launch claim);
// the road S1's 3,975 long, wheelbase 2,469 (auto-data). EST: the width over the box arches
// (1.83), the track (1.61), 58 / 42, the torque's band, the power's 6,600 and the 7,500 limit (a
// realCurve limit far past the peak adds power past it: 0.88 of its torque there), the box and
// final drive, the 235/40 R17 Cooper, the aero (as the Fiester RX's), the springs.
const ORDI_S1RX: RosterRow = {
  id: 'ordi-s1rx', name: 'Ordi Ess1 RX Kwattro', kind: 's1rx', cls: 'rx', sub: 'Supercar',
  rimIn: 17,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.2, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1300, lf: 1.037, lr: 1.432, len: 3.975, wid: 1.83, trackWidth: 1.61,
  tyreWidth: 0.235, wheelR: tyreR(235, 40, 17),
  drive: 0.45, brakeBiasF: 0.65, caF: 112000, caR: 118000, mu: 1.48,
  curve: realCurve({ idle: 1500, low: 0.55, nm: 750, nmFrom: 3500, nmTo: 5000,
    kw: 412, kwAt: 6600, redline: 7500 }),
  redline: 7500, upshiftRpm: 7100, downshiftRpm: 3500, idleRpm: 1500,
  gears: RX_SIX, finalDrive: 4.2, dragC: 0.6,
  aeroK: 1.4, downforceF: 0.6, downforceR: 1.2, susF: 1.1, susZ: 0.46,
  // EST: white, the black roof arch and flares (the second colour), the wing yellow
  paint: '#f2f2ee', trim: '#16181d', glass: '#2a2f38', rim: '#16181d',
};

// Citroen DS3 RX Supercar, Liam Doran's Monster Energy car (its 01/2013 spec sheet): the 2.0
// turbo four across the front (2,020 cc, Julian Godfrey Engineering), 440 kW (590 bhp) at 5,500,
// 900 Nm at 3,850; 1300 kg with the driver (the rule; 1,100 the car alone); 4WD, Sadev
// six-speed sequential; 3,948 x 1,820, wheelbase 2,461, tracks 1,618; Speedline 8x17, Toyo.
// EST: 58 / 42, the 6,250 limit (at most the peak's rpm / 0.88: the curve's 0.88 of its torque
// at a 7,500 limit made 528 kW), the box and final drive (~200 km/h), 235/40 R17, the aero,
// 0-100 (~1.9 s, the class), the springs. Monster black with the green (EST: check photos).
const CITRONE_DS3RX: RosterRow = {
  id: 'citrone-ds3rx', name: 'Citrone DeeEss3 RX', kind: 'ds3rx', cls: 'rx', sub: 'Supercar',
  rimIn: 17,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.2, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1300, lf: 1.034, lr: 1.427, len: 3.948, wid: 1.82, trackWidth: 1.618,
  tyreWidth: 0.235, wheelR: tyreR(235, 40, 17),
  drive: 0.45, brakeBiasF: 0.65, caF: 112000, caR: 118000, mu: 1.48,
  curve: realCurve({ idle: 1500, low: 0.55, nm: 900, nmFrom: 3400, nmTo: 4300,
    kw: 440, kwAt: 5500, redline: 6250 }),
  redline: 6250, upshiftRpm: 6000, downshiftRpm: 3300, idleRpm: 1500,
  gears: RX_SIX, finalDrive: 3.65, dragC: 0.6,
  aeroK: 1.4, downforceF: 0.6, downforceR: 1.2, susF: 1.1, susZ: 0.46,
  paint: '#202329', trim: '#6cc04a', glass: '#2a2f38', rim: '#16181d',
};

// Volvo C30 RX Supercar, Frode Holte's car (Euro RX 2010-12; rallycrossworld, rallycrossbrx):
// a four-cylinder 2.0 turbo, 4WD, sequential; 1300 kg with the driver (the rule); the road C30's
// 4,252 long, wheelbase 2,640 (auto-data) - ~180 mm longer than the S1's and the DS3's. THIN: no
// tech sheet - EST its 420 kW at 6,600 and 850 Nm (the class's range), the width (1.85) and track
// (1.6), 58 / 42, the box and final drive (~200 km/h), 235/40 R17, the aero, the springs, its
// colours.
const VOLVOH_C30RX: RosterRow = {
  id: 'volvoh-c30rx', name: 'Volvoh See30 RX', kind: 'c30rx', cls: 'rx', sub: 'Supercar',
  rimIn: 17,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.2, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1300, lf: 1.109, lr: 1.531, len: 4.252, wid: 1.85, trackWidth: 1.6,
  tyreWidth: 0.235, wheelR: tyreR(235, 40, 17),
  drive: 0.45, brakeBiasF: 0.65, caF: 112000, caR: 118000, mu: 1.48,
  curve: realCurve({ idle: 1500, low: 0.55, nm: 850, nmFrom: 3500, nmTo: 4500,
    kw: 420, kwAt: 6600, redline: 7500 }),
  redline: 7500, upshiftRpm: 7100, downshiftRpm: 3500, idleRpm: 1500,
  gears: RX_SIX, finalDrive: 4.4, dragC: 0.6,
  aeroK: 1.4, downforceF: 0.6, downforceR: 1.2, susF: 1.1, susZ: 0.46,
  paint: '#2e6fc2', trim: '#f2f2ee', glass: '#2a2f38', rim: '#16181d',
};

// Olsbergs MSE Supercar Lites (GRC Lites / World RX RX2; conceptcarz 2015, supercarlites.com,
// the RX2 2017 regulations): a tubular spaceframe under a composite Fiesta-style three-door body,
// the Ford Duratec 2.4 NA four mounted along the car BEHIND the driver, 231 kW (310 bhp), 300 Nm;
// 1100 kg with the driver (2015; 1,210 the RX2 of 2017); permanent 4WD, two LSDs, Sadev
// six-speed sequential; 3,800 x 1,800, wheelbase 2,489; KMC 8x17. EST: the torque's rpm, the
// 8,000 limit, 45 / 55, the box and final drive (~185 km/h), 225/45 R17, the aero, the springs.
const OLSBUGS_RXLITE: RosterRow = {
  id: 'olsbugs-rxlite', name: 'Olsbugs RX Lite', kind: 'rxlite', cls: 'rx', sub: 'RX Lites',
  rimIn: 17,   // its real rim, inches (what tyres fit)
  cg: 0.47, rideH: 0.19, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1100, lf: 1.369, lr: 1.12, len: 3.8, wid: 1.8, trackWidth: 1.58,
  tyreWidth: 0.225, wheelR: tyreR(225, 45, 17),
  drive: 0.45, brakeBiasF: 0.62, caF: 100000, caR: 108000, mu: 1.45,
  curve: realCurve({ idle: 1300, low: 0.6, nm: 300, nmFrom: 5000, nmTo: 6500,
    kw: 231, kwAt: 7300, redline: 8000 }),
  redline: 8000, upshiftRpm: 7700, downshiftRpm: 4200, idleRpm: 1300,
  gears: RX_SIX, finalDrive: 5.2, dragC: 0.55,
  aeroK: 1.2, downforceF: 0.4, downforceR: 0.8, susF: 1.1, susZ: 0.46,
  paint: '#c8102e', trim: '#f2f2ee', glass: '#2a2f38', rim: '#16181d',
};

// Citroen C2 Super 1600 (tech-racingcars; en.wikipedia): the TU5 JP4 1.6 16v NA across the front,
// 168 kW (225 bhp) at 8,500, 201 Nm at 7,000; 1000 kg (the RX rule, with the driver); 60 / 40
// (Citroen's 2003 launch sheet); FWD, six-speed sequential; 3,666 x 1,795, wheelbase 2,326,
// tracks 1,633 / 1,568. EST: the 9,200 limit, the box and final drive (~185 km/h), the Michelin
// 17/63-17 (as the other S1600s), the springs, 0-100 (~4.5 s).
const CITRONE_C2S16: RosterRow = {
  id: 'citrone-c2s16', name: 'Citrone See2 S1600', kind: 'c2s16', cls: 'rx', sub: 'Super 1600',
  rimIn: 17,   // its real rim, inches (what tyres fit)
  cg: 0.48, rideH: 0.15, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1000, lf: 0.93, lr: 1.396, len: 3.666, wid: 1.795, trackWidth: 1.6,
  tyreWidth: 0.17, wheelR: tyreR(170, 58, 17),
  drive: 1.0, brakeBiasF: 0.65, caF: 100000, caR: 90000, mu: 1.43,
  curve: realCurve({ idle: 1200, low: 0.5, nm: 201, nmFrom: 6500, nmTo: 7500,
    kw: 168, kwAt: 8500, redline: 9200 }),
  redline: 9200, upshiftRpm: 8900, downshiftRpm: 5500, idleRpm: 1200,
  gears: S1600_SIX, finalDrive: 5.6, dragC: dragOf(0.38, 1.95),
  susF: 1.15, susZ: 0.44,
  paint: '#f2f2ee', trim: '#c8102e', glass: '#2a2f38', rim: '#f2f2ee',
};

// Lada Kalina Super 1600 - THIN: no Kalina S1600 sheet found. The engine is Lada's own S1600's
// (the 2112-based 1.6 16v, Za Rulyom 2004): 140 kW (190 hp) at 8,700, 164 Nm at 6,800, usable
// 6,500-9,000, Sadev six-speed sequential; 1000 kg (the RX rule, with the driver); the road
// Kalina hatch's body - five doors, 3,850 long, wheelbase 2,470 (en.wikipedia). EST: the width
// over its arches (1.78), the track, 60 / 40, the 9,200 limit, the final drive (~180 km/h),
// 17/63-17, the springs, 0-100 (~5.0 s); Lada Sport's white, red and blue.
const LARDER_KALINA: RosterRow = {
  id: 'larder-kalina', name: 'Larder Kalina S1600', kind: 'kalina', cls: 'rx', sub: 'Super 1600',
  rimIn: 17,   // its real rim, inches (what tyres fit)
  cg: 0.49, rideH: 0.15, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1000, lf: 0.988, lr: 1.482, len: 3.85, wid: 1.78, trackWidth: 1.56,
  tyreWidth: 0.17, wheelR: tyreR(170, 58, 17),
  drive: 1.0, brakeBiasF: 0.65, caF: 100000, caR: 90000, mu: 1.43,
  curve: realCurve({ idle: 1200, low: 0.5, nm: 164, nmFrom: 6300, nmTo: 7300,
    kw: 140, kwAt: 8700, redline: 9200 }),
  redline: 9200, upshiftRpm: 8900, downshiftRpm: 5500, idleRpm: 1200,
  gears: S1600_SIX, finalDrive: 5.8, dragC: dragOf(0.39, 2.0),
  susF: 1.15, susZ: 0.44,
  paint: '#f2f2ee', trim: '#1d3f9a', glass: '#2a2f38', rim: '#f2f2ee',
};

// Fiat Punto Super 1600 (the second Punto, 2000-05; it.wikipedia, FIA homologation 5609): the
// 1.6 16v NA across the front (from the 1.8 HGT's), 158 kW (215 CV) at 8,250; 1000 kg; FWD,
// plate LSD, Hewland six-speed sequential; 3,800 x 1,782, wheelbase 2,460; Michelin 17/63-17.
// EST: the torque (~188 Nm at ~7,000: none reliable), the 9,000 limit, the track, 60 / 40, the
// final drive (~185 km/h), the springs, 0-100 (~4.7 s); Fiat's red, white and green.
const FYAT_PUNTOS16: RosterRow = {
  id: 'fyat-puntos16', name: 'Fyat Puntoh S1600', kind: 'puntos16', cls: 'rx', sub: 'Super 1600',
  rimIn: 17,   // its real rim, inches (what tyres fit)
  cg: 0.48, rideH: 0.15, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1000, lf: 0.984, lr: 1.476, len: 3.8, wid: 1.782, trackWidth: 1.58,
  tyreWidth: 0.17, wheelR: tyreR(170, 58, 17),
  drive: 1.0, brakeBiasF: 0.65, caF: 100000, caR: 90000, mu: 1.43,
  curve: realCurve({ idle: 1200, low: 0.5, nm: 188, nmFrom: 6500, nmTo: 7300,
    kw: 158, kwAt: 8250, redline: 9000 }),
  redline: 9000, upshiftRpm: 8700, downshiftRpm: 5300, idleRpm: 1200,
  gears: S1600_SIX, finalDrive: 5.5, dragC: dragOf(0.38, 1.95),
  susF: 1.15, susZ: 0.44,
  paint: '#c8102e', trim: '#f2f2ee', glass: '#2a2f38', rim: '#f2f2ee',
};

// THE FOLKRACE CARS (Sweden's beginner rallycross; SBF FR-T 2026-2028): a type-approved saloon,
// two-wheel drive, NA only (any engine, kept near stock by the claim price - any car can be bought
// for ~11,000 SEK after a meeting), bumpers off, a cage, a 12 l tank, flares at most 50 mm, the
// wheel inside a 240 mm template. No minimum weight: the road car's kerb weight less the fuel,
// spare, interior, bumpers, plus the cage (~-120 kg, EST), without the driver as the road cars.

// Volvo 240 GL 2.3 saloon (244, 1989-93; ultimatespecs) as a folkrace car: the B230F 2.3 eight-
// valve four along the front, 85 kW (116 PS) at 5,400, 185 Nm at 2,500; RWD, M47 five-speed;
// 4,780 x 1,720, wheelbase 2,650, tracks 1,430 / 1,360; 185/70 R14; 1,274 kg kerb. EST: ~1150 kg
// stripped, 52 / 48, the 6,000 limit, the M47's ratios and the 3.73 axle, Cd 0.40, the springs.
const VOLVOH_240FOLK: RosterRow = {
  id: 'volvoh-240folk', name: 'Volvoh 240 Folkrace', kind: 'folk240', cls: 'rx', sub: 'Folkrace',
  rimIn: 14,   // its real rim, inches (what tyres fit)
  cg: 0.55, rideH: 0.17, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1150, lf: 1.272, lr: 1.378, len: 4.78, wid: 1.72, trackWidth: 1.4,
  tyreWidth: 0.185, wheelR: tyreR(185, 70, 14),
  drive: 0.0, brakeBiasF: 0.66, caF: 80000, caR: 84000, mu: 1.0,
  curve: realCurve({ idle: 850, low: 0.7, nm: 185, nmFrom: 2300, nmTo: 3200,
    kw: 85, kwAt: 5400, redline: 6000 }),
  redline: 6000, upshiftRpm: 5700, downshiftRpm: 2500, idleRpm: 850,
  gears: VOLVO_M47, finalDrive: 3.73, dragC: dragOf(0.4, 2.0),
  susF: 1.3, susZ: 0.4,
  paint: '#3a5f8a', trim: '#b8b2a2', glass: '#2a2f38', rim: '#2a2d34',
};

// Saab 900 i 2.0i 16v (B202, 1989-93; auto-data, carsales) three-door as a folkrace car: the
// 2.0 16v four along the front, turned round (its gearbox in the sump), 94 kW (126 hp) at 6,000,
// 170 Nm at 3,000; FWD, five-speed; 4,680 x 1,690, wheelbase 2,515, tracks 1,430 / 1,440;
// 185/65 R15; 1,200 kg. EST: ~1080 kg stripped, 62 / 38, the 6,500 limit, the ratios and the
// 3.82 final drive, Cd 0.36, the springs.
const SARB_900FOLK: RosterRow = {
  id: 'sarb-900folk', name: 'Sarb 900 Folkrace', kind: 'folk900', cls: 'rx', sub: 'Folkrace',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.55, rideH: 0.17, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1080, lf: 0.956, lr: 1.559, len: 4.68, wid: 1.69, trackWidth: 1.435,
  tyreWidth: 0.185, wheelR: tyreR(185, 65, 15),
  drive: 1.0, brakeBiasF: 0.68, caF: 80000, caR: 72000, mu: 1.0,
  curve: realCurve({ idle: 850, low: 0.65, nm: 170, nmFrom: 2800, nmTo: 3800,
    kw: 94, kwAt: 6000, redline: 6500 }),
  redline: 6500, upshiftRpm: 6200, downshiftRpm: 2800, idleRpm: 850,
  gears: [3.385, 1.947, 1.321, 0.954, 0.756], finalDrive: 3.82, dragC: dragOf(0.36, 2.0),
  susF: 1.3, susZ: 0.4,
  paint: '#8a1c1c', trim: '#16181d', glass: '#2a2f38', rim: '#2a2d34',
};

// Volvo 740 GL 2.3 saloon (744; cars-data, ultimatespecs) as a folkrace car: the B230F 2.3,
// 85 kW (116 PS) at 5,400, 183 Nm at 2,500; RWD, M47 five-speed; 4,785 x 1,750, wheelbase 2,770
// (120 mm longer than the 240's), tracks 1,470 / 1,460; 185/70 R14; 1,231-1,302 kg. EST: ~1160 kg
// stripped, 52 / 48, the 6,000 limit, the M47's ratios and the 3.73 axle, Cd 0.40, the springs.
const VOLVOH_740FOLK: RosterRow = {
  id: 'volvoh-740folk', name: 'Volvoh 740 Folkrace', kind: 'folk740', cls: 'rx', sub: 'Folkrace',
  rimIn: 14,   // its real rim, inches (what tyres fit)
  cg: 0.55, rideH: 0.17, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1160, lf: 1.33, lr: 1.44, len: 4.785, wid: 1.75, trackWidth: 1.465,
  tyreWidth: 0.185, wheelR: tyreR(185, 70, 14),
  drive: 0.0, brakeBiasF: 0.66, caF: 82000, caR: 86000, mu: 1.0,
  curve: realCurve({ idle: 850, low: 0.7, nm: 183, nmFrom: 2300, nmTo: 3200,
    kw: 85, kwAt: 5400, redline: 6000 }),
  redline: 6000, upshiftRpm: 5700, downshiftRpm: 2500, idleRpm: 850,
  gears: VOLVO_M47, finalDrive: 3.73, dragC: dragOf(0.4, 2.05),
  susF: 1.3, susZ: 0.4,
  paint: '#c9ccd4', trim: '#2e4a2e', glass: '#2a2f38', rim: '#2a2d34',
};

/** Batch 4's first half (the RX Supercars, the RX Lite, the C2), each behind its switch. */
const FIRST_HALF: RosterRow[] = [...(FIX.s1rx ? [ORDI_S1RX] : []),
  ...(FIX.ds3rx ? [CITRONE_DS3RX] : []), ...(FIX.c30rx ? [VOLVOH_C30RX] : []),
  ...(FIX.rxlite ? [OLSBUGS_RXLITE] : []), ...(FIX.c2s16 ? [CITRONE_C2S16] : [])];

/** Batch 4's other S1600s, each behind its switch. */
const S1600S: RosterRow[] = [...(FIX.kalina ? [LARDER_KALINA] : []),
  ...(FIX.puntos16 ? [FYAT_PUNTOS16] : [])];

/** Batch 4's folkrace cars, each behind its switch. */
const FOLKRACE: RosterRow[] = [...(FIX.folk240 ? [VOLVOH_240FOLK] : []),
  ...(FIX.folk900 ? [SARB_900FOLK] : []), ...(FIX.folk740 ? [VOLVOH_740FOLK] : [])];

/** Car batch 4's rows (newcars.ts NEW_CARS takes them). */
export const BATCH4_CARS: RosterRow[] = [...FIRST_HALF, ...S1600S, ...FOLKRACE];

/** The RX types only batch 4's cars race in, for cars.ts CLASSES (none with their switches off). */
export const RX_NEW_SUBS: string[] = [...(FIX.rxlite ? ['RX Lites'] : []),
  ...(FIX.folk240 || FIX.folk900 || FIX.folk740 ? ['Folkrace'] : [])];
