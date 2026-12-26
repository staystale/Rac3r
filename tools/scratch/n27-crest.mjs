// n27-crest.mjs - crestcheck on a car list over chosen lap windows, optionally flat out from 120 m
// before each window: the speed, the lowest load factor (1 normal, 0 wheels off) and the seconds
// airborne in each window. node tools/scratch/n27-crest.mjs <level> <car,car> <a-b,a-b> [--flat]
import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import { createAutoDriver } from '../../src/ai/autodrive.ts';
const [level, carList, windowList] = process.argv.slice(2);
const wins = windowList.split(',').map((window) => window.split('-').map(Number));
const FLAT = process.argv.includes('--flat');
L.setLevel(level);
const sub = L.LEVEL.subtrack;
for (const id of carList.split(',')) {
  const car = makeCar(id);
  reset(car, L.LEVEL.spawn.x, L.LEVEL.spawn.y, L.LEVEL.spawn.heading);
  const driver = createAutoDriver(sub), res = wins.map(() => ({ v: 0, load: 9, air: 0 }));
  let time = 0;
  while (driver.state.travelled < sub.totalDist && time < 400) {
    const dist = L.querySubtrack(sub, car.x, car.y).trackDist;
    const input = driver.drive(car);
    if (FLAT && wins.some(([a, b]) => dist >= a - 120 && dist <= b)) { input.throttle = 1; input.brake = 0; }
    L.applyGround(car, PHYSICS_STEP_SECONDS);
    step(car, input, PHYSICS_STEP_SECONDS);
    time += PHYSICS_STEP_SECONDS;
    wins.forEach(([a, b], k) => {
      if (dist >= a && dist <= b) {
        res[k].v = Math.max(res[k].v, Math.hypot(car.vx, car.vy) * 3.6);
        res[k].load = Math.min(res[k].load, car.loadK);
        if (car.air > 0) res[k].air += PHYSICS_STEP_SECONDS;
      }
    });
  }
  console.log(id.padEnd(14), res.map((r, k) => `${wins[k].join('-')}: ${r.v.toFixed(0)} km/h, load ${r.load.toFixed(2)}, air ${r.air.toFixed(2)} s`).join(' | '));
}
