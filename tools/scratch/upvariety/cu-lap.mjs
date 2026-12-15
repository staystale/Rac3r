// cu-lap.mjs - the autopilot lap (Thruston) of example cars: stock / today's all-10 / profile all-10.
//   UPVARIETY=1 node tools/scratch/upvariety/cu-lap.mjs id,id,...
import { FIX } from '../../../src/core/fixes.ts';
import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from '../../../src/vehicle.ts';
import * as L from '../../../src/lab.ts';
import { createAutoDriver } from '../../../src/ai/autodrive.ts';
import { levelMods, levelsOf, rallyBuildSpec, stockLevels, STAT_NAMES } from '../../../src/carlevels.ts';
L.setLevel('thruston');
const lv = L.LEVEL, track = lv.subtrack, total = track.totalDist;
const lap = (id, levels) => {
  const car = makeCar(id); Object.assign(car.mods, levelMods(id, levels));
  const build = rallyBuildSpec(id, levels); if (build) Object.assign(car.spec, build);
  reset(car, lv.spawn.x, lv.spawn.y, lv.spawn.heading);
  const driver = createAutoDriver(track); let t = 0;
  while (driver.state.travelled < total && t < 900) { L.applyGround(car, PHYSICS_STEP_SECONDS); step(car, driver.drive(car), PHYSICS_STEP_SECONDS); t += PHYSICS_STEP_SECONDS; }
  return t.toFixed(1);
};
const all10 = Object.fromEntries(STAT_NAMES.map((s) => [s, 10]));
for (const id of process.argv[2].split(',')) {
  FIX.upvariety = false;
  const stock = lap(id, stockLevels(id)), today = lap(id, levelsOf(id, all10));
  FIX.upvariety = true;
  console.log(id.padEnd(18), 'lap s stock', stock, 'today all-10', today, 'new all-10', lap(id, levelsOf(id, all10)));
}
