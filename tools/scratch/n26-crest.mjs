// n26-crest.mjs - crestcheck on a short car list: the lowest load factor and the air time in each
// 100 m of the lap on an autodrive lap. node tools/scratch/n26-crest.mjs <level> [car,car]
import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import { createAutoDriver } from '../../src/ai/autodrive.ts';
const level = process.argv[2], cars = (process.argv[3] || 'drift-s13').split(',');
L.setLevel(level);
const sub = L.LEVEL.subtrack, windows = Math.ceil(sub.totalDist / 100);
for (const id of cars) {
  const car = makeCar(id);
  reset(car, L.LEVEL.spawn.x, L.LEVEL.spawn.y, L.LEVEL.spawn.heading);
  const driver = createAutoDriver(sub), rows = Array.from({ length: windows }, () => ({ v: 0, load: 9, air: 0 }));
  let time = 0;
  while (driver.state.travelled < sub.totalDist && time < 300) {
    const dist = L.querySubtrack(sub, car.x, car.y).trackDist, row = rows[Math.min(windows - 1, Math.floor(dist / 100))];
    const input = driver.drive(car);
    L.applyGround(car, PHYSICS_STEP_SECONDS);
    step(car, input, PHYSICS_STEP_SECONDS);
    time += PHYSICS_STEP_SECONDS;
    row.v = Math.max(row.v, Math.hypot(car.vx, car.vy) * 3.6);
    row.load = Math.min(row.load, car.loadK);
    if (car.air > 0) row.air += PHYSICS_STEP_SECONDS;
  }
  console.log(id, 'lap s', time.toFixed(0), rows.map((row, i) => `${i * 100}:${row.v.toFixed(0)}kmh load${row.load.toFixed(2)} air${row.air.toFixed(2)}`).join(' | '));
}
