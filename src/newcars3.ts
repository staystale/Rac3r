// newcars3.ts - CAR BATCH 2 (owner 11-23: the names approved): the enthusiasts' cars - the
// roadsters, hot hatches and rally replicas - each its real specs, its own crash parts and its
// real (often rare) share of the traffic, each behind its own switch until passed. ONE CAR, MANY
// SPECS: the road car is the car; its race / rally versions come later as its upgrades.
import { FIX } from './core/fixes.ts';
import type { RosterRow } from './cars.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';

// Mazda MX-5 NA (1989-97) 1.6 115 PS roadster, five-speed manual, RWD (auto-data.net, autodata.bg,
// encyCARpedia, zeperfs): the B6 1.6 twin-cam four along the front, 85 kW at 6,500, 135 Nm, 955 kg
// (DIN; encyCARpedia 995); 185 km/h, 0-100 8.7 s; 3,975 x 1,675, wheelbase 2,265. EST: the torque's
// rpm and its low end (the B6's broad band: 0.75 of the peak at idle, the peak from 4,000), the
// 7,200 limit, the ratios and final drive (the NA 1.6's, from memory), 185/60 R14, Cd 0.38 x 1.85
// m^2 (set toward its 185), 52 / 48, the track (1.41), the CG (a low roadster's), the tyres, the
// springs; no ABS (the 1.6), no traction control. Its pop-up headlamps are painted down (their own
// loose part would be a new part kind: to ask). MEASURED (tools/carstats.mjs): 189 km/h, 0-100
// 9.3 s - 7 % slow of its 8.7 whatever the final drive (4.3 / 4.1: 9.3 s); 100-0 44.1 m (no ABS:
// braked at the threshold, tools/carstats.mjs).
const MXFIVER: RosterRow = {
  id: 'mxfiver-na', name: 'Madza MX-Fiver', kind: 'mxfiver', cls: 'road', sub: 'Sports',
  rimIn: 14,   // its real rim, inches (what tyres fit)
  cg: 0.46, rideH: 0.12, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 955, lf: 1.087, lr: 1.178, len: 3.975, wid: 1.675, trackWidth: 1.41,
  tyreWidth: 0.185, wheelR: tyreR(185, 60, 14),
  drive: 0.0, brakeBiasF: 0.66, caF: 72000, caR: 76000, mu: 1.12,
  curve: realCurve({ idle: 850, low: 0.75, nm: 135, nmFrom: 4000, nmTo: 5500,
    kw: 85, kwAt: 6500, redline: 7200 }),
  redline: 7200, upshiftRpm: 6900, downshiftRpm: 3000, idleRpm: 850,
  gears: [3.136, 1.888, 1.33, 1.0, 0.814], finalDrive: 4.3, dragC: dragOf(0.38, 1.85),
  susF: 1.5, susZ: 0.38,
  // Classic Red, the soft top black (the second colour), the bumpers in the paint
  paint: '#c8102e', trim: '#1c1d22', glass: '#2a2f38', rim: '#c9ccd4',
};

// BMW M3 E46 coupe (2000-06) 3.2 343 PS, six-speed manual, RWD (auto-data.net, autodata1,
// autoevolution): the S54 3.2 straight six along the front, 252 kW at 7,900, 365 Nm, 1,495 kg
// (autodata1; up to 1,590 by trim and box); 250 km/h (limited), 0-100 5.2 s; 4,492 x 1,780,
// wheelbase 2,731. EST: the torque's band (4,500-5,500) and its low end (0.5), the 8,000 limit, the
// Getrag six's ratios and the 3.62 final drive (from memory), 255/40 R18 at the rear (225/45 R18
// front), Cd 0.32 x 2.07 m^2, 50 / 50, the track (1.51), the CG, the tyres, the springs; ABS and
// DSC. No limiter is modelled (as the Focust ST's 250): its top is the car's drag-limited one.
// MEASURED (tools/carstats.mjs): 274 km/h (no limiter; a de-limited E46 is quoted ~285), 0-100
// 5.0 s (real 5.2, the low end softened from 0.6: 4.9 s), 100-0 38.8 m.
const EM3: RosterRow = {
  id: 'em3-e46', name: 'BMV Em3', kind: 'em3', cls: 'road', sub: 'Sports',
  rimIn: 18,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.12, cyl: 6,
  aids: { abs: true, tcs: true },
  mass: 1495, lf: 1.366, lr: 1.365, len: 4.492, wid: 1.78, trackWidth: 1.51,
  tyreWidth: 0.255, wheelR: tyreR(255, 40, 18),
  drive: 0.0, brakeBiasF: 0.64, caF: 112000, caR: 122000, mu: 1.25,
  curve: realCurve({ idle: 850, low: 0.5, nm: 365, nmFrom: 4500, nmTo: 5500,
    kw: 252, kwAt: 7900, redline: 8000 }),
  redline: 8000, upshiftRpm: 7800, downshiftRpm: 3500, idleRpm: 850,
  gears: [4.23, 2.53, 1.67, 1.23, 1.0, 0.83], finalDrive: 3.62, dragC: dragOf(0.32, 2.07),
  susF: 1.6, susZ: 0.36,
  // Laguna Seca Blue, the roof in the paint, the black kidneys' surrounds (the second colour)
  paint: '#2f6db5', trim: '#1c1d22', glass: '#2a2f38', rim: '#b8bcc4',
};

