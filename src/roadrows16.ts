// roadrows16.ts - CAR BATCH 16's ROAD VERSIONS' ROWS (roadversions.ts PAIRS, roadrows.ts takes
// them): the five road cars of the drift builds (newcars23.ts): the Nissun Sylvya S13 (the
// roster's old drift car's id, drift-s13), the S15 Spek-Arr, the Madza RX-Sevven, the Toyoter
// Chasah Tourer Vee and the Nissun Skylane 25GT-T - the same id and body as the drift build, the
// road figures, a road livery. EST marks the estimates (the real figures are in
// tools/lib/realfigures.mjs). The Soopra, 350Zed and Em3 keep their roster rows as their road cars.
import type { RosterRow } from './cars.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';
import { FIX } from './core/fixes.ts';

// Nissan Silvia K's S13 (1991-93, SR20DET, five-speed, RWD, JDM; the brief's 151 kW and ~1,200
// kg): the 1,998 cc turbo four along the front. EST: the torque (275 Nm at 4,000-4,800), the 6,000
// peak and 7,200 limit, the ratios (3.321 / 1.902 / 1.308 / 1.000 / 0.759) and final 4.083, 205/55
// R15, Cd 0.34 x 1.9 m^2, the 52 / 48 split, the CG, the springs; no aids. Body: 4,520 x 1,690,
// wheelbase 2,475, track 1,465. The drift build is its Drift Pro row (newcars23.ts).
const S13_ROAD: RosterRow = {
  id: 'drift-s13', name: 'Nissun Sylvya S13', kind: 'drift', cls: 'road',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.12, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1200, lf: 1.24, lr: 1.235, len: 4.52, wid: 1.69, trackWidth: 1.465,
  tyreWidth: 0.205, wheelR: tyreR(205, 55, 15),
  drive: 0.0, brakeBiasF: 0.64, caF: 96000, caR: 79000, mu: 1.18,
  curve: realCurve({ idle: 800, low: 0.6, nm: 275, nmFrom: 4000, nmTo: 4800,
    kw: 151, kwAt: 6000, redline: 7200 }),
  redline: 7200, upshiftRpm: 6900, downshiftRpm: 3000, idleRpm: 800,
  gears: [3.321, 1.902, 1.308, 1.0, 0.759], finalDrive: 4.083, dragC: dragOf(0.34, 1.9),
  susF: 1.6, susZ: 0.36,
  paint: '#a9aeb6', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Nissan Silvia S15 Spec-R (1999-2002, SR20DET, six-speed, RWD; the brief's 184 kW and ~1,240
// kg): the 1,998 cc turbo four. EST: the torque (275 Nm at 4,000-4,800), the 6,400 peak and 7,200
// limit, the ratios (3.626 / 2.200 / 1.541 / 1.213 / 1.000 / 0.767) and final 4.1, 205/55 R16,
// Cd 0.32 x 1.9 m^2, 54 / 46, the CG, the springs; ABS. Body: 4,445 x 1,695, wheelbase 2,525,
// track 1,470. The drift build is its Drift Pro row.
const S15_ROAD: RosterRow = {
  id: 'sylvya-s15', name: 'Nissun Sylvya S15 Spek-Arr', kind: 'sylvya15', cls: 'road',
  rimIn: 16,   // its real rim, inches (what tyres fit)
  cg: 0.48, rideH: 0.12, cyl: 4,
  aids: { abs: true, tcs: false },
  mass: 1240, lf: 1.1615, lr: 1.3635, len: 4.445, wid: 1.695, trackWidth: 1.47,
  tyreWidth: 0.205, wheelR: tyreR(205, 55, 16),
  drive: 0.0, brakeBiasF: 0.64, caF: 99000, caR: 82000, mu: 1.2,
  curve: realCurve({ idle: 800, low: 0.75, nm: 275, nmFrom: 3500, nmTo: 4800,
    kw: 184, kwAt: 6400, redline: 7200 }),
  redline: 7200, upshiftRpm: 6900, downshiftRpm: 3000, idleRpm: 800,
  gears: [3.626, 2.2, 1.541, 1.213, 1.0, 0.767], finalDrive: 4.1, dragC: dragOf(0.32, 1.9),
  susF: 1.6, susZ: 0.36,
  paint: '#e8eaee', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Mazda RX-7 FD3S Type RS (1999-2002, 13B-REW twin sequential turbo rotary, five-speed, RWD; the
// brief's 206 kW, 1,280 kg, 50 / 50): the 2 x 654 cc rotary. EST: the torque (314 Nm at 4,500-
// 5,500), the 6,500 peak and 7,500 limit, the ratios (3.483 / 2.015 / 1.391 / 1.000 / 0.719) and
// final 4.1, 225/50 R16, Cd 0.31 x 1.9 m^2, the CG, the springs; ABS. Body: 4,280 x 1,760,
// wheelbase 2,425, track 1,490. The rotary's cyl is 4 and its turbo note the nearest existing one.
const RX7_ROAD: RosterRow = {
  id: 'madza-rx7', name: 'Madza RX-Sevven', kind: 'rx7', cls: 'road',
  rimIn: 16,   // its real rim, inches (what tyres fit)
  cg: 0.45, rideH: 0.11, cyl: 4,
  aids: { abs: true, tcs: false },
  mass: 1280, lf: 1.2125, lr: 1.2125, len: 4.28, wid: 1.76, trackWidth: 1.49,
  tyreWidth: 0.225, wheelR: tyreR(225, 50, 16),
  drive: 0.0, brakeBiasF: 0.64, caF: 102000, caR: 84000, mu: 1.22,
  curve: realCurve({ idle: 800, low: 0.5, nm: 314, nmFrom: 4500, nmTo: 5500,
    kw: 206, kwAt: 6500, redline: 7500 }),
  redline: 7500, upshiftRpm: 7200, downshiftRpm: 3300, idleRpm: 800,
  gears: [3.483, 2.015, 1.391, 1.0, 0.719], finalDrive: 4.1, dragC: dragOf(0.31, 1.9),
  susF: 1.6, susZ: 0.36,
  paint: '#b8282a', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Toyota Chaser JZX100 Tourer V (1996-2001, 1JZ-GTE, five-speed, RWD; the brief's 206 kW, ~1,500
// kg): the 2,492 cc turbo six. EST: the torque (363 Nm at 2,400-4,800), the 6,200 peak and 7,000
// limit, the ratios (3.769 / 2.045 / 1.376 / 1.000 / 0.838) and final 4.1, 205/55 R16, Cd 0.31 x
// 2.0 m^2, 53 / 47, the CG, the springs; ABS. Body: 4,730 x 1,760, wheelbase 2,700, track 1,480.
const CHASER_ROAD: RosterRow = {
  id: 'toyoter-chasah', name: 'Toyoter Chasah Tourer Vee', kind: 'chaser', cls: 'road',
  rimIn: 16,   // its real rim, inches (what tyres fit)
  cg: 0.52, rideH: 0.14, cyl: 6,
  aids: { abs: true, tcs: false },
  mass: 1500, lf: 1.269, lr: 1.431, len: 4.73, wid: 1.76, trackWidth: 1.48,
  tyreWidth: 0.205, wheelR: tyreR(205, 55, 16),
  drive: 0.0, brakeBiasF: 0.65, caF: 120000, caR: 99000, mu: 1.12,
  curve: realCurve({ idle: 800, low: 0.55, nm: 363, nmFrom: 2400, nmTo: 4800,
    kw: 206, kwAt: 6200, redline: 7000 }),
  redline: 7000, upshiftRpm: 6700, downshiftRpm: 3000, idleRpm: 800,
  gears: [3.769, 2.045, 1.376, 1.0, 0.838], finalDrive: 4.1, dragC: dragOf(0.31, 2.0),
  susF: 1.7, susZ: 0.38,
  paint: '#2a2d34', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Nissan Skyline ER34 25GT-T (1998-2001, RB25DET, five-speed, RWD; the brief's 188 kW, ~1,330
// kg): the 2,498 cc turbo six. EST: the torque (294 Nm at 3,200-4,600), the 6,400 peak and 7,200
// limit, the ratios (3.321 / 1.902 / 1.308 / 1.000 / 0.759) and final 4.083, 215/50 R16, Cd 0.33
// x 1.95 m^2, 54 / 46, the CG, the springs; ABS. Body: 4,600 x 1,720, wheelbase 2,665, track 1,480.
const SKYLINE_ROAD: RosterRow = {
  id: 'nissun-skylane', name: 'Nissun Skylane 25GT-T', kind: 'skyline25', cls: 'road',
  rimIn: 16,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.12, cyl: 6,
  aids: { abs: true, tcs: false },
  mass: 1330, lf: 1.2259, lr: 1.4391, len: 4.6, wid: 1.72, trackWidth: 1.48,
  tyreWidth: 0.215, wheelR: tyreR(215, 50, 16),
  drive: 0.0, brakeBiasF: 0.64, caF: 106000, caR: 88000, mu: 1.2,
  curve: realCurve({ idle: 800, low: 0.55, nm: 294, nmFrom: 3200, nmTo: 4600,
    kw: 188, kwAt: 6400, redline: 7200 }),
  redline: 7200, upshiftRpm: 6900, downshiftRpm: 3000, idleRpm: 800,
  gears: [3.321, 1.902, 1.308, 1.0, 0.759], finalDrive: 4.083, dragC: dragOf(0.33, 1.95),
  susF: 1.6, susZ: 0.36,
  paint: '#2c4fa0', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

/** Batch 16's road rows. */
export const BATCH16_ROAD_ROWS: RosterRow[] = [S13_ROAD, S15_ROAD, RX7_ROAD, CHASER_ROAD,
  SKYLINE_ROAD];

type Tyre = { wF: number; wR: number; dia: number; rim: number };
const tyreOf = (width: number, aspect: number, rim: number, rear = width): Tyre => ({
  wF: width / 1000, wR: rear / 1000,
  dia: +(2 * width * aspect / 100000 + rim * 0.0254).toFixed(4), rim: +(rim * 0.0254).toFixed(3) });

/** Each road version's tyres as drawn (m: front and rear widths, the diameter, the rim). */
export const BATCH16_ROAD_TYRE: Record<string, Tyre> = {
  ...(FIX.s13road ? { 'drift-s13': tyreOf(205, 55, 15) } : {}),
  ...(FIX.s15 ? { 'sylvya-s15': tyreOf(205, 55, 16) } : {}),
  ...(FIX.rx7 ? { 'madza-rx7': tyreOf(225, 50, 16) } : {}),
  ...(FIX.chaser ? { 'toyoter-chasah': tyreOf(205, 55, 16) } : {}),
  ...(FIX.skyline ? { 'nissun-skylane': tyreOf(215, 50, 16) } : {}),
  // the roster cars that gain a drift build: their road tyres as the roster draws them
  ...(FIX.supradrift ? { 'toyoter-soopra': { wF: 0.235, wR: 0.255, dia: 0.638, rim: 0.432 } }
    : {}),
  ...(FIX.zdrift ? { 'nissun-350zed': { wF: 0.225, wR: 0.245, dia: 0.678, rim: 0.457 } } : {}),
  ...(FIX.e46drift ? { 'em3-e46': { wF: 0.225, wR: 0.255, dia: 0.661, rim: 0.457 } } : {}),
};
