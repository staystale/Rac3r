// _aisteerstage.mjs - a POINT-TO-POINT run for ?aisteer (a rally stage, Spikes Peak's hill climb): 3 AI cars of one
// car, one at a time (no contact), each from the start to the finish; the time, the seconds off the road (the car
// more than half a road + 0.5 m from the middle), well off (4 m past the edge), put-backs (stuck 3 s / give-up),
// spins (sliding > 70 deg), and the hairpins: the slowest speed through the 5 tightest bends.
// node --import ./tools/scratch/_seedrandom.mjs tools/scratch/_aisteerstage.mjs level car [diff] [seeds]
import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import { levelMods, levelsOf, rallyBuildSpec } from '../../src/carlevels.ts';
import { addStageLevels } from '../../src/stagegen.ts';
addStageLevels();
import { lapReadOf } from '../lib/lapread.mjs';
import { clampWorld } from '../../src/world/crossings.ts';
const { createAIDriver } = await import('../../src/ai/circuit.ts'), { aiTraits } = await import('../../src/ai/traits.ts');
const [lv, carId = 'rally-4x4', d = '2', seeds = '7,3,11'] = process.argv.slice(2);
const dt = PHYSICS_STEP_SECONDS, RL = { engine: 7, body: 7, suspension: 8, drivetrain: 8, quality: 8 };
const tot = { n: 0, time: 0, off: 0, well: 0, put: 0, spin: 0, unfinished: 0 };
for (const seed of seeds.split(',').map(Number)) {
  L.setLevel(lv); L.clearWear();
  const sub = L.LEVEL.subtrack, total = sub.totalDist, sp = L.LEVEL.spawn, car = makeCar(carId);
  if (process.env.RALLY !== '0') { Object.assign(car.mods, levelMods(carId, levelsOf(carId, RL))); Object.assign(car.spec, rallyBuildSpec(carId, levelsOf(carId, RL)) || {}); }
  reset(car, sp.x, sp.y, sp.heading);
  const drv = createAIDriver(L.LEVEL, aiTraits(+d, 0, 1, seed)); car.mods.power *= drv.traits.power ?? 1;
  let lastOn = 0, t = 0, prog = null, lastQ = null, off = 0, well = false, wells = 0, put = 0, spins = 0, spinT = -9, stuck = 0, done = false;
  while (t < 400 && !done) {
    if (L.LEVEL.crossings?.length) clampWorld(car, dt); else { L.barrierClamp(car); L.solidClamp(car); }
    L.applyGround(car, dt);
    step(car, drv.drive(car, dt, { cars: [], lap: 1, laps: 1 }), dt); t += dt;
    const v = Math.hypot(car.vx, car.vy); stuck = v < 1 ? stuck + dt : 0;
    if (stuck > 3 || drv.state.giveUp) { put++; stuck = 0; const dist = ((lastOn - 15) % total + total) % total, p = L.onTrack(sub, dist, 0, {}); reset(car, p.x, p.y, p.rot); drv.relocate(); }
    if (v > 5 && t > 2) { let a = Math.atan2(car.vy, car.vx) - car.heading; a = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); if (a > 1.22 && t - spinT > 3) { spinT = t; spins++; } }
    const q = lapReadOf(L.LEVEL, sub, car); if (!q || !isFinite(q.trackDist)) continue;
    if (prog == null) prog = q.trackDist > total / 2 ? q.trackDist - total : q.trackDist; else { let dq = q.trackDist - lastQ; if (dq > total / 2) dq -= total; if (dq < -total / 2) dq += total; prog += dq; }
    lastQ = q.trackDist;
    if (isFinite(q.dist) && q.dist <= sub.width / 2) lastOn = q.trackDist;
    if (isFinite(q.dist) && q.dist > sub.width / 2 + 0.5) off += dt;
    if (isFinite(q.dist) && q.dist > sub.width / 2 + 4) { if (!well) { well = true; wells++; } } else well = false;
    if (prog >= total - 5) done = true;
  }
  console.log(`  seed ${seed}: ${done ? t.toFixed(1) + ' s' : 'NOT FINISHED at ' + t.toFixed(0) + ' s (' + ((prog ?? 0) / total * 100).toFixed(0) + ' %)'} | off ${off.toFixed(1)} s | well off ${wells} | put-backs ${put} | spins ${spins}`);
  tot.n++; tot.time += t; tot.off += off; tot.well += wells; tot.put += put; tot.spin += spins; if (!done) tot.unfinished++;
}
console.log(`${lv} ${carId} AISTEER=${process.env.AISTEER || 0}: mean time ${(tot.time / tot.n).toFixed(1)} s | off ${tot.off.toFixed(1)} s | well off ${tot.well} | put-backs ${tot.put} | spins ${tot.spin} | unfinished ${tot.unfinished}`);
