// carstats.mjs — MEASURES each car's garage numbers and writes src/carstats.ts (CLAUDE.md rule 10: read the car, not the
// receipt — the garage shows what the car actually does, measured, never a hand-typed spec sheet). Re-run after any
// change to cars.js or the vehicle model:   node tools/carstats.mjs
// node tools/carstats.mjs <id,...>   measure only those cars and print them (one JSON line each);
//                                    src/carstats.ts is not written (tools/newcar.mjs uses this)
import fs from 'fs';
import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from '../src/vehicle.ts';
import { CAR_IDS } from '../src/cars.ts';
import { BATCH_CAR_STATS } from '../src/carstats2.ts';
import { SURFACES } from '../src/lab.ts';
import { levelMods, levelsOf } from '../src/carlevels.ts';
// LEVELS=engine:7,drivetrain:6 node tools/carstats.mjs <id,...>: the cars at those upgrade levels
// (?upgrades, src/carlevels.ts; the rest at their stock); printed only, never written
const LEVELS = process.env.LEVELS ? Object.fromEntries(process.env.LEVELS.split(',')
  .map((pair) => pair.split(':')).map(([stat, level]) => [stat, Number(level)])) : null;
const carOf = (id) => {
  const car = makeCar(id);
  if (LEVELS) Object.assign(car.mods, levelMods(id, levelsOf(id, LEVELS)));
  return car;
};
// 0-100 is the BEST LAUNCH (passed 11-03 with the muscle tyres; owner: players manage starts):
// feathered (throttle 1 .. 0.6 until 15 m/s, then flat out), as the period road tests drove;
// flat out a bias-ply muscle car only smokes its tyres
/**
 * One car's garage numbers, measured.
 * @param {string} id the roster id
 * @returns {object} topKph, zeroTo100, brake100 (m), gripG, massKg, drive, aids
 */
function measureCar(id) {
  const s = carOf(id).spec;
  // 0-100 km/h and top speed: flat out on warm tyres, 60 s
  let c = carOf(id); reset(c, 0, 0, 0); c.tyreT = [85, 85, 85, 85];
  let t = 0, t100 = null, vmax = 0;
  for (; t < 60; t += PHYSICS_STEP_SECONDS) { c.surface = SURFACES.racetarmac; step(c, { steer: 0, throttle: 1, brake: 0, handbrake: 0 }, PHYSICS_STEP_SECONDS); const v = c.t.vLong; vmax = Math.max(vmax, v); if (t100 === null && v >= 27.78) t100 = t; }
  for (const cap of [0.9, 0.8, 0.7, 0.6]) {
    const l = carOf(id); reset(l, 0, 0, 0); l.tyreT = [85, 85, 85, 85];
    for (let tl = 0; tl < 30; tl += PHYSICS_STEP_SECONDS) {
      l.surface = SURFACES.racetarmac;
      step(l, { steer: 0, throttle: l.t.vLong < 15 ? cap : 1, brake: 0, handbrake: 0 }, PHYSICS_STEP_SECONDS);
      if (l.t.vLong >= 27.78) { if (t100 === null || tl < t100) t100 = tl; break; }
    }
  }
  // 100-0 km/h with its own aids as fitted. A car without ABS is braked as a road test brakes it:
  // at the threshold - the best of a held pedal from 0.3 to 1.0 (a full pedal locks its wheels and
  // slides; MEASURED 11-23: the MX-Fiver 70.5 m at a full pedal, 49 m just short of locking)
  const stopAt = (pedal) => {
    const car = carOf(id); reset(car, 0, 0, 0); car.tyreT = [85, 85, 85, 85]; car.vx = 27.78; car.gear = 3;
    let dist = 0;
    for (let k = 0; k < 120 * 10 && (car.t.vLong > 0.3 || k < 10); k++) { car.surface = SURFACES.tarmac; step(car, { steer: 0, throttle: 0, brake: pedal, handbrake: 0 }, PHYSICS_STEP_SECONDS); dist += Math.max(0, car.t.vLong) * PHYSICS_STEP_SECONDS; }
    return dist;
  };
  let d = stopAt(1);
  if (!(s.aids && s.aids.abs)) for (let pedal = 0.3; pedal < 1; pedal += 0.02) d = Math.min(d, stopAt(pedal));
  // grip: best steady lateral g at 60 km/h on tarmac, steer swept
  let g = 0;
  for (let st = 0.02; st <= 0.5; st += 0.02) {
    c = carOf(id); reset(c, 0, 0, 0); c.tyreT = [85, 85, 85, 85]; c.vx = 16.7; c.gear = 2; let ay = 0, n = 0, bad = false;
    for (let k = 0; k < 480; k++) { c.surface = SURFACES.tarmac; step(c, { steer: st, throttle: c.t.vLong < 16.7 ? 0.5 : 0, brake: 0, handbrake: 0 }, PHYSICS_STEP_SECONDS);
      if (Math.abs(Math.atan2(c.t.vLat, Math.abs(c.t.vLong))) > 0.2) bad = true; if (k > 300) { ay += Math.abs(c.t.vLong * c.yawRate); n++; } }
    if (!bad) g = Math.max(g, ay / n / 9.81);
  }
  return {
    topKph: Math.round(vmax * 3.6), zeroTo100: t100 === null ? null : +t100.toFixed(1), brake100: +d.toFixed(1), gripG: +g.toFixed(2),
    massKg: s.mass, drive: s.drive >= 0.99 ? 'FWD' : s.drive <= 0.01 ? 'RWD' : '4WD', aids: s.aids || null,
  };
}

const onlyCars = process.argv[2] ? process.argv[2].split(',') : null;
if (LEVELS && !onlyCars) throw new Error('LEVELS measures named cars only (src/carstats.ts is stock)');
if (onlyCars) {
  for (const id of onlyCars) console.log(id.padEnd(11), JSON.stringify(measureCar(id)));
  process.exit(0);
}
const out = {};
for (const id of CAR_IDS) {
  // (a switched batch car's saved numbers live in src/carstats2.ts)
  if (BATCH_CAR_STATS[id]) continue;
  out[id] = measureCar(id);
  console.log(id.padEnd(11), JSON.stringify(out[id]));
}
const file = 'carstats.ts', name = 'CAR_STATS';
fs.writeFileSync(new URL('../src/' + file, import.meta.url), `// GENERATED by tools/carstats.mjs on ${new Date().toISOString().slice(0, 10)} — MEASURED, do not hand-edit.\n// Re-run that tool after any change to cars.ts or the vehicle model.\nimport type { CarStat } from './ai/types.ts';\nimport { BATCH_CAR_STATS } from './carstats2.ts';\n\nconst ROSTER_STATS: Record<string, CarStat> = ${JSON.stringify(out, null, 2)};\n\n// (the cars still behind their switches: carstats2.ts)\nexport const ${name}: Record<string, CarStat> = { ...ROSTER_STATS, ...BATCH_CAR_STATS };\n`);
console.log('wrote src/' + file);
