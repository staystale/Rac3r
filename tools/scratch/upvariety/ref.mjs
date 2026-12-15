// upvariety/ref.mjs <out.json>: the lap of each series' own members (cars at stock, road-version builds at their race levels)
import fs from 'node:fs';
import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from '../../../src/vehicle.ts';
import * as L from '../../../src/lab.ts';
import { createAutoDriver } from '../../../src/ai/autodrive.ts';
import { CAR_CLASSES, classLabel } from '../../../src/carclass.ts';
import { levelMods, levelsOf, rallyLevels, rallyBuildSpec, stockLevels } from '../../../src/carlevels.ts';
L.setLevel('thruston');
const lv = L.LEVEL, track = lv.subtrack, total = track.totalDist;
const lapOf = (id, levels) => {
  const car = makeCar(id); Object.assign(car.mods, levelMods(id, levels)); Object.assign(car.spec, rallyBuildSpec(id, levels) || {});
  reset(car, lv.spawn.x, lv.spawn.y, lv.spawn.heading);
  const driver = createAutoDriver(track); let t = 0;
  while (driver.state.travelled < total && t < 900) { L.applyGround(car, PHYSICS_STEP_SECONDS); step(car, driver.drive(car), PHYSICS_STEP_SECONDS); t += PHYSICS_STEP_SECONDS; }
  return +t.toFixed(2);
};
const SERIES = { T1: ['Folkrace'], T2: ['Rally up to 1.2 L'], T3: ['Rally4 / R2'],
  T4: ['Kit car 1.5-1.6 L', 'Kit car 2.0 L', '4WD turbo', 'Super 1600'], T5: ['BTCC', 'Group B'], T6: ['GT3', 'Supercar'] };
const res = {};
for (const c of CAR_CLASSES) {
  if (c.family === 'road') continue;
  const label = classLabel(c);
  const tier = Object.keys(SERIES).find((t) => SERIES[t].includes(label) && !(label === 'Supercar' && c.family !== 'rx'));
  if (!tier) continue;
  res[label] = { tier, members: {} };
  for (const id of c.cars) res[label].members[id] = lapOf(id, levelsOf(id));
  for (const id of c.builds || []) res[label].members[id + ' (build)'] = lapOf(id, levelsOf(id, rallyLevels(id)));
}
fs.writeFileSync(process.argv[2], JSON.stringify(res, null, 1));
