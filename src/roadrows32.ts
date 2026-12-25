// roadrows32.ts - CAR BATCH 19's NEW ROAD CARS (roadversions.ts PAIRS, roadrows.ts takes them):
// the road twins of the four new Drift Pro builds (the Toyoter GT86, the Nissun Sylvya S14, the
// Madza RX-Eight, the Fjord Mustung GT 5.0) and of the Suzooki Escoodo hill climb car, each the
// same id and body (its painter) as its race row (newcars32.ts), its road figures, a road livery
// (its stock paint; no number, no stripes). Marks: READ = a page was read this chunk, RECALL = the
// published figure as remembered, EST = a guess that the comment says why. The ratios and final
// drives are set for each car's published top speed at its limiter.
import type { RosterRow } from './cars.ts';
import { roadRow } from './rxroadrows18.ts';

// Toyota GT86 (2012-21, FA20 2.0 flat-four, six-speed manual, RWD): 147 kW (200 PS) at 7,000 and
// 205 Nm at 6,400 (READ: CarExpert, Carsales); 1,257 kg (READ: CarExpert; Parkers 1,270); 4,240 x
// 1,775 mm, wheelbase 2,570 (READ); 215/45 R17; track 1,520, the 6MT's ratios (3.626 / 2.188 /
// 1.541 / 1.213 / 1.0 / 0.767) and final 4.1 (RECALL), 226 km/h, 0-100 7.6 s (RECALL). EST: the
// torque's band (4,000-6,600), the 7,400 limit, Cd 0.27 x 1.95 m^2, 47 / 53.
const GT86_ROAD = roadRow({
  id: 'toyoter-gt86', name: 'Toyoter GT86', kind: 'gt86', rimIn: 17, mass: 1257, front: 0.47,
  maker: 'toyoter', cg: 0.45, rideH: 0.12,
  len: 4.24, wid: 1.775, wheelbase: 2.57, trackWidth: 1.52, drive: 0, tyre: [215, 45],
  kw: 147, kwAt: 7000, nm: 205, nmFrom: 4000, nmTo: 6600, redline: 7400,
  gears: [3.626, 2.188, 1.541, 1.213, 1, 0.767], finalDrive: 4.1, cd: 0.27, area: 1.95, mu: 1.2,
  paint: '#c8102e',
});

// Nissan Silvia K's Type S (S14, 1994-96, SR20DET 2.0 turbo, five-speed manual, RWD): 162 kW (220
// PS) at 6,000 and 274 Nm at 4,800, 1,220 kg, 4,500 x 1,730 mm, wheelbase 2,525 (READ: the
// maker's heritage page). RECALL: 205/55 R16, track 1,480, the S13's ratios (3.321 / 1.902 /
// 1.308 / 1.0 / 0.759) and final 4.083. EST: the torque's band (3,500-5,200), the 7,200 limit,
// Cd 0.32 x 1.9 m^2, 54 / 46.
const S14_ROAD = roadRow({
  id: 'sylvya-s14', name: 'Nissun Sylvya S14', kind: 'sylvya14', rimIn: 16, mass: 1220,
  front: 0.46, maker: 'nissun', cg: 0.48, rideH: 0.12,
  len: 4.5, wid: 1.73, wheelbase: 2.525, trackWidth: 1.48, drive: 0, tyre: [205, 55],
  kw: 162, kwAt: 6000, nm: 274, nmFrom: 3500, nmTo: 5200, redline: 7200,
  gears: [3.321, 1.902, 1.308, 1, 0.759], finalDrive: 4.083, cd: 0.32, area: 1.9, mu: 1.2,
  paint: '#e8eaee',
});

// Mazda RX-8 (Series 1, 2003-08, Renesis 1.3 two-rotor, six-speed manual, RWD): 170 kW (231 PS)
// at 8,200 and 211 Nm at 5,500 (READ: catalogues; the 192 PS 141 kW Renesis is the other
// state of tune), 4,430 x 1,770 mm and wheelbase 2,700 (READ: Top Gear). RECALL: 1,310 kg (Top
// Gear gives 1,350), 225/45 R18, track 1,500, the ratios (3.760 / 2.269 / 1.646 / 1.187 / 1.0 /
// 0.843) and final 4.444. EST: the torque's band (4,500-6,500), the 9,000 limit, Cd 0.30 x 2.0
// m^2, 50 / 50. The rotary counts as a four.
const RX8_ROAD = roadRow({
  id: 'madza-rx8', name: 'Madza RX-Eight', kind: 'rx8', rimIn: 18, mass: 1310, front: 0.5,
  maker: 'madza', cg: 0.46, rideH: 0.12,
  len: 4.43, wid: 1.77, wheelbase: 2.7, trackWidth: 1.5, drive: 0, tyre: [225, 45],
  kw: 170, kwAt: 8200, nm: 211, nmFrom: 4500, nmTo: 6500, redline: 9000,
  gears: [3.76, 2.269, 1.646, 1.187, 1, 0.843], finalDrive: 4.444, cd: 0.3, area: 2, mu: 1.2,
  paint: '#2a2d34',
});

