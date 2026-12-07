// newcars12.ts - CAR BATCH 8 PART A: FOUR VANS AND A MONSTER TRUCK (owner's agreed list, TODO.md
// CARS: "lorries and artics with cargo ... vans, 4x4 trucks, trophy trucks, Dakar support trucks,
// a monster truck"; the cargo lorries wait for the cargo system, docs/specs/cargo.md). The roster
// has the Transit Custom, MWB, SWB and LWB and the Sprinter, so the vans here are the other UK
// best sellers: the Volkswagen Transporter T5, the Citroen Berlingo, the Vauxhall Vivaro and the
// Ford Transit Connect; the monster truck is its own vehicle in Offroad / Monster truck. Each
// behind its own switch (core/fixes.ts) until the owner passes it; the vans in the UK traffic at
// their share of the vans (VAN_SHARE), the monster truck in none. The figures are published ones
// where a page gave them (each row's comment names it); every number marked EST is a guess and
// says why. The names are PROPOSED 12-08 (NOTES.md register).
import type { RosterRow } from './cars.ts';
import { FIX } from './core/fixes.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';

// a van's share of the traffic per licensed vehicle: the Sprintah's 0.14 for ~267,000 licensed
// LGVs in GB (DfT VEH0120 via Statista, 2022; ai/trafficCtx.ts)
const VAN_SHARE = 0.14 / 267000;

// Volkswagen Transporter T5 2.5 TDI 130 (2003-09, five-speed manual, FWD; en.wikipedia.org/wiki/
// Volkswagen_Transporter_(T5)): the 2.5 TDI five along the nose, 96 kW (131 PS) and 340 Nm;
// 4,892 mm (short wheelbase) x 1,904 mm, wheelbase 3,000 mm, height 1,935 mm up. EST (the page
// gave none): the power's 3,500 rpm and the torque's band (2,000-2,500), the 4,500 limit, the
// kerb weight 1,850 kg, the ratios (3.78 / 2.12 / 1.36 / 0.97 / 0.76) and the 3.7 final (set for
// ~170 km/h), 205/65 R16 tyres, the 1.62 track, Cd 0.36 x 3.2 m^2, 58 / 42, the CG, springs;
// ABS, no traction control.
const TRANSPORTA: RosterRow = {
  id: 'vee-dub-transporta', name: 'Volkswagon Transporta T5 2.5 TDI', kind: 'van', cls: 'road',
  rimIn: 16,   // its real rim, inches (what tyres fit)
  cg: 0.8, rideH: 0.18, cyl: 5,
  aids: { abs: true, tcs: false },
  mass: 1850, lf: 1.26, lr: 1.74, len: 4.892, wid: 1.904, trackWidth: 1.62,
  tyreWidth: 0.205, wheelR: tyreR(205, 65, 16),
  drive: 1.0, brakeBiasF: 0.68, caF: 120000, caR: 90000, mu: 0.9,
  curve: realCurve({ idle: 850, low: 0.55, nm: 340, nmFrom: 2000, nmTo: 2500,
    kw: 96, kwAt: 3500, redline: 4500 }),
  redline: 4500, upshiftRpm: 4100, downshiftRpm: 1500, idleRpm: 850,
  gears: [3.78, 2.12, 1.36, 0.97, 0.76], finalDrive: 3.7, dragC: dragOf(0.36, 3.2),
  susF: 1.3, susZ: 0.4,
  // the white van, black bumpers and trim, a silver badge
  paint: '#f0f0ea', trim: '#2a2d34', glass: '#2a2f38', rim: '#5a5f69',
};

// Citroen Berlingo first generation 1.6 HDi 90 (1996-2008, five-speed manual, FWD;
// en.wikipedia.org/wiki/Citro%C3%ABn_Berlingo): the 1.6 HDi four across the nose, 68 kW (92 PS,
// the page's 55-68 kW range) and 216 Nm (its 169-216 range); 4,135 x 1,820 mm, height 1,725 mm,
// wheelbase 2,695 mm. EST (not on the page): the power's 4,000 rpm and the torque's band (1,750-
// 2,500), the 4,800 limit, a kerb weight of 1,230 kg, the ratios (3.58 / 1.93 / 1.28 / 0.93 /
// 0.74) and the 3.64 final (for ~165 km/h), 175/65 R14 tyres, the 1.5 track, Cd 0.37 x 2.5 m^2,
// 58 / 42, the CG, springs; no ABS.
const BERLINGOH: RosterRow = {
  id: 'citrone-berlingoh', name: 'Citrone Berlingoh 1.6 HDi', kind: 'van', cls: 'road',
  rimIn: 14,   // its real rim, inches (what tyres fit)
  cg: 0.7, rideH: 0.16, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1230, lf: 1.132, lr: 1.563, len: 4.135, wid: 1.82, trackWidth: 1.5,
  tyreWidth: 0.175, wheelR: tyreR(175, 65, 14),
  drive: 1.0, brakeBiasF: 0.68, caF: 90000, caR: 65000, mu: 0.9,
  curve: realCurve({ idle: 800, low: 0.55, nm: 216, nmFrom: 1750, nmTo: 2500,
    kw: 68, kwAt: 4000, redline: 4800 }),
  redline: 4800, upshiftRpm: 4400, downshiftRpm: 1500, idleRpm: 800,
  gears: [3.58, 1.93, 1.28, 0.93, 0.74], finalDrive: 3.64, dragC: dragOf(0.37, 2.5),
  susF: 1.4, susZ: 0.38,
  // the white van, grey bumpers, a red chevron
  paint: '#f0f0ea', trim: '#5a5f69', glass: '#2a2f38', rim: '#5a5f69',
};

