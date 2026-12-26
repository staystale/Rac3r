// n28-loads.mjs - every place on one pass of a point-to-point climb where the autodriver's load
// factor falls under LOW: LEVEL=id CAR=id LOW=0.5 node tools/scratch/n28-loads.mjs
import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import { createAutoDriver } from '../../src/ai/autodrive.ts';
L.setLevel(process.env.LEVEL);
const sub = L.LEVEL.subtrack, car = makeCar(process.env.CAR), finish = L.LEVEL.stage.finish;
reset(car, L.LEVEL.spawn.x, L.LEVEL.spawn.y, L.LEVEL.spawn.heading);
const driver = createAutoDriver(sub), low = +process.env.LOW || 0.5;
let t = 0, passed = false, last = -99;
const hits = [];
while (t < 200) {
  const input = driver.drive(car);
  L.applyGround(car, PHYSICS_STEP_SECONDS); step(car, input, PHYSICS_STEP_SECONDS); t += PHYSICS_STEP_SECONDS;
  const dist = L.querySubtrack(sub, car.x, car.y).trackDist;
  if (dist > 50 && dist < finish) passed = true;
  if (passed && dist >= finish) break;
  if (passed && car.loadK < low && dist - last > 8) { hits.push(`${dist.toFixed(0)}m ${(Math.hypot(car.vx, car.vy) * 3.6).toFixed(0)}km/h load ${car.loadK.toFixed(2)}`); last = dist; }
}
console.log(process.env.CAR, 'finished at', t.toFixed(1), 's; low-load spots:', hits.join(' | ') || 'none');
