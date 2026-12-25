// roadrows33.ts - CAR BATCH 19 CHUNK 6's ROAD TWINS (roadversions.ts PAIRS, roadrows.ts takes
// them): the four road cars of the new Rally4 / R3T / S1600 cars in newcars33.ts - the Cleo
// (Renault Clio V and Clio II), the Coarsa (Opel Corsa F) and the Fyat 500 Abarth: the same id
// and body (its painter), its road figures, a road livery (its stock paint; no number, no
// stripes). READ = taken from a page opened for this chunk (a spec database or the maker); RECALL
// = general knowledge; EST = an estimate, as each comment says.
import type { RosterRow } from './cars.ts';
import { roadRow } from './rxroadrows18.ts';

// Renault Clio V 1.3 TCe 130 (2019-, the 1.3 turbo four, six-speed manual, FWD): 96 kW (130 PS)
// and 240 Nm, 1,248 kg kerb, 4,050 x 1,798 mm, 200 km/h and 0-100 in 9.0 s (READ, a spec
// database); RECALL: the power's 5,000 rpm, the torque's band from 1,600, the 2,583 mm wheelbase,
// the 1.51 m track, 195/55 R16, ESP. EST: the 6,200 limit, the ratios (3.73 / 2.05 / 1.32 / 0.98
// / 0.78 / 0.74) and the 4.8 final drive for 200 km/h at the limiter, Cd 0.30 x 2.1 m^2, 61 / 39.
const CLEO5_ROAD = roadRow({
  id: 'renolt-cleo5', name: 'Renolt Cleo 1.3 TCe', kind: 'cleo5', rimIn: 16, mass: 1248,
  maker: 'renolt',
  front: 0.39, len: 4.05, wid: 1.798, wheelbase: 2.583, trackWidth: 1.51, drive: 1,
  tyre: [195, 55], kw: 96, kwAt: 5000, nm: 240, nmFrom: 1600, nmTo: 3750, redline: 6200,
  gears: [3.73, 2.05, 1.32, 0.98, 0.78, 0.74], finalDrive: 4.8, cd: 0.3, area: 2.1, mu: 1.1,
  paint: '#e07b1a',
});

// Opel Corsa F 1.2 Turbo 100 (2019-, the 1.2 three-cylinder turbo, six-speed manual, FWD): 74 kW
// (100 PS) and 205 Nm, 1,090 kg, 4,060 x 1,765 mm, 188 km/h and 0-100 in 10.8 s (READ, a spec
// database; the kerb weight varies by source 1,090-1,194); RECALL: the power's 5,500 rpm, the
// torque's band from 1,750, the 2,538 mm wheelbase, the 1.50 m track, 195/55 R16, ESP. EST: the
// 6,200 limit, the ratios (3.54 / 1.92 / 1.19 / 0.84 / 0.78 / 0.74 - the sixth long) and the 4.62
// final drive for 188 km/h, Cd 0.30 x 2.05 m^2, 61 / 39.
const COARSAF_ROAD = {
  ...roadRow({
    id: 'coarsa-f', name: 'Vaxhaul Coarsa 1.2 Turbo', kind: 'coarsaf', rimIn: 16, mass: 1090,
    maker: 'vaxhaul',
    front: 0.39, len: 4.06, wid: 1.765, wheelbase: 2.538, trackWidth: 1.5, drive: 1,
    tyre: [195, 55], kw: 74, kwAt: 5500, nm: 205, nmFrom: 1750, nmTo: 3500, redline: 6200,
    gears: [3.54, 1.92, 1.19, 0.84, 0.78, 0.74], finalDrive: 4.62, cd: 0.3, area: 2.05, mu: 1.1,
    paint: '#2b6cb8',
  }),
  cyl: 3,
};

// Abarth 500 1.4 T-Jet 135 (2008-14, the 1.4 turbo four, five-speed manual, FWD): 99 kW (135 hp)
// at 5,500 and 206 Nm at 3,000, 1,035 kg, 3,657 x 1,627 mm, wheelbase 2,300, 205 km/h and 0-100 in
// 7.9 s (READ, a spec database; the kerb weight varies by source 1,035-1,085); RECALL: the 1.41 m
// track, 195/45 R16, ESP. EST: the 6,500 limit, the ratios (3.91 / 2.16 / 1.36 / 0.97 / 0.76)
// and the 4.22 final drive for 205 km/h at the limiter, Cd 0.34 x 1.95 m^2, 61 / 39.
const ABARTH500_ROAD = roadRow({
  id: 'fyat-500abarth', name: 'Fyat 500 Abarth', kind: 'abarth500', rimIn: 16, mass: 1035,
  maker: 'fyat',
  front: 0.39, len: 3.657, wid: 1.627, wheelbase: 2.3, trackWidth: 1.41, drive: 1,
  tyre: [195, 45], kw: 99, kwAt: 5500, nm: 206, nmFrom: 3000, nmTo: 4500, redline: 6500,
  gears: [3.91, 2.16, 1.36, 0.97, 0.76], finalDrive: 4.22, cd: 0.34, area: 1.95, mu: 1.1,
  paint: '#c8102e',
});

// Renault Clio II 1.6 16V (Phase II, 2001-05, the K4M 1.6 four, five-speed manual, FWD): 79 kW
// (107 PS) at 5,750 and 148 Nm at 3,750, 1,020 kg, 3,773 mm, wheelbase 2,472, 193 km/h and
// 0-100 in 9.6 s (READ, a spec database; the kerb weight varies by source 995-1,040); RECALL: the
// 1,640 mm width, the 1.43 m track, 185/55 R15, ABS. EST: the 6,500 limit, the ratios (3.727 /
// 2.048 / 1.321 / 0.97 / 0.76, the Clio I's) and the 4.6 final drive for 193 km/h at the limiter,
// Cd 0.34 x 1.9 m^2, 61 / 39.
const CLEO2_ROAD = {
  ...roadRow({
    id: 'renolt-cleo2', name: 'Renolt Cleo 1.6 16V', kind: 'cleo2', rimIn: 15, mass: 1020,
    maker: 'renolt',
    front: 0.39, len: 3.773, wid: 1.64, wheelbase: 2.472, trackWidth: 1.43, drive: 1,
    tyre: [185, 55], kw: 79, kwAt: 5750, nm: 148, nmFrom: 3000, nmTo: 4500, redline: 6500,
    gears: [3.727, 2.048, 1.321, 0.97, 0.76], finalDrive: 4.6, cd: 0.34, area: 1.9, mu: 1.1,
    paint: '#2b6cb8',
  }),
  aids: { abs: true, tcs: false },
};

/** Batch 19 chunk 6's road rows. */
export const BATCH19B_ROAD_ROWS: RosterRow[] = [CLEO5_ROAD, COARSAF_ROAD, ABARTH500_ROAD,
  CLEO2_ROAD];

type Tyre = { wF: number; wR: number; dia: number; rim: number };

/** The road twins' tyres as drawn (m: widths, diameter, rim; carpaint.ts TYRE_LOOK's form). */
export const BATCH19B_ROAD_TYRE: Record<string, Tyre> = Object.fromEntries(
  BATCH19B_ROAD_ROWS.map((row) => [row.id, { wF: Number(row.tyreWidth), wR: Number(row.tyreWidth),
    dia: +(Number(row.wheelR) * 2).toFixed(4), rim: +(Number(row.rimIn) * 0.0254).toFixed(3) }]));
