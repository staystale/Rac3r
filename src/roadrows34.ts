// roadrows34.ts - CAR BATCH 19 CHUNK 7's ROAD TWINS (roadversions.ts PAIRS, roadrows.ts takes
// them): the six road cars of the new kit and Group B cars in newcars34.ts - the Seat Ibeefa
// Cupra (the Ibiza 6K), the Fjord Escourt RS2000 16V (the 1991-96 body), the Lunchia Delta S4
// Stradale, the Pugoat 205 Turbo 16, the Em-Gee Metrow 6R4 Clubman and the Citrone Bee-Ex 4TC: the
// same id and body (its painter), its road figures, a road livery (its stock paint; no number, no
// stripes). READ = taken from a page opened for this chunk (a spec database, Wikipedia or the
// maker); RECALL = general knowledge; EST = an estimate, as each comment says.
import type { RosterRow } from './cars.ts';
import { roadRow } from './rxroadrows18.ts';

// the mid-engined Group B road cars: no ABS, no traction control (1985)
const NO_AIDS = { abs: false, tcs: false };

// Seat Ibiza Cupra 2.0 16V (Ibiza 6K, 1996-99, the 2.0 16v four, five-speed manual, FWD): 110 kW
// (150 hp) at 6,000 and 180 Nm at 4,500, 1,100 kg, 3,853 x 1,640 mm, wheelbase 2,443, 195/45 R16,
// ABS; 216 km/h, 0-100 8.3 s (READ, a spec database). EST: the 1.42 track, the 6,500 limit, the
// ratios (3.45 / 1.94 / 1.37 / 1.03 / 0.81) and the 4.08 final drive for 216 km/h at the limiter,
// Cd 0.33 x 1.9 m^2, 61 / 39.
const IBIZA6K_ROAD = {
  ...roadRow({
    id: 'seat-ibiza6k', name: 'Seat Ibeefa Cupra 2.0 16V', kind: 'ibiza6k', rimIn: 16,
    mass: 1100, maker: 'seat',
    front: 0.39, len: 3.853, wid: 1.64, wheelbase: 2.443, trackWidth: 1.42, drive: 1,
    tyre: [195, 45], kw: 110, kwAt: 6000, nm: 180, nmFrom: 3000, nmTo: 5000, redline: 6500,
    gears: [3.45, 1.94, 1.37, 1.03, 0.81], finalDrive: 4.08, cd: 0.33, area: 1.9, mu: 1.1,
    paint: '#c41e2a',
  }),
  aids: { abs: true, tcs: false },
};

// Ford Escort RS2000 16V (Escort V, 1991-96, the 2.0 Zetec four, five-speed manual, FWD): 110 kW
// (150 PS) at 6,000 and 190 Nm at 4,500, 1,110 kg (DIN; 1,096-1,185 by source), 4,040 x 1,690 mm,
// wheelbase 2,520; 208 km/h, 0-100 8.4-8.7 s (8.5 taken) (READ, a spec database and two others);
// RECALL: ABS an option. EST: the 1.46 track, 195/50 R15, the 6,500 limit, the ratios (3.58 / 2.05
// / 1.4 / 1.03 / 0.81) and the 4.19 final drive for 208 km/h at the limiter, Cd 0.33 x 1.95 m^2,
// 61 / 39.
const ESCORT_RS2000Z_ROAD = {
  ...roadRow({
    id: 'escourt-rs2000z', name: 'Fjord Escourt RS2000 16V', kind: 'escortz', rimIn: 15,
    mass: 1110, maker: 'fjord',
    front: 0.39, len: 4.04, wid: 1.69, wheelbase: 2.52, trackWidth: 1.46, drive: 1,
    tyre: [195, 50], kw: 110, kwAt: 6000, nm: 190, nmFrom: 3000, nmTo: 5000, redline: 6500,
    gears: [3.58, 2.05, 1.4, 1.03, 0.81], finalDrive: 4.19, cd: 0.33, area: 1.95, mu: 1.1,
    paint: '#1d3f9a',
  }),
  aids: { abs: false, tcs: false },
};

// Lancia Delta S4 Stradale (1985-86, the 1,759 cc supercharged and turbocharged four behind the
// seats, five-speed manual, four-wheel drive): 184 kW (250 PS) at 6,750 and 291 Nm at 4,500, 1,200
// kg kerb, 4,005 mm; 225 km/h and 0-100 6.0 s (Lancia's claim) (READ, Wikipedia). EST: the 2,440
// wheelbase (the works car's), the 1.80 m width, the 1.50 track, 205/50 R16, the 7,500 limit, the
// ratios (3.3 / 2.0 / 1.4 / 1.05 / 0.82) and the 4.69 final drive for 225 km/h at the limiter, the
// 30 / 70 split, Cd 0.38 x 1.9 m^2, 43 / 57; no ABS.
const DELTA_S4_ROAD = {
  ...roadRow({
    id: 'delta-s4', name: 'Lunchia Delta S4 Stradale', kind: 'deltas4', rimIn: 16,
    mass: 1200, maker: 'lunchia',
    front: 0.57, len: 4.005, wid: 1.8, wheelbase: 2.44, trackWidth: 1.5, drive: 0.3,
    tyre: [205, 50], kw: 184, kwAt: 6750, nm: 291, nmFrom: 3000, nmTo: 5500, redline: 7500,
    gears: [3.3, 2.0, 1.4, 1.05, 0.82], finalDrive: 4.69, cd: 0.38, area: 1.9, mu: 1.1,
    paint: '#c8102e',
  }),
  aids: NO_AIDS,
};

