// rxroadrows18.ts - CAR BATCH 18's RX SUPERCARS' ROAD TWINS (roadversions.ts PAIRS, roadrows.ts
// takes them): the seven road cars of the rallycross cars in newcars30.ts - the Pugoat 208 GTi
// (the 208 I; the roster's 208 is the 208 II), the Fjord Focust RS Mk3, the Hiyundai Velostar
// Turbo, the Doge Dartt GT, the Subaroo WRX STI (VA), the Renolt Meggarn Arr-Ess (the IV) and the
// Ordi Aye1: the same id and body (its painter), its road figures, a road livery (its stock
// paint; no number, no stripes). The figures are RECALL (no page was opened) and EST where a
// comment says so: the power, torque, mass and size are the cars' published ones as remembered,
// the ratios and final drives are guesses set for each car's published top speed at its limiter.
import type { RosterRow } from './cars.ts';
import type { MakerId } from './makers.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';

/** What differs from car to car; the rest (aids, brakes, springs, glass, rims) is common. */
export interface RoadOwn {
  maker: MakerId;
  // the cylinders, the CG height and the ride height where the common chassis' differ
  cyl?: number; cg?: number; rideH?: number;
  id: string; name: string; kind: string; rimIn: number; mass: number; front: number;
  len: number; wid: number; wheelbase: number; trackWidth: number; drive: number;
  tyre: [number, number]; kw: number; kwAt: number; nm: number; nmFrom: number; nmTo: number;
  redline: number; gears: number[]; finalDrive: number; cd: number; area: number; mu: number;
  paint: string;
}

/**
 * One road row on the common road chassis.
 * @param own the car's own figures
 * @returns the row
 */
export function roadRow(own: RoadOwn): RosterRow {
  const [width, aspect] = own.tyre;
  return {
    id: own.id, name: own.name, kind: own.kind, cls: 'road',
    maker: own.maker,
    rimIn: own.rimIn,   // its real rim, inches (what tyres fit)
    cg: own.cg ?? 0.53, rideH: own.rideH ?? 0.14, cyl: own.cyl ?? 4,
    aids: { abs: true, tcs: true },
    mass: own.mass, lf: +(own.wheelbase * own.front).toFixed(4),
    lr: +(own.wheelbase * (1 - own.front)).toFixed(4), len: own.len, wid: own.wid,
    trackWidth: own.trackWidth, tyreWidth: width / 1000, wheelR: tyreR(width, aspect, own.rimIn),
    drive: own.drive, brakeBiasF: 0.66, caF: 92000, caR: 84000, mu: own.mu,
    curve: realCurve({ idle: 800, low: 0.6, nm: own.nm, nmFrom: own.nmFrom, nmTo: own.nmTo,
      kw: own.kw, kwAt: own.kwAt, redline: own.redline }),
    redline: own.redline, upshiftRpm: Math.round(own.redline * 0.95),
    downshiftRpm: Math.round(own.redline * 0.4), idleRpm: 800,
    gears: own.gears, finalDrive: own.finalDrive, dragC: dragOf(own.cd, own.area),
    susF: 1.5, susZ: 0.4, paint: own.paint, trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
  };
}

// Peugeot 208 GTi (208 I, 2012-15, the 1.6 THP turbo four, six-speed manual, FWD): 147 kW (200
// PS) at 5,800 and 275 Nm at 1,700-4,500 (the overboost's); 1,160 kg; 3,962 x 1,739 mm, wheelbase
// 2,538, track 1,470; 205/45 R17; 230 km/h, 0-100 6.8 s. EST: the ratios and the final drive, the
// 6,500 limit, Cd 0.30 x 2.0 m^2, 61 / 39, ESP fitted.
const GTI208_ROAD = roadRow({
  id: 'pugoat-208gti', name: 'Pugoat 208 GTi', kind: 'gti208', rimIn: 17, mass: 1160, front: 0.39,
  maker: 'pugoat',
  len: 3.962, wid: 1.739, wheelbase: 2.538, trackWidth: 1.47, drive: 1, tyre: [205, 45],
  kw: 147, kwAt: 5800, nm: 275, nmFrom: 1700, nmTo: 4500, redline: 6500,
  gears: [3.55, 1.95, 1.28, 0.97, 0.82, 0.74], finalDrive: 4.44, cd: 0.3, area: 2, mu: 1.2,
  paint: '#c8102e',
});