// Mitsubishi Lancer Evolution VI GSR (1999-2001) 2.0 turbo 280 PS, five-speed manual, AWD
// (auto-data.net, autoevolution): the 4G63T four across the front, 206 kW at 6,500, 373 Nm at
// 2,750, 1,360 kg (auto-data; AutoData24 1,280); 250 km/h, 0-100 4.9 s; 4,350 x 1,770, wheelbase
// 2,510, track 1,510 / 1,505, 225/45 R17. EST: the torque's band (2,750-4,500) and low end, the
// 7,500 limit, the ratios and final drive (the GSR's, from memory), Cd 0.33 x 2.0 m^2, the
// centre's 50 / 50 drive and 60 / 40 weight, the CG, the tyres, the springs; ABS, no stability
// control (its AYC rear diff not modelled: no new mechanic). Its turbo in physics/turbo.ts.
// MEASURED (tools/carstats.mjs): 258 km/h (no limiter), 0-100 4.9 s, 100-0 38.9 m, 1.10 g.
const LANCED: RosterRow = {
  id: 'lanced-evo6', name: 'Mitsubushy Lanced Evo VI', kind: 'lanced', cls: 'road', sub: 'Saloon',
  rimIn: 17,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.13, cyl: 4,
  aids: { abs: true, tcs: false },
  mass: 1360, lf: 1.004, lr: 1.506, len: 4.35, wid: 1.77, trackWidth: 1.51,
  tyreWidth: 0.225, wheelR: tyreR(225, 45, 17),
  drive: 0.5, brakeBiasF: 0.66, caF: 110000, caR: 105000, mu: 1.22,
  curve: realCurve({ idle: 850, low: 0.5, nm: 373, nmFrom: 2750, nmTo: 4500,
    kw: 206, kwAt: 6500, redline: 7500 }),
  redline: 7500, upshiftRpm: 7200, downshiftRpm: 3200, idleRpm: 850,
  gears: [2.785, 1.95, 1.407, 1.031, 0.761], finalDrive: 4.529, dragC: dragOf(0.33, 2.0),
  susF: 1.55, susZ: 0.38,
  // Scotia White, the roof in the paint, its black mirrors and wing pillars (the second colour)
  paint: '#f2f2ee', trim: '#1c1d22', glass: '#2a2f38', rim: '#c9ccd4',
};

