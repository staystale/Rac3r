// upvariety/ex.mjs <out.jsonl> <id,id,...>: example cars' laps at the series gate specs (T3..T6), today's rules vs the proposal
import fs from 'node:fs';
import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from '../../../src/vehicle.ts';
import * as L from '../../../src/lab.ts';
import { createAutoDriver } from '../../../src/ai/autodrive.ts';
import { rallyBuildSpec, levelsOf } from '../../../src/carlevels.ts';
import { modsAt, fit, profFor } from './model.mjs';
L.setLevel('thruston');
const lv = L.LEVEL, track = lv.subtrack, total = track.totalDist;
const lap = (id, mods, build) => {
  const car = makeCar(id); Object.assign(car.mods, mods); if (build) Object.assign(car.spec, build);
  reset(car, lv.spawn.x, lv.spawn.y, lv.spawn.heading);
  const driver = createAutoDriver(track); let t = 0;
  while (driver.state.travelled < total && t < 900) { L.applyGround(car, PHYSICS_STEP_SECONDS); step(car, driver.drive(car), PHYSICS_STEP_SECONDS); t += PHYSICS_STEP_SECONDS; }
  return +t.toFixed(2);
};
const TIERS = { T3: [6, 6], T4: [7, 7], T5: [7, 8], T6: [8, 8] };
for (const id of process.argv[3].split(',')) {
  const prof = profFor(id), rec = { id, tiers: {} };
  for (const [t, [e, b]] of Object.entries(TIERS)) {
    const res = {};
    for (const [k, p] of [['today', null], ['new', prof]]) {
      if (p && !(p.eng >= e && p.body >= b)) { res[k] = null; continue; }
      const lvl = fit(id, { engine: e, body: b, suspension: 10, drivetrain: 10 }, p);
      res[k] = lap(id, modsAt(id, lvl, p), rallyBuildSpec(id, levelsOf(id, lvl)));
    }
    rec.tiers[t] = res;
  }
  fs.appendFileSync(process.argv[2], JSON.stringify(rec) + '\n');
}