// Peugeot 205 Turbo 16 (1984-86, the 1,775 cc turbo four behind the seats, five-speed manual,
// four-wheel drive): 147 kW (200 PS) at 6,750 and 255 Nm at 4,000, 3,820 x 1,700 mm, wheelbase
// 2,540 (READ, Wikipedia); 1,150 kg (one source; 980 kg on another), ~200 km/h (RECALL). EST: the
// 1.43 track, 205/55 R15, the 7,200 limit, the ratios (3.45 / 2.05 / 1.45 / 1.1 / 0.8) and the
// 5.13 final drive for 200 km/h at the limiter, the 33 / 67 split, Cd 0.38 x 1.8 m^2, 43 / 57; no
// ABS.
const P205T16_ROAD = {
  ...roadRow({
    id: 'pugoat-205t16', name: 'Pugoat 205 Turbo 16', kind: 't16', rimIn: 15,
    mass: 1150, maker: 'pugoat',
    front: 0.57, len: 3.82, wid: 1.7, wheelbase: 2.54, trackWidth: 1.43, drive: 0.33,
    tyre: [205, 55], kw: 147, kwAt: 6750, nm: 255, nmFrom: 3000, nmTo: 5000, redline: 7200,
    gears: [3.45, 2.05, 1.45, 1.1, 0.8], finalDrive: 5.13, cd: 0.38, area: 1.8, mu: 1.1,
    paint: '#1f4e8c',
  }),
  aids: NO_AIDS,
};

// MG Metro 6R4 Clubman (1985-86, the 2,991 cc DOHC V6 behind the seats, five-speed manual,
// four-wheel drive): about 186 kW (250 bhp), 1,040 kg, 3,657 x 1,836 mm, wheelbase 2,391 (READ,
// Wikipedia; about 200 were built to sell). EST: the power's 6,500 rpm and the 300 Nm at 4,500,
// the 1.52 track, 225/50 R16, the 7,500 limit, the ratios (3.3 / 2.1 / 1.5 / 1.15 / 0.85) and
// the 5.26 final drive for 200 km/h at the limiter, the 35 / 65 split, Cd 0.40 x 1.9 m^2, 42 /
// 58; no ABS.
const METRO_6R4_ROAD = {
  ...roadRow({
    id: 'emgee-6r4', name: 'Em-Gee Metrow 6R4 Clubman', kind: 'm6r4', rimIn: 16,
    mass: 1040, maker: 'emgee',
    front: 0.58, len: 3.657, wid: 1.836, wheelbase: 2.391, trackWidth: 1.52, drive: 0.35,
    tyre: [225, 50], kw: 186, kwAt: 6500, nm: 300, nmFrom: 3500, nmTo: 5500, redline: 7500,
    gears: [3.3, 2.1, 1.5, 1.15, 0.85], finalDrive: 5.26, cd: 0.4, area: 1.9, mu: 1.1,
    paint: '#e8e8e8',
  }),
  cyl: 6,
  aids: NO_AIDS,
};

// Citroen BX 4TC (1985-86, the 2,142 cc turbo four ahead of the front axle, five-speed manual,
// four-wheel drive with no centre differential): 147 kW (200 PS) at 5,250 and 294 Nm at 2,750,
// 220 km/h and 0-100 7.5 s claimed (211 and 9.1 measured); 1,280 kg; the BX's 4,230 x 1,660 mm and
// wheelbase 2,655 (READ, Wikipedia and a trade listing; 86 to 200 were built). EST: the 1.40
// track, 195/60 R15, the 6,000 limit, the ratios (3.3 / 1.95 / 1.3 / 0.98 / 0.8) and the 3.95
// final drive for 220 km/h at the limiter, the 50 / 50 split, Cd 0.36 x 2.0 m^2, 58 / 42; no ABS.
const BX4TC_ROAD = {
  ...roadRow({
    id: 'citrone-bx4tc', name: 'Citrone Bee-Ex 4TC', kind: 'bx4tc', rimIn: 15,
    mass: 1280, maker: 'citrone',
    front: 0.42, len: 4.23, wid: 1.66, wheelbase: 2.655, trackWidth: 1.4, drive: 0.5,
    tyre: [195, 60], kw: 147, kwAt: 5250, nm: 294, nmFrom: 2750, nmTo: 4000, redline: 6000,
    gears: [3.3, 1.95, 1.3, 0.98, 0.8], finalDrive: 3.95, cd: 0.36, area: 2.0, mu: 1.1,
    paint: '#e8e8e8',
  }),
  aids: NO_AIDS,
};

/** Batch 19 chunk 7's road rows. */
export const BATCH19C_ROAD_ROWS: RosterRow[] = [IBIZA6K_ROAD, ESCORT_RS2000Z_ROAD,
  DELTA_S4_ROAD, P205T16_ROAD, METRO_6R4_ROAD, BX4TC_ROAD];

type Tyre = { wF: number; wR: number; dia: number; rim: number };

/** The road twins' tyres as drawn (m: widths, diameter, rim; carpaint.ts TYRE_LOOK's form). */
export const BATCH19C_ROAD_TYRE: Record<string, Tyre> = Object.fromEntries(
  BATCH19C_ROAD_ROWS.map((row) => [row.id, { wF: Number(row.tyreWidth), wR: Number(row.tyreWidth),
    dia: +(Number(row.wheelR) * 2).toFixed(4), rim: +(Number(row.rimIn) * 0.0254).toFixed(3) }]));