// Ford Focus RS (Mk3, 2016-18, the 2.3 EcoBoost turbo four, six-speed manual, four-wheel drive
// with the rear torque-vectoring unit): 257 kW (350 PS) at 6,000 and 470 Nm at 2,000-4,500 (the
// overboost's); 1,599 kg; 4,390 x 1,823 mm, wheelbase 2,647, track 1,560; 235/35 R19; 266 km/h,
// 0-100 4.7 s. EST: the ratios and the final drive, the 6,800 limit, the 50 / 50 split, Cd 0.35 x
// 2.2 m^2, 58 / 42.
const FOCUS_RS3_ROAD = roadRow({
  id: 'focust-rs3', name: 'Fjord Focust RS Mk3', kind: 'focusrx', rimIn: 19, mass: 1599,
  maker: 'fjord',
  front: 0.42, len: 4.39, wid: 1.823, wheelbase: 2.647, trackWidth: 1.56, drive: 0.5,
  tyre: [235, 35], kw: 257, kwAt: 6000, nm: 470, nmFrom: 2000, nmTo: 4500, redline: 6800,
  gears: [3.82, 2.15, 1.37, 1.04, 0.86, 0.74], finalDrive: 4.21, cd: 0.35, area: 2.2, mu: 1.3,
  paint: '#2b6cb8',
});

// Hyundai Veloster Turbo (2013-17, the 1.6 T-GDI turbo four, six-speed manual, FWD): 150 kW (204
// PS) at 6,000 and 265 Nm at 1,750-4,500; 1,300 kg; 4,220 x 1,790 mm, wheelbase 2,650, track
// 1,560; 215/45 R17; 220 km/h, 0-100 7.3 s. EST: the ratios and the final drive, the 6,500 limit,
// Cd 0.32 x 2.0 m^2, 61 / 39, ESP fitted.
const VELOSTAR_ROAD = roadRow({
  id: 'hiyundai-velostar', name: 'Hiyundai Velostar Turbo', kind: 'velostar', rimIn: 17,
  maker: 'hiyundai',
  mass: 1300, front: 0.39, len: 4.22, wid: 1.79, wheelbase: 2.65, trackWidth: 1.56, drive: 1,
  tyre: [215, 45], kw: 150, kwAt: 6000, nm: 265, nmFrom: 1750, nmTo: 4500, redline: 6500,
  gears: [3.54, 2, 1.34, 1, 0.8, 0.72], finalDrive: 4.84, cd: 0.32, area: 2, mu: 1.15,
  paint: '#f2c200',
});

// Dodge Dart GT (2013-16, the 2.4 Tigershark MultiAir four, six-speed manual, FWD): 138 kW (184
// hp) at 6,250 and 237 Nm at 4,800; 1,430 kg; 4,672 x 1,829 mm, wheelbase 2,700, track 1,570;
// 225/45 R18; 210 km/h, 0-100 8.1 s. EST: the ratios and the final drive, the 6,500 limit, Cd
// 0.30 x 2.2 m^2, 61 / 39, ESP fitted.
const DARTT_ROAD = roadRow({
  id: 'doge-dartt', name: 'Doge Dartt GT', kind: 'dartt', rimIn: 18, mass: 1430, front: 0.39,
  maker: 'doge',
  len: 4.672, wid: 1.829, wheelbase: 2.7, trackWidth: 1.57, drive: 1, tyre: [225, 45],
  kw: 138, kwAt: 6250, nm: 237, nmFrom: 3800, nmTo: 5200, redline: 6500,
  gears: [3.73, 2.05, 1.32, 0.98, 0.84, 0.77], finalDrive: 5, cd: 0.3, area: 2.2, mu: 1.1,
  paint: '#a8aeb8',
});

