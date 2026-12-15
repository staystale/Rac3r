// upvariety/measure.mjs - STEP 1 of UPGRADE VARIETY (TODO 17): every roster car at three level sets, by the game's own
// path (carlevels.ts levelsOf/levelMods/rallyBuildSpec, carmeasure.ts for top/0-100, the autopilot lap on a circuit).
//   node tools/scratch/upvariety/measure.mjs <chunk> <of> <out.jsonl> [track=thruston]
// states: stock; peak (every stat at max(stock, 8): the "realistic peak"); max (every stat 10).
import fs from 'node:fs';
import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from '../../../src/vehicle.ts';
import * as L from '../../../src/lab.ts';
import { createAutoDriver } from '../../../src/ai/autodrive.ts';
import { ROSTER } from '../../../src/cars.ts';
import { levelMods, levelsOf, rallyBuildSpec, stockLevels, STAT_NAMES } from '../../../src/carlevels.ts';
import { measureLaunchNow } from '../../../src/carmeasure.ts';
import { carClassOf, classLabel } from '../../../src/carclass.ts';
const [chunk, of, out, trackId = 'thruston'] = process.argv.slice(2);
L.setLevel(trackId);
const lv = L.LEVEL, track = lv.subtrack, total = track.totalDist;
const rows = ROSTER.filter((_, i) => i % Number(of) === Number(chunk));
const lapOf = (car) => {
  reset(car, lv.spawn.x, lv.spawn.y, lv.spawn.heading);
  const driver = createAutoDriver(track);
  let time = 0;
  while (driver.state.travelled < total && time < 900) {
    L.applyGround(car, PHYSICS_STEP_SECONDS);
    step(car, driver.drive(car), PHYSICS_STEP_SECONDS); time += PHYSICS_STEP_SECONDS;
  }
  return { lap: +time.toFixed(2), done: driver.state.travelled >= total };
};
for (const row of rows) {
  const id = row.id, stock = stockLevels(id);
  const sets = {
    stock: stock,
    peak: Object.fromEntries(STAT_NAMES.map((s) => [s, Math.max(stock[s], 8)])),
    max: Object.fromEntries(STAT_NAMES.map((s) => [s, 10])),
  };
  const rec = { id, name: row.name, cls: classLabel(carClassOf(id)), stockLv: stock, massKg: row.mass };
  for (const [key, set] of Object.entries(sets)) {
    const levels = levelsOf(id, set), mods = levelMods(id, levels), build = rallyBuildSpec(id, levels);
    const fig = measureLaunchNow(id, mods, build);
    const car = makeCar(id); Object.assign(car.mods, mods); if (build) Object.assign(car.spec, build);
    const lap = lapOf(car);
    rec[key] = { top: fig.topKph, z100: fig.zeroTo100, z60: fig.zeroTo60, lap: lap.lap, done: lap.done,
      power: +mods.power.toFixed(3), mass: +mods.mass.toFixed(3), grip: +mods.gripLat.toFixed(3),
      shift: +mods.shiftTime.toFixed(3), dmg: +mods.damageTaken.toFixed(3) };
  }
  fs.appendFileSync(out, JSON.stringify(rec) + '\n');
}
