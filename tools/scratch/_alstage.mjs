// _alstage.mjs - ?airework: ONE AI car on a point-to-point stage, per 250 m bucket: the time it took,
// mean speed against the plan's, the seconds off the road, the steepest grade and the mean front slip. Run
// with AIREWORK=0 and 1 and compare the buckets to find where the time and the off-road go.
// node --import ./tools/scratch/_seedrandom.mjs tools/scratch/_alstage.mjs level car [diff] [seed]
import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import { levelMods, levelsOf, rallyBuildSpec } from '../../src/carlevels.ts';
import { addStageLevels } from '../../src/stagegen.ts';
addStageLevels();
import { lapReadOf } from '../lib/lapread.mjs';
import { clampWorld } from '../../src/world/crossings.ts';
const { createAIDriver } = await import('../../src/ai/circuit.ts'), { aiTraits } = await import('../../src/ai/traits.ts');
const [lv, carId = 'rally-4x4', d = '2', seed = '7'] = process.argv.slice(2);
const dt = PHYSICS_STEP_SECONDS, RL = { engine: 7, body: 7, suspension: 8, drivetrain: 8, quality: 8 }, BUCKET = +(process.env.BUCKET || 250);
L.setLevel(lv); L.clearWear();
const sub = L.LEVEL.subtrack, total = sub.totalDist, sp = L.LEVEL.spawn, car = makeCar(carId);
Object.assign(car.mods, levelMods(carId, levelsOf(carId, RL))); Object.assign(car.spec, rallyBuildSpec(carId, levelsOf(carId, RL)) || {});
reset(car, sp.x, sp.y, sp.heading);
const drv = createAIDriver(L.LEVEL, aiTraits(+d, 0, 1, +seed)); car.mods.power *= drv.traits.power ?? 1;
const rows = []; let t = 0, prog = null, lastQ = null;
while (t < 400) {
  if (L.LEVEL.crossings?.length) clampWorld(car, dt); else { L.barrierClamp(car); L.solidClamp(car); }
  L.applyGround(car, dt);
  step(car, drv.drive(car, dt, { cars: [], lap: 1, laps: 1 }), dt); t += dt;
  const q = lapReadOf(L.LEVEL, sub, car); if (!q || !isFinite(q.trackDist)) continue;
  if (prog == null) prog = q.trackDist > total / 2 ? q.trackDist - total : q.trackDist; else { let dq = q.trackDist - lastQ; if (dq > total / 2) dq -= total; if (dq < -total / 2) dq += total; prog += dq; }
  lastQ = q.trackDist;
  const b = Math.max(0, Math.floor(prog / BUCKET)), R = rows[b] ||= { t0: t, n: 0, v: 0, vT: 0, off: 0, slip: 0, mu: 0, z: car.z ?? 0, z1: 0 };
  R.n++; R.v += Math.hypot(car.vx, car.vy); R.vT += Math.min(95, drv.state.vT); R.slip += Math.abs(car.t.slipF || 0); R.mu += car.surface.mu; R.z1 = car.z ?? 0;
  if (isFinite(q.dist) && q.dist > sub.width / 2 + 0.5) R.off += dt;
  if (prog >= total - 5) break;
}
console.log(`${lv} AIREWORK=${process.env.AIREWORK || 0} total ${t.toFixed(1)} s`);
console.log('bucket(m) t0 dt v vPlan off slipF mu');
rows.forEach((R, b) => { if (R) console.log([b * BUCKET, R.t0.toFixed(0), ((rows[b + 1]?.t0 ?? t) - R.t0).toFixed(1), (R.v / R.n).toFixed(1), (R.vT / R.n).toFixed(1), R.off.toFixed(1), (R.slip / R.n).toFixed(3), (R.mu / R.n).toFixed(2)].join('\t')); });
// the summary the tables read: the first 2500 m (tarmac) and the rest up to 4000 m (the loose hairpins; the tool's
// progress jumps near 4000 m on Spikes Peak, so a whole-run time is not comparable)
const part = (a, b) => rows.reduce((acc, R, k) => (k * BUCKET >= a && k * BUCKET < b && R ? [acc[0] + ((rows[k + 1]?.t0 ?? t) - R.t0), acc[1] + R.off] : acc), [0, 0]);
const [t1, o1] = part(0, 2500), [t2, o2] = part(2500, 4000);
console.log(`SUMMARY ${lv} seed ${seed}: first 2500 m ${t1.toFixed(1)} s off ${o1.toFixed(1)} | 2500-4000 m ${t2.toFixed(1)} s off ${o2.toFixed(1)}`);
