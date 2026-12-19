// ex-cost.mjs - cost per physics step (applyGround + step) of a car driven round a level, node.
// node tools/scratch/ex-cost.mjs [level] [car] [seconds] [reps]   (AXLEGRIP=1 for ?axlegrip)
import { makeCar, step, reset, PHYSICS_STEP_SECONDS as DT } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import { createAutoDriver } from '../../src/ai/autodrive.ts';
import { addStageLevels } from '../../src/stagegen.ts';
addStageLevels();
const [levelId = 'thruston', carId = 'hatch-fwd', secs = '60', reps = '5'] = process.argv.slice(2);
L.setLevel(levelId); L.clearWear();
const lv = L.LEVEL, st = lv.subtrack, drv = createAutoDriver(st);
const times = [];
for (let r = 0; r < +reps; r++) {
  const car = makeCar(carId); reset(car, lv.spawn.x, lv.spawn.y, lv.spawn.heading);
  const n = Math.round(+secs / DT); let tg = 0, ts = 0;
  for (let i = 0; i < n; i++) {
    const input = drv.drive(car);
    let a = performance.now(); L.applyGround(car, DT); let b = performance.now(); tg += b - a;
    step(car, input, DT); ts += performance.now() - b;
  }
  times.push([tg / n * 1000, ts / n * 1000]);   // microseconds per step
}
times.sort((x, y) => (x[0] + x[1]) - (y[0] + y[1]));
const m = times[0], mid = times[times.length >> 1];
console.log(`${levelId} ${carId} ${process.env.AXLEGRIP === '1' ? 'ON ' : 'OFF'} best: applyGround ${m[0].toFixed(2)} us + step ${m[1].toFixed(2)} us = ${(m[0] + m[1]).toFixed(2)} us | median ${(mid[0] + mid[1]).toFixed(2)} us`);
process.exit(0);