// Honda Civic Type R FK8 (2017-20) 2.0 VTEC Turbo 320 PS, six-speed manual, FWD (auto-data.net):
// the K20C1 turbo four across the front, 235 kW, 400 Nm at 2,500-4,500, 1,305-1,345 kg (1,330
// taken; the 2020 facelift 1,380-1,420); 272 km/h, 0-100 5.8 s; wheelbase 2,700, 1,877 wide,
// 4,557 long (the BTCC Civvic's row, built on it). EST: the power's rpm (6,500), the 7,000 limit,
// the ratios and final drive (from memory), 245/30 R20, Cd 0.33 x 2.15 m^2, 62 / 38, the track
// (1.6), the CG, the tyres, the springs; ABS and VSA (its limited-slip front differential not
// modelled: no new mechanic). Its turbo in physics/turbo.ts. The road car the Honder Civvic Type
// Arr BTCC is built from (one car, many specs: its race version an upgrade later).
// MEASURED (tools/carstats.mjs): 269 km/h, 0-100 5.2 s - 10 % QUICK of its 5.8 whatever the low
// end (0.55 / 0.45) or the weight (1,330 / the facelift's 1,380: 5.3 s): the model's front-drive
// launch out-grips the real car's (reported, not forced); 100-0 37.4 m, 1.18 g.
const CIVVICR: RosterRow = {
  id: 'civvic-fk8', name: 'Honder Civvic Type Arr', kind: 'civvicr', cls: 'road', sub: 'Hatch',
  rimIn: 20,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.12, cyl: 4,
  aids: { abs: true, tcs: true },
  mass: 1330, lf: 1.026, lr: 1.674, len: 4.557, wid: 1.877, trackWidth: 1.6,
  tyreWidth: 0.245, wheelR: tyreR(245, 30, 20),
  drive: 1.0, brakeBiasF: 0.68, caF: 120000, caR: 112000, mu: 1.28,
  curve: realCurve({ idle: 850, low: 0.55, nm: 400, nmFrom: 2500, nmTo: 4500,
    kw: 235, kwAt: 6500, redline: 7000 }),
  redline: 7000, upshiftRpm: 6800, downshiftRpm: 3000, idleRpm: 850,
  gears: [3.625, 2.115, 1.529, 1.125, 0.911, 0.734], finalDrive: 4.111, dragC: dragOf(0.33, 2.15),
  susF: 1.6, susZ: 0.36,
  // Championship White, the black roof spoiler and wing (the second colour), the red H (the third)
  paint: '#f2f2ee', trim: '#16181d', glass: '#2a2f38', rim: '#16181d',
};