// Subaru WRX STI (VA, 2014-21, the EJ257 2.5 turbo flat-four, six-speed manual, four-wheel drive
// with its driver-controlled centre diff): 221 kW (300 hp) at 6,000 and 407 Nm at 4,000;
// 1,490 kg; 4,595 x 1,795 mm, wheelbase 2,650, track 1,530; 245/40 R18; 255 km/h, 0-100 5.2 s.
// EST: the final drive, the 6,700 limit, the 41 / 59 centre split, Cd 0.35 x 2.2 m^2, 58 / 42.
const WRXSTI_ROAD = roadRow({
  id: 'subaroo-wrxsti', name: 'Subaroo WRX STI', kind: 'wrxsti', rimIn: 18, mass: 1490,
  maker: 'subaroo',
  front: 0.42, len: 4.595, wid: 1.795, wheelbase: 2.65, trackWidth: 1.53, drive: 0.41,
  tyre: [245, 40], kw: 221, kwAt: 6000, nm: 407, nmFrom: 3000, nmTo: 5500, redline: 6700,
  gears: [3.636, 2.375, 1.761, 1.346, 0.971, 0.756], finalDrive: 4.28, cd: 0.35, area: 2.2,
  mu: 1.15, paint: '#1d3f9a',
});

// Renault Megane IV RS 280 (2018-, the 1.8 turbo four, six-speed manual, FWD): 205 kW (280 PS)
// at 6,000 and 390 Nm at 2,400-4,800; 1,430 kg; 4,364 x 1,875 mm, wheelbase 2,669, track 1,590;
// 235/40 R18; 250 km/h, 0-100 5.8 s. EST: the ratios and the final drive, the 6,500 limit, Cd 0.33
// x 2.1 m^2, 60 / 40.
const MEGGARN_RS_ROAD = roadRow({
  id: 'renolt-meggarnrs', name: 'Renolt Meggarn Arr-Ess', kind: 'meggarnrs', rimIn: 18,
  maker: 'renolt',
  mass: 1430, front: 0.4, len: 4.364, wid: 1.875, wheelbase: 2.669, trackWidth: 1.59, drive: 1,
  tyre: [235, 40], kw: 205, kwAt: 6000, nm: 390, nmFrom: 2400, nmTo: 4800, redline: 6500,
  gears: [3.62, 1.94, 1.28, 0.95, 0.78, 0.69], finalDrive: 4.58, cd: 0.33, area: 2.1, mu: 1.35,
  paint: '#f2c200',
});

// Audi A1 1.4 TFSI 140 (8X, 2010-18, the 1.4 turbo four, six-speed manual, FWD): 103 kW (140 PS)
// at 5,500 and 200 Nm at 1,500-4,000; 1,125 kg; 3,954 x 1,740 mm, wheelbase 2,469, track 1,490;
// 195/55 R16; 210 km/h, 0-100 8.2 s. EST: the ratios and the final drive, the 6,300 limit, Cd
// 0.32 x 2.0 m^2, 61 / 39, ESP fitted.
const AYE1_ROAD = roadRow({
  id: 'ordi-aye1', name: 'Ordi Aye1', kind: 'aye1', rimIn: 16, mass: 1125, front: 0.39,
  maker: 'ordi',
  len: 3.954, wid: 1.74, wheelbase: 2.469, trackWidth: 1.49, drive: 1, tyre: [195, 55],
  kw: 103, kwAt: 5500, nm: 200, nmFrom: 1500, nmTo: 4000, redline: 6300,
  gears: [3.77, 2.09, 1.32, 0.98, 0.8, 0.74], finalDrive: 4.63, cd: 0.32, area: 2, mu: 1.1,
  paint: '#f0f0ea',
});

/** The RX cars' road rows. */
export const RX18_ROAD_ROWS: RosterRow[] = [GTI208_ROAD, FOCUS_RS3_ROAD, VELOSTAR_ROAD,
  DARTT_ROAD, WRXSTI_ROAD, MEGGARN_RS_ROAD, AYE1_ROAD];

type Tyre = { wF: number; wR: number; dia: number; rim: number };

/** Their road tyres as drawn (m: widths, diameter, rim; carpaint.ts TYRE_LOOK's form). */
export const RX18_ROAD_TYRE: Record<string, Tyre> = Object.fromEntries(RX18_ROAD_ROWS.map(
  (row) => [row.id, { wF: Number(row.tyreWidth), wR: Number(row.tyreWidth),
    dia: +(Number(row.wheelR) * 2).toFixed(4), rim: +(Number(row.rimIn) * 0.0254).toFixed(3) }]));
