// roadrows13.ts - CAR BATCH 13's ROAD VERSIONS' ROWS (roadversions.ts PAIRS, roadrows.ts takes
// them): the Hiyundai i20 N and the Citrone See3 1.2, each the road car of a Rally2 car (the
// rally rows are in newcars19.ts): the same id and body (its painter), its real road figures, a
// road livery (its stock paint; no number, no stripes). EST marks the estimates.
import type { RosterRow } from './cars.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';

// Hyundai i20 N (BC3, 2021-, six-speed manual, FWD; auto-data.net i20 III N 1.6 T-GDi 204hp,
// carexpert.com.au, carsales.com.au): the 1,598 cc turbo four across the nose, 150 kW (204 PS) at
// 5,500-6,000 (5,750 taken) and 275 Nm at 1,750-4,500; 1,213 kg (1,190-1,220 across the sources);
// 4,075 x 1,775 x 1,440 mm, wheelbase 2,580, track 1,544 / 1,541; 215/40 R18; the final drive
// 3.941; 229 km/h, 0-100 6.7 s. EST (the pages' ratios were not found): the ratios (3.62 / 1.95 /
// 1.30 / 0.98 / 0.84 / 0.74), the 6,500 limit, the 62 / 38 split, Cd 0.32 x 2.1 m^2, the CG, the
// springs, ESP fitted; the LSD is not modelled. The rally build is its Rally2 row (newcars18.ts).
const I20N_ROAD: RosterRow = {
  id: 'hiyundai-i20n', name: 'Hiyundai i20 N', kind: 'i20n', cls: 'road', maker: 'hiyundai',
  rimIn: 18,   // its real rim, inches (what tyres fit)
  cg: 0.53, rideH: 0.12, cyl: 4,
  aids: { abs: true, tcs: true },
  mass: 1213, lf: 0.9804, lr: 1.5996, len: 4.075, wid: 1.775,
  trackWidth: 1.544, trackR: 1.541,
  tyreWidth: 0.215, wheelR: tyreR(215, 40, 18),
  drive: 1, brakeBiasF: 0.64, caF: 97000, caR: 80000, mu: 1.25,
  curve: realCurve({ idle: 800, low: 0.6, nm: 275, nmFrom: 1750, nmTo: 4500,
    kw: 150, kwAt: 5750, redline: 6500 }),
  redline: 6500, upshiftRpm: 6200, downshiftRpm: 2800, idleRpm: 800,
  gears: [3.62, 1.95, 1.3, 0.98, 0.84, 0.74], finalDrive: 3.941,
  dragC: dragOf(0.32, 2.1),
  susF: 1.5, susZ: 0.38,
  paint: '#2b6cb8', trim: '#2b6cb8', glass: '#2a2f38', rim: '#c9ccd4',
};

// Citroen C3 III 1.2 PureTech 110 (2016-, six-speed manual, FWD; auto-data.net C3 III phase I
// 2016 1.2 PureTech 110hp): the 1,199 cc turbo three across the nose, 110 PS = 81 kW at 5,500 and
// 205 Nm at 1,750 (the band's top end not given); 1,085-1,090 kg (1,088 taken); 3,996 x 1,749 x
// 1,474 mm, wheelbase 2,539, track 1,471-1,483 / 1,471-1,480; 193 km/h, 0-100 9.4 s. EST (not on
// the page): the 195/55 R16 tyres, the 3,500 end of the torque's band, the 6,000 limit, the
// ratios (the Flabia road car's 1.0 turbo set) and the final drive, the 60 / 40 split, Cd 0.33 x
// 2.1 m^2, the CG, the springs, ESP fitted. The Flabia's twin by the numbers (76 kW/t, 9.2 s).
// The rally build is its Rally2 row (newcars18.ts).
const SEE3_ROAD: RosterRow = {
  id: 'citrone-see3', name: 'Citrone See3 1.2', kind: 'see3', cls: 'road', maker: 'citrone',
  rimIn: 16,   // its real rim, inches (what tyres fit)
  cg: 0.54, rideH: 0.15, cyl: 4,
  aids: { abs: true, tcs: true },
  mass: 1088, lf: 1.0156, lr: 1.5234, len: 3.996, wid: 1.749,
  trackWidth: 1.477, trackR: 1.476,
  tyreWidth: 0.195, wheelR: tyreR(195, 55, 16),
  drive: 1, brakeBiasF: 0.66, caF: 87000, caR: 72000, mu: 1.05,
  curve: realCurve({ idle: 800, low: 0.5, nm: 205, nmFrom: 1750, nmTo: 3500,
    kw: 81, kwAt: 5500, redline: 6000 }),
  redline: 6000, upshiftRpm: 5700, downshiftRpm: 2500, idleRpm: 800,
  gears: [3.77, 1.96, 1.28, 0.97, 0.78, 0.64], finalDrive: 4.43,
  dragC: dragOf(0.33, 2.1),
  susF: 1.5, susZ: 0.4,
  paint: '#3c6fa8', trim: '#3c6fa8', glass: '#2a2f38', rim: '#c9ccd4',
};

/** Batch 13's road rows. */
export const BATCH13_ROAD_ROWS: RosterRow[] = [I20N_ROAD, SEE3_ROAD];

// each road version's tyres as drawn (m: front and rear widths, the diameter, the rim)
export const BATCH13_ROAD_TYRE: Record<string,
  { wF: number; wR: number; dia: number; rim: number }> = {
  'hiyundai-i20n': { wF: 0.215, wR: 0.215, dia: 0.6292, rim: 0.457 },
  'citrone-see3': { wF: 0.195, wR: 0.195, dia: 0.6209, rim: 0.406 },
};
