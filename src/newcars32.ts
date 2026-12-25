// newcars32.ts - CAR BATCH 19's DRIFT PRO ROWS (docs/specs/batch19-plan.md 3.15): four new road
// cars (roadrows32.ts) each with its drift build, a race version of the road car (raceversions.ts
// key '<road id>:drift'; carlevels.ts rallyLevels, rallyBuildSpec) on the batch 16 drift kit
// (newcars23.ts: its lock, its softer rear axle, its yaw inertia, no aids). Marks: READ = a page
// was read this chunk, RECALL = remembered, EST = a guess the comment says why.
import type { RosterRow } from './cars.ts';
import { realCurve, tyreR } from './realcars.ts';
import { roadOr } from './roadrows.ts';
import { KIT, stiff } from './newcars23.ts';

/**
 * A final drive for a top speed at the limiter in the top gear on a tyre.
 * @param redline the limit, rpm
 * @param wheelRadius the tyre's rolling radius, m
 * @param topKph the speed at the limit in the top gear
 * @param topGear the top gear's ratio
 * @returns the final drive, to two places
 */
const finalFor = (redline: number, wheelRadius: number, topKph: number, topGear: number): number =>
  +(redline * 2 * Math.PI * wheelRadius / (60 * (topKph / 3.6) * topGear)).toFixed(2);

// each Drift Pro build: the road car's body and wheelbase on the batch 16 drift kit (its lock, its
// softer rear axle, its yaw inertia, no aids), the final drive set for ~255 km/h at the limit on
// the road car's own tyre in the kit's fifth gear (0.75); every figure EST: the build's power
// (the kind of power each car's drift builds carry), its torque and weight

// Toyota GT86 DRIFT: the FA20 boxer turbocharged to ~250 kW, 1,190 kg, RWD, welded; the road
// car's 4.24 x 1.775 on 2.57 (READ), 47 / 53.
const GT86_DRIFT: RosterRow = {
  id: 'toyoter-gt86', name: 'Toyoter GT86 D', kind: 'gt86', cls: 'drift', maker: 'toyoter',
  rimIn: 17, ...KIT, ...stiff(1190),
  mass: 1190, lf: +(2.57 * 0.47).toFixed(4), lr: +(2.57 * 0.53).toFixed(4), len: 4.24, wid: 1.775,
  curve: realCurve({ idle: 1300, low: 0.5, nm: 400, nmFrom: 4500, nmTo: 5500,
    kw: 250, kwAt: 7000, redline: 7600 }),
  redline: 7600, upshiftRpm: 7200, downshiftRpm: 3400,
  finalDrive: finalFor(7600, tyreR(215, 45, 17), 255, 0.75),
  paint: '#f0f0ea', trim: '#2f9f4a', glass: '#2a2f38', rim: '#c9a227',
};

// Nissan Silvia S14 DRIFT: the SR20DET built to ~360 kW, 1,200 kg, RWD; the road car's 4.5 x 1.73
// on 2.525 (READ), 46 / 54.
const S14_DRIFT: RosterRow = {
  id: 'sylvya-s14', name: 'Nissun Sylvya S14 D', kind: 'sylvya14', cls: 'drift', maker: 'nissun',
  rimIn: 17, ...KIT, ...stiff(1200),
  mass: 1200, lf: +(2.525 * 0.46).toFixed(4), lr: +(2.525 * 0.54).toFixed(4), len: 4.5, wid: 1.73,
  curve: realCurve({ idle: 1300, low: 0.5, nm: 540, nmFrom: 4500, nmTo: 6000,
    kw: 360, kwAt: 7000, redline: 7800 }),
  redline: 7800, upshiftRpm: 7400, downshiftRpm: 3500,
  finalDrive: finalFor(7800, tyreR(205, 55, 16), 255, 0.75),
  paint: '#f0f0ea', trim: '#38c0c8', glass: '#2a2f38', rim: '#c9a227',
};

// Mazda RX-8 DRIFT: the Renesis turbocharged to ~300 kW, 1,250 kg, RWD; the road car's 4.43 x
// 1.77 on 2.7 (READ), 50 / 50. The rotary revs to 9,000.
const RX8_DRIFT: RosterRow = {
  id: 'madza-rx8', name: 'Madza RX-Eight D', kind: 'rx8', cls: 'drift', maker: 'madza',
  rimIn: 18, ...KIT, ...stiff(1250),
  mass: 1250, lf: 1.35, lr: 1.35, len: 4.43, wid: 1.77,
  curve: realCurve({ idle: 1300, low: 0.5, nm: 400, nmFrom: 4500, nmTo: 6500,
    kw: 300, kwAt: 8000, redline: 9000 }),
  redline: 9000, upshiftRpm: 8600, downshiftRpm: 4000,
  finalDrive: finalFor(9000, tyreR(225, 45, 18), 255, 0.75),
  paint: '#f0f0ea', trim: '#d8262d', glass: '#2a2f38', rim: '#c9a227',
};

// Ford Mustang RTR DRIFT (the Formula Drift Mustang): the 5.0 Coyote V8 supercharged to ~500 kW,
// 1,400 kg, RWD; the S550's 4.784 x 1.916 on 2.72 (READ), 52 / 48 with the engine set back.
const MUSTANG_DRIFT: RosterRow = {
  id: 'mustung-s550', name: 'Fjord Mustung RTR D', kind: 's550', cls: 'drift', maker: 'fjord',
  rimIn: 18, ...KIT, ...stiff(1400),
  mass: 1400, lf: +(2.72 * 0.48).toFixed(4), lr: +(2.72 * 0.52).toFixed(4), len: 4.784,
  wid: 1.916,
  curve: realCurve({ idle: 1300, low: 0.5, nm: 760, nmFrom: 4500, nmTo: 6000,
    kw: 500, kwAt: 7000, redline: 7600 }),
  redline: 7600, upshiftRpm: 7200, downshiftRpm: 3400,
  finalDrive: finalFor(7600, tyreR(255, 40, 19), 255, 0.75),
  paint: '#f0f0ea', trim: '#7ac843', glass: '#2a2f38', rim: '#c9a227',
};

/** Batch 19's race rows, all of them (carlevels.ts rallyRowOf reads a version's). */
export const BATCH19_RACE: RosterRow[] = [GT86_DRIFT, S14_DRIFT, RX8_DRIFT, MUSTANG_DRIFT];

/** The new road cars in the roster: the race rows' road twins (roadrows32.ts). */
export const BATCH19_PAIR_CARS: RosterRow[] = [GT86_DRIFT, S14_DRIFT, RX8_DRIFT,
  MUSTANG_DRIFT].map(roadOr);