// Vauxhall Vivaro A 2.0 CDTi 115 (2006-14, a Renault Trafic's twin, six-speed manual, FWD;
// en.wikipedia.org/wiki/Vauxhall_Vivaro and the Trafic II's sheets): the 2.0 CDTi four across the
// nose, 84 kW (115 PS) at 3,500 and 290 Nm at 1,500-2,000; the SWB 4,782 x 1,904 mm, wheelbase
// 3,098 mm, height 1,965 mm. EST (the sheets gave none): the 4,500 limit, a kerb weight of 1,800
// kg, the ratios (3.73 / 2.19 / 1.4 / 1.0 / 0.8 / 0.67) and the 3.94 final, 205/65 R16 tyres, the
// 1.62 track, Cd 0.37 x 3.3 m^2, 58 / 42, the CG, springs; ABS.
const VIVARRO: RosterRow = {
  id: 'vaxhaul-vivarro', name: 'Vaxhaul Vivarro 2.0 CDTi', kind: 'van', cls: 'road',
  rimIn: 16,   // its real rim, inches (what tyres fit)
  cg: 0.82, rideH: 0.18, cyl: 4,
  aids: { abs: true, tcs: false },
  mass: 1800, lf: 1.301, lr: 1.797, len: 4.782, wid: 1.904, trackWidth: 1.62,
  tyreWidth: 0.205, wheelR: tyreR(205, 65, 16),
  drive: 1.0, brakeBiasF: 0.68, caF: 120000, caR: 90000, mu: 0.9,
  curve: realCurve({ idle: 800, low: 0.55, nm: 290, nmFrom: 1500, nmTo: 2000,
    kw: 84, kwAt: 3500, redline: 4500 }),
  redline: 4500, upshiftRpm: 4100, downshiftRpm: 1500, idleRpm: 800,
  gears: [3.73, 2.19, 1.4, 1.0, 0.8, 0.67], finalDrive: 3.94, dragC: dragOf(0.37, 3.3),
  susF: 1.3, susZ: 0.4,
  // the white van, black bumpers, the red badge's strip
  paint: '#f0f0ea', trim: '#2a2d34', glass: '#2a2f38', rim: '#5a5f69',
};

// Ford Transit Connect Mk1 1.8 TDCi 90 (2002-13, five-speed manual, FWD; en.wikipedia.org/wiki/
// Ford_Transit_Connect): the Duratorq 1.8 four across the nose, 66 kW (90 PS) and 200 Nm; the
// short wheelbase 2,664 mm, 4,278 x 1,795 mm, height 1,814 mm. EST (not on the page): the power's
// 3,800 rpm and the torque's band (1,800-2,200), the 4,600 limit, a kerb weight of 1,330 kg, the
// ratios (3.58 / 1.93 / 1.28 / 0.95 / 0.76) and the 3.74 final (for ~160 km/h), 195/65 R15 tyres,
// the 1.54 track, Cd 0.36 x 2.6 m^2, 58 / 42, the CG, springs; ABS.
const CONNECTT: RosterRow = {
  id: 'fjord-connectt', name: 'Fjord Transfit Connectt 1.8 TDCi', kind: 'van', cls: 'road',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.7, rideH: 0.17, cyl: 4,
  aids: { abs: true, tcs: false },
  mass: 1330, lf: 1.119, lr: 1.545, len: 4.278, wid: 1.795, trackWidth: 1.54,
  tyreWidth: 0.195, wheelR: tyreR(195, 65, 15),
  drive: 1.0, brakeBiasF: 0.68, caF: 95000, caR: 70000, mu: 0.9,
  curve: realCurve({ idle: 800, low: 0.55, nm: 200, nmFrom: 1800, nmTo: 2200,
    kw: 66, kwAt: 3800, redline: 4600 }),
  redline: 4600, upshiftRpm: 4200, downshiftRpm: 1500, idleRpm: 800,
  gears: [3.58, 1.93, 1.28, 0.95, 0.76], finalDrive: 3.74, dragC: dragOf(0.36, 2.6),
  susF: 1.4, susZ: 0.38,
  // the white van, grey bumpers, the blue oval
  paint: '#f0f0ea', trim: '#5a5f69', glass: '#2a2f38', rim: '#5a5f69',
};