// Ford Mustang GT (S550, 2015-17, the 5.0 Coyote V8, six-speed manual, RWD): 324 kW (435 hp) at
// 6,500 and 542 Nm (400 lb-ft) at 4,250, 1,681 kg (a database; US listings 1,680, the Australian
// 1,747), 4,784 x 1,916 mm, wheelbase 2,720 (READ: auto-data, cars.com). RECALL: 255/40 R19, track
// 1,580, the Getrag MT82's ratios (3.66 / 2.43 / 1.69 / 1.32 / 1.0 / 0.65) and final 3.73. EST:
// the torque's band (3,500-5,500), the 7,000 limit, Cd 0.36 x 2.2 m^2, 54 / 46.
const MUSTANG_ROAD = roadRow({
  id: 'mustung-s550', name: 'Fjord Mustung GT 5.0', kind: 's550', rimIn: 19, mass: 1681,
  front: 0.46, maker: 'fjord', cg: 0.5, rideH: 0.13, cyl: 8,
  len: 4.784, wid: 1.916, wheelbase: 2.72, trackWidth: 1.58, drive: 0, tyre: [255, 40],
  kw: 324, kwAt: 6500, nm: 542, nmFrom: 3500, nmTo: 5500, redline: 7000,
  gears: [3.66, 2.43, 1.69, 1.32, 1, 0.65], finalDrive: 3.73, cd: 0.36, area: 2.2, mu: 1.3,
  paint: '#c8102e',
});

// Suzuki Escudo 2.0 (the third generation, 2005-, the J20A 2.0 four, five-speed manual, four-wheel
// drive; sold as the Grand Vitara abroad), three-door: wheelbase 2,440, 3,950-4,005 x 1,810 mm,
// 1,420 kg at the light end (READ: Wikipedia). RECALL: 104 kW (140 PS) at 6,000 and 183 Nm at
// 4,000, 225/70 R16, track 1,540, the ratios (3.652 / 1.947 / 1.423 / 1.0 / 0.795) and final
// 4.3 with a 1.0 / 1.9 low range not modelled. EST: the 6,500 limit, Cd 0.40 x 2.4 m^2, 52 / 48,
// the high CG (0.62) of an SUV, a 50 / 50 drive split.
const ESCUDO_ROAD = roadRow({
  id: 'suzooki-escoodo', name: 'Suzooki Escoodo 2.0', kind: 'escoodo', rimIn: 16, mass: 1420,
  front: 0.48, maker: 'suzooki', cg: 0.62, rideH: 0.2,
  len: 3.98, wid: 1.81, wheelbase: 2.44, trackWidth: 1.54, drive: 0.5, tyre: [225, 70],
  kw: 104, kwAt: 6000, nm: 183, nmFrom: 3000, nmTo: 5000, redline: 6500,
  gears: [3.652, 1.947, 1.423, 1, 0.795], finalDrive: 4.3, cd: 0.4, area: 2.4, mu: 1.1,
  paint: '#e8eaee',
});

/** Batch 19's road rows (the road twins of the new race rows). */
export const ROAD32_ROWS: RosterRow[] = [GT86_ROAD, S14_ROAD, RX8_ROAD, MUSTANG_ROAD,
  ESCUDO_ROAD];

type Tyre = { wF: number; wR: number; dia: number; rim: number };

/** Their road tyres as drawn (m: widths, diameter, rim; carpaint.ts TYRE_LOOK's form). */
export const ROAD32_TYRE: Record<string, Tyre> = Object.fromEntries(ROAD32_ROWS.map(
  (row) => [row.id, { wF: Number(row.tyreWidth), wR: Number(row.tyreWidth),
    dia: +(Number(row.wheelR) * 2).toFixed(4), rim: +(Number(row.rimIn) * 0.0254).toFixed(3) }]));
