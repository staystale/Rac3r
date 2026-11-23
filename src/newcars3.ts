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
// 9.3 s - 7 % slow of its 8.7 whatever the final drive (4.3 / 4.1: 9.3 s); 100-0 62.7 m (no ABS).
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

/** Batch 2's cars in the roster, each behind its switch, in the list's order. */
export const BATCH2_CARS: RosterRow[] = [...(FIX.mxfiver ? [MXFIVER] : [])];