// Toyota Sprinter Trueno GT-Apex AE86 (1983-87) 1.6 3-door liftback, five-speed manual, RWD
// (Wikipedia, FastestLaps, JDM Meikan, carfolio): the 4A-GEU 1.6 twin-cam along the front, 130 PS
// (96 kW) at 6,600, 149 Nm; 2,400 wheelbase, 1,625 wide, 4,205 long, 53 / 47. Conflicting: the
// kerb weight (925-970 kg: 970 taken, the most cited) and the times (no period road test found:
// FastestLaps' 200 km/h and 0-100 8.5 s, a database's). EST: the torque's rpm (5,800) and low
// end, the 7,600 limit, the T50's ratios and the 4.3 final drive (from memory), 185/60 R14, Cd
// 0.35 x 1.8 m^2, the track (1.36), the CG, the tyres, the springs; no ABS, no traction control.
// Its pop-up headlamps painted down (their own loose part: the MX-Fiver's question).
// MEASURED (tools/carstats.mjs): 207 km/h, 0-100 8.3 s, 100-0 45.9 m (no ABS: at the threshold),
// 1.02 g.
const TRUENOH: RosterRow = {
  id: 'truenoh-ae86', name: 'Toyoter Truenoh AE86', kind: 'truenoh', cls: 'road', sub: 'Sports',
  rimIn: 14,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.13, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 970, lf: 1.128, lr: 1.272, len: 4.205, wid: 1.625, trackWidth: 1.36,
  tyreWidth: 0.185, wheelR: tyreR(185, 60, 14),
  drive: 0.0, brakeBiasF: 0.64, caF: 70000, caR: 74000, mu: 1.08,
  curve: realCurve({ idle: 900, low: 0.65, nm: 149, nmFrom: 4800, nmTo: 5800,
    kw: 96, kwAt: 6600, redline: 7600 }),
  redline: 7600, upshiftRpm: 7300, downshiftRpm: 3200, idleRpm: 900,
  gears: [3.587, 2.022, 1.384, 1.0, 0.861], finalDrive: 4.3, dragC: dragOf(0.35, 1.8),
  susF: 1.45, susZ: 0.38,
  // the panda: white over black (the black lower body the second colour), the black bumpers
  paint: '#f2f2ee', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Vauxhall Nova GSi / GTE 1.6 (1988-92) three-door hatch, five-speed manual, FWD (auto-data.net;
// Parkers): the 1.6 eight-valve injection across the front, 100 PS (74 kW) at 5,600, 135 Nm at
// 3,400; 2,343 wheelbase, 1,535 wide, 3,622 long, tracks 1,320 / 1,300, Cd 0.37, 175/65 R14,
// 820 kg; 188 km/h, 0-100 9.5 s. Conflicting: the weight (820-850 kg: 820, the sourced figure)
// and the power (98-101 PS: 100). EST: the torque's band and low end, the 6,400 limit, the close
// box's ratios and the 3.94 final drive (from memory), the frontal area (1.75 m^2), the weight
// split (62 / 38), the CG, the tyres, the springs; no ABS, no traction control.
const NOVICE: RosterRow = {
  id: 'novice-gte', name: 'Vaxhaul Novice', kind: 'novice', cls: 'road', sub: 'Hatch',
  rimIn: 14,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.14, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 820, lf: 0.89, lr: 1.453, len: 3.622, wid: 1.535, trackWidth: 1.31,
  tyreWidth: 0.175, wheelR: tyreR(175, 65, 14),
  drive: 1.0, brakeBiasF: 0.7, caF: 66000, caR: 56000, mu: 1.02,
  curve: realCurve({ idle: 900, low: 0.62, nm: 135, nmFrom: 3000, nmTo: 4000,
    kw: 74, kwAt: 5600, redline: 6400 }),
  redline: 6400, upshiftRpm: 6100, downshiftRpm: 2800, idleRpm: 900,
  gears: [3.55, 2.16, 1.48, 1.13, 0.89], finalDrive: 3.94, dragC: dragOf(0.37, 1.75),
  susF: 1.45, susZ: 0.4,
  // red, the black bumpers, sills and arches (the second colour)
  paint: '#c8102e', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Volkswagen Golf II GTI 1.8 8v (1984-87) three-door, five-speed manual, FWD (auto-data.net): the
// EV / DX 1.8 across the front, 112 PS (82 kW) at 5,500, 155 Nm at 3,100; 2,475 wheelbase, 1,680
// wide, 3,985 long, tracks 1,427 / 1,422, Cd 0.34, 175/70 R13, 920 kg; 191 km/h, 0-100 9.7 s.
// Conflicting: the top speed (autodata1 200 km/h), the weight (909-940 kg: 920 for the three-
// door). EST: the torque's band, the 6,300 limit, the 020 box's ratios and the 3.67 final drive
// (from memory), 1.9 m^2, 62 / 38, the CG, the tyres, the springs; no ABS, no traction control.
const GULFMK2: RosterRow = {
  id: 'gulf-mk2', name: 'Folksvagon Gulf GTEye Mk2', kind: 'gulfmk2', cls: 'road', sub: 'Hatch',
  rimIn: 13,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.14, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 920, lf: 0.94, lr: 1.535, len: 3.985, wid: 1.68, trackWidth: 1.42,
  tyreWidth: 0.175, wheelR: tyreR(175, 70, 13),
  drive: 1.0, brakeBiasF: 0.7, caF: 72000, caR: 62000, mu: 1.02,
  curve: realCurve({ idle: 850, low: 0.62, nm: 155, nmFrom: 3100, nmTo: 4000,
    kw: 82, kwAt: 5500, redline: 6300 }),
  redline: 6300, upshiftRpm: 6000, downshiftRpm: 2800, idleRpm: 850,
  gears: [3.45, 2.12, 1.44, 1.13, 0.91], finalDrive: 3.67, dragC: dragOf(0.34, 1.9),
  susF: 1.45, susZ: 0.4,
  // Tornado Red; the black bumpers, arches and sills (the second colour); the grille's red
  // stripe (the third)
  paint: '#b8141e', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Ford Escort Mk2 RS2000 (1975-80) two-door saloon, four-speed manual, RWD (Wikipedia): the 2.0
// Pinto along the front, 110 PS (81 kW) at 5,500; 2,400 wheelbase, 1,570 wide; 177 km/h, 0-100
// 8.9 s. Conflicting: the kerb weight (880 kg for the Mk2 range, 940 for the RS2000 in a
// database: 940 taken). EST: the torque (161 Nm at 4,000) and its band, the 6,200 limit, the
// Type E box's ratios and the 3.54 final drive (from memory), the droop snoot's length (4.1 m),
// 175/70 R13, Cd 0.42 x 1.8 m^2, 53 / 47, the CG; no ABS, no traction control.
const ESCOURT: RosterRow = {
  id: 'escourt-rs2000', name: 'Fjord Escourt RS2000', kind: 'escourt', cls: 'road', sub: 'Saloon',
  rimIn: 13,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.13, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 940, lf: 1.128, lr: 1.272, len: 4.1, wid: 1.57, trackWidth: 1.3,
  tyreWidth: 0.175, wheelR: tyreR(175, 70, 13),
  drive: 0.0, brakeBiasF: 0.64, caF: 68000, caR: 72000, mu: 1.0,
  curve: realCurve({ idle: 850, low: 0.62, nm: 161, nmFrom: 3500, nmTo: 4500,
    kw: 81, kwAt: 5500, redline: 6200 }),
  redline: 6200, upshiftRpm: 5900, downshiftRpm: 2800, idleRpm: 850,
  gears: [3.65, 1.97, 1.37, 1.0], finalDrive: 3.54, dragC: dragOf(0.42, 1.8),
  susF: 1.4, susZ: 0.4,
  // Diamond White, the black bumpers and trim (the second colour), the blue stripes (the third)
  paint: '#f2f2ee', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Toyota Celica GT-Four ST205 (1994-99) three-door liftback, five-speed manual, AWD (auto-data):
// the 3S-GTE 2.0 turbo across the front, 242 PS (178 kW) at 6,000, 302 Nm at 4,000; 2,450
// wheelbase, 1,750 wide, 4,420 long, tracks 1,510 / 1,490, 215/50 R16, 1,390 kg; 240 km/h, 0-100
// 6.1 s. Conflicting: cars-data's 245 km/h. EST: the torque's band, the 7,000 limit, the E154
// box's ratios and the 4.285 final drive (from memory), Cd 0.32 x 1.95 m^2, 60 / 40, the
// turbo's spool (physics/turbo.ts), the CG; ABS, no traction control.
const SILICA: RosterRow = {
  id: 'silica-st205', name: 'Toyoter Silica GT-Fore', kind: 'silica', cls: 'road', sub: 'Sports',
  rimIn: 16,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.13, cyl: 4,
  aids: { abs: true, tcs: false },
  mass: 1390, lf: 0.98, lr: 1.47, len: 4.42, wid: 1.75, trackWidth: 1.5,
  tyreWidth: 0.215, wheelR: tyreR(215, 50, 16),
  drive: 0.5, brakeBiasF: 0.66, caF: 108000, caR: 100000, mu: 1.15,
  curve: realCurve({ idle: 850, low: 0.5, nm: 302, nmFrom: 3200, nmTo: 4800,
    kw: 178, kwAt: 6000, redline: 7000 }),
  redline: 7000, upshiftRpm: 6700, downshiftRpm: 3200, idleRpm: 850,
  gears: [3.23, 1.913, 1.258, 0.918, 0.731], finalDrive: 4.285, dragC: dragOf(0.32, 1.95),
  susF: 1.55, susZ: 0.38,
  // Super White, the black rear wing's pillars and trim (the second colour)
  paint: '#f2f2ee', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Ford Sierra RS Cosworth (1986-87) three-door hatch, five-speed manual, RWD (cars-data.com): the
// YBB 2.0 turbo along the front, 204 PS (150 kW) at 6,000, ~276 Nm at 4,500; 2,608 wheelbase,
// 1,728 wide, 4,459 long, tracks 1,438 / 1,446, 205/50 R15, 1,205 kg; 240 km/h, 0-100 6.8 s.
// Conflicting: 1,205-1,240 kg (1,205); 0-100 6.2-6.8 s (cars-data's 6.8). EST: the torque's band,
// the 6,500 limit, the T5's ratios and the 3.64 final (from memory), Cd 0.33 x 1.95 m^2, 55 / 45,
// the turbo's spool (physics/turbo.ts), the CG; ABS, no traction control.
const SIERRAH: RosterRow = {
  id: 'sierrah-cossie', name: 'Fjord Sierrah RS Cossie', kind: 'sierrah', cls: 'road',
  sub: 'Hatch',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.13, cyl: 4,
  aids: { abs: true, tcs: false },
  mass: 1205, lf: 1.174, lr: 1.434, len: 4.459, wid: 1.728, trackWidth: 1.44,
  tyreWidth: 0.205, wheelR: tyreR(205, 50, 15),
  drive: 0.0, brakeBiasF: 0.64, caF: 96000, caR: 100000, mu: 1.12,
  curve: realCurve({ idle: 900, low: 0.45, nm: 276, nmFrom: 4000, nmTo: 5000,
    kw: 150, kwAt: 6000, redline: 6500 }),
  redline: 6500, upshiftRpm: 6300, downshiftRpm: 3200, idleRpm: 900,
  gears: [2.95, 1.94, 1.34, 1.0, 0.8], finalDrive: 3.64, dragC: dragOf(0.33, 1.95),
  susF: 1.5, susZ: 0.38,
  // Diamond White, the black trim and the wing's edge (the second colour)
  paint: '#f2f2ee', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Peugeot 205 GTI 1.9 (1986-92) three-door, five-speed manual, FWD (auto-data.net; zeperfs): the
// XU9JA 1.9 eight-valve across the front, 130 PS (96 kW) at 6,000, 164 Nm; 3,705 long, 1,572
// wide, 185/55 R15, 855 kg; 208 km/h, 0-100 7.8 s. Conflicting: 855-880 kg (855: the 741A/C);
// 206-208 km/h. EST: the torque's rpm (4,750) and band, the 6,800 limit, the BE1's ratios and
// the 3.69 final (from memory), the wheelbase (2,420) and track, Cd 0.34 x 1.75 m^2, 63 / 37, the
// CG; no ABS, no traction control.
const PUGOAT205: RosterRow = {
  id: 'pugoat-205', name: 'Pugoat 205 GTEye', kind: 'pugoat205', cls: 'road', sub: 'Hatch',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.13, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 855, lf: 0.895, lr: 1.525, len: 3.705, wid: 1.572, trackWidth: 1.37,
  tyreWidth: 0.185, wheelR: tyreR(185, 55, 15),
  drive: 1.0, brakeBiasF: 0.7, caF: 74000, caR: 60000, mu: 1.06,
  curve: realCurve({ idle: 900, low: 0.6, nm: 164, nmFrom: 4250, nmTo: 5250,
    kw: 96, kwAt: 6000, redline: 6800 }),
  redline: 6800, upshiftRpm: 6500, downshiftRpm: 3000, idleRpm: 900,
  gears: [3.31, 1.88, 1.36, 1.07, 0.87], finalDrive: 3.69, dragC: dragOf(0.34, 1.75),
  susF: 1.5, susZ: 0.38,
  // Cherry Red, the black bumpers, arches and sills (the second colour), their red pinstripe
  // (the third)
  paint: '#b5121b', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Renault Super 5 GT Turbo (1985-87) three-door, five-speed manual, FWD (zeperfs; ultimatespecs;
// evo): the carburettor 1.4 on a Garrett T2 with an intercooler, across the front, 115 PS (85 kW),
// 165 Nm; 195/55 R13, 830 kg; 201 km/h, 0-100 8.0 s. Conflicting: 830-850 kg (830, the maker's
// DIN); 115-120 PS (the 1987 car: 120). EST: the dimensions (no sourced figures: 3.66 long with
// its kit, 1.6 wide, 2.41 wheelbase), the rpm of the power (5,750) and torque (3,000), the 6,200
// limit, the ratios and the 3.87 final (from memory), Cd 0.36 x 1.75 m^2, 62 / 38, the turbo's
// spool (physics/turbo.ts), the CG; no ABS, no traction control.
const CINQ: RosterRow = {
  id: 'cinq-gtturbo', name: 'Renolt Cinq GT Turbo', kind: 'cinq', cls: 'road', sub: 'Hatch',
  rimIn: 13,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.13, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 830, lf: 0.916, lr: 1.494, len: 3.66, wid: 1.6, trackWidth: 1.36,
  tyreWidth: 0.195, wheelR: tyreR(195, 55, 13),
  drive: 1.0, brakeBiasF: 0.7, caF: 72000, caR: 58000, mu: 1.04,
  curve: realCurve({ idle: 900, low: 0.45, nm: 165, nmFrom: 3000, nmTo: 4500,
    kw: 85, kwAt: 5750, redline: 6200 }),
  redline: 6200, upshiftRpm: 6000, downshiftRpm: 3000, idleRpm: 900,
  gears: [3.36, 2.05, 1.32, 0.97, 0.79], finalDrive: 3.87, dragC: dragOf(0.36, 1.75),
  susF: 1.5, susZ: 0.38,
  // a deep blue, the black kit's bumpers, arches and sills (the second colour), their red
  // pinstripe (the third)
  paint: '#1c3f8f', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

/** Batch 2's cars in the roster, in the list's order (those not yet passed: their switches). */
export const BATCH2_CARS: RosterRow[] = [MXFIVER, EM3, LANCED, CIVVICR, TRUENOH,
  ...(FIX.novice ? [NOVICE] : []), ...(FIX.gulfmk2 ? [GULFMK2] : []),
  ...(FIX.escourt ? [ESCOURT] : []), ...(FIX.silica ? [SILICA] : []),
  ...(FIX.sierrah ? [SIERRAH] : []), ...(FIX.pugoat205 ? [PUGOAT205] : []),
  ...(FIX.cinq ? [CINQ] : [])];
