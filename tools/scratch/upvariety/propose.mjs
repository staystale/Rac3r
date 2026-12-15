// upvariety/propose.mjs <chunk> <of> <out.jsonl>: each car at its NEW ceilings (and at the series TIERS, today vs proposed).
import fs from 'node:fs';
import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from '../../../src/vehicle.ts';
import * as L from '../../../src/lab.ts';
import { createAutoDriver } from '../../../src/ai/autodrive.ts';
import { ROSTER } from '../../../src/cars.ts';
import { stockLevels, rallyBuildSpec, levelsOf } from '../../../src/carlevels.ts';
import { measureLaunchNow } from '../../../src/carmeasure.ts';
import { modsAt, fit, profFor } from './model.mjs';
const [chunk, of, out, mode = 'cars'] = process.argv.slice(2);
L.setLevel('thruston');
const lv = L.LEVEL, track = lv.subtrack, total = track.totalDist;
const lap = (id, mods, build) => {
  const car = makeCar(id); Object.assign(car.mods, mods); if (build) Object.assign(car.spec, build);
  reset(car, lv.spawn.x, lv.spawn.y, lv.spawn.heading);
  const driver = createAutoDriver(track); let t = 0;
  while (driver.state.travelled < total && t < 900) { L.applyGround(car, PHYSICS_STEP_SECONDS); step(car, driver.drive(car), PHYSICS_STEP_SECONDS); t += PHYSICS_STEP_SECONDS; }
  return driver.state.travelled >= total ? +t.toFixed(2) : null;
};
// series gate tiers: [engine cap, body cap]
const TIERS = { T1: [4, 5], T2: [5, 5], T3: [6, 6], T4: [7, 7], T5: [7, 8], T6: [8, 8] };
for (const row of ROSTER.filter((_, i) => i % Number(of) === Number(chunk))) {
  const id = row.id, prof = profFor(id), stock = stockLevels(id);
  const rec = { id };
  if (mode === 'cars') {
    const want = { engine: 10, body: 10, suspension: 10, drivetrain: 10, quality: 10 };
    const lvl = fit(id, want, prof), mods = modsAt(id, lvl, prof), build = rallyBuildSpec(id, levelsOf(id, lvl));
    const fig = measureLaunchNow(id, mods, build);
    rec.newMax = { lv: lvl, top: fig.topKph, z100: fig.zeroTo100, lap: lap(id, mods, build), power: +mods.power.toFixed(3), mass: +mods.mass.toFixed(3), grip: +mods.gripLat.toFixed(3) };
  } else {
    rec.tiers = {};
    for (const [t, [e, b]] of Object.entries(TIERS)) {
      const want = { engine: e, body: b, suspension: 10, drivetrain: 10 };
      const res = {};
      for (const [k, p] of [['today', null], ['new', prof]]) {
        const reach = !p || (p.eng >= e && p.body >= b);   // today: every ceiling is 10
        if (!reach) { res[k] = null; continue; }
        const lvl = fit(id, want, p), mods = modsAt(id, lvl, p), build = rallyBuildSpec(id, levelsOf(id, lvl));
        res[k] = lap(id, mods, build);
      }
      rec.tiers[t] = res;
    }
  }
  fs.appendFileSync(out, JSON.stringify(rec) + '\n');
}