// Monster truck, a Grave Digger-class Monster Jam truck (en.wikipedia.org/wiki/Monster_truck):
// engines "up to 575 cubic inches (9.42 L)", supercharged and on methanol; competitors "must
// weigh at least 10,000 pounds (4,500 kg)"; 66 x 43 inch tyres on 25-inch rims ("66-inch
// (170 cm) in diameter, 43-inch (110 cm) in width"); about 12 feet (3.7 m) tall; a modified
// two-speed automatic (a Powerglide's); four-wheel steering; the record 101.84 mph is a special
// truck's. EST (the page gave none): the 1,119 kW (1,500 hp) the class is quoted at, at 7,000 rpm,
// the torque (1,500 Nm at 4,500-6,000) and the 7,800 limit, the 1.76 / 1.0 ratios and a final
// drive of 18 (portal hubs and axle together, set for ~120 km/h: a show truck's), the 5.2 x 3.5 m
// footprint (a 3.3 m wheelbase, track 2.4 m), 4WD, Cd 0.8 x 8.5 m^2, the CG height, the soft
// four-link springs and the tyres' grip and stiffness, no ABS or traction control.
const MONSTA: RosterRow = {
  id: 'gravedigga-monsta', name: 'Gravedigga Monsta Truck', kind: 'monsta', cls: 'offroad',
  rimIn: 25,   // its real rim, inches (what tyres fit)
  stockTyre: 'all-terrain',
  cg: 1.5, rideH: 0.9, cyl: 8,
  aids: { abs: false, tcs: false },
  mass: 4536, lf: 1.65, lr: 1.65, len: 5.2, wid: 3.5, trackWidth: 2.4,
  // 66 x 43 R25: 1.68 m across, 1.09 m wide
  tyreWidth: 1.09, wheelR: 0.838,
  drive: 0.5, brakeBiasF: 0.5, caF: 500000, caR: 500000, mu: 1.0,
  curve: realCurve({ idle: 1500, low: 0.6, nm: 1500, nmFrom: 4500, nmTo: 6000,
    kw: 1119, kwAt: 7000, redline: 7800 }),
  redline: 7800, upshiftRpm: 7400, downshiftRpm: 4000, idleRpm: 1500,
  gears: [1.76, 1.0], finalDrive: 20, dragC: dragOf(0.8, 8.5),
  susF: 0.8, susZ: 0.9,
  // the black and green of a Grave Digger's colours' neighbour: black, a green band (big)
  paint: '#1c1e22', trim: '#3aa83a', glass: '#2a2f38', rim: '#16181d',
};

/** One batch-8 van: its row, its switch and its UK licensed count. */
interface Batch8Van { row: RosterRow; isOn: boolean; licensed: number }

// the licensed counts (GB; no model-level DfT VEH0120 was available offline, so ALL are EST by the
// models' sales: the T5 and T6 together ~250,000, the Vivaro A ~160,000, the Berlingo ~100,000, the
// Transit Connect ~110,000)
const VANS: Batch8Van[] = [
  { row: TRANSPORTA, isOn: FIX.transporta, licensed: 250000 },
  { row: BERLINGOH, isOn: FIX.berlingoh, licensed: 100000 },
  { row: VIVARRO, isOn: FIX.vivarro, licensed: 160000 },
  { row: CONNECTT, isOn: FIX.connectt, licensed: 110000 },
];

/** Car batch 8 part A's rows that are switched on (newcars.ts NEW_CARS takes them). */
export const BATCH8_CARS: RosterRow[] = [
  ...VANS.filter((van) => van.isOn).map((van) => van.row), ...(FIX.monsta ? [MONSTA] : [])];

/** Batch 8's traffic weights (ai/trafficCtx.ts VEH), each off the vans' pool. */
export const BATCH8_TRAFFIC: { carId: string; weight: number }[] = VANS
  .filter((van) => van.isOn)
  .map((van) => ({ carId: van.row.id, weight: van.licensed * VAN_SHARE }));

/** The weight batch 8 takes off the vans' pool (the Transits keep their parts of the rest). */
export const batch8VanShare = (): number => BATCH8_TRAFFIC
  .reduce((sum, van) => sum + van.weight, 0);
